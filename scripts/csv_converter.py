"""
CSV数据转TypeScript数据脚本

将CSV格式的旅游数据转换为现有系统使用的TypeScript格式
"""

import csv
import json
from typing import List, Dict, Any
from collections import defaultdict


def read_tourism_csv(csv_file: str) -> List[Dict]:
    """
    读取旅游数据CSV文件

    CSV格式：
    城市ID, 城市名称, 年份, 月份, 游客量, 经度, 纬度
    """
    data = []

    with open(csv_file, 'r', encoding='utf-8-sig') as f:
        reader = csv.DictReader(f)
        for row in reader:
            data.append({
                "city_id": row.get("城市ID", row.get("city_id", "")),
                "city_name": row.get("城市名称", row.get("city_name", "")),
                "year": int(row.get("年份", row.get("year", 0))),
                "month": int(row.get("月份", row.get("month", 0))),
                "tourist_count": int(row.get("游客量", row.get("tourist_count", 0))),
                "lat": float(row.get("纬度", row.get("lat", 0))),
                "lng": float(row.get("经度", row.get("lng", 0)))
            })

    return data


def convert_to_typescript_format(csv_file: str, output_file: str = "converted_data.ts"):
    """
    将CSV数据转换为TypeScript格式

    Args:
        csv_file: 输入CSV文件路径
        output_file: 输出TypeScript文件路径
    """
    data = read_tourism_csv(csv_file)

    # 按城市分组
    cities_data = defaultdict(lambda: {
        "yearlyData": defaultdict(list),
        "info": {}
    })

    for row in data:
        city_id = row["city_id"]
        city_name = row["city_name"]

        # 更新城市基本信息
        if not cities_data[city_id]["info"]:
            cities_data[city_id]["info"] = {
                "id": city_id,
                "name": city_name,
                "lat": row["lat"],
                "lng": row["lng"],
                "touristCount": 0
            }

        # 按年月组织数据
        cities_data[city_id]["yearlyData"][row["year"]].append({
            "year": row["year"],
            "month": row["month"],
            "count": row["tourist_count"]
        })

        # 更新总游客量
        if row["month"] == 12:  # 一年结束，更新总游客量
            year_total = sum(d["count"] for d in cities_data[city_id]["yearlyData"][row["year"]])
            if cities_data[city_id]["info"]["touristCount"] == 0:
                cities_data[city_id]["info"]["touristCount"] = year_total

    # 生成TypeScript代码
    ts_lines = []
    ts_lines.append("import { City } from './types';")
    ts_lines.append("")
    ts_lines.append("export const cities: City[] = [")

    for city_id, city_data in cities_data.items():
        info = city_data["info"]
        yearly_data = city_data["yearlyData"]

        ts_lines.append("  {")
        ts_lines.append(f'    id: "{info["id"]}",')
        ts_lines.append(f'    name: "{info["name"]}",')
        ts_lines.append(f'    lat: {info["lat"]},')
        ts_lines.append(f'    lng: {info["lng"]},')
        ts_lines.append(f'    touristCount: {info["touristCount"]},')
        ts_lines.append(f'    description: "{info["name"]}是一个美丽的旅游城市。",')
        ts_lines.append(f'    bestTime: "春秋两季气候宜人，适合旅游。",')
        ts_lines.append(f'    transportation: "交通便利，可乘坐飞机、高铁或自驾前往。",')

        # 景点数据（空，使用默认值）
        ts_lines.append("    attractions: [],")

        # 年度数据
        ts_lines.append("    yearlyData: [")

        all_data = []
        for year in sorted(yearly_data.keys()):
            for month_data in yearly_data[year]:
                all_data.append(month_data)

        for i, data in enumerate(all_data):
            comma = "," if i < len(all_data) - 1 else ""
            ts_lines.append(
                f'      {{ year: {data["year"]}, month: {data["month"]}, count: {data["count"] }}}{comma}'
            )

        ts_lines.append("    ],")

        # 历史信息（可选字段，留空）
        ts_lines.append("  },")

    ts_lines.append("];")

    # 写入文件
    with open(output_file, 'w', encoding='utf-8') as f:
        f.write("\n".join(ts_lines))

    print(f"数据已转换并保存到 {output_file}")
    print(f"共转换 {len(cities_data)} 个城市的数据")

    return cities_data


def merge_with_existing_data(new_csv_file: str,
                              existing_data_file: str,
                              output_file: str):
    """
    将新数据与现有数据合并

    Args:
        new_csv_file: 新CSV数据文件
        existing_data_file: 现有data.ts文件
        output_file: 输出合并后的文件
    """
    import re

    # 读取新CSV数据
    new_data = read_tourism_csv(new_csv_file)
    new_cities = defaultdict(dict)

    for row in new_data:
        city_id = row["city_id"]
        if city_id not in new_cities:
            new_cities[city_id] = {
                "id": city_id,
                "name": row["city_name"],
                "lat": row["lat"],
                "lng": row["lng"],
                "touristCount": 0,
                "yearlyData": defaultdict(list)
            }

        new_cities[city_id]["yearlyData"][row["year"]].append({
            "year": row["year"],
            "month": row["month"],
            "count": row["tourist_count"]
        })

    # 计算年游客量
    for city_id in new_cities:
        year_data = new_cities[city_id]["yearlyData"]
        latest_year = max(year_data.keys())
        total = sum(d["count"] for d in year_data[latest_year])
        new_cities[city_id]["touristCount"] = total

    # 读取现有数据文件
    with open(existing_data_file, 'r', encoding='utf-8') as f:
        content = f.read()

    print(f"现有数据包含 {content.count('id:') - 1} 个城市")
    print(f"新数据包含 {len(new_cities)} 个城市")

    # 更新城市坐标
    for city_id, city_data in new_cities.items():
        # 查找并替换坐标
        pattern = rf'(id: ["\']' + city_id + rf'["\'].*?lat: )[\d.]+(,)'
        replacement = rf'\g<1>{city_data["lat"]}\2'

        new_content = re.sub(pattern, replacement, content, flags=re.DOTALL)

        if new_content != content:
            content = new_content
            print(f"更新 {city_data['name']} 的坐标: lat={city_data['lat']}, lng={city_data['lng']}")

    # 保存更新后的文件
    with open(output_file, 'w', encoding='utf-8') as f:
        f.write(content)

    print(f"\n数据已合并并保存到 {output_file}")
    print("请手动检查并更新 yearlyData 数据")


if __name__ == "__main__":
    print("=" * 50)
    print("CSV数据转TypeScript工具")
    print("=" * 50)
    print("1. 转换CSV为TypeScript格式")
    print("2. 合并到现有data.ts")
    print("=" * 50)

    choice = input("请选择功能 (1/2): ").strip()

    if choice == "1":
        csv_file = input("请输入CSV文件路径: ").strip() or "sample_tourism_data.csv"
        output_file = input("请输入输出文件路径: ").strip() or "converted_data.ts"
        convert_to_typescript_format(csv_file, output_file)

    elif choice == "2":
        csv_file = input("请输入新CSV文件路径: ").strip() or "sample_tourism_data.csv"
        existing_file = input("请输入现有data.ts文件路径: ").strip() or "../src/data.ts"
        output_file = input("请输入输出文件路径: ").strip() or "../src/data_new.ts"
        merge_with_existing_data(csv_file, existing_file, output_file)

    else:
        print("无效选择")

    print("\n完成！")
