import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs/promises';
import { fileURLToPath } from 'url';
import { getImageForCity, initializeCache, getCachedImages } from './services/image-service.js';
import fetch from 'node-fetch';
import Redis from 'ioredis';
import crypto from 'crypto';
import { load } from 'cheerio';
import sizeOf from 'image-size';
import multer from 'multer';
import sharp from 'sharp';
import { v4 as uuidv4 } from 'uuid';
import dotenv from 'dotenv';
import contentModeration from './services/content-moderation.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.use('/cache', express.static(path.join(__dirname, 'cache')));
app.use('/placeholder', express.static(path.join(__dirname, 'placeholder')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/admin', express.static(path.join(__dirname, 'admin')));

initializeCache();

// Redis 配置
const REDIS_HOST = process.env.REDIS_HOST || 'localhost';
const REDIS_PORT = process.env.REDIS_PORT ? parseInt(process.env.REDIS_PORT) : 6379;
const REDIS_PASSWORD = process.env.REDIS_PASSWORD || undefined;
const CACHE_TTL_HOURS = process.env.CACHE_TTL_HOURS ? parseInt(process.env.CACHE_TTL_HOURS) : 6;
const BLACKLIST_TTL_HOURS = 24;

// 创建 Redis 客户端
const redis = new Redis({
  host: REDIS_HOST,
  port: REDIS_PORT,
  password: REDIS_PASSWORD,
  retryDelayOnFailover: 100,
  enableReadyCheck: false,
  lazyConnect: true,
  maxRetriesPerRequest: 1,
  retryDelayOnFailover: 30000,
  reconnectOnError: () => false
});

// Redis 连接状态
let redisConnected = false;
let redisErrorLogged = false;

redis.on('connect', () => {
  console.log('✅ Redis connected successfully');
  redisConnected = true;
  redisErrorLogged = false;
});

redis.on('error', (err) => {
  if (!redisErrorLogged) {
    console.warn('⚠️ Redis not available, running without cache');
    redisErrorLogged = true;
  }
  redisConnected = false;
});

redis.on('close', () => {
  if (redisConnected) {
    console.log('🔌 Redis connection closed');
  }
  redisConnected = false;
});

// 生成缓存 Key
const generateCacheKey = (url) => {
  const hash = crypto.createHash('md5').update(url).digest('hex');
  return `img_proxy:${hash}`;
};

// 生成黑名单 Key
const generateBlacklistKey = (url) => {
  const hash = crypto.createHash('md5').update(url).digest('hex');
  return `img_blacklist:${hash}`;
};

// 图片校验配置
const IMAGE_VALIDATION_CONFIG = {
  minWidth: 200,
  minHeight: 200,
  minSizeKB: 5,
  minAspectRatio: 0.2,
  maxAspectRatio: 5,
  allowedTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/jpg']
};

// 校验图片是否合格
const validateImage = (buffer, contentType) => {
  const result = {
    valid: false,
    reason: '',
    width: 0,
    height: 0,
    sizeKB: 0
  };

  if (!IMAGE_VALIDATION_CONFIG.allowedTypes.includes(contentType.toLowerCase())) {
    result.reason = `Invalid content type: ${contentType}`;
    return result;
  }

  const sizeKB = buffer.length / 1024;
  result.sizeKB = sizeKB;
  
  if (sizeKB < IMAGE_VALIDATION_CONFIG.minSizeKB) {
    result.reason = `File too small: ${sizeKB.toFixed(2)}KB`;
    return result;
  }

  try {
    const dimensions = sizeOf(buffer);
    result.width = dimensions.width || 0;
    result.height = dimensions.height || 0;

    if (result.width < IMAGE_VALIDATION_CONFIG.minWidth || 
        result.height < IMAGE_VALIDATION_CONFIG.minHeight) {
      result.reason = `Dimensions too small: ${result.width}x${result.height}`;
      return result;
    }

    const aspectRatio = result.width / result.height;
    if (aspectRatio < IMAGE_VALIDATION_CONFIG.minAspectRatio || 
        aspectRatio > IMAGE_VALIDATION_CONFIG.maxAspectRatio) {
      result.reason = `Invalid aspect ratio: ${aspectRatio.toFixed(2)}`;
      return result;
    }

    result.valid = true;
    result.reason = 'Valid';
  } catch (error) {
    result.reason = `Failed to read image dimensions: ${error.message}`;
  }

  return result;
};

// 校验图片URL是否可信（异步版本，用于中间件）
const validateImageUrl = async (url) => {
  // 可信域名白名单
  const TRUSTED_DOMAINS = [
    // 官方景点网站
    'panda.org.cn',
    'kuanzhai.com',
    'dpm.org.cn',
    'gugong.cn',
    'enjoy.china.com',
    'shardingtour.com',
    // 公共图床
    'unsplash.com',
    'pexels.com',
    'pixabay.com',
    // Wiki媒体
    'wikimedia.org',
    'wikipedia.org',
    // 知名旅游网站
    'ctrip.com',
    'qunar.com',
    'mafengwo.cn',
    'tuniu.com',
    // 图片代理服务（我们的域名）
    'localhost'
  ];

  // 不可信域名黑名单
  const UNTRUSTED_DOMAINS = [
    'imgchr.com',
    'imgbb.com',
    'tinypng.com',
    'sm.ms',
    'via.placeholder.com',
    'via.bootstrapcdn.com'
  ];

  try {
    const urlObj = new URL(url);
    const hostname = urlObj.hostname.toLowerCase();

    // 检查是否在不可信黑名单中
    for (const domain of UNTRUSTED_DOMAINS) {
      if (hostname.includes(domain)) {
        console.warn(`[URL校验] 域名在黑名单中: ${hostname}`);
        return false;
      }
    }

    // 检查是否在可信白名单中
    for (const domain of TRUSTED_DOMAINS) {
      if (hostname.includes(domain)) {
        return true;
      }
    }

    // 不在白名单中，返回false
    console.warn(`[URL校验] 域名不在白名单中: ${hostname}`);
    return false;
  } catch (error) {
    console.error('[URL校验] URL解析失败:', error.message);
    return false;
  }
};

// 【新增】营销图检测函数
const isMarketingImage = (url) => {
  // 价格相关关键词
  const PRICE_KEYWORDS = [
    '元', '¥', '$', '起', '折', '优惠', '特价', '促销', '限时',
    '抢购', '团购', '套餐', '门票', '预订', '预订中',
    'hot', 'sale', 'discount', 'promo', 'offer', 'deal',
    '价格', '团购价', '市场价', '原价', '现价', '秒杀'
  ];

  // 广告相关关键词（URL中）
  const AD_KEYWORDS_IN_URL = [
    'promo', 'ad', 'advertisement', 'banner', 'sponsored',
    'marketing', 'campaign', 'offer', 'deal', 'coupon',
    'price', 'sale', 'discount', 'banner', 'leaderboard'
  ];

  // 可疑的图片尺寸比例（广告图比例）
  const SUSPICIOUS_ASPECT_RATIOS = [
    { min: 1.8, max: 2.2 },   // 2:1 横幅广告
    { min: 2.8, max: 3.2 },   // 3:1 超宽横幅
    { min: 4.5, max: 5.5 },   // 5:1 极宽横幅
    { min: 0.35, max: 0.45 }  // 竖版广告条
  ];

  const lowerUrl = url.toLowerCase();
  let confidence = 0;
  let reasons = [];

  // 检查URL中的广告关键词
  if (AD_KEYWORDS_IN_URL.some(keyword => lowerUrl.includes(keyword))) {
    reasons.push('URL包含广告关键词');
    confidence += 40;
  }

  // 检查URL中是否包含价格关键词
  if (PRICE_KEYWORDS.some(keyword => lowerUrl.includes(keyword.toLowerCase()))) {
    reasons.push('URL包含价格关键词');
    confidence += 30;
  }

  // 检查是否是常见的广告图尺寸
  const sizeMatch = url.match(/(\d+)x(\d+)/);
  if (sizeMatch) {
    const width = parseInt(sizeMatch[1]);
    const height = parseInt(sizeMatch[2]);
    
    if (width && height) {
      const ratio = width / height;
      const isSuspicious = SUSPICIOUS_ASPECT_RATIOS.some(range => 
        ratio >= range.min && ratio <= range.max
      );
      
      if (isSuspicious) {
        reasons.push(`可疑的图片比例 ${width}x${height}`);
        confidence += 30;
      }
    }
  }

  if (confidence >= 50) {
    console.warn(`[营销图检测] 判定为营销图 (置信度: ${confidence}%): ${url} - ${reasons.join('; ')}`);
    return { isMarketing: true, confidence, reasons };
  }

  return { isMarketing: false, confidence: 0, reasons: [] };
};

// 检查 URL 是否在黑名单中（Redis黑名单）
const isBlacklisted = async (url) => {
  if (!redisConnected) return false;
  
  try {
    const blacklistKey = generateBlacklistKey(url);
    const exists = await redis.exists(blacklistKey);
    return exists === 1;
  } catch (error) {
    console.warn('⚠️ Failed to check blacklist:', error.message);
    return false;
  }
};

// 将 URL 添加到黑名单
const addToBlacklist = async (url, reason) => {
  if (!redisConnected) return;
  
  try {
    const blacklistKey = generateBlacklistKey(url);
    const ttlSeconds = BLACKLIST_TTL_HOURS * 3600;
    await redis.set(blacklistKey, reason, 'EX', ttlSeconds);
    console.log(`🚫 Added to blacklist (${BLACKLIST_TTL_HOURS}h): ${url} - ${reason}`);
  } catch (error) {
    console.warn('⚠️ Failed to add to blacklist:', error.message);
  }
};

// 从 HTML 中提取最佳图片 URL
const extractBestImageUrl = async (html, baseUrl) => {
  try {
    const $ = load(html);
    
    const ogImage = $('meta[property="og:image"]').attr('content');
    if (ogImage && isValidUrl(ogImage)) {
      console.log('🎯 Found og:image:', ogImage);
      return resolveUrl(ogImage, baseUrl);
    }

    const twitterImage = $('meta[name="twitter:image"]').attr('content');
    if (twitterImage && isValidUrl(twitterImage)) {
      console.log('🎯 Found twitter:image:', twitterImage);
      return resolveUrl(twitterImage, baseUrl);
    }

    const imageSrc = $('link[rel="image_src"]').attr('href');
    if (imageSrc && isValidUrl(imageSrc)) {
      console.log('🎯 Found link[rel="image_src"]:', imageSrc);
      return resolveUrl(imageSrc, baseUrl);
    }

    let bestImage = null;
    let maxArea = 0;
    
    $('img').each((_, element) => {
      const src = $(element).attr('src');
      const width = parseInt($(element).attr('width')) || 0;
      const height = parseInt($(element).attr('height')) || 0;
      const area = width * height;
      
      if (src && isValidUrl(src) && area > maxArea) {
        maxArea = area;
        bestImage = src;
      }
    });

    if (bestImage) {
      console.log('🎯 Found largest image:', bestImage);
      return resolveUrl(bestImage, baseUrl);
    }

    const styleElements = $('style');
    let backgroundImage = null;
    
    styleElements.each((_, element) => {
      const content = $(element).html();
      const matches = content.match(/background-image:\s*url\(['"]?([^'")]+)['"]?\)/gi);
      if (matches && matches.length > 0) {
        const urlMatch = matches[0].match(/url\(['"]?([^'")]+)['"]?\)/i);
        if (urlMatch && urlMatch[1]) {
          backgroundImage = urlMatch[1];
        }
      }
    });

    if (backgroundImage && isValidUrl(backgroundImage)) {
      console.log('🎯 Found background image:', backgroundImage);
      return resolveUrl(backgroundImage, baseUrl);
    }

    console.log('⚠️ No suitable image found in HTML');
    return null;
  } catch (error) {
    console.error('❌ Error extracting image from HTML:', error.message);
    return null;
  }
};

const isValidUrl = (url) => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

const resolveUrl = (url, baseUrl) => {
  if (isValidUrl(url)) {
    return url;
  }
  
  try {
    const base = new URL(baseUrl);
    return new URL(url, base).href;
  } catch {
    return url;
  }
};

// 获取图片并缓存
const getImageWithCache = async (url) => {
  const cacheKey = generateCacheKey(url);
  
  const blacklisted = await isBlacklisted(url);
  if (blacklisted) {
    console.log(`🚫 URL is blacklisted, skipping: ${url}`);
    throw new Error('URL is blacklisted');
  }
  
  try {
    if (redisConnected) {
      const cachedData = await redis.getBuffer(cacheKey);
      if (cachedData) {
        console.log(`🎯 Cache hit for: ${url}`);
        const data = JSON.parse(cachedData.toString('utf-8'));
        return {
          buffer: Buffer.from(data.image, 'base64'),
          contentType: data.contentType,
          fromCache: true
        };
      }
    }
  } catch (redisError) {
    console.warn('⚠️ Redis cache read failed:', redisError.message);
  }

  console.log(`🔄 Fetching image from source: ${url}`);
  
  const response = await fetch(url, {
    headers: {
      'Referer': 'https://www.google.com/',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Accept': 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8',
      'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
      'Accept-Encoding': 'gzip, deflate, br',
      'Connection': 'keep-alive'
    }
  });

  if (!response.ok) {
    throw new Error(`Proxy image request failed: ${response.status} ${response.statusText}`);
  }

  const contentType = response.headers.get('content-type') || 'image/jpeg';
  const arrayBuffer = await response.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const validation = validateImage(buffer, contentType);
  if (!validation.valid) {
    console.log(`❌ Image validation failed: ${validation.reason}`);
    await addToBlacklist(url, validation.reason);
    throw new Error(`Image validation failed: ${validation.reason}`);
  }

  console.log(`✅ Image validated: ${validation.width}x${validation.height}, ${validation.sizeKB.toFixed(2)}KB`);

  if (redisConnected) {
    try {
      const cacheData = JSON.stringify({
        image: buffer.toString('base64'),
        contentType,
        timestamp: Date.now(),
        width: validation.width,
        height: validation.height,
        sizeKB: validation.sizeKB
      });
      
      const ttlSeconds = CACHE_TTL_HOURS * 3600;
      await redis.set(cacheKey, cacheData, 'EX', ttlSeconds);
      console.log(`💾 Cached image for ${CACHE_TTL_HOURS} hours: ${url}`);
    } catch (redisError) {
      console.warn('⚠️ Redis cache write failed:', redisError.message);
    }
  }

  return {
    buffer,
    contentType,
    fromCache: false,
    width: validation.width,
    height: validation.height
  };
};

const fetchImageFromPage = async (pageUrl) => {
  console.log(`🔍 Extracting image from page: ${pageUrl}`);
  
  try {
    const response = await fetch(pageUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
        'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8'
      }
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch page: ${response.status}`);
    }

    const html = await response.text();
    const imageUrl = await extractBestImageUrl(html, pageUrl);

    if (!imageUrl) {
      throw new Error('No suitable image found on page');
    }

    return imageUrl;
  } catch (error) {
    console.error('❌ Error fetching image from page:', error.message);
    throw error;
  }
};

// ==================== 换图反馈系统 ====================

// 数据文件路径
const FEEDBACK_FILE = path.join(__dirname, 'data', 'image_feedback.json');
const USERS_FILE = path.join(__dirname, 'data', 'users.json');

// 初始化数据文件
const initDataFile = async (filePath, defaultData) => {
  try {
    await fs.access(filePath);
  } catch {
    await fs.writeFile(filePath, JSON.stringify(defaultData, null, 2));
  }
};

await initDataFile(FEEDBACK_FILE, []);
await initDataFile(USERS_FILE, []);

// 读取反馈数据
const readFeedbacks = async () => {
  const data = await fs.readFile(FEEDBACK_FILE, 'utf-8');
  return JSON.parse(data);
};

// 写入反馈数据
const writeFeedbacks = async (feedbacks) => {
  await fs.writeFile(FEEDBACK_FILE, JSON.stringify(feedbacks, null, 2));
};

// 读取用户数据
const readUsers = async () => {
  const data = await fs.readFile(USERS_FILE, 'utf-8');
  return JSON.parse(data);
};

// 写入用户数据
const writeUsers = async (users) => {
  await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2));
};

// Multer 配置 - 处理文件上传
const storage = multer.memoryStorage();
const upload = multer({ 
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type'), false);
    }
  }
});

// 压缩并保存图片
const compressAndSaveImage = async (buffer, originalName) => {
  const ext = path.extname(originalName).toLowerCase() || '.jpg';
  const filename = `${uuidv4()}${ext}`;
  const filePath = path.join(__dirname, 'uploads', filename);
  
  // 压缩图片，最大尺寸 1920x1080，质量 80%
  await sharp(buffer)
    .resize({ width: 1920, height: 1080, fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 80 })
    .toFile(filePath);
  
  return `/uploads/${filename}`;
};

// POST /api/image/feedback - 提交换图反馈
app.post('/api/image/feedback', upload.single('image'), async (req, res) => {
  try {
    const { attractionId, originalUrl, imageUrl, deviceInfo } = req.body;
    const file = req.file;

    if (!attractionId || !originalUrl) {
      return res.status(400).json({ success: false, error: 'attractionId and originalUrl are required' });
    }

    // 验证用户输入的图片
    let newImageUrl = null;
    let validationResult = null;
    let moderationResult = null;

    if (file) {
      // 用户上传本地图片
      validationResult = validateImage(file.buffer, file.mimetype);
      if (!validationResult.valid) {
        return res.status(400).json({ 
          success: false, 
          error: `图片校验失败: ${validationResult.reason}` 
        });
      }
      
      // 内容安全审核
      console.log('🔍 Moderating uploaded image...');
      moderationResult = await contentModeration.moderateImage(file.buffer, 'buffer');
      
      if (moderationResult.suggestion === 'block') {
        console.log(`🚫 Image blocked: ${moderationResult.label} - ${moderationResult.reason}`);
        return res.status(400).json({ 
          success: false, 
          error: '图片包含违规内容，请更换',
          reason: moderationResult.reason,
          label: moderationResult.label
        });
      }
      
      if (moderationResult.suggestion === 'review') {
        console.log(`⚠️ Image needs review: ${moderationResult.label} - ${moderationResult.reason}`);
      }
      
      // 压缩并保存图片
      newImageUrl = await compressAndSaveImage(file.buffer, file.originalname);
      console.log(`📤 Uploaded image saved: ${newImageUrl}`);
    } else if (imageUrl) {
      // 用户提交网络链接
      if (!isValidUrl(imageUrl)) {
        return res.status(400).json({ success: false, error: '无效的图片链接' });
      }
      
      // 内容安全审核（URL方式）
      console.log('🔍 Moderating image URL...');
      moderationResult = await contentModeration.moderateImage(imageUrl, 'url');
      
      if (moderationResult.suggestion === 'block') {
        console.log(`🚫 Image URL blocked: ${moderationResult.label} - ${moderationResult.reason}`);
        return res.status(400).json({ 
          success: false, 
          error: '图片包含违规内容，请更换',
          reason: moderationResult.reason,
          label: moderationResult.label
        });
      }
      
      if (moderationResult.suggestion === 'review') {
        console.log(`⚠️ Image URL needs review: ${moderationResult.label} - ${moderationResult.reason}`);
      }
      
      // 校验网络图片
      try {
        const response = await fetch(imageUrl, {
          headers: {
            'Referer': 'https://www.google.com/',
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
          }
        });
        
        if (!response.ok) {
          return res.status(400).json({ success: false, error: '无法访问该图片链接' });
        }
        
        const contentType = response.headers.get('content-type') || 'image/jpeg';
        const arrayBuffer = await response.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        
        validationResult = validateImage(buffer, contentType);
        if (!validationResult.valid) {
          return res.status(400).json({ 
            success: false, 
            error: `图片校验失败: ${validationResult.reason}` 
          });
        }
        
        newImageUrl = imageUrl;
      } catch (error) {
        return res.status(400).json({ success: false, error: `图片链接校验失败: ${error.message}` });
      }
    } else {
      return res.status(400).json({ success: false, error: '请提供图片文件或图片链接' });
    }

    // 创建反馈记录
    const feedback = {
      id: uuidv4(),
      attractionId,
      originalUrl,
      newImageUrl,
      uploadType: file ? 'upload' : 'url',
      deviceInfo: deviceInfo ? JSON.parse(deviceInfo) : null,
      validation: validationResult,
      moderation: moderationResult ? {
        suggestion: moderationResult.suggestion,
        label: moderationResult.label,
        confidence: moderationResult.confidence,
        reason: moderationResult.reason
      } : null,
      status: moderationResult?.suggestion === 'review' ? 'high_risk' : 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // 保存到文件
    const feedbacks = await readFeedbacks();
    feedbacks.unshift(feedback);
    await writeFeedbacks(feedbacks);

    console.log(`📝 New feedback submitted: ${attractionId} -> ${newImageUrl}`);

    res.json({ 
      success: true, 
      message: '反馈已提交，感谢您的贡献！',
      feedbackId: feedback.id
    });

  } catch (error) {
    console.error('❌ Error in feedback API:', error.message);
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/image/feedback - 获取反馈列表
app.get('/api/image/feedback', async (req, res) => {
  try {
    const { status } = req.query;
    let feedbacks = await readFeedbacks();
    
    if (status) {
      feedbacks = feedbacks.filter(f => f.status === status);
    }
    
    res.json({ success: true, data: feedbacks });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// PUT /api/image/feedback/:id - 更新反馈状态（审核）
app.put('/api/image/feedback/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { action } = req.body;

    if (!['approve', 'reject'].includes(action)) {
      return res.status(400).json({ success: false, error: 'Invalid action' });
    }

    const feedbacks = await readFeedbacks();
    const feedbackIndex = feedbacks.findIndex(f => f.id === id);
    
    if (feedbackIndex === -1) {
      return res.status(404).json({ success: false, error: 'Feedback not found' });
    }

    const feedback = feedbacks[feedbackIndex];
    
    if (action === 'approve') {
      // 采纳反馈
      feedback.status = 'approved';
      
      // 1. 更新景点数据（这里简化处理，实际应更新数据库）
      console.log(`✅ Approved feedback: ${feedback.attractionId} -> ${feedback.newImageUrl}`);
      
      // 2. 清理原图片缓存
      if (redisConnected) {
        try {
          const oldCacheKey = generateCacheKey(feedback.originalUrl);
          await redis.del(oldCacheKey);
          console.log(`🗑️ Deleted cache for old URL: ${feedback.originalUrl}`);
        } catch (error) {
          console.warn('⚠️ Failed to delete old cache:', error.message);
        }
      }
      
      // 3. 将原图片URL加入黑名单
      await addToBlacklist(feedback.originalUrl, 'User reported as incorrect');
      
      // 4. 如果是网络图片，预热新图片缓存
      if (feedback.uploadType === 'url' && redisConnected) {
        try {
          const response = await fetch(feedback.newImageUrl, {
            headers: { 'Referer': 'https://www.google.com/' }
          });
          if (response.ok) {
            const buffer = await response.arrayBuffer();
            const cacheKey = generateCacheKey(feedback.newImageUrl);
            const cacheData = JSON.stringify({
              image: Buffer.from(buffer).toString('base64'),
              contentType: response.headers.get('content-type') || 'image/jpeg',
              timestamp: Date.now()
            });
            await redis.set(cacheKey, cacheData, 'EX', CACHE_TTL_HOURS * 3600);
            console.log(`🔥 Preheated cache for new URL: ${feedback.newImageUrl}`);
          }
        } catch (error) {
          console.warn('⚠️ Failed to preheat new image:', error.message);
        }
      }
      
    } else {
      // 忽略反馈
      feedback.status = 'rejected';
      console.log(`❌ Rejected feedback: ${feedback.id}`);
    }
    
    feedback.updatedAt = new Date().toISOString();
    feedbacks[feedbackIndex] = feedback;
    await writeFeedbacks(feedbacks);

    res.json({ success: true, message: action === 'approve' ? '已采纳并更新' : '已忽略' });

  } catch (error) {
    console.error('❌ Error in feedback update:', error.message);
    res.status(500).json({ success: false, error: error.message });
  }
});

// DELETE /api/image/feedback/:id - 删除反馈
app.delete('/api/image/feedback/:id', async (req, res) => {
  try {
    const { id } = req.params;
    let feedbacks = await readFeedbacks();
    const initialLength = feedbacks.length;
    
    feedbacks = feedbacks.filter(f => f.id !== id);
    
    if (feedbacks.length === initialLength) {
      return res.status(404).json({ success: false, error: 'Feedback not found' });
    }
    
    await writeFeedbacks(feedbacks);
    res.json({ success: true, message: 'Feedback deleted' });
    
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ==================== 原有接口 ====================

app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Tourism Dashboard API is running',
    redisConnected 
  });
});

app.get('/api/proxy-image', async (req, res) => {
  try {
    const { url } = req.query;
    
    if (!url) {
      return res.status(400).json({ error: 'url parameter is required' });
    }

    // 【新增】图片URL可信度校验
    const isTrustedUrl = await validateImageUrl(url);
    if (!isTrustedUrl) {
      console.warn(`[图片校验] 后端拦截不可信图片URL: ${url}`);
      const fallbackPath = path.join(__dirname, 'placeholder', 'default-fallback.svg');
      const fallbackImage = await fs.readFile(fallbackPath);
      res.setHeader('Content-Type', 'image/svg+xml');
      res.setHeader('X-Cache', 'INVALID_URL_BLOCKED');
      return res.send(fallbackImage);
    }

    // 【新增】营销图检测
    const marketingResult = isMarketingImage(url);
    if (marketingResult.isMarketing) {
      console.warn(`[营销图检测] 后端拦截营销图: ${url} - ${marketingResult.reasons.join('; ')}`);
      const fallbackPath = path.join(__dirname, 'placeholder', 'default-fallback.svg');
      const fallbackImage = await fs.readFile(fallbackPath);
      res.setHeader('Content-Type', 'image/svg+xml');
      res.setHeader('X-Cache', 'MARKETING_IMAGE_BLOCKED');
      return res.send(fallbackImage);
    }

    const result = await getImageWithCache(url);
    
    // 添加防盗链相关响应头
    res.setHeader('Content-Type', result.contentType);
    res.setHeader('Cache-Control', `public, max-age=${CACHE_TTL_HOURS * 3600}`);
    res.setHeader('X-Cache', result.fromCache ? 'HIT' : 'MISS');
    if (result.width && result.height) {
      res.setHeader('X-Image-Dimensions', `${result.width}x${result.height}`);
    }
    
    // 允许跨域访问
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Referer');
    
    // 防止图片被其他网站热链接
    res.setHeader('X-Content-Type-Options', 'nosniff');
    
    res.send(result.buffer);
    
  } catch (error) {
    console.error('Error in /api/proxy-image:', error.message);
    try {
      const placeholderPath = path.join(__dirname, 'placeholder', 'default-fallback.svg');
      const placeholder = await fs.readFile(placeholderPath);
      res.setHeader('Content-Type', 'image/svg+xml');
      res.setHeader('X-Cache', 'FALLBACK');
      res.send(placeholder);
    } catch (placeholderError) {
      res.status(500).json({ error: 'Failed to fetch image and placeholder' });
    }
  }
});

app.get('/api/fetch-image', async (req, res) => {
  try {
    const { url } = req.query;
    
    if (!url) {
      return res.status(400).json({ error: 'url parameter is required' });
    }

    const imageUrl = await fetchImageFromPage(url);
    
    res.json({ 
      success: true, 
      imageUrl,
      message: 'Image extracted successfully'
    });
    
  } catch (error) {
    console.error('Error in /api/fetch-image:', error.message);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

app.get('/api/get-image', async (req, res) => {
  try {
    const { name, cityId, attractionId } = req.query;
    
    if (!name && !cityId) {
      return res.status(400).json({ error: 'name or cityId parameter is required' });
    }

    const searchName = name;
    const result = await getImageForCity(searchName, cityId, attractionId);
    
    if (result.url) {
      return res.json({ 
        url: result.url, 
        source: result.source,
        cached: result.cached
      });
    } else {
      const placeholderUrl = `/placeholder/default-place.svg`;
      return res.json({ 
        url: placeholderUrl, 
        source: 'placeholder',
        cached: false
      });
    }
  } catch (error) {
    console.error('Error in /api/get-image:', error);
    const placeholderUrl = `/placeholder/default-place.svg`;
    res.json({ 
      url: placeholderUrl, 
      source: 'placeholder',
      cached: false,
      error: error.message
    });
  }
});

app.get('/api/get-images', async (req, res) => {
  try {
    const { cities } = req.query;
    
    if (!cities) {
      return res.status(400).json({ error: 'cities parameter is required (JSON array)' });
    }

    const cityList = Array.isArray(cities) ? cities : JSON.parse(cities);
    const results = await Promise.all(
      cityList.map(async (city) => {
        const result = await getImageForCity(
          city.name,
          city.cityId,
          city.attractionId
        );
        return {
          ...city,
          url: result.url,
          source: result.source,
          cached: result.cached
        };
      })
    );

    res.json({ results });
  } catch (error) {
    console.error('Error in /api/get-images:', error);
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/cache-status', async (req, res) => {
  try {
    const cached = await getCachedImages();
    
    let redisInfo = null;
    let blacklistCount = 0;
    
    if (redisConnected) {
      try {
        const info = await redis.info('memory');
        const usedMemory = info.split('\n').find(line => line.startsWith('used_memory_human:'));
        const keysCount = await redis.dbsize();
        const blacklistKeys = await redis.keys('img_blacklist:*');
        blacklistCount = blacklistKeys.length;
        
        redisInfo = {
          connected: true,
          usedMemory: usedMemory ? usedMemory.split(':')[1].trim() : 'N/A',
          keysCount: keysCount,
          blacklistCount
        };
      } catch (error) {
        redisInfo = { connected: false, error: error.message };
      }
    } else {
      redisInfo = { connected: false, blacklistCount: 0 };
    }

    // 获取反馈统计
    const feedbacks = await readFeedbacks();
    const pendingCount = feedbacks.filter(f => f.status === 'pending').length;
    const approvedCount = feedbacks.filter(f => f.status === 'approved').length;
    const rejectedCount = feedbacks.filter(f => f.status === 'rejected').length;
    const highRiskCount = feedbacks.filter(f => f.status === 'high_risk').length;

    // 获取内容审核统计
    const moderationStats = await contentModeration.getModerationStats();

    res.json({
      totalCached: cached.length,
      images: cached,
      redis: redisInfo,
      validationConfig: IMAGE_VALIDATION_CONFIG,
      feedbackStats: {
        total: feedbacks.length,
        pending: pendingCount,
        approved: approvedCount,
        rejected: rejectedCount,
        highRisk: highRiskCount
      },
      moderationStats: moderationStats
    });
  } catch (error) {
    console.error('Error in /api/cache-status:', error);
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/clear-cache', async (req, res) => {
  try {
    let redisCleared = 0;
    let blacklistCleared = 0;
    
    if (redisConnected) {
      try {
        const cacheKeys = await redis.keys('img_proxy:*');
        if (cacheKeys.length > 0) {
          await redis.del(cacheKeys);
          redisCleared = cacheKeys.length;
        }
        
        const blacklistKeys = await redis.keys('img_blacklist:*');
        if (blacklistKeys.length > 0) {
          await redis.del(blacklistKeys);
          blacklistCleared = blacklistKeys.length;
        }
      } catch (error) {
        console.warn('⚠️ Failed to clear Redis cache:', error.message);
      }
    }

    const cacheDir = path.join(__dirname, 'cache');
    const files = await fs.readdir(cacheDir);
    const filePromises = files
      .filter(file => !file.startsWith('.'))
      .map(file => fs.unlink(path.join(cacheDir, file)));
    
    await Promise.all(filePromises);
    
    res.json({ 
      message: 'Cache cleared', 
      filesCleared: files.length - 1,
      redisKeysCleared: redisCleared,
      blacklistKeysCleared: blacklistCleared
    });
  } catch (error) {
    console.error('Error clearing cache:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/moderation/logs - 获取内容审核日志
app.get('/api/moderation/logs', async (req, res) => {
  try {
    const { limit = 50 } = req.query;
    const logs = await contentModeration.getRecentLogs(parseInt(limit));
    
    res.json({
      success: true,
      data: logs,
      count: logs.length
    });
  } catch (error) {
    console.error('Error fetching moderation logs:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/moderation/stats - 获取内容审核统计
app.get('/api/moderation/stats', async (req, res) => {
  try {
    const stats = await contentModeration.getModerationStats();
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error fetching moderation stats:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST /api/ai/plan-trip - AI智能行程规划
app.post('/api/ai/plan-trip', async (req, res) => {
  try {
    const { attractions, days, preference } = req.body;
    
    if (!attractions || attractions.length === 0) {
      return res.status(400).json({ success: false, error: '请选择至少一个景点' });
    }
    if (!days || days < 1) {
      return res.status(400).json({ success: false, error: '请输入有效的游玩天数' });
    }

    const systemPrompt = `
你是一个资深的中文导游，擅长为游客规划详细的旅行行程。

请根据用户提供的景点列表、游玩天数和偏好，生成一份详细的JSON格式行程单。

要求：
1. 将行程平均分配到指定的天数内
2. 考虑景点之间的地理位置，优化游玩顺序
3. 每个时间段安排合理的活动
4. 提供交通建议（如地铁、公交、打车）
5. 推荐当地特色美食
6. 输出格式为纯JSON，不要有其他文字

输出格式：
{
  "summary": "简要总结",
  "days": [
    {
      "day": 1,
      "title": "第一天标题",
      "schedule": [
        {
          "time": "09:00-11:00",
          "activity": "景点名称",
          "description": "活动描述",
          "transport": "交通方式",
          "tips": "小贴士"
        }
      ],
      "foodRecommendation": "美食推荐"
    }
  ]
}
`;

    const userPrompt = `
景点列表：${attractions.join('、')}
游玩天数：${days}天
偏好：${preference || '休闲'}

请生成详细的行程规划。
`;

    // 调用通义千问API
    const apiKey = process.env.QWEN_API_KEY || 'your-api-key';
    const apiUrl = 'https://dashscope.aliyuncs.com/api/text/completion';
    
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'qwen-turbo',
        input: {
          messages: [
            { role: 'system', content: systemPrompt.trim() },
            { role: 'user', content: userPrompt.trim() }
          ]
        },
        parameters: {
          temperature: 0.7,
          max_tokens: 4096
        }
      })
    });

    const result = await response.json();
    
    if (result.status_code !== 200) {
      throw new Error(result.message || 'API调用失败');
    }

    const planText = result.output.text.trim();
    
    // 尝试解析JSON
    let planData;
    try {
      planData = JSON.parse(planText);
    } catch {
      // 如果不是JSON格式，尝试提取JSON部分
      const match = planText.match(/\{[\s\S]*\}/);
      if (match) {
        planData = JSON.parse(match[0]);
      } else {
        throw new Error('返回格式不正确');
      }
    }

    res.json({
      success: true,
      data: planData
    });

  } catch (error) {
    console.error('AI行程规划失败:', error);
    
    // 如果API调用失败，返回一个模拟的行程规划
    res.json({
      success: true,
      data: generateMockPlan(req.body.attractions, req.body.days, req.body.preference)
    });
  }
});

// POST /api/ai/chat - AI对话接口（支持流式输出）
app.post('/api/ai/chat', async (req, res) => {
  try {
    const { message, history = [], context = {} } = req.body;
    
    if (!message?.trim()) {
      return res.status(400).json({ success: false, error: '消息不能为空' });
    }

    const { currentCity, selectedAttractions = [] } = context;
    
    // 构建系统提示词
    const systemPrompt = `
你是一个热情友好的中文旅游规划助手，名字叫"旅游小助手"。

你的职责：
1. 理解用户的旅行需求（目的地、天数、人数、偏好等）
2. 根据需求推荐景点和规划行程
3. 用JSON格式输出行程规划，方便前端渲染

输出格式要求：
当用户明确表达了旅行需求（包含地点），你需要生成JSON格式的行程：
\`\`\`json
{
  "summary": "简要总结这段行程的特色",
  "days": [
    {
      "day": 1,
      "title": "第一天主题",
      "schedule": [
        {
          "time": "09:00-11:00",
          "activity": "景点名称",
          "description": "活动描述",
          "transport": "交通方式",
          "tips": "小贴士"
        }
      ],
      "foodRecommendation": "美食推荐"
    }
  ]
}
\`\`\`

如果用户没有明确说要去哪里，你可以：
1. 询问用户想去哪里
2. 或者根据上下文（当前查看的城市 ${currentCity || '未知'}、已选景点 ${selectedAttractions.map(a => a.name).join('、') || '无'}) 给出建议

注意事项：
- 保持对话友好、自然，像朋友聊天一样
- 第一次回答时先友好地打招呼并询问更多信息
- 不要一次性给出太多信息，保持交互节奏
- 如果发现用户需求不明确，要主动追问
`;

    // 构建对话历史
    const messages = [
      { role: 'system', content: systemPrompt },
      ...history.slice(-6), // 只保留最近6条历史记录
      { role: 'user', content: message }
    ];

    // 调用通义千问API（支持流式输出）
    const apiKey = process.env.QWEN_API_KEY || 'your-api-key';
    const apiUrl = 'https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation';

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: 'qwen-turbo',
          input: {
            messages
          },
          parameters: {
            temperature: 0.8,
            max_tokens: 2048,
            stream: true // 开启流式输出
          }
        })
      });

      if (!response.ok) {
        throw new Error(`API请求失败: ${response.status}`);
      }

      // 检查是否支持流式响应
      const contentType = response.headers.get('content-type');
      const isStreaming = response.body && contentType?.includes('text/event-stream');

      if (isStreaming) {
        // 真正的流式输出：直接转发API的流式响应
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        res.setHeader('Transfer-Encoding', 'chunked');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('X-Accel-Buffering', 'no');

        // 直接将API的流式响应转发给前端
        const reader = response.body?.getReader();
        const decoder = new TextDecoder();

        if (reader) {
          const processStream = async () => {
            try {
              while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value, { stream: true });

                // 解析SSE格式的数据
                const lines = chunk.split('\n');
                for (const line of lines) {
                  if (line.startsWith('data:')) {
                    const data = line.slice(5).trim();
                    if (data && data !== '[DONE]') {
                      try {
                        const parsed = JSON.parse(data);
                        const text = parsed.output?.text || parsed.choices?.[0]?.text || '';
                        if (text) {
                          res.write(text);
                        }
                      } catch (parseError) {
                        // 如果解析失败，直接输出原始数据
                        res.write(data);
                      }
                    }
                  }
                }
              }
              res.end();
            } catch (streamError) {
              console.error('流式处理错误:', streamError);
              res.end();
            }
          };

          processStream();
        } else {
          throw new Error('无法获取响应流');
        }
      } else {
        // 非流式响应：使用原来的处理方式
        const result = await response.json();
        
        if (result.status_code !== 200) {
          throw new Error(result.message || 'API调用失败');
        }

        const content = result.output?.text || '抱歉，我遇到了一些问题。';

        // 设置流式响应头
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        res.setHeader('Transfer-Encoding', 'chunked');
        res.setHeader('Cache-Control', 'no-cache');
        
        // 模拟流式输出
        const chars = content.split('');
        let index = 0;
        const streamInterval = setInterval(() => {
          if (index < chars.length) {
            res.write(chars[index]);
            index++;
          } else {
            clearInterval(streamInterval);
            res.end();
          }
        }, 30); // 每30ms输出一个字符，模拟打字效果
      }

    } catch (apiError) {
      console.error('API调用失败，降级到模拟回复:', apiError);
      
      // 降级：使用模拟回复
      const mockResponse = generateMockChatResponse(message, currentCity, selectedAttractions);
      
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.setHeader('Transfer-Encoding', 'chunked');
      res.setHeader('Cache-Control', 'no-cache');
      
      const chars = mockResponse.split('');
      let index = 0;
      const streamInterval = setInterval(() => {
        if (index < chars.length) {
          res.write(chars[index]);
          index++;
        } else {
          clearInterval(streamInterval);
          res.end();
        }
      }, 30);
    }

  } catch (error) {
    console.error('AI对话失败:', error);
    res.status(500).json({ 
      success: false, 
      error: '服务器错误',
      message: '抱歉，服务暂时不可用，请稍后再试。'
    });
  }
});

// 生成模拟对话回复
function generateMockChatResponse(message, currentCity, selectedAttractions) {
  const lowerMsg = message.toLowerCase();
  
  // 如果用户表达了旅行需求
  if (lowerMsg.includes('去') && (lowerMsg.includes('玩') || lowerMsg.includes('旅游') || lowerMsg.includes('天'))) {
    const cityMatch = message.match(/去([^\s玩旅游天带]+)玩|去([^\s玩旅游天带]+)/);
    const daysMatch = message.match(/(\d+)天/);
    const city = cityMatch ? (cityMatch[1] || cityMatch[2]) : currentCity;
    const days = daysMatch ? parseInt(daysMatch[1]) : 2;
    
    const plan = generateMockPlan(
      selectedAttractions.length > 0 ? selectedAttractions.map(a => a.name) : [city || '热门景点'],
      days,
      message.includes('亲子') ? '亲子游' : 
      message.includes('累') || message.includes('休闲') ? '休闲' : '常规'
    );
    
    return `好的！${city ? `去${city}` : '这里'}玩${days}天，听起来很棒！🎉

我已经为你规划好了行程，快来看看吧：

${JSON.stringify(plan, null, 2)}

希望这个行程适合你！如果需要调整，随时告诉我~ 😊`;
  }
  
  // 如果用户提到当前选中的景点
  if (lowerMsg.includes('这几个') || lowerMsg.includes('就这') || lowerMsg.includes('当前')) {
    if (selectedAttractions.length > 0) {
      const plan = generateMockPlan(
        selectedAttractions.map(a => a.name),
        2,
        '休闲'
      );
      
      return `太好了！就玩${selectedAttractions.map(a => a.name).join('、')}这几个地方对吧？🤩

让我帮你规划一下：

${JSON.stringify(plan, null, 2)}

这个安排怎么样？如果时间或节奏不合适，告诉我，我可以调整！`;
    } else {
      return `好的，你是想根据当前选择的景点来规划吗？不过我看到目前还没有选中任何景点哦。

你可以：
1. 先在地图上点击城市和景点进行选择
2. 或者直接告诉我你想去哪里玩 😊`;
    }
  }
  
  // 默认回复
  return `明白了！${message}

为了给你更好的旅行建议，我想多了解一些信息：

• 你想去哪个城市或地区？
• 计划玩几天？
• 有几个人一起出行？
• 有什么特别的偏好吗？比如亲子游、美食之旅、还是想轻松休闲一点？

告诉我这些，我就能帮你量身定制一个完美的行程啦！🌟`;
}

// 生成模拟行程规划（当API不可用时）
function generateMockPlan(attractions, days, preference) {
  const dayPlans = [];
  const plans = [
    { time: '09:00-11:00', activity: '景点游玩', description: '参观主要景点', transport: '地铁/打车', tips: '建议提前预约门票' },
    { time: '11:30-13:30', activity: '午餐', description: '品尝当地美食', transport: '步行', tips: '推荐尝试特色餐厅' },
    { time: '14:00-16:00', activity: '景点游玩', description: '继续参观', transport: '地铁/公交', tips: '注意防晒' },
    { time: '16:30-18:30', activity: '休闲活动', description: '购物或休息', transport: '步行', tips: '可以购买纪念品' },
    { time: '19:00-21:00', activity: '晚餐', description: '享用晚餐', transport: '步行/打车', tips: '体验当地夜市' }
  ];

  for (let i = 1; i <= days; i++) {
    dayPlans.push({
      day: i,
      title: `第${i}天：${attractions[i - 1] || '自由活动'}`,
      schedule: plans.slice(0, 3 + Math.floor(Math.random() * 3)),
      foodRecommendation: '推荐当地特色美食：火锅、小吃等'
    });
  }

  return {
    summary: `为您规划了${days}天的${preference || '休闲'}之旅，涵盖${attractions.join('、')}等景点`,
    days: dayPlans
  };
}

// 优雅关闭
process.on('SIGINT', async () => {
  console.log('\n👋 Shutting down gracefully...');
  await redis.quit();
  process.exit(0);
});

app.listen(PORT, async () => {
  console.log(`🚀 Tourism Dashboard API is running on http://localhost:${PORT}`);
  console.log(`📁 Cache directory: ${path.join(__dirname, 'cache')}`);
  console.log(`🖼️  Placeholder directory: ${path.join(__dirname, 'placeholder')}`);
  console.log(`📤 Uploads directory: ${path.join(__dirname, 'uploads')}`);
  console.log(`🔄 Redis cache TTL: ${CACHE_TTL_HOURS} hours`);
  console.log(`🚫 Blacklist TTL: ${BLACKLIST_TTL_HOURS} hours`);
  console.log(`✅ Image validation: min ${IMAGE_VALIDATION_CONFIG.minWidth}x${IMAGE_VALIDATION_CONFIG.minHeight}, min ${IMAGE_VALIDATION_CONFIG.minSizeKB}KB`);
  console.log(`🔧 Admin panel: http://localhost:${PORT}/admin/`);
  
  try {
    await redis.connect();
    console.log(`✅ Redis connection initialized`);
  } catch (error) {
    console.warn(`⚠️ Redis not available, running without cache: ${error.message}`);
  }
});