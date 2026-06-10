import Green20220302, * as $Green20220302 from '@alicloud/green20220302';
import * as $OpenApi from '@alicloud/openapi-client';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class ContentModerationService {
  constructor() {
    this.client = null;
    this.enabled = process.env.CONTENT_MODERATION_ENABLED === 'true';
    this.fallback = process.env.CONTENT_MODERATION_FALLBACK || 'pass';
    this.logEnabled = process.env.CONTENT_MODERATION_LOG_ENABLED === 'true';
    this.moderationLogPath = path.join(__dirname, '../data/moderation_logs.json');
    
    if (this.enabled) {
      this.initClient();
    } else {
      console.log('⚠️ Content moderation is disabled');
    }
  }

  initClient() {
    try {
      const accessKeyId = process.env.ALICLOUD_ACCESS_KEY_ID;
      const accessKeySecret = process.env.ALICLOUD_ACCESS_KEY_SECRET;
      const region = process.env.ALICLOUD_REGION || 'cn-shanghai';

      if (!accessKeyId || !accessKeySecret || 
          accessKeyId === 'your_access_key_id_here' || 
          accessKeySecret === 'your_access_key_secret_here') {
        console.warn('⚠️ Alicloud credentials not configured, moderation will use fallback mode');
        this.enabled = false;
        return;
      }

      const config = new $OpenApi.Config({
        accessKeyId,
        accessKeySecret,
        endpoint: `green.${region}.aliyuncs.com`
      });

      this.client = new Green20220302(config);
      console.log('✅ Content moderation service initialized');
    } catch (error) {
      console.error('❌ Failed to initialize content moderation client:', error.message);
      this.enabled = false;
    }
  }

  async moderateImage(imageData, imageType = 'buffer') {
    if (!this.enabled) {
      return {
        success: true,
        suggestion: 'pass',
        label: 'disabled',
        reason: 'Content moderation is disabled',
        confidence: 1.0
      };
    }

    try {
      let request;
      
      if (imageType === 'url') {
        request = new $Green20220302.ImageModerationRequest({
          service: 'baselineCheck',
          imageUrlList: [imageData]
        });
      } else {
        const imageBase64 = imageData.toString('base64');
        request = new $Green20220302.ImageModerationRequest({
          service: 'baselineCheck',
          imageList: [imageBase64]
        });
      }

      const response = await this.client.imageModeration(request);
      
      if (response.statusCode !== 200) {
        throw new Error(`API returned status ${response.statusCode}`);
      }

      const result = response.body;
      
      if (result.code !== 200) {
        throw new Error(result.message || 'Moderation failed');
      }

      const data = result.data;
      const firstResult = data.imageResults[0];
      const firstSceneResult = firstResult.results[0];

      const moderationResult = {
        success: true,
        suggestion: firstSceneResult.suggestion.toLowerCase(),
        label: firstSceneResult.label,
        reason: firstSceneResult.reason || '',
        confidence: firstSceneResult.confidence || 0,
        scene: firstSceneResult.scene,
        details: {
          url: imageType === 'url' ? imageData : 'base64_upload',
          timestamp: new Date().toISOString(),
          requestId: result.requestId
        }
      };

      await this.logModeration(moderationResult);

      return moderationResult;
    } catch (error) {
      console.error('❌ Content moderation error:', error.message);
      
      await this.logModeration({
        success: false,
        error: error.message,
        suggestion: this.fallback,
        timestamp: new Date().toISOString()
      });

      return {
        success: false,
        suggestion: this.fallback,
        label: 'error',
        reason: `Moderation failed: ${error.message}`,
        error: error.message,
        fallback: true
      };
    }
  }

  async logModeration(result) {
    if (!this.logEnabled) return;

    try {
      await fs.mkdir(path.dirname(this.moderationLogPath), { recursive: true });
      
      let logs = [];
      try {
        const data = await fs.readFile(this.moderationLogPath, 'utf-8');
        logs = JSON.parse(data);
      } catch (e) {
        // File doesn't exist, start with empty array
      }

      logs.push({
        ...result,
        timestamp: result.timestamp || new Date().toISOString()
      });

      // Keep only last 1000 logs
      if (logs.length > 1000) {
        logs = logs.slice(-1000);
      }

      await fs.writeFile(this.moderationLogPath, JSON.stringify(logs, null, 2));
    } catch (error) {
      console.error('Failed to write moderation log:', error.message);
    }
  }

  async getModerationStats() {
    try {
      const data = await fs.readFile(this.moderationLogPath, 'utf-8');
      const logs = JSON.parse(data);
      
      const stats = {
        total: logs.length,
        passed: logs.filter(l => l.suggestion === 'pass').length,
        blocked: logs.filter(l => l.suggestion === 'block').length,
        review: logs.filter(l => l.suggestion === 'review').length,
        errors: logs.filter(l => !l.success).length,
        labels: {}
      };

      logs.forEach(log => {
        if (log.label) {
          stats.labels[log.label] = (stats.labels[log.label] || 0) + 1;
        }
      });

      return stats;
    } catch (error) {
      return {
        total: 0,
        passed: 0,
        blocked: 0,
        review: 0,
        errors: 0,
        labels: {}
      };
    }
  }

  async getRecentLogs(limit = 50) {
    try {
      const data = await fs.readFile(this.moderationLogPath, 'utf-8');
      const logs = JSON.parse(data);
      return logs.slice(-limit);
    } catch (error) {
      return [];
    }
  }
}

export default new ContentModerationService();