// 营销图检测工具
// 用于识别和过滤包含价格标签、促销文字的商业营销图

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

export interface ImageAnalysisResult {
  isMarketingImage: boolean;
  reason: string;
  confidence: number; // 0-100
}

// 检查URL是否包含广告关键词
export const checkUrlForAdKeywords = (url: string): boolean => {
  const lowerUrl = url.toLowerCase();
  return AD_KEYWORDS_IN_URL.some(keyword => lowerUrl.includes(keyword));
};

// 检查图片尺寸比例是否可疑
export const checkAspectRatio = (width: number, height: number): boolean => {
  if (!width || !height) return false;
  
  const ratio = width / height;
  
  return SUSPICIOUS_ASPECT_RATIOS.some(range => 
    ratio >= range.min && ratio <= range.max
  );
};

// 检查图片尺寸是否过小（可能是小图标）
export const isTooSmall = (width: number, height: number, minSize: number = 200): boolean => {
  return width < minSize || height < minSize;
};

// 检查图片大小是否过小（可能是占位图）
export const isFileTooSmall = (sizeKB: number, minKB: number = 5): boolean => {
  return sizeKB < minKB;
};

// 分析图片URL是否可能是营销图
export const analyzeImageUrl = (url: string): ImageAnalysisResult => {
  const result: ImageAnalysisResult = {
    isMarketingImage: false,
    reason: '',
    confidence: 0
  };
  
  let confidence = 0;
  
  // 检查URL中的广告关键词
  if (checkUrlForAdKeywords(url)) {
    result.reason += 'URL包含广告关键词; ';
    confidence += 40;
  }
  
  // 检查URL中是否包含价格关键词
  const lowerUrl = url.toLowerCase();
  const hasPriceKeyword = PRICE_KEYWORDS.some(keyword => 
    lowerUrl.includes(keyword.toLowerCase())
  );
  
  if (hasPriceKeyword) {
    result.reason += 'URL包含价格关键词; ';
    confidence += 30;
  }
  
  // 检查是否是常见的广告图尺寸
  const sizeMatch = url.match(/(\d+)x(\d+)/);
  if (sizeMatch) {
    const width = parseInt(sizeMatch[1]);
    const height = parseInt(sizeMatch[2]);
    
    if (checkAspectRatio(width, height)) {
      result.reason += `可疑的图片比例 ${width}x${height}; `;
      confidence += 30;
    }
  }
  
  result.confidence = Math.min(confidence, 100);
  result.isMarketingImage = confidence >= 50;
  
  if (result.isMarketingImage) {
    console.warn(`[营销图检测] 判定为营销图 (置信度: ${confidence}%): ${url} - ${result.reason}`);
  }
  
  return result;
};

// 生成替代图片搜索关键词
export const generateSearchKeyword = (attractionName: string, cityName?: string): string => {
  const name = attractionName;
  
  // 【第一层防护】精准关键词映射表 - 包含城市+景点+类型
  // 格式：景点名 -> [中英文混合关键词列表，优先精准匹配]
  const keywordMap: Record<string, string[]> = {
    // 成都景点
    '大熊猫基地': ['成都大熊猫基地 真实场景', 'chengdu research base panda', '成都熊猫 萌态'],
    '宽窄巷子': ['成都宽窄巷子 古建筑街道', 'kuanzhai alley chengdu historic', '成都宽窄巷子 传统文化'],
    '锦里': ['成都锦里古街 夜景', 'jinli ancient street chengdu', '成都锦里 民俗风情'],
    '武侯祠': ['成都武侯祠 三国文化', 'wuhou temple chengdu history', '成都武侯祠 古建筑'],
    '青城山': ['成都青城山 道教名山', 'qingcheng mountain chengdu daoist', '都江堰青城山 风景'],
    '杜甫草堂': ['成都杜甫草堂 古迹', 'dufu thatched cottage chengdu', '成都草堂 文学圣地'],
    
    // 北京景点
    '故宫博物院': ['beijing forbidden city palace', '故宫 真实建筑全景', '紫禁城 皇家风范'],
    '八达岭长城': ['great wall beijing badaling', '八达岭长城 蜿蜒壮观', '北京长城 雄伟'],
    '颐和园': ['summer palace beijing view', '北京颐和园 昆明湖', '颐和园 古典园林'],
    '天坛': ['temple of heaven beijing', '北京天坛 祈年殿', '天坛 圆形建筑'],
    '鸟巢': ['beijing olympic stadium bird nest', '国家体育场 鸟巢', '北京鸟巢 现代建筑'],
    '北海公园': ['beihai park beijing lake', '北京北海公园 白塔', '北海公园 划船'],
    
    // 上海景点
    '外滩': ['shanghai bund Huangpu River', '上海外滩 万国建筑', '外滩 夜景天际线'],
    '东方明珠': ['shanghai oriental pearl TV tower', '东方明珠塔 陆家嘴', '上海东方明珠 夜景'],
    '豫园': ['yu garden shanghai chinese', '上海豫园 古典园林', '城隍庙豫园 亭台'],
    '南京路': ['nanjing road shanghai shopping', '上海南京路步行街', '繁华商业街'],
    
    // 杭州景点
    '西湖': ['hangzhou west lake scenery', '杭州西湖 断桥残雪', 'west lake scenic sunrise'],
    '灵隐寺': ['lingyin temple hangzhou', '杭州灵隐寺飞来峰', '灵隐寺 古刹香烟'],
    '千岛湖': ['qiandao lake hangzhou', '千岛湖 湖光山色', 'qiandao island scenery'],
    '宋城': ['song dynasty city hangzhou', '杭州宋城 演出', '宋城千古情'],
    '雷峰塔': ['leifeng pagoda hangzhou west lake', '杭州雷峰塔 西湖', '雷峰塔 夕阳'],
    
    // 西安景点
    '兵马俑': ['terracotta army xian warriors', '秦始皇兵马俑 壮观', '西安兵马俑 博物馆'],
    '大雁塔': ['giant wild goose pagoda xian', '西安大雁塔 古塔', '大雁塔 夜景'],
    '华清池': ['huaqing pool xian tang dynasty', '西安华清池 杨贵妃', '华清池 温泉'],
    '钟楼': ['bell tower xian ancient', '西安钟楼 地标', '西安钟楼 鼓楼'],
    '城墙': ['xian city wall bike', '西安城墙 完整', '古城墙 骑行'],
    
    // 广州景点
    '广州塔': ['canton tower guangzhouxiaoman', '广州塔 小蛮腰', 'guangzhou tower night'],
    '白云山': ['white cloud mountain guangzhou', '广州白云山 风景', '白云山 徒步'],
    '陈家祠': ['chen clan ancestral hall guangzhou', '广州陈家祠 祠堂', '陈家祠 雕刻'],
    '沙面': ['shamian island guangzhou colonial', '广州沙面 欧陆风情', '沙面 租界'],
    
    // 其他热门景点
    '黄果树瀑布': ['huangguoshu waterfall guizhou', '黄果树瀑布 壮观', '瀑布 水帘洞'],
    '长白山': ['changbai mountain jilin', '长白山天池 神秘', '长白山 火山湖'],
    '亚龙湾': ['yalong bay sanya hainan', '三亚亚龙湾 海滩', '亚龙湾 碧海蓝天'],
    '布达拉宫': ['potala palace tibet lhasa', '拉萨布达拉宫 雄伟', '布达拉宫 雪山'],
    '星海广场': ['xinghai square dalian', '大连星海广场 海景', '星海广场 跨海大桥']
  };
  
  // 优先使用精准关键词映射
  const keywords = keywordMap[name];
  if (keywords) {
    const selected = keywords[Math.floor(Math.random() * keywords.length)];
    console.log(`[精准搜索] 景点 "${name}" 使用预设关键词: ${selected}`);
    return selected;
  }
  
  // 【第一层防护 - 动态组合】如果没有预设关键词，强制使用城市+景点+类型组合
  // 这是防止图文不符的关键逻辑
  
  // 景点类型后缀映射
  const attractionTypeSuffixes: Record<string, string[]> = {
    // 自然景观
    '湖': ['风景', '湖畔', '自然风光'],
    '山': ['风景', '山景', '自然风光'],
    '瀑布': ['壮观', '水景', '自然奇观'],
    '海': ['海滩', '海滨', '度假'],
    '岛': ['海岛', '风光', '度假胜地'],
    
    // 人文景观
    '寺': ['古建筑', '寺庙', '宗教文化', '香烟缭绕'],
    '庙': ['古建筑', '寺庙', '宗教文化'],
    '塔': ['古建筑', '地标', '历史遗迹'],
    '宫': ['宫殿', '古建筑', '皇家建筑'],
    '殿': ['古建筑', '宫殿', '历史遗迹'],
    '祠': ['祠堂', '古建筑', '传统文化'],
    '园': ['园林', '古典园林', '风景'],
    '城': ['古城', '历史遗迹', '文化'],
    '街': ['古街', '街道', '传统文化'],
    '巷': ['古巷', '老街', '市井文化'],
    '墙': ['城墙', '古建筑', '防御工事'],
    
    // 现代建筑
    '馆': ['博物馆', '展览', '文化'],
    '场': ['广场', '地标', '城市'],
    '路': ['步行街', '商业街', '繁华'],
    
    // 动物
    '熊猫': ['真实场景', '憨态可掬', '基地'],
    
    // 通用
    'default': ['风景', '全景', '景点', '旅游', '实景']
  };
  
  // 根据景点名推断类型
  let suffixes = attractionTypeSuffixes['default'];
  for (const [type, suffixList] of Object.entries(attractionTypeSuffixes)) {
    if (type !== 'default' && name.includes(type)) {
      suffixes = suffixList;
      break;
    }
  }
  
  // 【强制组合策略】必须包含城市名，避免跨城市匹配
  if (cityName) {
    // 城市名映射（中英对照）
    const cityNameMap: Record<string, string> = {
      '成都': 'chengdu',
      '北京': 'beijing',
      '上海': 'shanghai',
      '杭州': 'hangzhou',
      '西安': 'xian',
      '广州': 'guangzhou',
      '深圳': 'shenzhen',
      '重庆': 'chongqing',
      '南京': 'nanjing',
      '苏州': 'suzhou',
      '厦门': 'xiamen',
      '三亚': 'sanya',
      '青岛': 'qingdao',
      '大连': 'dalian',
      '天津': 'tianjin'
    };
    
    const cityKey = cityNameMap[cityName] || cityName;
    const suffix = suffixes[Math.floor(Math.random() * suffixes.length)];
    
    // 【关键】强制使用城市名+景点名+类型的组合
    const finalKeyword = `${cityName}${name} ${suffix}`;
    const englishKeyword = `${cityKey} ${name} ${suffix}`;
    
    console.log(`[精准搜索] 景点 "${name}" 城市 "${cityName}" 动态生成: ${finalKeyword} / ${englishKeyword}`);
    
    // 随机选择中英文，但优先中文（图片搜索质量更高）
    return Math.random() > 0.3 ? finalKeyword : englishKeyword;
  }
  
  // 如果没有城市名，返回景点名+类型
  const suffix = suffixes[Math.floor(Math.random() * suffixes.length)];
  const keyword = `${name} ${suffix}`;
  console.warn(`[精准搜索] 警告: 景点 "${name}" 缺少城市名，使用: ${keyword}`);
  return keyword;
};

// 生成Unsplash搜索URL
export const generateUnsplashUrl = (keyword: string): string => {
  const encodedKeyword = encodeURIComponent(keyword);
  return `https://source.unsplash.com/featured/?${encodedKeyword}`;
};

// 生成Picsum随机图片URL（带种子）
export const generatePicsumUrl = (seed: string, width: number = 800, height: number = 600): string => {
  const hash = seed.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return `https://picsum.photos/seed/${hash}/${width}/${height}`;
};

// 综合检测图片是否适合展示
export const isImageAcceptable = (
  url: string,
  width?: number,
  height?: number,
  sizeKB?: number
): { acceptable: boolean; reason: string } => {
  // 1. 检查URL是否包含营销内容
  const urlAnalysis = analyzeImageUrl(url);
  if (urlAnalysis.isMarketingImage) {
    return {
      acceptable: false,
      reason: `营销图检测失败: ${urlAnalysis.reason}`
    };
  }
  
  // 2. 检查图片尺寸
  if (width && height) {
    if (isTooSmall(width, height)) {
      return {
        acceptable: false,
        reason: `图片尺寸过小: ${width}x${height}`
      };
    }
    
    if (checkAspectRatio(width, height)) {
      return {
        acceptable: false,
        reason: `可疑的图片比例: ${width}x${height}`
      };
    }
  }
  
  // 3. 检查文件大小
  if (sizeKB && isFileTooSmall(sizeKB)) {
    return {
      acceptable: false,
      reason: `文件过小: ${sizeKB.toFixed(2)}KB`
    };
  }
  
  return {
    acceptable: true,
    reason: '图片检测通过'
  };
};
