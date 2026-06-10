"""
旅游数据爬虫脚本
用于从高德地图API获取城市坐标信息，并生成CSV模板

注意：高德地图API需要API Key才能使用
申请地址：https://lbs.amap.com/dev/key/app

游客量数据需要从官方统计年鉴或文旅部获取，本脚本不提供爬取功能
"""

import requests
import csv
import time
import json
from typing import List, Dict, Optional

# 高德地图配置 - 请替换为你的API Key
AMAP_API_KEY = "your_api_key_here"

# 高德地图地理编码API地址
GEOCODE_API_URL = "https://restapi.amap.com/v3/geocode/geo"

# 中国主要城市列表（可扩展）
CHINESE_CITIES = [
    # 直辖市
    {"name": "北京", "adcode": "110000"},
    {"name": "上海", "adcode": "310000"},
    {"name": "天津", "adcode": "120000"},
    {"name": "重庆", "adcode": "500000"},

    # 省会城市
    {"name": "广州", "adcode": "440100"},
    {"name": "深圳", "adcode": "440300"},
    {"name": "杭州", "adcode": "330100"},
    {"name": "南京", "adcode": "320100"},
    {"name": "成都", "adcode": "510100"},
    {"name": "西安", "adcode": "610100"},
    {"name": "武汉", "adcode": "420100"},
    {"name": "长沙", "adcode": "430100"},
    {"name": "郑州", "adcode": "410100"},
    {"name": "济南", "adcode": "370100"},
    {"name": "青岛", "adcode": "370200"},
    {"name": "石家庄", "adcode": "130100"},
    {"name": "太原", "adcode": "140100"},
    {"name": "沈阳", "adcode": "210100"},
    {"name": "长春", "adcode": "220100"},
    {"name": "哈尔滨", "adcode": "230100"},
    {"name": "南昌", "adcode": "360100"},
    {"name": "合肥", "adcode": "340100"},
    {"name": "昆明", "adcode": "530100"},
    {"name": "贵阳", "adcode": "520100"},
    {"name": "南宁", "adcode": "450100"},
    {"name": "福州", "adcode": "350100"},
    {"name": "厦门", "adcode": "350200"},
    {"name": "兰州", "adcode": "620100"},
    {"name": "乌鲁木齐", "adcode": "650100"},
    {"name": "拉萨", "adcode": "540100"},
    {"name": "呼和浩特", "adcode": "150100"},
    {"name": "海口", "adcode": "460100"},

    # 热门旅游城市
    {"name": "苏州", "adcode": "320500"},
    {"name": "无锡", "adcode": "320200"},
    {"name": "大连", "adcode": "210200"},
    {"name": "宁波", "adcode": "330200"},
    {"name": "温州", "adcode": "330300"},
    {"name": "洛阳", "adcode": "410300"},
    {"name": "开封", "adcode": "410200"},
    {"name": "桂林", "adcode": "450300"},
    {"name": "丽江", "adcode": "530700"},
    {"name": "大理", "adcode": "532900"},
    {"name": "三亚", "adcode": "460200"},
    {"name": "泰山", "adcode": "370900"},
    {"name": "黄山", "adcode": "341000"},
    {"name": "张家界", "adcode": "430800"},
    {"name": "凤凰", "adcode": "433123"},
    {"name": "峨眉山", "adcode": "511800"},
    {"name": "九寨沟", "adcode": "513225"},
]


def get_city_coordinates(city_name: str, api_key: str) -> Optional[Dict]:
    """
    通过高德地图API获取城市坐标

    Args:
        city_name: 城市名称
        api_key: 高德地图API Key

    Returns:
        包含经纬度的字典，如果失败返回None
    """
    params = {
        "key": api_key,
        "address": city_name,
        "city": city_name
    }

    try:
        response = requests.get(GEOCODE_API_URL, params=params, timeout=10)
        data = response.json()

        if data.get("status") == "1" and data.get("geocodes"):
            geocode = data["geocodes"][0]
            location = geocode.get("location", "").split(",")

            if len(location) == 2:
                return {
                    "name": city_name,
                    "lng": float(location[0]),
                    "lat": float(location[1]),
                    "adcode": geocode.get("adcode", ""),
                    "province": geocode.get("province", ""),
                    "city": geocode.get("city", ""),
                    "district": geocode.get("district", "")
                }
    except Exception as e:
        print(f"获取 {city_name} 坐标失败: {e}")

    return None


def crawl_all_cities(api_key: str, output_file: str = "city_coordinates.csv"):
    """
    爬取所有城市的坐标信息

    Args:
        api_key: 高德地图API Key
        output_file: 输出CSV文件路径
    """
    results = []

    print(f"开始爬取 {len(CHINESE_CITIES)} 个城市的坐标信息...")
    print("=" * 50)

    for i, city in enumerate(CHINESE_CITIES):
        city_name = city["name"]
        print(f"[{i+1}/{len(CHINESE_CITIES)}] 正在获取 {city_name}...", end=" ")

        result = get_city_coordinates(city_name, api_key)

        if result:
            results.append(result)
            print(f"✓ 经度: {result['lng']:.4f}, 纬度: {result['lat']:.4f}")
        else:
            # 使用备用数据
            print(f"✗ API失败，使用备用坐标")
            results.append({
                "name": city_name,
                "lng": 0,
                "lat": 0,
                "adcode": city.get("adcode", ""),
                "province": "",
                "city": city_name,
                "district": ""
            })

        # 避免请求过快
        if (i + 1) % 10 == 0:
            print(f"\n已爬取 {i+1} 个城市，暂停 2 秒...")
            time.sleep(2)

    # 保存为CSV
    save_to_csv(results, output_file)
    print(f"\n数据已保存到 {output_file}")
    print(f"成功获取 {len([r for r in results if r['lng'] != 0])} 个城市坐标")

    return results


def save_to_csv(data: List[Dict], filename: str):
    """保存数据到CSV文件"""
    if not data:
        print("没有数据可保存")
        return

    # CSV表头
    headers = ["城市名称", "经度", "纬度", "行政区划代码", "省份", "城市", "区县"]

    with open(filename, 'w', newline='', encoding='utf-8-sig') as f:
        writer = csv.writer(f)
        writer.writerow(headers)

        for item in data:
            writer.writerow([
                item.get("name", ""),
                item.get("lng", 0),
                item.get("lat", 0),
                item.get("adcode", ""),
                item.get("province", ""),
                item.get("city", ""),
                item.get("district", "")
            ])


def create_tourism_data_template(city_coordinates_file: str,
                                 output_file: str = "tourism_data_template.csv"):
    """
    创建旅游数据模板CSV

    Args:
        city_coordinates_file: 城市坐标CSV文件
        output_file: 输出的模板文件路径
    """
    cities = []

    # 读取城市坐标
    with open(city_coordinates_file, 'r', encoding='utf-8-sig') as f:
        reader = csv.DictReader(f)
        for row in reader:
            if row['经度'] and float(row['经度']) != 0:
                cities.append({
                    "city_id": row['城市名称'].lower(),
                    "city_name": row['城市名称'],
                    "lat": float(row['纬度']),
                    "lng": float(row['经度'])
                })

    # 生成年度数据模板（2020-2024）
    years = [2020, 2021, 2022, 2023, 2024]
    months = list(range(1, 13))

    headers = ["城市ID", "城市名称", "年份", "月份", "游客量", "经度", "纬度"]

    with open(output_file, 'w', newline='', encoding='utf-8-sig') as f:
        writer = csv.writer(f)
        writer.writerow(headers)

        for city in cities:
            for year in years:
                for month in months:
                    writer.writerow([
                        city["city_id"],
                        city["city_name"],
                        year,
                        month,
                        0,  # 游客量需要手动填写
                        city["lng"],
                        city["lat"]
                    ])

    print(f"旅游数据模板已生成: {output_file}")
    print(f"请手动填充游客量数据（单位：人次）")
    print(f"共 {len(cities)} 个城市 × {len(years)} 年 × {len(months)} 月 = {len(cities) * len(years) * len(months)} 条记录")


def generate_sample_data():
    """生成示例数据（用于测试）"""
    print("=" * 50)
    print("正在生成示例数据...")

    sample_cities = [
        {"id": "beijing", "name": "北京", "lat": 39.9042, "lng": 116.4074},
        {"id": "shanghai", "name": "上海", "lat": 31.2304, "lng": 121.4737},
        {"id": "guangzhou", "name": "广州", "lat": 23.1291, "lng": 113.2644},
        {"id": "shenzhen", "name": "深圳", "lat": 22.5431, "lng": 114.0579},
        {"id": "hangzhou", "name": "杭州", "lat": 30.2741, "lng": 120.1551},
        {"id": "chengdu", "name": "成都", "lat": 30.5728, "lng": 104.0668},
        {"id": "xian", "name": "西安", "lat": 34.3416, "lng": 108.9398},
        {"id": "nanjing", "name": "南京", "lat": 32.0603, "lng": 118.7969},
        {"id": "wuhan", "name": "武汉", "lat": 30.5928, "lng": 114.3055},
        {"id": "chongqing", "name": "重庆", "lat": 29.5630, "lng": 106.5516},
    ]

    output_file = "sample_tourism_data.csv"
    headers = ["城市ID", "城市名称", "年份", "月份", "游客量", "经度", "纬度"]

    with open(output_file, 'w', newline='', encoding='utf-8-sig') as f:
        writer = csv.writer(f)
        writer.writerow(headers)

        for city in sample_cities:
            for year in range(2020, 2025):
                for month in range(1, 13):
                    # 生成模拟数据（基于城市特点）
                    base_count = 1000000 + hash(f"{city['id']}{year}{month}") % 5000000
                    writer.writerow([
                        city["id"],
                        city["name"],
                        year,
                        month,
                        base_count,
                        city["lng"],
                        city["lat"]
                    ])

    print(f"示例数据已生成: {output_file}")
    return output_file


if __name__ == "__main__":
    print("旅游数据爬虫工具")
    print("=" * 50)
    print("1. 从高德地图API获取城市坐标（需要API Key）")
    print("2. 生成旅游数据模板")
    print("3. 生成示例数据（用于测试）")
    print("=" * 50)

    choice = input("请选择功能 (1/2/3): ").strip()

    if choice == "1":
        api_key = input("请输入高德地图API Key: ").strip()
        if api_key and api_key != "your_api_key_here":
            city_coords_file = "city_coordinates.csv"
            crawl_all_cities(api_key, city_coords_file)

            # 询问是否生成旅游数据模板
            create_template = input("\n是否生成旅游数据模板？(y/n): ").strip().lower()
            if create_template == 'y':
                create_tourism_data_template(city_coords_file)
        else:
            print("API Key无效，使用示例数据")
            generate_sample_data()

    elif choice == "2":
        coords_file = input("请输入城市坐标CSV文件路径: ").strip()
        if coords_file:
            output_file = input("请输入输出文件名: ").strip() or "tourism_data_template.csv"
            create_tourism_data_template(coords_file, output_file)

    elif choice == "3":
        generate_sample_data()

    else:
        print("无效选择，使用示例数据")
        generate_sample_data()

    print("\n完成！")
