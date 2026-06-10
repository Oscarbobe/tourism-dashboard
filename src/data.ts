import { City } from './types';

export const cities: City[] = [
  {
    id: 'beijing',
    name: '北京',
    lat: 39.9042,
    lng: 116.4074,
    touristCount: 32000000,
    description: '中国首都，历史文化名城，拥有3000多年的建城史和800多年的建都史。',
    bestTime: '4-5月和9-10月，气候宜人，适合游览。',
    transportation: '地铁网络发达，公交系统完善，出租车便捷。',
    historyInfo: {
      title: '北京历史文化',
      content: '北京是一座有着3000多年建城史、870多年建都史的历史文化名城。西周时期，北京一带称"燕"，是燕国的都城，称"蓟"。公元938年，辽朝以燕京为陪都，称南京。金朝在此建都，称中都。元朝在此建大都，成为全国政治中心。明清两朝均以北京为都城，称京师。北京中轴线申遗成功，见证了这座城市的历史变迁。',
      historicalPeriods: ['西周蓟城', '辽南京', '金中都', '元大都', '明清京师', '近代北平', '新中国首都'],
      culturalFeatures: ['皇家文化', '四合院建筑', '京剧艺术', '胡同文化', '中轴线申遗', '皇家园林']
    },
    attractions: [
      {
        id: 'bj1',
        name: '故宫博物院',
        description: '中国明清两代的皇家宫殿，世界文化遗产，收藏了大量珍贵文物。',
        imageUrl: 'https://aka.doubaocdn.com/s/Vmel1wTYnF',
        checkInGuide: '最佳游览时间：上午9-11点，避开人流高峰。建议提前网上预约门票，游览路线建议从午门进入，沿中轴线参观三大殿，最后从神武门离开。'
      },
      {
        id: 'bj2',
        name: '长城',
        description: '中国古代军事防御工程，世界文化遗产，中华民族的象征。',
        imageUrl: 'https://aka.doubaocdn.com/s/55ha1wTYnG',
        checkInGuide: '推荐八达岭或慕田峪段，交通便利且景色壮观。春秋两季最佳，夏季注意防晒，冬季注意防滑。建议穿着舒适的运动鞋。'
      },
      {
        id: 'bj3',
        name: '天坛',
        description: '明清两代皇帝祭天祈谷的场所，中国古代建筑艺术的杰作。',
        imageUrl: 'https://aka.doubaocdn.com/s/KyVd1wTYnF',
        checkInGuide: '清晨是拍摄祈年殿的最佳时间，光线柔和。建议购买联票参观回音壁和圜丘，体验古代建筑的声学奇迹。'
      }
    ],
    yearlyData: generateYearlyData(32000000)
  },
  {
    id: 'tianjin',
    name: '天津',
    lat: 39.3434,
    lng: 117.3616,
    touristCount: 20000000,
    description: '中国北方重要的港口城市，历史文化名城，拥有独特的中西合璧建筑风格。',
    bestTime: '4-5月和9-10月，气候适宜，秋季可赏红叶。',
    transportation: '地铁、公交网络发达，海河游船是特色交通方式。',
    attractions: [
      {
        id: 'tj1',
        name: '天津之眼',
        description: '世界上唯一建在桥上的摩天轮，俯瞰天津市区全景。',
        imageUrl: 'https://aka.doubaocdn.com/s/ojz21wTYnP',
        checkInGuide: '建议傍晚时分乘坐，可以欣赏到天津的夜景。提前网上购票，避开节假日人流高峰。'
      },
      {
        id: 'tj2',
        name: '五大道',
        description: '天津租界时期的建筑博览群，保存了大量欧式建筑。',
        imageUrl: 'https://aka.doubaocdn.com/s/4Euf1wTYnP',
        checkInGuide: '建议租自行车游览，感受老天津的异国风情。重点参观庆王府、静园等历史建筑。'
      },
      {
        id: 'tj3',
        name: '古文化街',
        description: '天津传统商业街，展示天津民俗文化和传统手工艺。',
        imageUrl: 'https://aka.doubaocdn.com/s/KMLP1wTYno',
        checkInGuide: '可以购买天津特色小吃和手工艺品，如十八街麻花、泥人张等。建议傍晚游览，灯光效果更佳。'
      }
    ],
    yearlyData: generateYearlyData(20000000)
  },
  {
    id: 'shanghai',
    name: '上海',
    lat: 31.2304,
    lng: 121.4737,
    touristCount: 35000000,
    description: '中国经济中心，国际化大都市，融合了传统与现代的独特魅力。',
    bestTime: '3-5月和9-11月，气候适宜，春秋两季景色优美。',
    transportation: '地铁网络覆盖广泛，磁悬浮列车连接机场，共享单车方便短途出行。',
    historyInfo: {
      title: '上海历史文化',
      content: '上海历史悠久，1292年设县，至今已有700多年历史。1843年开埠后，上海迅速发展成为中国最重要的通商口岸。江南传统文化与西方工业文明在此碰撞融合，形成了独特的海派文化。上海是中国共产党诞生地，在中国近代史上具有重要地位。',
      historicalPeriods: ['古代松江', '上海设县', '开埠通商', '租界时期', '十里洋场', '新中国上海', '国际大都市'],
      culturalFeatures: ['海派文化', '石库门建筑', '外滩万国建筑', '上海方言', '中西交融', '红色文化']
    },
    attractions: [
      {
        id: 'sh1',
        name: '外滩',
        description: '上海标志性景点，黄浦江畔的万国建筑博览群。',
        imageUrl: 'https://aka.doubaocdn.com/s/zuBT1wTYnP',
        checkInGuide: '傍晚时分最佳，可以欣赏到日落和夜景。建议从南京东路步行至外滩，沿途可体验老上海风情。'
      },
      {
        id: 'sh2',
        name: '东方明珠',
        description: '上海地标性建筑，高468米，可俯瞰整个上海市区。',
        imageUrl: 'https://aka.doubaocdn.com/s/4CLH1wTYnP',
        checkInGuide: '建议购买观光套票，包含多个观景层。晚上登塔可欣赏璀璨的上海夜景，视野开阔。'
      },
      {
        id: 'sh3',
        name: '豫园',
        description: '明代古典园林，江南园林艺术的代表。',
        imageUrl: 'https://aka.doubaocdn.com/s/s0AI1wTYnP',
        checkInGuide: '建议上午游览，避开人流高峰。园内有传统茶楼，可以品尝正宗的上海小笼包。'
      }
    ],
    yearlyData: generateYearlyData(35000000)
  },
  {
    id: 'chongqing',
    name: '重庆',
    lat: 29.5630,
    lng: 106.5516,
    touristCount: 28000000,
    description: '中国西南地区的经济中心，山城特色明显，拥有独特的巴渝文化。',
    bestTime: '3-5月和9-11月，气候适宜，秋季可赏红叶。',
    transportation: '轨道交通发达，长江索道是特色交通方式，出租车和网约车便捷。',
    attractions: [
      {
        id: 'cq1',
        name: '洪崖洞',
        description: '重庆标志性景点，吊脚楼群，夜晚灯光璀璨。',
        imageUrl: 'https://aka.doubaocdn.com/s/ojz21wTYnP',
        checkInGuide: '最佳游览时间是晚上，灯光亮起时非常壮观。建议从千厮门大桥上拍摄全景，效果最佳。'
      },
      {
        id: 'cq2',
        name: '解放碑',
        description: '重庆商业中心，抗战胜利纪功碑，重庆的地标建筑。',
        imageUrl: 'https://aka.doubaocdn.com/s/GEvi1wTYnP',
        checkInGuide: '建议晚上游览，周围商圈热闹非凡。可以品尝重庆特色小吃，如火锅、小面等。'
      },
      {
        id: 'cq3',
        name: '长江索道',
        description: '重庆特色交通方式，横跨长江，可欣赏江景。',
        imageUrl: 'https://aka.doubaocdn.com/s/njyZ1wTYnP',
        checkInGuide: '建议傍晚时分乘坐，可以欣赏到日落和城市夜景。提前网上购票，避开高峰期。'
      }
    ],
    yearlyData: generateYearlyData(28000000)
  },
  {
    id: 'xian',
    name: '西安',
    lat: 34.3416,
    lng: 108.9398,
    touristCount: 28000000,
    description: '十三朝古都，中华文明重要发祥地，世界历史文化名城。',
    bestTime: '3-5月和9-11月，气候适宜，春秋两季景色优美。',
    transportation: '地铁网络覆盖主要景点，出租车和网约车便捷，共享单车适合短途出行。',
    historyInfo: {
      title: '西安历史文化',
      content: '西安古称长安，是中华文明和中华民族重要发祥地之一。有着3100多年建城史、1100多年国都史，是中国历史上建都朝代最多、时间最长的城市。西周、秦、西汉、新、东汉、西晋、前赵、前秦、后秦、西魏、北周、隋、唐等13个王朝在此建都。西安是丝绸之路的起点，兵马俑被誉为世界第八大奇迹。',
      historicalPeriods: ['西周丰镐', '秦都咸阳', '汉长安城', '隋唐长安城', '宋元京兆府', '明清西安府', '当代西安'],
      culturalFeatures: ['周秦汉唐文化', '丝绸之路起点', '兵马俑', '碑林书法', '秦腔艺术', '回民街美食']
    },
    attractions: [
      {
        id: 'xa1',
        name: '兵马俑',
        description: '世界第八大奇迹，秦始皇陵的陪葬坑，展现了秦朝的军事实力。',
        imageUrl: 'https://aka.doubaocdn.com/s/pegQ1wTYnd',
        checkInGuide: '建议聘请导游讲解，了解兵马俑的历史背景。一号坑最大，三号坑保存最完整，建议按顺序参观。'
      },
      {
        id: 'xa2',
        name: '大雁塔',
        description: '唐代佛教建筑，玄奘法师译经之地。',
        imageUrl: 'https://aka.doubaocdn.com/s/ZSY71wTYnc',
        checkInGuide: '傍晚时分登塔，可以欣赏到夕阳下的古城美景。塔北广场有音乐喷泉表演，值得一看。'
      },
      {
        id: 'xa3',
        name: '城墙',
        description: '中国现存最完整的古代城垣建筑。',
        imageUrl: 'https://aka.doubaocdn.com/s/7JOx1wTYnc',
        checkInGuide: '可以租自行车环城骑行，全程约14公里。建议傍晚时分游览，可以欣赏到古城的日落和夜景。'
      }
    ],
    yearlyData: generateYearlyData(28000000)
  },
  {
    id: 'chengdu',
    name: '成都',
    lat: 30.5728,
    lng: 104.0668,
    touristCount: 25000000,
    description: '天府之国，古蜀文明发祥地，中国最佳旅游城市。',
    bestTime: '3-6月和9-11月，气候宜人，春秋两季景色优美。',
    transportation: '地铁网络覆盖广泛，出租车和网约车便捷，共享单车适合短途出行。',
    historyInfo: {
      title: '成都历史文化',
      content: '成都有着4500多年文明史、2300多年建城史，是古蜀文明的重要发祥地。金沙遗址、三星堆见证了古蜀文明的辉煌。成都自古有"天府之国"的美誉，是中国西南地区的政治、经济、文化中心。三国时期蜀汉在此建都，留下了丰富的三国文化遗产。',
      historicalPeriods: ['古蜀文明', '秦汉成都', '蜀汉都城', '唐宋益州', '元明成都府', '清代四川省会', '当代成都'],
      culturalFeatures: ['古蜀文明', '三国文化', '天府文化', '川剧变脸', '茶馆文化', '川菜美食', '大熊猫文化']
    },
    attractions: [
      {
        id: 'cd1',
        name: '大熊猫基地',
        description: '世界著名的大熊猫繁育研究基地，近距离观赏国宝大熊猫。',
        imageUrl: 'https://aka.doubaocdn.com/s/aIPI1wTYnd',
        officialImageUrl: 'https://aka.doubaocdn.com/s/aIPI1wTYnd',
        checkInGuide: '最佳游览时间是上午8-10点，熊猫最活跃。建议早到，避开旅游团高峰。记得带上相机记录可爱瞬间。'
      },
      {
        id: 'cd2',
        name: '宽窄巷子',
        description: '成都历史文化街区，体验老成都的慢生活。',
        imageUrl: 'https://aka.doubaocdn.com/s/iYJv1wTYno',
        officialImageUrl: 'https://aka.doubaocdn.com/s/iYJv1wTYno',
        checkInGuide: '建议晚上游览，灯光氛围更佳。可以品尝各种成都小吃，体验茶馆文化，购买特色纪念品。'
      },
      {
        id: 'cd3',
        name: '锦里',
        description: '仿古商业街，三国文化主题街区。',
        imageUrl: 'https://aka.doubaocdn.com/s/PInB1wTYnP',
        officialImageUrl: 'https://aka.doubaocdn.com/s/PInB1wTYnP',
        checkInGuide: '与武侯祠相邻，可以安排在同一天游览。晚上灯笼亮起时特别漂亮，适合拍照。'
      }
    ],
    yearlyData: generateYearlyData(25000000)
  },
  {
    id: 'hangzhou',
    name: '杭州',
    lat: 30.2741,
    lng: 120.1551,
    touristCount: 22000000,
    description: '人间天堂，丝绸之府，中国七大古都之一。',
    bestTime: '3-5月和9-11月，气候宜人，春秋两季景色最美。',
    transportation: '地铁网络覆盖主要景点，出租车和网约车便捷，共享单车适合环湖骑行。',
    historyInfo: {
      title: '杭州历史文化',
      content: '杭州有着8000多年文明史、5000多年建城史，是中国七大古都之一。吴越国和南宋在此建都，使其成为当时全国的政治、经济、文化中心。杭州是京杭大运河的南端起点，见证了中国古代漕运的繁荣。西湖文化是杭州文化的核心，2011年西湖文化景观被列入世界文化遗产。',
      historicalPeriods: ['良渚文明', '秦汉钱唐', '隋唐杭州', '吴越国都', '南宋临安', '元明清杭州', '当代杭州'],
      culturalFeatures: ['西湖文化', '运河文化', '南宋文化', '丝绸文化', '茶文化', '江南园林', '越剧艺术']
    },
    attractions: [
      {
        id: 'hz1',
        name: '西湖',
        description: '世界文化遗产，中国著名的淡水湖，有"人间天堂"之称。',
        imageUrl: 'https://aka.doubaocdn.com/s/v0xK1wTYno',
        checkInGuide: '建议租自行车或乘坐观光车环湖游览。春季赏花，秋季赏桂，四季皆宜。断桥残雪、雷峰夕照等十景不容错过。'
      },
      {
        id: 'hz2',
        name: '灵隐寺',
        description: '中国佛教著名寺院，有着1600多年的历史。',
        imageUrl: 'https://aka.doubaocdn.com/s/FCoy1wTYno',
        checkInGuide: '清晨游览最为宁静，可以感受佛教文化的庄严。寺内有素斋提供，可以体验佛教素食文化。'
      },
      {
        id: 'hz3',
        name: '千岛湖',
        description: '人工湖泊，湖中有1078个岛屿，水质清澈。',
        imageUrl: 'https://aka.doubaocdn.com/s/HMK21wTYno',
        checkInGuide: '建议安排一日游，乘船游览多个岛屿。梅峰岛是观景的最佳地点，可以俯瞰千岛湖全景。'
      }
    ],
    yearlyData: generateYearlyData(22000000)
  },
  {
    id: 'guilin',
    name: '桂林',
    lat: 25.2742,
    lng: 110.2992,
    touristCount: 18000000,
    attractions: [
      {
        id: 'gl1',
        name: '漓江',
        description: '桂林山水的精华所在，"桂林山水甲天下"。',
        imageUrl: 'https://aka.doubaocdn.com/s/4nJf1wTYno',
        checkInGuide: '建议从桂林乘船至阳朔，全程约4小时。沿途可欣赏九马画山、黄布倒影等著名景点。'
      },
      {
        id: 'gl2',
        name: '象鼻山',
        description: '桂林的城徽，形似一头大象在饮水。',
        imageUrl: 'https://aka.doubaocdn.com/s/KMLP1wTYno',
        checkInGuide: '最佳拍摄角度是在江对岸，可以拍摄到完整的象鼻山形状。建议傍晚时分游览，光线柔和。'
      },
      {
        id: 'gl3',
        name: '龙脊梯田',
        description: '世界梯田原貌，壮族和瑶族人民的杰作。',
        imageUrl: 'https://aka.doubaocdn.com/s/LNwG1wTYno',
        checkInGuide: '最佳游览时间是春秋两季，景色最美。建议住宿一晚，可以欣赏到日出和云海。'
      }
    ],
    yearlyData: generateYearlyData(18000000)
  }
];

function generateYearlyData(baseCount: number) {
  const data = [];
  for (let year = 2020; year <= 2024; year++) {
    for (let month = 1; month <= 12; month++) {
      const seasonalFactor = getSeasonalFactor(month);
      const randomFactor = 0.8 + Math.random() * 0.4;
      data.push({
        year,
        month,
        count: Math.round(baseCount / 12 * seasonalFactor * randomFactor)
      });
    }
  }
  return data;
}

function getSeasonalFactor(month: number): number {
  const factors = [0.6, 0.7, 1.2, 1.3, 1.4, 1.5, 1.6, 1.5, 1.3, 1.0, 0.8, 0.7];
  return factors[month - 1];
}