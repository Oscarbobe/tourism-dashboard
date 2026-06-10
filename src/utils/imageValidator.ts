// 图片审核关键词黑名单配置
// 用于检测图片是否与当前景点相关，避免图文不符

export interface KeywordBlacklist {
  // 景点名称或ID（作为key）
  [attractionId: string]: {
    // 不允许出现的关键词
    forbidden: string[];
    // 必须出现的关键词（可选，用于严格匹配）
    required?: string[];
  };
}

export const keywordBlacklist: KeywordBlacklist = {
  // 成都景点
  'cd1': { // 大熊猫基地
    forbidden: ['西湖', '灵隐寺', '断桥', '雷峰塔', '杭州', '乌镇', '千岛湖', '上海', '外滩', '东方明珠'],
    required: ['成都', '熊猫', '大熊猫']
  },
  'cd2': { // 宽窄巷子
    forbidden: ['西湖', '灵隐寺', '断桥', '雷峰塔', '杭州', '乌镇', '千岛湖', '上海', '外滩', '东方明珠', '故宫', '长城', '天安门'],
    required: ['成都', '宽窄巷子', '巷子', '古镇']
  },
  
  // 北京景点
  'bj1': { // 故宫博物院
    forbidden: ['西湖', '灵隐寺', '杭州', '宽窄巷子', '成都', '大熊猫', '乌镇', '千岛湖', '上海', '外滩'],
    required: ['故宫', '北京', '紫禁城']
  },
  'bj2': { // 八达岭长城
    forbidden: ['西湖', '灵隐寺', '杭州', '宽窄巷子', '成都', '大熊猫', '乌镇', '千岛湖', '上海', '外滩', '东方明珠'],
    required: ['长城', '北京', '八达岭']
  },
  'bj3': { // 颐和园
    forbidden: ['西湖', '灵隐寺', '杭州', '宽窄巷子', '成都', '大熊猫', '乌镇', '千岛湖', '上海', '外滩'],
    required: ['颐和园', '北京', '昆明湖']
  },
  
  // 上海景点
  'sh1': { // 外滩
    forbidden: ['西湖', '灵隐寺', '杭州', '故宫', '长城', '宽窄巷子', '成都', '大熊猫', '乌镇', '千岛湖'],
    required: ['外滩', '上海', '黄浦江', '浦东']
  },
  'sh2': { // 东方明珠
    forbidden: ['西湖', '灵隐寺', '杭州', '故宫', '长城', '宽窄巷子', '成都', '大熊猫', '乌镇', '千岛湖'],
    required: ['东方明珠', '上海', '浦东']
  },
  
  // 杭州景点
  'hz1': { // 西湖
    forbidden: ['故宫', '长城', '宽窄巷子', '成都', '大熊猫', '外滩', '东方明珠', '上海', '灵隐寺（除非标题包含西湖）'],
    required: ['西湖', '杭州', '断桥', '雷峰塔']
  },
  
  // 西安景点
  'xa1': { // 兵马俑
    forbidden: ['西湖', '杭州', '故宫', '长城', '宽窄巷子', '成都', '大熊猫', '外滩', '东方明珠', '上海'],
    required: ['兵马俑', '西安', '秦始皇']
  }
};

// 可信的图片域名白名单
export const trustedImageDomains = [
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
  
  // 我们的代理服务
  'localhost:3001',
  'localhost:9000',
  'localhost:9001',
  'localhost:9002',
  'localhost:9003',
  
  // 知名旅游网站
  'ctrip.com',
  'qunar.com',
  'mafengwo.cn',
  'tuniu.com'
];

// 不可信的域名黑名单
export const untrustedImageDomains = [
  // 小型不稳定的图床
  'imgchr.com',
  'imgbb.com',
  'tinypng.com',
  'sm.ms',
  
  // 可能是盗链的域名
  'via.placeholder.com',
  'via.bootstrapcdn.com',
  
  // 成人内容或不稳定源
];

export const isDomainTrusted = (url: string): boolean => {
  try {
    const urlObj = new URL(url);
    const hostname = urlObj.hostname.toLowerCase();
    
    // 检查是否在白名单中
    return trustedImageDomains.some(domain => hostname.includes(domain));
  } catch {
    return false;
  }
};

export const isDomainUntrusted = (url: string): boolean => {
  try {
    const urlObj = new URL(url);
    const hostname = urlObj.hostname.toLowerCase();
    
    // 检查是否在黑名单中
    return untrustedImageDomains.some(domain => hostname.includes(domain));
  } catch {
    return false;
  }
};

// 检查图片URL和景点是否匹配
export const validateImageAttractionMatch = (
  imageUrl: string,
  imageAlt: string,
  attractionId: string,
  attractionName: string
): { valid: boolean; reason?: string } => {
  // 获取该景点的黑名单配置
  const blacklist = keywordBlacklist[attractionId];
  
  if (!blacklist) {
    // 没有配置黑名单，默认通过
    return { valid: true };
  }
  
  // 检查URL和alt文本
  const textToCheck = `${imageUrl} ${imageAlt} ${attractionName}`.toLowerCase();
  
  // 检查是否有禁止的关键词
  for (const keyword of blacklist.forbidden) {
    if (textToCheck.includes(keyword.toLowerCase())) {
      // 如果关键词是景点名称本身，则允许
      if (attractionName.toLowerCase().includes(keyword.toLowerCase())) {
        continue;
      }
      return {
        valid: false,
        reason: `图片可能包含不相关的内容: "${keyword}"`
      };
    }
  }
  
  // 如果配置了必须包含的关键词
  if (blacklist.required && blacklist.required.length > 0) {
    const hasRequiredKeyword = blacklist.required.some(keyword => 
      textToCheck.includes(keyword.toLowerCase())
    );
    
    if (!hasRequiredKeyword) {
      return {
        valid: false,
        reason: `图片可能不匹配景点 "${attractionName}"`
      };
    }
  }
  
  return { valid: true };
};
