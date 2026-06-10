// 图片压缩与CDN优化工具

// CDN图片压缩参数映射
export const CDN_COMPRESSION_PARAMS: Record<string, string> = {
  // 阿里云OSS
  'aliyuncs.com': '?x-oss-process=image/resize,w_400',
  'aliyun.com': '?x-oss-process=image/resize,w_400',
  'oss-cn-': '?x-oss-process=image/resize,w_400',
  
  // 腾讯云COS
  'cos.ap-guangzhou': '?imageMogr2/thumbnail/400x',
  'cos.ap-shanghai': '?imageMogr2/thumbnail/400x',
  'cos.ap-beijing': '?imageMogr2/thumbnail/400x',
  
  // 七牛云
  'qiniu.com': '?imageView2/1/w/400/h/300',
  
  // Unsplash（自带压缩参数）
  'unsplash.com': '?w=400&q=80',
  
  // Picsum
  'picsum.photos': '', // 已经包含尺寸参数
  
  // 默认参数
  'default': '?width=400'
};

// 支持压缩的域名白名单
export const COMPRESSIBLE_DOMAINS = [
  'aliyuncs.com',
  'aliyun.com',
  'oss-cn-',
  'cos.ap-',
  'qiniu.com',
  'qbox.me',
  'bdstatic.com',
  'cycdn.jp'
];

// 检查URL是否支持压缩
export const isUrlCompressible = (url: string): boolean => {
  const lowerUrl = url.toLowerCase();
  return COMPRESSIBLE_DOMAINS.some(domain => lowerUrl.includes(domain));
};

// 获取对应CDN的压缩参数
export const getCompressionParams = (url: string): string => {
  const lowerUrl = url.toLowerCase();
  
  for (const [domain, params] of Object.entries(CDN_COMPRESSION_PARAMS)) {
    if (lowerUrl.includes(domain)) {
      return params;
    }
  }
  
  // 如果不在列表中，返回默认参数
  return CDN_COMPRESSION_PARAMS['default'];
};

// 压缩图片URL
export const compressImageUrl = (url: string, width: number = 400): string => {
  if (!url) return url;
  
  // 如果URL已经包含查询参数，直接拼接
  const separator = url.includes('?') ? '&' : '?';
  
  // 根据域名选择合适的压缩方式
  const lowerUrl = url.toLowerCase();
  
  // 阿里云OSS
  if (lowerUrl.includes('aliyuncs.com') || lowerUrl.includes('aliyun.com') || lowerUrl.includes('oss-cn-')) {
    return `${url}${separator}x-oss-process=image/resize,w_${width},m_lfit`;
  }
  
  // 腾讯云COS
  if (lowerUrl.includes('cos.ap-')) {
    return `${url}${separator}imageMogr2/thumbnail/${width}x/interlace=1/quality=80`;
  }
  
  // 七牛云
  if (lowerUrl.includes('qiniu.com') || lowerUrl.includes('qbox.me')) {
    return `${url}${separator}imageView2/1/w/${width}/h/${Math.floor(width * 0.75)}/q/80`;
  }
  
  // Unsplash
  if (lowerUrl.includes('unsplash.com')) {
    return `${url}${separator}w=${width}&q=80&auto=format`;
  }
  
  // Picsum
  if (lowerUrl.includes('picsum.photos')) {
    // Picsum URL格式: https://picsum.photos/seed/{seed}/{width}/{height}
    // 不需要额外压缩参数
    return url;
  }
  
  // Wikimedia
  if (lowerUrl.includes('wikimedia.org')) {
    return `${url}${separator}width=${width}`;
  }
  
  // 默认处理：假设是普通服务器，添加width参数
  return `${url}${separator}width=${width}`;
};

// 检查图片URL是否需要通过代理
export const needsProxy = (url: string): boolean => {
  if (!url) return false;
  
  const lowerUrl = url.toLowerCase();
  
  // 需要代理的情况
  // 1. 非HTTP/HTTPS协议
  if (!lowerUrl.startsWith('http://') && !lowerUrl.startsWith('https://')) {
    return true;
  }
  
  // 2. 常见防盗链域名（需要代理才能添加referrer）
  const hotlinkingRiskDomains = [
    'alicdn.com',
    'alipay.com',
    'taobao.com',
    'tmall.com',
    'jd.com',
    '360buy.com',
    'baidu.com',
    'sinaimg.cn',
    'weibo.com',
    'tencent.com',
    'qq.com'
  ];
  
  if (hotlinkingRiskDomains.some(domain => lowerUrl.includes(domain))) {
    return true;
  }
  
  return false;
};

// 生成代理URL（带压缩参数）
export const getOptimizedProxyUrl = (url: string, width: number = 400): string => {
  if (!url) return url;
  
  // 压缩原始URL
  const compressedUrl = compressImageUrl(url, width);
  
  // 如果不需要代理，直接返回压缩后的URL
  if (!needsProxy(compressedUrl)) {
    return compressedUrl;
  }
  
  // 构建代理URL
  const proxyUrl = `http://localhost:3001/api/proxy-image?url=${encodeURIComponent(compressedUrl)}&width=${width}`;
  return proxyUrl;
};

// 获取用于img标签的优化URL
export const getOptimizedImageUrl = (url: string, width: number = 400): string => {
  if (!url) return '';
  
  // 1. 如果是代理URL，直接返回
  if (url.includes('localhost:3001/api/proxy-image')) {
    // 已经通过代理，添加压缩参数
    const separator = url.includes('?') ? '&' : '?';
    return `${url}${separator}width=${width}`;
  }
  
  // 2. 如果是本地资源（以/开头），直接返回
  if (url.startsWith('/')) {
    return url;
  }
  
  // 3. 如果是Unsplash/Picsum等图床，返回原始URL（图床已优化）
  const optimizableDomains = ['unsplash.com', 'picsum.photos', 'pexels.com', 'pixabay.com'];
  if (optimizableDomains.some(domain => url.toLowerCase().includes(domain))) {
    return url;
  }
  
  // 4. 其他情况，尝试压缩
  return compressImageUrl(url, width);
};
