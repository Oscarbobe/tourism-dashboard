// localStorage缓存工具

const CACHE_PREFIX = 'tourism_';
const DEFAULT_TTL = 30 * 60 * 1000; // 30分钟

export interface CacheItem<T> {
  data: T;
  timestamp: number;
  ttl: number;
}

// 检查localStorage是否可用
export const isLocalStorageAvailable = (): boolean => {
  try {
    const test = '__storage_test__';
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    return true;
  } catch (e) {
    return false;
  }
};

// 设置缓存
export const setCache = <T>(key: string, data: T, ttl: number = DEFAULT_TTL): boolean => {
  if (!isLocalStorageAvailable()) {
    console.warn('[缓存] localStorage不可用');
    return false;
  }
  
  try {
    const cacheItem: CacheItem<T> = {
      data,
      timestamp: Date.now(),
      ttl
    };
    
    localStorage.setItem(
      `${CACHE_PREFIX}${key}`,
      JSON.stringify(cacheItem)
    );
    return true;
  } catch (error) {
    console.error('[缓存] 设置缓存失败:', error);
    return false;
  }
};

// 获取缓存
export const getCache = <T>(key: string): T | null => {
  if (!isLocalStorageAvailable()) {
    return null;
  }
  
  try {
    const item = localStorage.getItem(`${CACHE_PREFIX}${key}`);
    if (!item) return null;
    
    const cacheItem: CacheItem<T> = JSON.parse(item);
    
    // 检查是否过期
    const now = Date.now();
    const age = now - cacheItem.timestamp;
    
    if (age > cacheItem.ttl) {
      // 缓存已过期，删除它
      localStorage.removeItem(`${CACHE_PREFIX}${key}`);
      return null;
    }
    
    return cacheItem.data;
  } catch (error) {
    console.error('[缓存] 获取缓存失败:', error);
    return null;
  }
};

// 删除缓存
export const removeCache = (key: string): boolean => {
  if (!isLocalStorageAvailable()) {
    return false;
  }
  
  try {
    localStorage.removeItem(`${CACHE_PREFIX}${key}`);
    return true;
  } catch (error) {
    console.error('[缓存] 删除缓存失败:', error);
    return false;
  }
};

// 清空所有缓存
export const clearAllCache = (): boolean => {
  if (!isLocalStorageAvailable()) {
    return false;
  }
  
  try {
    const keys = Object.keys(localStorage);
    keys.forEach(key => {
      if (key.startsWith(CACHE_PREFIX)) {
        localStorage.removeItem(key);
      }
    });
    return true;
  } catch (error) {
    console.error('[缓存] 清空缓存失败:', error);
    return false;
  }
};

// 景点详情缓存键
export const getAttractionCacheKey = (cityId: string, attractionId: string): string => {
  return `attraction_${cityId}_${attractionId}`;
};

// AI对话历史缓存键
export const getChatHistoryCacheKey = (): string => {
  return 'chat_history';
};

// 缓存景点详情
export const cacheAttractionDetail = (
  cityId: string,
  attractionId: string,
  data: any
): boolean => {
  const key = getAttractionCacheKey(cityId, attractionId);
  return setCache(key, data, DEFAULT_TTL);
};

// 获取景点详情缓存
export const getAttractionDetailCache = (
  cityId: string,
  attractionId: string
): any | null => {
  const key = getAttractionCacheKey(cityId, attractionId);
  return getCache(key);
};

// 缓存AI对话历史
export const cacheChatHistory = (messages: any[]): boolean => {
  const key = getChatHistoryCacheKey();
  return setCache(key, messages, 60 * 60 * 1000); // 1小时
};

// 获取AI对话历史
export const getChatHistoryCache = (): any[] | null => {
  const key = getChatHistoryCacheKey();
  return getCache(key);
};
