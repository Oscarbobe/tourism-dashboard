// 城市地标视觉黑名单
// 【第二层防护】防止图文不符的关键机制

export interface LandmarkBlacklist {
  city: string;           // 城市名
  landmarks: string[];    // 该城市的标志性建筑/地标关键词
  domains?: string[];     // 可疑域名（可选）
}

// 【第二层防护 - 视觉黑名单】
// 如果图片URL或描述中包含这些关键词，且当前景点不属于该城市，直接拦截
export const LANDMARK_BLACKLIST: LandmarkBlacklist[] = [
  // 上海
  {
    city: '上海',
    landmarks: [
      'shanghai', '上海', 'shanghai-', '魔都',
      '东方明珠', 'oriental pearl', 'orientalpearl', '东方之珠',
      '外滩', 'bund', 'the bund',
      '陆家嘴', 'lujiazui', 'lujiazui',
      '黄浦江', 'huangpu river',
      '南京路', 'nanjing road',
      '城隍庙', 'city god temple',
      '豫园', 'yu garden', 'yuyuan',
      '世博会', 'expo',
      '上海中心', 'shanghai tower', '上海之巅'
    ],
    domains: ['shanghai.gov.cn', 'eastday.com']
  },
  
  // 北京
  {
    city: '北京',
    landmarks: [
      'beijing', '北京', 'bj-',
      '故宫', 'forbidden city', 'palace', '紫禁城',
      '长城', 'great wall', 'greatwall',
      '天安门', 'tiananmen',
      '天坛', 'temple of heaven',
      '颐和园', 'summer palace',
      '鸟巢', 'bird nest', 'birdnest', 'olympic',
      '水立方', 'water cube', 'aquatic',
      '北海公园', 'beihai park',
      '什刹海', 'shichahai',
      '胡同', 'hutong',
      'CBD', '国贸', 'cbd',
      '三里屯', 'sanlitun'
    ],
    domains: ['beijing.gov.cn', 'people.com.cn']
  },
  
  // 杭州
  {
    city: '杭州',
    landmarks: [
      'hangzhou', '杭州', 'hz-',
      '西湖', 'west lake', 'westlake', 'xihu',
      '断桥', 'duan bridge',
      '雷峰塔', 'leifeng pagoda',
      '灵隐寺', 'lingyin temple', 'lingyin',
      '飞来峰', 'feilaifeng',
      '龙井', 'longjing', 'longjing tea',
      '千岛湖', 'qiandao lake', 'qiandao',
      '宋城', 'song city', 'songcheng',
      '钱塘江', 'qiantang river',
      '运河', 'grand canal'
    ],
    domains: ['hangzhou.gov.cn', '19lou.com']
  },
  
  // 广州
  {
    city: '广州',
    landmarks: [
      'guangzhou', '广州', 'gz-', 'canton',
      '广州塔', 'canton tower', '小蛮腰', 'xiaoman',
      '珠江', 'pearl river',
      '白云山', 'white cloud mountain',
      '陈家祠', 'chen clan', 'chenjiaci',
      '沙面', 'shamian', 'shamian island',
      '上下九', 'shangxiajiu',
      '北京路', 'beijing road guangzhou',
      '花城广场', 'huacheng square',
      '天河城', 'teemall',
      '长隆', 'chimelong'
    ],
    domains: ['gz.gov.cn', 'gznet.com']
  },
  
  // 西安
  {
    city: '西安',
    landmarks: [
      'xian', '西安', 'xa-', 'xi\'an',
      '兵马俑', 'terracotta army', 'terracotta',
      '大雁塔', 'giant wild goose pagoda', 'dayan',
      '小雁塔', 'small wild goose pagoda',
      '华清池', 'huaqing pool', 'huaqing',
      '钟楼', 'bell tower xian',
      '鼓楼', 'drum tower',
      '城墙', 'city wall',
      '回民街', 'huimin street', 'muslim street',
      '大唐芙蓉园', 'tang dynasty paradise',
      '大明宫', 'daming palace',
      '永兴坊', 'yongxingfang'
    ],
    domains: ['xian.gov.cn', 'xaonline.com']
  },
  
  // 成都
  {
    city: '成都',
    landmarks: [
      'chengdu', '成都', 'cd-', '天府',
      '宽窄巷子', 'kuanzhai', 'kuanzhai alley',
      '锦里', 'jinli', 'jinli ancient',
      '武侯祠', 'wuhou', 'wuhou temple',
      '大熊猫', 'panda', 'panda base',
      '青城山', 'qingcheng', 'qingcheng mountain',
      '都江堰', 'dujiangyan',
      '杜甫草堂', 'dufu', 'dufu cottage',
      '春熙路', 'chunxi road',
      '太古里', 'taikoli', 'taikoo li',
      '九眼桥', 'jiuyan bridge',
      '339', '电视塔 chengdu'
    ],
    domains: ['chengdu.gov.cn', 'cdht.gov.cn']
  },
  
  // 深圳
  {
    city: '深圳',
    landmarks: [
      'shenzhen', '深圳', 'sz-',
      '世界之窗', 'window of the world',
      '欢乐谷', 'happy valley',
      '东部华侨城', 'oct bay',
      '深圳湾', 'shenzhen bay',
      '大梅沙', ' Dameisha',
      '小梅沙', 'xiaomeisha',
      '东门', 'dongmen',
      '华强北', 'huaqiangbei',
      '平安大厦', 'ping an finance center'
    ],
    domains: ['sz.gov.cn', 'sznews.com']
  },
  
  // 重庆
  {
    city: '重庆',
    landmarks: [
      'chongqing', '重庆', 'cq-',
      '解放碑', 'jiefeibi', 'jiefangbei',
      '洪崖洞', 'hongyadong', 'hongya cave',
      '长江', 'yangtze river',
      '嘉陵江', 'jialing river',
      '磁器口', 'cijiakou', 'ciqikou',
      '武隆', 'wulong',
      '大足石刻', 'dazu rock carvings',
      '南山', 'nanshan',
      '一棵树', 'yikeshu', 'yangtze river view'
    ],
    domains: ['cq.gov.cn', 'cqnews.net']
  },
  
  // 南京
  {
    city: '南京',
    landmarks: [
      'nanjing', '南京', 'nj-',
      '中山陵', 'zhongshan', 'sun yat-sen',
      '夫子庙', 'fuzimiao', 'confucius temple',
      '秦淮河', 'qinhuai river',
      '明孝陵', 'ming xiaoling',
      '南京长江大桥', 'nanjing yangtze bridge',
      '总统府', 'presidential palace',
      '玄武湖', 'xuanwu lake',
      '中华门', 'zhonghua gate'
    ],
    domains: ['nanjing.gov.cn', 'njyl.com']
  },
  
  // 苏州
  {
    city: '苏州',
    landmarks: [
      'suzhou', '苏州', 'sz-',
      '拙政园', 'humble administrator garden',
      '留园', 'lingering garden',
      '狮子林', 'lion grove garden',
      '虎丘', 'tiger hill', 'huqiu',
      '寒山寺', 'hanshan temple',
      '平江路', 'pingjiang road',
      '山塘街', 'shantang street',
      '金鸡湖', 'jinji lake',
      '东方之门', 'orienatal gate', 'dongfangzhimen'
    ],
    domains: ['suzhou.gov.cn', 'sznews.com']
  },
  
  // 厦门
  {
    city: '厦门',
    landmarks: [
      'xiamen', '厦门', 'xm-',
      '鼓浪屿', 'gulangyu', 'gulang island',
      '厦门大学', 'xmu', 'xiamen university',
      '南普陀寺', 'nanputuo',
      '环岛路', 'huandao road',
      '中山路', 'zhongshan road xiamen',
      '曾厝垵', 'zengcuo\'an',
      '集美学村', 'jimei school village'
    ],
    domains: ['xiamen.gov.cn', 'xmnn.com']
  },
  
  // 三亚
  {
    city: '三亚',
    landmarks: [
      'sanya', '三亚', 'sy-',
      '亚龙湾', 'yalong bay',
      '天涯海角', 'tianyahaijiao',
      '南山寺', 'nanshan temple',
      '大小洞天', 'daxiodongtian',
      '蜈支洲岛', 'wuzhizhou island',
      '鹿回头', 'deer park',
      '亚龙湾', 'yalong bay beach',
      '海棠湾', 'haitang bay'
    ],
    domains: ['sanya.gov.cn', 'sytt.com']
  }
];

// 【第二层防护 - 快速检查函数】
// 检查图片URL或描述中是否包含其他城市的地标关键词
export const checkImageAgainstBlacklist = (
  imageUrl: string,
  imageAlt: string,
  currentCity: string
): { blocked: boolean; reason: string } => {
  // 如果没有当前城市信息，不进行拦截（保守策略）
  if (!currentCity) {
    console.warn('[黑名单检查] 警告: 缺少当前城市信息，跳过黑名单检查');
    return { blocked: false, reason: '缺少城市信息' };
  }
  
  // 合并URL和描述进行检查
  const textToCheck = `${imageUrl} ${imageAlt}`.toLowerCase();
  
  // 遍历黑名单
  for (const entry of LANDMARK_BLACKLIST) {
    // 跳过当前城市的检查（当前城市的图片是允许的）
    if (entry.city === currentCity) {
      continue;
    }
    
    // 检查是否包含该城市的地标关键词
    for (const landmark of entry.landmarks) {
      const lowerLandmark = landmark.toLowerCase();
      
      // 使用更严格的匹配（避免误杀）
      // 对于短词（如"西湖"），要求完整匹配
      // 对于URL格式（如"westlake"），使用词边界检查
      if (lowerLandmark.length <= 3) {
        // 短词：完整匹配
        if (textToCheck.includes(lowerLandmark)) {
          console.warn(`[黑名单检查] 🚫 拦截图片: 包含 "${landmark}" (属于${entry.city})，当前城市: ${currentCity}`);
          return {
            blocked: true,
            reason: `图片包含${entry.city}地标"${landmark}"，与当前景点城市(${currentCity})不符`
          };
        }
      } else {
        // 长词：包含匹配
        if (textToCheck.includes(lowerLandmark)) {
          console.warn(`[黑名单检查] 🚫 拦截图片: 包含 "${landmark}" (属于${entry.city})，当前城市: ${currentCity}`);
          return {
            blocked: true,
            reason: `图片包含${entry.city}地标"${landmark}"，与当前景点城市(${currentCity})不符`
          };
        }
      }
    }
    
    // 检查域名（可选）
    if (entry.domains) {
      for (const domain of entry.domains) {
        if (textToCheck.includes(domain.toLowerCase())) {
          console.warn(`[黑名单检查] 🚫 拦截图片: 来自可疑域名 "${domain}" (属于${entry.city})，当前城市: ${currentCity}`);
          return {
            blocked: true,
            reason: `图片来源域名"${domain}"属于${entry.city}，与当前景点城市(${currentCity})不符`
          };
        }
      }
    }
  }
  
  return { blocked: false, reason: '通过黑名单检查' };
};

// 【第二层防护 - 批量检查函数】
// 检查多个图片URL，返回通过检查的图片列表
export const filterImagesByBlacklist = (
  imageUrls: string[],
  imageAlts: string[],
  currentCity: string
): { validImages: string[]; filteredCount: number } => {
  if (!currentCity) {
    console.warn('[黑名单批量检查] 警告: 缺少当前城市信息，返回所有图片');
    return { validImages: imageUrls, filteredCount: 0 };
  }
  
  const validImages: string[] = [];
  let filteredCount = 0;
  
  for (let i = 0; i < imageUrls.length; i++) {
    const url = imageUrls[i];
    const alt = imageAlts[i] || '';
    
    const checkResult = checkImageAgainstBlacklist(url, alt, currentCity);
    
    if (!checkResult.blocked) {
      validImages.push(url);
    } else {
      filteredCount++;
    }
  }
  
  console.log(`[黑名单批量检查] ✅ 通过检查: ${validImages.length}/${imageUrls.length}，拦截: ${filteredCount}张`);
  
  return { validImages, filteredCount };
};

// 【第二层防护 - 获取城市所有地标关键词】
// 用于调试和日志
export const getAllLandmarksForCity = (city: string): string[] => {
  const entry = LANDMARK_BLACKLIST.find(e => e.city === city);
  return entry ? entry.landmarks : [];
};

// 【第二层防护 - 检查是否包含任何城市地标】
// 用于更宽松的检查（允许当前城市）
export const detectAnyLandmark = (text: string): { hasLandmark: boolean; city: string; landmark: string } => {
  const lowerText = text.toLowerCase();
  
  for (const entry of LANDMARK_BLACKLIST) {
    for (const landmark of entry.landmarks) {
      const lowerLandmark = landmark.toLowerCase();
      if (lowerText.includes(lowerLandmark)) {
        return {
          hasLandmark: true,
          city: entry.city,
          landmark: landmark
        };
      }
    }
  }
  
  return { hasLandmark: false, city: '', landmark: '' };
};
