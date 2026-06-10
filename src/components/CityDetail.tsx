import { City, Attraction } from '../types';
import { useState, useEffect } from 'react';
import { getFallbackImages } from '../utils/fallbackImages';
import { 
  validateImageAttractionMatch, 
  isDomainTrusted, 
  isDomainUntrusted 
} from '../utils/imageValidator';
import { 
  analyzeImageUrl, 
  generateSearchKeyword, 
  generateUnsplashUrl
} from '../utils/marketingImageDetector';
import { validateImageForAttraction } from '../utils/cityValidator';
import { getOptimizedImageUrl } from '../utils/imageOptimizer';
import { checkImageAgainstBlacklist } from '../utils/landmarkBlacklist';

interface CityDetailProps {
  city: City | null;
  onClose: () => void;
  onAttractionsChange?: (attractions: string[]) => void;
}

const API_BASE_URL = 'http://localhost:3001';

// 换图反馈弹窗组件
function FeedbackModal({ attraction, onClose }: { attraction: Attraction; onClose: () => void }) {
  const [activeTab, setActiveTab] = useState<'url' | 'upload'>('url');
  const [imageUrl, setImageUrl] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error'>('success');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onload = (event) => {
        setPreviewUrl(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setMessage('');

    try {
      const formData = new FormData();
      formData.append('attractionId', attraction.id);
      formData.append('originalUrl', attraction.imageUrl);
      
      if (activeTab === 'url') {
        if (!imageUrl.trim()) {
          setMessage('请输入图片链接');
          setMessageType('error');
          setIsSubmitting(false);
          return;
        }
        formData.append('imageUrl', imageUrl);
      } else {
        if (!selectedFile) {
          setMessage('请选择图片文件');
          setMessageType('error');
          setIsSubmitting(false);
          return;
        }
        formData.append('image', selectedFile);
      }

      const response = await fetch(`${API_BASE_URL}/api/image/feedback`, {
        method: 'POST',
        body: formData
      });

      const result = await response.json();
      
      if (result.success) {
        setMessage(result.message);
        setMessageType('success');
        setTimeout(() => {
          onClose();
        }, 2000);
      } else {
        setMessage(result.error);
        setMessageType('error');
      }
    } catch (error) {
      setMessage('提交失败，请稍后重试');
      setMessageType('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{
      position: 'fixed',
      top: '0',
      left: '0',
      right: '0',
      bottom: '0',
      backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 2000
    }} onClick={onClose}>
      <div style={{
        width: '90%',
        maxWidth: '450px',
        backgroundColor: 'white',
        borderRadius: '12px',
        overflow: 'hidden',
        animation: 'slideUp 0.3s ease'
      }} onClick={(e) => e.stopPropagation()}>
        <div style={{
          padding: '20px 24px',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <h3 style={{ margin: '0 0 5px 0', fontSize: '18px' }}>🖼️ 报告错误图片</h3>
            <p style={{ margin: '0', fontSize: '13px', opacity: 0.9 }}>景点: {attraction.name}</p>
          </div>
          <button onClick={onClose} style={{
            backgroundColor: 'rgba(255,255,255,0.2)',
            border: 'none',
            color: 'white',
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            fontSize: '18px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>×</button>
        </div>

        <div style={{ padding: '24px' }}>
          <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
            <button
              onClick={() => { setActiveTab('url'); setPreviewUrl(''); }}
              style={{
                flex: 1,
                padding: '10px',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 500,
                backgroundColor: activeTab === 'url' ? '#667eea' : '#f5f5f5',
                color: activeTab === 'url' ? 'white' : '#666',
                transition: 'all 0.2s'
              }}
            >粘贴链接</button>
            <button
              onClick={() => { setActiveTab('upload'); setPreviewUrl(''); }}
              style={{
                flex: 1,
                padding: '10px',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: 500,
                backgroundColor: activeTab === 'upload' ? '#667eea' : '#f5f5f5',
                color: activeTab === 'upload' ? 'white' : '#666',
                transition: 'all 0.2s'
              }}
            >本地上传</button>
          </div>

          {activeTab === 'url' ? (
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: '#333' }}>
                图片链接
              </label>
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="请输入正确的景点图片链接..."
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '1px solid #e8e8e8',
                  borderRadius: '8px',
                  fontSize: '14px',
                  outline: 'none',
                  transition: 'border-color 0.2s',
                  boxSizing: 'border-box'
                }}
                onFocus={(e) => e.target.style.borderColor = '#667eea'}
                onBlur={(e) => e.target.style.borderColor = '#e8e8e8'}
              />
            </div>
          ) : (
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: '#333' }}>
                选择图片
              </label>
              <label style={{
                display: 'block',
                border: '2px dashed #e8e8e8',
                borderRadius: '8px',
                padding: '30px',
                textAlign: 'center',
                cursor: 'pointer',
                transition: 'border-color 0.2s',
                backgroundColor: '#fafafa'
              }} onMouseEnter={(e) => e.currentTarget.style.borderColor = '#667eea'} onMouseLeave={(e) => e.currentTarget.style.borderColor = '#e8e8e8'}>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                />
                {selectedFile ? (
                  <div>
                    <div style={{ fontSize: '24px', marginBottom: '8px' }}>📷</div>
                    <div style={{ fontSize: '14px', color: '#666' }}>{selectedFile.name}</div>
                  </div>
                ) : (
                  <div>
                    <div style={{ fontSize: '32px', marginBottom: '10px' }}>📁</div>
                    <div style={{ fontSize: '14px', color: '#666' }}>点击或拖拽上传图片</div>
                    <div style={{ fontSize: '12px', color: '#999', marginTop: '5px' }}>支持 JPG、PNG、WebP 格式</div>
                  </div>
                )}
              </label>
            </div>
          )}

          {previewUrl && (
            <div style={{ marginTop: '20px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', color: '#333' }}>
                预览
              </label>
              <div style={{
                width: '100%',
                height: '150px',
                borderRadius: '8px',
                overflow: 'hidden',
                backgroundColor: '#f5f5f5'
              }}>
                <img src={previewUrl} alt="预览" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
            </div>
          )}

          {message && (
            <div style={{
              marginTop: '15px',
              padding: '12px',
              borderRadius: '8px',
              fontSize: '14px',
              backgroundColor: messageType === 'success' ? '#e8f5e9' : '#ffebee',
              color: messageType === 'success' ? '#2ecc71' : '#e74c3c',
              textAlign: 'center'
            }}>
              {message}
            </div>
          )}

          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            style={{
              width: '100%',
              marginTop: '20px',
              padding: '14px',
              backgroundColor: '#667eea',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: 500,
              cursor: isSubmitting ? 'not-allowed' : 'pointer',
              opacity: isSubmitting ? 0.7 : 1,
              transition: 'opacity 0.2s'
            }}
          >
            {isSubmitting ? '提交中...' : '提交反馈'}
          </button>

          <p style={{
            marginTop: '15px',
            fontSize: '12px',
            color: '#999',
            textAlign: 'center'
          }}>
            感谢您的贡献！您的反馈将帮助我们改进景点图片质量 🎉
          </p>
        </div>
      </div>
    </div>
  );
}

function AttractionCard({ attraction, city }: { attraction: Attraction; city: City | null }) {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [useFallback, setUseFallback] = useState(false);
  const [useLocalFallback, setUseLocalFallback] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [fallbackIndex, setFallbackIndex] = useState(-1);
  const [useDynamicSearch, setUseDynamicSearch] = useState(false);

  // 【数据校验】确保attraction数据完整
  if (!attraction || !attraction.id || !attraction.name) {
    console.error('[数据异常] AttractionCard收到无效数据:', attraction);
    return (
      <div style={{
        padding: '16px',
        backgroundColor: '#fff2f0',
        border: '1px solid #ffccc7',
        borderRadius: '8px',
        marginBottom: '16px',
        textAlign: 'center',
        color: '#d93026'
      }}>
        ⚠️ 数据异常：景点信息不完整
      </div>
    );
  }

  const officialImageUrl = attraction.imageUrl;
  const fallbackImages = getFallbackImages(attraction.id);
  
  const getProxyUrl = (targetUrl: string) => {
    return `${API_BASE_URL}/api/proxy-image?url=${encodeURIComponent(targetUrl)}`;
  };

  const getDynamicSearchUrl = () => {
    // 【第一层防护】使用精准搜索关键词生成器
    // 强制传入city信息，确保生成"城市+景点+类型"的组合关键词
    const keyword = generateSearchKeyword(attraction.name, city?.name);
    console.log(`[精准搜索] 景点 "${attraction.name}" 城市 "${city?.name}" 生成的关键词: ${keyword}`);
    return generateUnsplashUrl(keyword);
  };

  // 【防错位校验】检测图片链接与标题是否相关
  const validateContentMatch = (): { valid: boolean; reason: string } => {
    if (!city) {
      return { valid: true, reason: 'city参数未提供，跳过校验' };
    }
    
    const urlLower = officialImageUrl.toLowerCase();
    const titleLower = attraction.name.toLowerCase();
    
    // 定义城市关键词映射（用于检测错位）
    const cityKeywords: Record<string, string[]> = {
      '北京': ['beijing', 'bj', 'peking', '故宫', '长城', '天坛', '颐和园'],
      '天津': ['tianjin', 'tj', '天津之眼', '五大道'],
      '上海': ['shanghai', 'sh', '浦东', '外滩', '东方明珠'],
      '重庆': ['chongqing', 'cq', '山城', '洪崖洞'],
      '西安': ['xian', 'xa', '兵马俑', '大雁塔', '城墙'],
      '成都': ['chengdu', 'cd', '熊猫', '宽窄巷子', '锦里'],
      '杭州': ['hangzhou', 'hz', '西湖', '灵隐', '千岛湖'],
      '桂林': ['guilin', 'gl', '漓江', '象鼻山']
    };
    
    // 获取当前城市的关键词
    const currentCityKeywords = cityKeywords[city.name] || [];
    
    // 检查图片URL是否包含其他城市的关键词
    for (const [otherCity, keywords] of Object.entries(cityKeywords)) {
      if (otherCity !== city.name) {
        for (const keyword of keywords) {
          if (urlLower.includes(keyword.toLowerCase())) {
            const reason = `图片URL包含其他城市"${otherCity}"的关键词"${keyword}"，但当前景点是${city.name}的"${attraction.name}"`;
            // 开发环境下报红错
            if (process.env.NODE_ENV === 'development') {
              console.error(`%c[防错位校验] ❌ ${reason}`, 'color: #d93026; font-weight: bold; background-color: #fff2f0; padding: 4px 8px; border-radius: 4px;');
            }
            return { valid: false, reason };
          }
        }
      }
    }
    
    // 检查图片URL是否至少包含当前城市或景点的关键词
    const hasValidKeyword = currentCityKeywords.some(kw => urlLower.includes(kw.toLowerCase())) ||
                           titleLower.split('').some(char => urlLower.includes(char));
    
    if (!hasValidKeyword) {
      const reason = `图片URL未包含当前城市"${city.name}"或景点"${attraction.name}"的关键词`;
      if (process.env.NODE_ENV === 'development') {
        console.warn(`%c[防错位校验] ⚠️ ${reason}`, 'color: #fa8c16; font-weight: bold;');
      }
    }
    
    return { valid: true, reason: '校验通过' };
  };

  // 图片校验逻辑
  const validateCurrentImage = () => {
    // 【新增】防错位校验 - 在开发环境下检测图文是否匹配
    const contentMatch = validateContentMatch();
    if (!contentMatch.valid) {
      // 在开发环境下强制显示数据异常占位符
      if (process.env.NODE_ENV === 'development') {
        console.error(`%c[数据异常] 🚫 景点"${attraction.name}"存在图文错位问题: ${contentMatch.reason}`, 
          'color: #d93026; font-weight: bold; font-size: 14px; background-color: #fff2f0; padding: 8px; border-radius: 4px;');
        // 触发兜底逻辑
        return false;
      }
    }
    
    // 检查图片URL域名是否可信
    if (!isDomainTrusted(officialImageUrl) || isDomainUntrusted(officialImageUrl)) {
      console.warn(`[图片校验] 景点 "${attraction.name}" 的图片域名不可信: ${officialImageUrl}`);
      return false;
    }
    
    // 检查图片是否与景点匹配
    const validation = validateImageAttractionMatch(
      officialImageUrl,
      attraction.name,
      attraction.id,
      attraction.name
    );
    
    if (!validation.valid) {
      console.warn(`[图片校验] 景点 "${attraction.name}" 的图片校验失败: ${validation.reason}`);
      return false;
    }
    
    // 【新增】检查是否为营销图
    const marketingAnalysis = analyzeImageUrl(officialImageUrl);
    if (marketingAnalysis.isMarketingImage) {
      console.warn(`[营销图检测] 景点 "${attraction.name}" 的图片判定为营销图 (置信度: ${marketingAnalysis.confidence}%): ${marketingAnalysis.reason}`);
      return false;
    }
    
    // 【新增】城市关键词校验 - 防止图文不符
    const cityValidation = validateImageForAttraction(
      officialImageUrl,
      attraction.name,
      attraction.id
    );
    
    if (!cityValidation.valid) {
      console.warn(`[城市校验] 景点 "${attraction.name}" 的图片城市校验失败: ${cityValidation.reason}`);
      return false;
    }
    
    // 【第二层防护】黑名单检查 - 检查图片URL是否包含其他城市地标
    const blacklistCheck = checkImageAgainstBlacklist(
      officialImageUrl,
      attraction.name,
      city?.name || ''
    );
    
    if (blacklistCheck.blocked) {
      console.warn(`[黑名单检查] 🚫 景点 "${attraction.name}" 的图片被拦截: ${blacklistCheck.reason}`);
      return false;
    }
    
    return true;
  };

  const getCurrentImageUrl = () => {
    // 压缩宽度设置为400px，适合移动端展示
    const COMPRESS_WIDTH = 400;
    
    // 【第三层防护】强制兜底：如果useLocalFallback为true，使用本地默认图
    if (useLocalFallback) {
      // 优先使用src/assets中的默认图
      return '/fallback-scenic.svg';
    }
    if (useDynamicSearch) {
      return getDynamicSearchUrl();
    }
    if (fallbackIndex >= 0 && fallbackIndex < fallbackImages.length) {
      // 校验备用图是否可信
      const fallbackUrl = fallbackImages[fallbackIndex];
      
      // 检查域名是否可信
      if (!isDomainTrusted(fallbackUrl) && !fallbackUrl.includes('unsplash') && !fallbackUrl.includes('wikimedia')) {
        console.warn(`[图片校验] 备用图域名不可信: ${fallbackUrl}`);
        return getDynamicSearchUrl();
      }
      
      // 【新增】检查备用图的城市关键词
      const cityValidation = validateImageForAttraction(
        fallbackUrl,
        attraction.name,
        attraction.id
      );
      if (!cityValidation.valid) {
        console.warn(`[城市校验] 备用图城市校验失败: ${fallbackUrl} - ${cityValidation.reason}`);
        // 跳过这张备用图，尝试下一张或使用动态搜索
        if (fallbackIndex < fallbackImages.length - 1) {
          setFallbackIndex(prev => prev + 1);
          return getProxyUrl(fallbackImages[fallbackIndex + 1]);
        } else {
          setUseDynamicSearch(true);
          return getDynamicSearchUrl();
        }
      }
      
      // 应用图片压缩优化
      return getOptimizedImageUrl(getProxyUrl(fallbackUrl), COMPRESS_WIDTH);
    }
    if (useFallback) {
      return `https://picsum.photos/seed/${attraction.id}/800/600`;
    }
    
    // 检查原图是否可信
    if (!validateCurrentImage()) {
      // 如果不通过，尝试使用备用图
      if (fallbackImages.length > 0) {
        setFallbackIndex(0);
        return getOptimizedImageUrl(getProxyUrl(fallbackImages[0]), COMPRESS_WIDTH);
      } else {
        // 使用Unsplash搜索
        setUseDynamicSearch(true);
        return getDynamicSearchUrl();
      }
    }
    
    // 应用图片压缩优化
    return getOptimizedImageUrl(getProxyUrl(officialImageUrl), COMPRESS_WIDTH);
  };

  useEffect(() => {
    setIsLoading(true);
    setHasError(false);
    setUseFallback(false);
    setUseLocalFallback(false);
    setFallbackIndex(-1);
    setUseDynamicSearch(false);
  }, [attraction.id]);

  const handleImageLoad = () => {
    setIsLoading(false);
    setHasError(false);
  };

  const handleImageError = () => {
    console.warn(`[图片加载失败] 景点 "${attraction.name}" - 当前fallbackIndex: ${fallbackIndex}`);
    
    setIsLoading(false);
    setHasError(true);
    
    if (fallbackIndex < fallbackImages.length - 1) {
      // 【第三层防护 - 第一步】尝试备用图库中的下一张图
      console.log(`[图片兜底] 尝试备用图 ${fallbackIndex + 2}/${fallbackImages.length}`);
      setFallbackIndex(prev => prev + 1);
      setIsLoading(true);
      setHasError(false);
    } else if (!useDynamicSearch) {
      // 【第三层防护 - 第二步】尝试动态搜索 Unsplash（使用精准关键词）
      console.log(`[图片兜底] 尝试Unsplash动态搜索（精准关键词）`);
      setUseDynamicSearch(true);
      setIsLoading(true);
      setHasError(false);
    } else if (!useFallback) {
      // 【第三层防护 - 第三步】尝试随机图片（使用景点ID作为种子）
      console.log(`[图片兜底] 尝试picsum随机图片`);
      setUseFallback(true);
      setIsLoading(true);
      setHasError(false);
    } else {
      // 【第三层防护 - 最终兜底】使用本地默认图
      console.log(`[图片兜底] ⚠️ 所有图片加载失败，使用本地高质量兜底图: /fallback-scenic.svg`);
      setUseLocalFallback(true);
    }
  };

  return (
    <div
      style={{
        marginBottom: '24px',
        padding: '16px',
        border: '1px solid #e8e8e8',
        borderRadius: '8px',
        backgroundColor: '#fafafa'
      }}
    >
      <h4 style={{ margin: '0 0 12px 0', fontSize: '18px', color: '#333' }}>
        {attraction.name}
      </h4>
      
      <div style={{ position: 'relative', height: '200px', width: '100%', aspectRatio: '4/3', borderRadius: '4px', overflow: 'hidden', marginBottom: '12px', backgroundColor: '#f5f5f5' }}>
        {isLoading && (
          <div style={{
            position: 'absolute',
            top: '0',
            left: '0',
            right: '0',
            bottom: '0',
            backgroundColor: '#f5f5f5',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2
          }}>
            <div style={{
              width: '40px',
              height: '40px',
              border: '4px solid #1890ff',
              borderTopColor: 'transparent',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite'
            }} />
          </div>
        )}
        {hasError && !isLoading && (
          <div style={{
            position: 'absolute',
            top: '0',
            left: '0',
            right: '0',
            bottom: '0',
            backgroundColor: '#f5f5f5',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2,
            color: '#999'
          }}>
            <div style={{ fontSize: '36px', marginBottom: '8px', opacity: 0.6 }}>🖼️</div>
            <div style={{ fontSize: '14px' }}>图片加载失败</div>
          </div>
        )}
        <img
          src={getCurrentImageUrl()}
          alt={attraction.name}
          onLoad={handleImageLoad}
          onError={handleImageError}
          loading="lazy"
          referrerPolicy="no-referrer"
          crossOrigin="anonymous"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            borderRadius: '4px',
            opacity: isLoading ? 0 : 1,
            transition: 'opacity 0.3s ease-in-out',
            position: 'relative',
            zIndex: 1
          }}
        />
        
        {/* 换图按钮 - 只在图片正常加载时显示 */}
        {!useLocalFallback && (
          <button
            onClick={() => setShowModal(true)}
            style={{
              position: 'absolute',
              bottom: '10px',
              right: '10px',
              backgroundColor: 'rgba(0,0,0,0.5)',
              color: 'white',
              border: 'none',
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              cursor: 'pointer',
              fontSize: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'background-color 0.2s',
              zIndex: 3
            }}
            title="报告错误图片"
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.7)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.5)'}
          >
            ✏️
          </button>
        )}
      </div>
      
      <p style={{ margin: '0 0 12px 0', fontSize: '14px', color: '#666', lineHeight: '1.6' }}>
        {attraction.description}
      </p>
      <div style={{
        padding: '12px',
        backgroundColor: '#e6f7ff',
        borderLeft: '3px solid #1890ff',
        borderRadius: '4px'
      }}>
        <strong style={{ color: '#1890ff', fontSize: '14px' }}>打卡攻略：</strong>
        <p style={{ margin: '8px 0 0 0', fontSize: '13px', color: '#666', lineHeight: '1.6' }}>
          {attraction.checkInGuide}
        </p>
      </div>

      {/* 换图弹窗 */}
      {showModal && (
        <FeedbackModal
          attraction={attraction}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}

function CityDetail({ city, onClose, onAttractionsChange }: CityDetailProps) {
  const [selectedAttractions, setSelectedAttractions] = useState<string[]>([]);

  useEffect(() => {
    setSelectedAttractions([]);
  }, [city]);

  if (!city) return null;

  const toggleAttraction = (name: string) => {
    const newSelection = selectedAttractions.includes(name)
      ? selectedAttractions.filter(n => n !== name)
      : [...selectedAttractions, name];
    
    setSelectedAttractions(newSelection);
    onAttractionsChange?.(newSelection);
  };

  return (
    <>
      <div style={{
        position: 'fixed',
        top: '0',
        right: '0',
        width: '450px',
        height: '100vh',
        backgroundColor: 'white',
        boxShadow: '-2px 0 10px rgba(0,0,0,0.1)',
        zIndex: 1000,
        overflow: 'auto',
        padding: '24px'
      }}>
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            backgroundColor: 'transparent',
            border: 'none',
            fontSize: '24px',
            cursor: 'pointer',
            color: '#666'
          }}
        >
          ×
        </button>

        <h2 style={{ marginTop: '0', marginBottom: '8px', fontSize: '28px', color: '#333' }}>
          {city.name}
        </h2>
        <p style={{ color: '#666', marginBottom: '24px' }}>
          年游客量: {(city.touristCount / 10000).toFixed(0)}万人次
        </p>

        {city.description && (
          <div style={{ marginBottom: '20px' }}>
            <h3 style={{ fontSize: '16px', marginBottom: '8px', color: '#333' }}>
              城市介绍
            </h3>
            <p style={{ fontSize: '14px', color: '#666', lineHeight: '1.6' }}>
              {city.description}
            </p>
          </div>
        )}

        {city.bestTime && (
          <div style={{ marginBottom: '20px' }}>
            <h3 style={{ fontSize: '16px', marginBottom: '8px', color: '#333' }}>
              最佳旅游时间
            </h3>
            <p style={{ fontSize: '14px', color: '#666' }}>
              {city.bestTime}
            </p>
          </div>
        )}

        {city.transportation && (
          <div style={{ marginBottom: '24px' }}>
            <h3 style={{ fontSize: '16px', marginBottom: '8px', color: '#333' }}>
              交通情况
            </h3>
            <p style={{ fontSize: '14px', color: '#666' }}>
              {city.transportation}
            </p>
          </div>
        )}

        {selectedAttractions.length > 0 && (
          <div style={{
            marginBottom: '24px',
            padding: '16px',
            backgroundColor: '#e6f7ff',
            border: '1px solid #91d5ff',
            borderRadius: '8px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <span style={{ color: '#1890ff', fontSize: '14px', fontWeight: 'bold' }}>
                已选景点 ({selectedAttractions.length}个)
              </span>
              <span style={{ color: '#666', fontSize: '12px' }}>
                💡 点击右下角AI助手规划行程
              </span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {selectedAttractions.map((name, index) => (
                <span key={index} style={{
                  backgroundColor: '#fff',
                  color: '#1890ff',
                  padding: '4px 12px',
                  borderRadius: '16px',
                  fontSize: '12px',
                  border: '1px solid #91d5ff'
                }}>
                  {name}
                  <button
                    onClick={() => toggleAttraction(name)}
                    style={{
                      marginLeft: '4px',
                      backgroundColor: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      color: '#1890ff',
                      fontSize: '14px',
                      lineHeight: 1
                    }}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}

        <h3 style={{ fontSize: '20px', marginBottom: '16px', color: '#1890ff' }}>
          热门景点
        </h3>

        {city.attractions.map((attraction) => (
          <div key={attraction.id} style={{ marginBottom: '8px' }}>
            <div
              onClick={() => toggleAttraction(attraction.name)}
              style={{
                cursor: 'pointer',
                display: 'inline-block',
                marginBottom: '8px',
                padding: '4px 12px',
                backgroundColor: selectedAttractions.includes(attraction.name) ? '#1890ff' : '#f5f5f5',
                color: selectedAttractions.includes(attraction.name) ? 'white' : '#666',
                borderRadius: '16px',
                fontSize: '12px',
                border: '1px solid',
                borderColor: selectedAttractions.includes(attraction.name) ? '#1890ff' : '#d9d9d9'
              }}
            >
              {selectedAttractions.includes(attraction.name) ? '✓ 已选' : '点击选择'}
            </div>
            <AttractionCard
              attraction={attraction}
              city={city}
            />
          </div>
        ))}
      </div>
    </>
  );
}

export default CityDetail;