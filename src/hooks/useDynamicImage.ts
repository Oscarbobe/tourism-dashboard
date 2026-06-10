/// <reference types="vite/client" />
import { useState, useEffect, useCallback } from 'react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

interface ImageCacheEntry {
  url: string;
  timestamp: number;
}

interface ImageCache {
  [key: string]: ImageCacheEntry;
}

const CACHE_KEY = 'tourism-image-cache';
const CACHE_EXPIRY_MS = 30 * 24 * 60 * 60 * 1000;

export function useDynamicImage(
  cityName: string,
  attractionName: string,
  attractionId: string,
  cityId?: string
) {
  const [imageUrl, setImageUrl] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);

  const getCacheKey = useCallback(() => {
    if (cityId && attractionId) {
      return `${cityId}-${attractionId}`;
    }
    return `${cityName}-${attractionName}`.toLowerCase().replace(/[^a-z0-9]/g, '-');
  }, [cityName, attractionName, cityId, attractionId]);

  const getLocalCache = useCallback((): ImageCache => {
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) {
        return JSON.parse(cached);
      }
    } catch (e) {
      console.warn('Failed to read local image cache:', e);
    }
    return {};
  }, []);

  const saveLocalCache = useCallback((key: string, url: string) => {
    try {
      const cache = getLocalCache();
      cache[key] = {
        url,
        timestamp: Date.now()
      };
      localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
    } catch (e) {
      console.warn('Failed to save local image cache:', e);
    }
  }, [getLocalCache]);

  const getPlaceholderUrl = useCallback(() => {
    return `${API_BASE_URL}/placeholder/default-place.svg`;
  }, []);

  const fetchFromApi = useCallback(async (): Promise<string> => {
    const params = new URLSearchParams();
    params.append('name', `${cityName} ${attractionName}`);
    
    if (cityId) {
      params.append('cityId', cityId);
    }
    if (attractionId) {
      params.append('attractionId', attractionId);
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/get-image?${params.toString()}`);
      
      if (!response.ok) {
        throw new Error(`API responded with ${response.status}`);
      }

      const data = await response.json();
      
      if (data.url) {
        let imageUrl = data.url;
        if (imageUrl.startsWith('/')) {
          imageUrl = `${API_BASE_URL}${imageUrl}`;
        }
        return imageUrl;
      }
    } catch (error) {
      console.warn('API fetch failed:', error);
    }

    const seed = getCacheKey();
    return `https://picsum.photos/seed/${seed}/800/600`;
  }, [cityName, attractionName, cityId, attractionId, getCacheKey]);

  const loadImage = useCallback(async () => {
    const cacheKey = getCacheKey();
    const cache = getLocalCache();
    const cacheEntry = cache[cacheKey];

    if (cacheEntry && Date.now() - cacheEntry.timestamp < CACHE_EXPIRY_MS) {
      console.log(`🎯 Using cached image for: ${cityName} ${attractionName}`);
      setImageUrl(cacheEntry.url);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    
    try {
      const url = await fetchFromApi();
      setImageUrl(url);
      saveLocalCache(cacheKey, url);
    } catch (error) {
      console.error('Failed to load image:', error);
      const placeholder = getPlaceholderUrl();
      setImageUrl(placeholder);
      saveLocalCache(cacheKey, placeholder);
    } finally {
      setIsLoading(false);
    }
  }, [
    cityName,
    attractionName,
    getCacheKey,
    getLocalCache,
    fetchFromApi,
    getPlaceholderUrl,
    saveLocalCache
  ]);

  const handleImageError = useCallback(() => {
    const cacheKey = getCacheKey();
    const placeholder = getPlaceholderUrl();
    setImageUrl(placeholder);
    saveLocalCache(cacheKey, placeholder);
  }, [getCacheKey, getPlaceholderUrl, saveLocalCache]);

  useEffect(() => {
    loadImage();
  }, [loadImage]);

  return {
    imageUrl: imageUrl || getPlaceholderUrl(),
    isLoading,
    handleImageError,
    refresh: loadImage
  };
}
