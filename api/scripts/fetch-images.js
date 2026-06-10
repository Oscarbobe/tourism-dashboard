import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { getImageForCity, initializeCache } from '../services/image-service.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CITIES_DATA = [
  { id: 'beijing', name: '北京', attractions: ['故宫博物院', '长城', '天坛'] },
  { id: 'shanghai', name: '上海', attractions: ['外滩', '东方明珠', '豫园'] },
  { id: 'hangzhou', name: '杭州', attractions: ['西湖', '灵隐寺', '千岛湖'] },
  { id: 'chengdu', name: '成都', attractions: ['大熊猫基地', '宽窄巷子', '锦里'] },
  { id: 'xian', name: '西安', attractions: ['兵马俑', '大雁塔', '城墙'] }
];

async function main() {
  console.log('=' .repeat(60));
  console.log('🚀 Starting Batch Image Fetch');
  console.log('=' .repeat(60));

  await initializeCache();

  const results = [];
  let successCount = 0;
  let failCount = 0;

  for (const city of CITIES_DATA) {
    console.log(`\n📍 Processing city: ${city.name}`);
    console.log('-' .repeat(60));

    for (const attraction of city.attractions) {
      const searchName = `${city.name} ${attraction}`;
      console.log(`\n  🔍 Fetching for: ${searchName}`);

      try {
        const result = await getImageForCity(searchName, city.id, attraction);
        
        results.push({
          city: city.name,
          cityId: city.id,
          attraction,
          ...result
        });

        if (result.url) {
          successCount++;
          console.log(`  ✅ Success: ${result.source} ${result.cached ? '(cached)' : ''}`);
        } else {
          failCount++;
          console.log(`  ❌ Failed`);
        }
      } catch (error) {
        failCount++;
        console.error(`  ❌ Error:`, error.message);
      }

      await new Promise(resolve => setTimeout(resolve, 500));
    }
  }

  console.log('\n' + '=' .repeat(60));
  console.log('📊 Fetch Complete');
  console.log('=' .repeat(60));
  console.log(`  ✅ Success: ${successCount}`);
  console.log(`  ❌ Failed: ${failCount}`);
  console.log(`  📈 Total: ${successCount + failCount}`);
  console.log('=' .repeat(60));

  const outputPath = path.join(__dirname, '..', 'cache', 'image-results.json');
  await fs.writeFile(outputPath, JSON.stringify(results, null, 2));
  console.log(`\n📄 Results saved to: ${outputPath}`);
}

main().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
