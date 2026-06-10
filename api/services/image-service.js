import fs from 'fs/promises';
import path from 'path';
import axios from 'axios';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CACHE_DIR = path.join(__dirname, 'cache');
const CACHE_META_FILE = path.join(CACHE_DIR, 'metadata.json');
const CACHE_EXPIRY_DAYS = 30;

let cacheMeta = {
  images: {},
  lastUpdated: Date.now()
};

export async function initializeCache() {
  try {
    await fs.mkdir(CACHE_DIR, { recursive: true });
    
    try {
      const content = await fs.readFile(CACHE_META_FILE, 'utf-8');
      cacheMeta = JSON.parse(content);
    } catch {
      cacheMeta = { images: {}, lastUpdated: Date.now() };
    }
    
    console.log('📦 Image cache initialized');
    console.log(`  Total cached images: ${Object.keys(cacheMeta.images).length}`);
  } catch (error) {
    console.error('Error initializing cache:', error);
  }
}

function getCacheKey(name, cityId, attractionId) {
  if (cityId && attractionId) {
    return `${cityId}-${attractionId}`;
  }
  return name.toLowerCase().replace(/[^a-z0-9]/g, '-');
}

function isCacheValid(cacheEntry) {
  if (!cacheEntry) return false;
  const expiryTime = CACHE_EXPIRY_DAYS * 24 * 60 * 60 * 1000;
  return Date.now() - cacheEntry.timestamp < expiryTime;
}

async function saveCacheMeta() {
  await fs.writeFile(CACHE_META_FILE, JSON.stringify(cacheMeta, null, 2));
}

export async function getCachedImages() {
  return Object.entries(cacheMeta.images).map(([key, value]) => ({
    key,
    ...value
  }));
}

async function searchUnsplash(query) {
  try {
    const UNSPLASH_ACCESS_KEY = process.env.UNSPLASH_ACCESS_KEY || 'demo';
    
    if (UNSPLASH_ACCESS_KEY === 'demo') {
      console.log(`  Using demo Unsplash URL for: ${query}`);
      const seed = query.toLowerCase().replace(/[^a-z0-9]/g, '-');
      return `https://picsum.photos/seed/${seed}/800/600`;
    }

    const response = await axios.get('https://api.unsplash.com/search/photos', {
      params: {
        query: `${query} landscape tourism`,
        per_page: 5,
        orientation: 'landscape'
      },
      headers: {
        Authorization: `Client-ID ${UNSPLASH_ACCESS_KEY}`
      }
    });

    if (response.data.results && response.data.results.length > 0) {
      const photo = response.data.results[0];
      return photo.urls.regular || photo.urls.large;
    }
  } catch (error) {
    console.warn(`  Unsplash search failed for "${query}":`, error.message);
  }
  return null;
}

async function downloadAndCacheImage(url, cacheKey) {
  try {
    const response = await axios.get(url, { responseType: 'arraybuffer' });
    const ext = url.toLowerCase().includes('.png') ? 'png' : 'jpg';
    const filename = `${cacheKey}.${ext}`;
    const filepath = path.join(CACHE_DIR, filename);
    
    await fs.writeFile(filepath, response.data);
    
    cacheMeta.images[cacheKey] = {
      url: `/cache/${filename}`,
      originalUrl: url,
      timestamp: Date.now(),
      source: 'downloaded'
    };
    
    await saveCacheMeta();
    
    console.log(`  ✅ Downloaded and cached: ${filename}`);
    return `/cache/${filename}`;
  } catch (error) {
    console.warn(`  Failed to download image:`, error.message);
    throw error;
  }
}

async function getPicsumFallback(query) {
  const seed = query.toLowerCase().replace(/[^a-z0-9]/g, '-');
  return `https://picsum.photos/seed/${seed}/800/600`;
}

export async function getImageForCity(name, cityId, attractionId) {
  const cacheKey = getCacheKey(name, cityId, attractionId);
  const cacheEntry = cacheMeta.images[cacheKey];
  
  if (isCacheValid(cacheEntry)) {
    console.log(`🎯 Using cached image for: ${name}`);
    return {
      url: cacheEntry.url,
      source: cacheEntry.source,
      cached: true
    };
  }

  console.log(`🔍 Searching image for: ${name}`);

  try {
    let imageUrl = null;
    let source = '';

    const unsplashResult = await searchUnsplash(name);
    if (unsplashResult) {
      imageUrl = unsplashResult;
      source = 'unsplash';
    }

    if (!imageUrl) {
      imageUrl = await getPicsumFallback(name);
      source = 'picsum';
    }

    if (imageUrl) {
      console.log(`  Found image from ${source}: ${imageUrl}`);
      
      try {
        const localUrl = await downloadAndCacheImage(imageUrl, cacheKey);
        return {
          url: localUrl,
          source,
          cached: false
        };
      } catch {
        cacheMeta.images[cacheKey] = {
          url: imageUrl,
          timestamp: Date.now(),
          source: 'remote'
        };
        await saveCacheMeta();
        
        return {
          url: imageUrl,
          source,
          cached: false
        };
      }
    }

    return {
      url: null,
      source: 'none',
      cached: false
    };
  } catch (error) {
    console.error(`Error getting image for ${name}:`, error);
    
    const fallback = await getPicsumFallback(name);
    cacheMeta.images[cacheKey] = {
      url: fallback,
      timestamp: Date.now(),
      source: 'picsum-fallback'
    };
    await saveCacheMeta();
    
    return {
      url: fallback,
      source: 'picsum-fallback',
      cached: false
    };
  }
}
