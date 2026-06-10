@echo off
chcp 65001 > nul
echo ================================================
echo        旅游数据爬虫工具
echo ================================================
echo.
echo 请选择操作：
echo.
echo 1. 从高德地图API获取城市坐标（需要API Key）
echo 2. 生成旅游数据CSV模板
echo 3. 生成示例数据（用于测试）
echo 4. CSV转TypeScript格式
echo 5. 退出
echo.
echo ================================================
echo.

set /p choice=请输入选项 (1-5):

if "%choice%"=="1" goto api_crawl
if "%choice%"=="2" goto generate_template
if "%choice%"=="3" goto generate_sample
if "%choice%"=="4" goto convert_csv
if "%choice%"=="5" goto end

:api_crawl
echo.
echo 正在启动API爬虫...
python scripts\crawler.py
goto done

:generate_template
echo.
echo 请确保已有城市坐标CSV文件
echo 请输入坐标CSV文件路径（留空使用默认）:
set /p coords_file=
if "%coords_file%"=="" set coords_file=city_coordinates.csv
python scripts\csv_converter.py
goto done

:generate_sample
echo.
echo 正在生成示例数据...
python -c "
import csv

sample_cities = [
    {'id': 'beijing', 'name': '北京', 'lat': 39.9042, 'lng': 116.4074},
    {'id': 'shanghai', 'name': '上海', 'lat': 31.2304, 'lng': 121.4737},
    {'id': 'hangzhou', 'name': '杭州', 'lat': 30.2741, 'lng': 120.1551},
    {'id': 'chengdu', 'name': '成都', 'lat': 30.5728, 'lng': 104.0668},
    {'id': 'xian', 'name': '西安', 'lat': 34.3416, 'lng': 108.9398},
]

with open('data\\sample_tourism_data.csv', 'w', newline='', encoding='utf-8-sig') as f:
    writer = csv.writer(f)
    writer.writerow(['城市ID', '城市名称', '年份', '月份', '游客量', '经度', '纬度'])
    for city in sample_cities:
        for year in range(2020, 2025):
            for month in range(1, 13):
                base = 1000000 + hash(f'{city[\"id\"]}{year}{month}') % 5000000
                writer.writerow([
                    city['id'],
                    city['name'],
                    year,
                    month,
                    base,
                    city['lng'],
                    city['lat']
                ])

print('示例数据已生成: data\\sample_tourism_data.csv')
"
goto done

:convert_csv
echo.
echo 请输入CSV文件路径（留空使用示例数据）:
set /p csv_file=
if "%csv_file%"=="" set csv_file=data\sample_tourism_data.csv
python scripts\csv_converter.py
goto done

:done
echo.
echo ================================================
echo 操作完成！
echo ================================================
pause

:end
