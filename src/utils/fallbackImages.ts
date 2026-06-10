export const fallbackImages: Record<string, string[]> = {
  'bj1': [
    'https://images.unsplash.com/photo-1584467541268-b040f83be3fd?w=800',
    'https://images.unsplash.com/photo-1508804185872-d7badad00f7d?w=800',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3c/Forbidden_City_-_Beijing.jpg/800px-Forbidden_City_-_Beijing.jpg'
  ],
  'bj2': [
    'https://images.unsplash.com/photo-1547981609-4b6bfe67ca0b?w=800',
    'https://images.unsplash.com/photo-1508804052814-cd3ba865a116?w=800',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/1/10/Great_Wall_of_China_Jinshanling_Edit.jpg/800px-Great_Wall_of_China_Jinshanling_Edit.jpg'
  ],
  'bj3': [
    'https://images.unsplash.com/photo-1599571234909-29ed5d1321d6?w=800',
    'https://images.unsplash.com/photo-1537956965359-7573183d1f57?w=800',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4d/Summer_Palace%2C_Beijing%2C_China_-_panoramio.jpg/800px-Summer_Palace%2C_Beijing%2C_China_-_panoramio.jpg'
  ],
  'cd1': [
    'https://images.unsplash.com/photo-1566487097168-e91a4f38bee2?w=800',
    'https://images.unsplash.com/photo-1525382455947-f319bc05fb35?w=800',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/b/bf/Giant_Panda_eating_bamboo.jpg/800px-Giant_Panda_eating_bamboo.jpg'
  ],
  'cd2': [
    'https://images.unsplash.com/photo-1545893835-abaa50cbe628?w=800',
    'https://images.unsplash.com/photo-1528164344705-47542687000d?w=800',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7e/Kuan_Zhai_Xiang_Zheng.jpg/800px-Kuan_Zhai_Xiang_Zheng.jpg'
  ],
  'sh1': [
    'https://images.unsplash.com/photo-1548919973-5cef591cdbc9?w=800',
    'https://images.unsplash.com/photo-1538428494232-9c0d8a3ab403?w=800',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/6/63/Shanghai_Bund_at_night_-_Dec_2007.jpg/800px-Shanghai_Bund_at_night_-_Dec_2007.jpg'
  ],
  'sh2': [
    'https://images.unsplash.com/photo-1537531383496-f4749b8032cf?w=800',
    'https://images.unsplash.com/photo-1474181487882-5abf3f0ba6c2?w=800',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/1/12/Shanghai_Oriental_Pearl_Tower.jpg/800px-Shanghai_Oriental_Pearl_Tower.jpg'
  ],
  'hz1': [
    'https://images.unsplash.com/photo-1599922407834-e4a9e6d1bfa3?w=800',
    'https://images.unsplash.com/photo-1598887142487-3c854d51eabb?w=800',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/West_Lake_Hangzhou_20171005-1.jpg/800px-West_Lake_Hangzhou_20171005-1.jpg'
  ],
  'gz1': [
    'https://images.unsplash.com/photo-1539768942893-daf53e448371?w=800',
    'https://images.unsplash.com/photo-1518509562904-e7ef99cdcc86?w=800',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2c/Canton_Tower_20171004-1.jpg/800px-Canton_Tower_20171004-1.jpg'
  ],
  'xa1': [
    'https://images.unsplash.com/photo-1591122947157-26bad3a117d2?w=800',
    'https://images.unsplash.com/photo-1569230516306-5a8cb5586399?w=800',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Terracotta_Army_Xian_All.jpg/800px-Terracotta_Army_Xian_All.jpg'
  ],
  'gy1': [
    'https://images.unsplash.com/photo-1528181304800-259b08848526?w=800',
    'https://images.unsplash.com/photo-1513415564515-763d91423bdd?w=800',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0f/Huangguoshu_Waterfall.jpg/800px-Huangguoshu_Waterfall.jpg'
  ],
  'jl1': [
    'https://images.unsplash.com/photo-1516466723877-e4ec1d736c8a?w=800',
    'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6c/Changbai_Mountain_Tianchi.jpg/800px-Changbai_Mountain_Tianchi.jpg'
  ],
  'sy1': [
    'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=800',
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/Yalong_Bay_Hainan.jpg/800px-Yalong_Bay_Hainan.jpg'
  ],
  'ls1': [
    'https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=800',
    'https://images.unsplash.com/photo-1503220317375-aaad61436b1b?w=800',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/Potala_Palace_in_Lhasa.jpg/800px-Potala_Palace_in_Lhasa.jpg'
  ],
  'dl1': [
    'https://images.unsplash.com/photo-1530521954074-e64f6810b32d?w=800',
    'https://images.unsplash.com/photo-1519046904884-53103b34b206?w=800',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/Xinghai_Square_Dalian.jpg/800px-Xinghai_Square_Dalian.jpg'
  ]
};

export const getFallbackImages = (attractionId: string): string[] => {
  return fallbackImages[attractionId] || [];
};
