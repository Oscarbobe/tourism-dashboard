// 城市关键词校验工具
// 用于检测图片是否与当前城市匹配，防止图文不符

export interface CityValidation {
  cityName: string;
  cityNameEn: string;
  keywords: string[];
  forbiddenKeywords: string[];
}

// 城市关键词映射表
export const cityKeywords: Record<string, CityValidation> = {
  // 成都
  'cd': {
    cityName: '成都',
    cityNameEn: 'chengdu',
    keywords: ['成都', 'chengdu', '天府', '锦官城', '蓉城'],
    forbiddenKeywords: [
      // 杭州相关
      '杭州', 'hangzhou', '西湖', 'westlake', '灵隐寺', 'lingyin', '断桥', '雷峰塔', 'leifeng',
      // 北京相关
      '北京', 'beijing', '故宫', 'forbidden', 'palace', '长城', 'greatwall', '颐和园', 'summerpalace',
      // 上海相关
      '上海', 'shanghai', '外滩', 'bund', '东方明珠', 'orientalpearl',
      // 西安相关
      '西安', 'xian', '兵马俑', 'terracotta', '大雁塔', 'biggoose',
      // 广州相关
      '广州', 'guangzhou', 'canton', '广州塔', 'canton tower',
      // 其他
      '乌镇', 'wuzhen', '千岛湖', 'qiandao', '黄山', 'huangshan'
    ]
  },
  
  // 北京
  'bj': {
    cityName: '北京',
    cityNameEn: 'beijing',
    keywords: ['北京', 'beijing', '帝都', '燕京'],
    forbiddenKeywords: [
      '杭州', 'hangzhou', '西湖', 'westlake', '成都', 'chengdu', '宽窄巷子', 'kuanzhai',
      '上海', 'shanghai', '外滩', 'bund', '西安', 'xian', '兵马俑', 'terracotta',
      '广州', 'guangzhou', '深圳', 'shenzhen', '乌镇', 'wuzhen', '千岛湖', 'qiandao'
    ]
  },
  
  // 上海
  'sh': {
    cityName: '上海',
    cityNameEn: 'shanghai',
    keywords: ['上海', 'shanghai', '魔都'],
    forbiddenKeywords: [
      '杭州', 'hangzhou', '西湖', 'westlake', '北京', 'beijing', '故宫', 'palace',
      '成都', 'chengdu', '熊猫', 'panda', '西安', 'xian', '兵马俑', 'terracotta',
      '广州', 'guangzhou', '乌镇', 'wuzhen', '千岛湖', 'qiandao'
    ]
  },
  
  // 杭州
  'hz': {
    cityName: '杭州',
    cityNameEn: 'hangzhou',
    keywords: ['杭州', 'hangzhou', '西湖', 'westlake'],
    forbiddenKeywords: [
      '北京', 'beijing', '故宫', 'palace', '长城', 'greatwall', '成都', 'chengdu',
      '熊猫', 'panda', '上海', 'shanghai', '外滩', 'bund', '西安', 'xian',
      '兵马俑', 'terracotta', '广州', 'guangzhou', '乌镇', 'wuzhen'
    ]
  },
  
  // 西安
  'xa': {
    cityName: '西安',
    cityNameEn: 'xian',
    keywords: ['西安', 'xian', '长安', '古都'],
    forbiddenKeywords: [
      '杭州', 'hangzhou', '西湖', 'westlake', '北京', 'beijing', '故宫', 'palace',
      '成都', 'chengdu', '熊猫', 'panda', '上海', 'shanghai', '外滩', 'bund',
      '广州', 'guangzhou', '深圳', 'shenzhen', '乌镇', 'wuzhen'
    ]
  },
  
  // 广州
  'gz': {
    cityName: '广州',
    cityNameEn: 'guangzhou',
    keywords: ['广州', 'guangzhou', 'canton', '羊城'],
    forbiddenKeywords: [
      '杭州', 'hangzhou', '西湖', 'westlake', '北京', 'beijing', '故宫', 'palace',
      '成都', 'chengdu', '熊猫', 'panda', '上海', 'shanghai', '外滩', 'bund',
      '西安', 'xian', '兵马俑', 'terracotta', '乌镇', 'wuzhen'
    ]
  }
};

// 景点ID到城市的映射
export const attractionCityMap: Record<string, string> = {
  'cd1': 'cd', // 大熊猫基地 - 成都
  'cd2': 'cd', // 宽窄巷子 - 成都
  'bj1': 'bj', // 故宫博物院 - 北京
  'bj2': 'bj', // 八达岭长城 - 北京
  'bj3': 'bj', // 颐和园 - 北京
  'sh1': 'sh', // 外滩 - 上海
  'sh2': 'sh', // 东方明珠 - 上海
  'hz1': 'hz', // 西湖 - 杭州
  'xa1': 'xa', // 兵马俑 - 西安
  'gz1': 'gz', // 广州塔 - 广州
  'gz2': 'gz', // 白云山 - 广州
  'gz3': 'gz', // 陈家祠 - 广州
  'xa2': 'xa', // 大雁塔 - 西安
  'xa3': 'xa', // 华清池 - 西安
  'hz2': 'hz', // 灵隐寺 - 杭州
  'hz3': 'hz', // 千岛湖 - 杭州
  'cd3': 'cd', // 锦里 - 成都
  'cd4': 'cd', // 武侯祠 - 成都
  'bj4': 'bj', // 天坛 - 北京
  'bj5': 'bj', // 鸟巢 - 北京
  'sh3': 'sh', // 豫园 - 上海
  'sh4': 'sh'  // 南京路 - 上海
};

// 检查图片是否与景点匹配
export const validateImageForAttraction = (
  imageUrl: string,
  imageAlt: string,
  attractionId: string
): { valid: boolean; reason: string } => {
  // 获取景点所属城市
  const cityKey = attractionCityMap[attractionId];
  
  if (!cityKey) {
    // 如果景点不在映射表中，默认通过
    return { valid: true, reason: '景点未在城市映射表中' };
  }
  
  const cityValidation = cityKeywords[cityKey];
  if (!cityValidation) {
    return { valid: true, reason: '城市配置未找到' };
  }
  
  const textToCheck = `${imageUrl} ${imageAlt}`.toLowerCase();
  
  // 检查是否包含禁止的关键词
  for (const forbidden of cityValidation.forbiddenKeywords) {
    if (textToCheck.includes(forbidden.toLowerCase())) {
      return {
        valid: false,
        reason: `图片包含${cityValidation.cityName}景点禁止的关键词: "${forbidden}"`
      };
    }
  }
  
  // 检查是否包含本城市的关键词（可选增强校验）
  const hasCityKeyword = cityValidation.keywords.some(keyword => 
    textToCheck.includes(keyword.toLowerCase())
  );
  
  // 如果不包含本城市关键词，给出警告但不直接拒绝
  if (!hasCityKeyword) {
    console.warn(`[城市校验] 警告: 图片URL中未包含${cityValidation.cityName}相关关键词`);
  }
  
  return { valid: true, reason: '校验通过' };
};

// 根据景点ID获取城市信息
export const getCityForAttraction = (attractionId: string): CityValidation | null => {
  const cityKey = attractionCityMap[attractionId];
  if (!cityKey) return null;
  return cityKeywords[cityKey];
};

// 检查URL是否包含任何城市的标识
export const detectCityInUrl = (url: string): string | null => {
  const lowerUrl = url.toLowerCase();
  
  for (const [, validation] of Object.entries(cityKeywords)) {
    if (validation.keywords.some(keyword => lowerUrl.includes(keyword.toLowerCase()))) {
      return validation.cityName;
    }
  }
  
  return null;
};
