import { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { City } from '../types';

interface StatisticsProps {
  cities: City[];
}

function Statistics({ cities }: StatisticsProps) {
  // 月度趋势图表的状态
  const [monthlyVisibleCities, setMonthlyVisibleCities] = useState<Record<string, boolean>>(
    cities.reduce((acc, city) => {
      acc[city.id] = true;
      return acc;
    }, {} as Record<string, boolean>)
  );

  // 年度对比图表的状态
  const [yearlyVisibleCities, setYearlyVisibleCities] = useState<Record<string, boolean>>(
    cities.reduce((acc, city) => {
      acc[city.id] = true;
      return acc;
    }, {} as Record<string, boolean>)
  );

  // 月度趋势图表的切换函数
  const toggleMonthlyCityVisibility = (cityId: string) => {
    setMonthlyVisibleCities(prev => ({
      ...prev,
      [cityId]: !prev[cityId]
    }));
  };

  const toggleAllMonthlyCities = () => {
    const allVisible = Object.values(monthlyVisibleCities).every(visible => visible);
    const newState: Record<string, boolean> = {};
    cities.forEach(city => {
      newState[city.id] = !allVisible;
    });
    setMonthlyVisibleCities(newState);
  };

  const getMonthlyVisibleCities = () => {
    return cities.filter(city => monthlyVisibleCities[city.id]);
  };

  // 年度对比图表的切换函数
  const toggleYearlyCityVisibility = (cityId: string) => {
    setYearlyVisibleCities(prev => ({
      ...prev,
      [cityId]: !prev[cityId]
    }));
  };

  const toggleAllYearlyCities = () => {
    const allVisible = Object.values(yearlyVisibleCities).every(visible => visible);
    const newState: Record<string, boolean> = {};
    cities.forEach(city => {
      newState[city.id] = !allVisible;
    });
    setYearlyVisibleCities(newState);
  };

  const getYearlyVisibleCities = () => {
    return cities.filter(city => yearlyVisibleCities[city.id]);
  };

  // 城市年度趋势图表的状态
  const [cityYearlyVisibleCities, setCityYearlyVisibleCities] = useState<Record<string, boolean>>(
    cities.reduce((acc, city) => {
      acc[city.id] = true;
      return acc;
    }, {} as Record<string, boolean>)
  );

  const toggleCityYearlyVisibility = (cityId: string) => {
    setCityYearlyVisibleCities(prev => ({
      ...prev,
      [cityId]: !prev[cityId]
    }));
  };

  const toggleAllCityYearlyCities = () => {
    const allVisible = Object.values(cityYearlyVisibleCities).every(visible => visible);
    const newState: Record<string, boolean> = {};
    cities.forEach(city => {
      newState[city.id] = !allVisible;
    });
    setCityYearlyVisibleCities(newState);
  };

  const getCityYearlyVisibleCities = () => {
    return cities.filter(city => cityYearlyVisibleCities[city.id]);
  };

  const getFilteredCityYearlyTrend = () => {
    const years = [2020, 2021, 2022, 2023, 2024];
    const visibleCityList = getCityYearlyVisibleCities();
    return years.map(year => {
      const yearData: any = { 年份: year.toString() };
      visibleCityList.forEach(city => {
        const total = city.yearlyData
          .filter(d => d.year === year)
          .reduce((sum, d) => sum + d.count, 0);
        yearData[city.name] = Math.round(total / 10000);
      });
      return yearData;
    });
  };

  const getMonthlyDataByCity = (year: number) => {
    const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
    const visibleCityList = getMonthlyVisibleCities();
    return months.map((month, index) => {
      const monthData: any = { month };
      visibleCityList.forEach(city => {
        const data = city.yearlyData.find(d => d.year === year && d.month === index + 1);
        monthData[city.name] = Math.round((data?.count || 0) / 10000);
      });
      return monthData;
    });
  };

  const getYearlyComparisonByCity = () => {
    const years = [2020, 2021, 2022, 2023, 2024];
    const visibleCityList = getYearlyVisibleCities();
    return years.map(year => {
      const yearData: any = { 年份: year.toString() };
      visibleCityList.forEach(city => {
        const total = city.yearlyData
          .filter(d => d.year === year)
          .reduce((sum, d) => sum + d.count, 0);
        yearData[city.name] = Math.round(total / 10000);
      });
      return yearData;
    });
  };

  const [selectedYear, setSelectedYear] = useState<number>(2024);

  const getCityComparison = (year: number) => {
    return cities.map(city => {
      const total = city.yearlyData
        .filter(d => d.year === year)
        .reduce((sum, d) => sum + d.count, 0);
      return { 城市: city.name, 游客量: Math.round(total / 10000) };
    });
  };



  const getColors = (index: number) => {
    const colors = ['#1890ff', '#52c41a', '#faad14', '#f5222d', '#722ed1', '#13c2c2'];
    return colors[index % colors.length];
  };

  return (
    <div style={{ padding: '24px', backgroundColor: 'white' }}>
      <h2 style={{ fontSize: '24px', marginBottom: '24px', color: '#333' }}>
        历年旅游数据统计
      </h2>

      <div style={{ marginBottom: '32px' }}>
        <h3 style={{ fontSize: '18px', marginBottom: '16px', color: '#666' }}>
          2024年月度游客量趋势（按城市划分）
        </h3>
        <div style={{ marginBottom: '16px', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          <button
            onClick={toggleAllMonthlyCities}
            style={{
              padding: '6px 12px',
              borderRadius: '4px',
              border: '1px solid #d9d9d9',
              backgroundColor: Object.values(monthlyVisibleCities).every(visible => visible) ? '#1890ff' : 'white',
              color: Object.values(monthlyVisibleCities).every(visible => visible) ? 'white' : '#333',
              cursor: 'pointer',
              fontSize: '12px',
              transition: 'all 0.3s'
            }}
          >
            全选 {Object.values(monthlyVisibleCities).every(visible => visible) ? '✓' : '✗'}
          </button>
          {cities.map((city, index) => (
            <button
              key={city.id}
              onClick={() => toggleMonthlyCityVisibility(city.id)}
              style={{
                padding: '6px 12px',
                borderRadius: '4px',
                border: '1px solid #d9d9d9',
                backgroundColor: monthlyVisibleCities[city.id] ? getColors(index) : 'white',
                color: monthlyVisibleCities[city.id] ? 'white' : '#333',
                cursor: 'pointer',
                fontSize: '12px',
                transition: 'all 0.3s'
              }}
            >
              {city.name} {monthlyVisibleCities[city.id] ? '✓' : '✗'}
            </button>
          ))}
        </div>
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={getMonthlyDataByCity(2024)}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Legend />
            {getMonthlyVisibleCities().map((city) => (
              <Line 
                key={city.id} 
                type="monotone" 
                dataKey={city.name} 
                stroke={getColors(cities.findIndex(c => c.id === city.id))} 
                strokeWidth={2} 
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div style={{ marginBottom: '32px' }}>
        <h3 style={{ fontSize: '18px', marginBottom: '16px', color: '#666' }}>
          2020-2024年年度游客量对比（按城市划分）
        </h3>
        <div style={{ marginBottom: '16px', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          <button
            onClick={toggleAllYearlyCities}
            style={{
              padding: '6px 12px',
              borderRadius: '4px',
              border: '1px solid #d9d9d9',
              backgroundColor: Object.values(yearlyVisibleCities).every(visible => visible) ? '#1890ff' : 'white',
              color: Object.values(yearlyVisibleCities).every(visible => visible) ? 'white' : '#333',
              cursor: 'pointer',
              fontSize: '12px',
              transition: 'all 0.3s'
            }}
          >
            全选 {Object.values(yearlyVisibleCities).every(visible => visible) ? '✓' : '✗'}
          </button>
          {cities.map((city, index) => (
            <button
              key={city.id}
              onClick={() => toggleYearlyCityVisibility(city.id)}
              style={{
                padding: '6px 12px',
                borderRadius: '4px',
                border: '1px solid #d9d9d9',
                backgroundColor: yearlyVisibleCities[city.id] ? getColors(index) : 'white',
                color: yearlyVisibleCities[city.id] ? 'white' : '#333',
                cursor: 'pointer',
                fontSize: '12px',
                transition: 'all 0.3s'
              }}
            >
              {city.name} {yearlyVisibleCities[city.id] ? '✓' : '✗'}
            </button>
          ))}
        </div>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={getYearlyComparisonByCity()}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="年份" />
            <YAxis />
            <Tooltip />
            <Legend />
            {getYearlyVisibleCities().map((city) => (
              <Bar 
                key={city.id} 
                dataKey={city.name} 
                fill={getColors(cities.findIndex(c => c.id === city.id))} 
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div style={{ marginBottom: '32px' }}>
        <h3 style={{ fontSize: '18px', marginBottom: '16px', color: '#666' }}>
          {selectedYear}年各城市游客量对比
        </h3>
        <div style={{ marginBottom: '16px', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {[2020, 2021, 2022, 2023, 2024].map(year => (
            <button
              key={year}
              onClick={() => setSelectedYear(year)}
              style={{
                padding: '6px 12px',
                borderRadius: '4px',
                border: '1px solid #d9d9d9',
                backgroundColor: selectedYear === year ? '#1890ff' : 'white',
                color: selectedYear === year ? 'white' : '#333',
                cursor: 'pointer',
                fontSize: '12px',
                transition: 'all 0.3s'
              }}
            >
              {year}年
            </button>
          ))}
        </div>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={getCityComparison(selectedYear)}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="城市" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="游客量" fill="#faad14" />
          </BarChart>
        </ResponsiveContainer>
      </div>
      
      <div>
        <h3 style={{ fontSize: '18px', marginBottom: '16px', color: '#666' }}>
          各城市年度游客量趋势对比
        </h3>
        <div style={{ marginBottom: '16px', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          <button
            onClick={toggleAllCityYearlyCities}
            style={{
              padding: '6px 12px',
              borderRadius: '4px',
              border: '1px solid #d9d9d9',
              backgroundColor: Object.values(cityYearlyVisibleCities).every(visible => visible) ? '#1890ff' : 'white',
              color: Object.values(cityYearlyVisibleCities).every(visible => visible) ? 'white' : '#333',
              cursor: 'pointer',
              fontSize: '12px',
              transition: 'all 0.3s'
            }}
          >
            全选 {Object.values(cityYearlyVisibleCities).every(visible => visible) ? '✓' : '✗'}
          </button>
          {cities.map((city, index) => (
            <button
              key={city.id}
              onClick={() => toggleCityYearlyVisibility(city.id)}
              style={{
                padding: '6px 12px',
                borderRadius: '4px',
                border: '1px solid #d9d9d9',
                backgroundColor: cityYearlyVisibleCities[city.id] ? getColors(index) : 'white',
                color: cityYearlyVisibleCities[city.id] ? 'white' : '#333',
                cursor: 'pointer',
                fontSize: '12px',
                transition: 'all 0.3s'
              }}
            >
              {city.name} {cityYearlyVisibleCities[city.id] ? '✓' : '✗'}
            </button>
          ))}
        </div>
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={getFilteredCityYearlyTrend()}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="年份" />
            <YAxis />
            <Tooltip />
            <Legend />
            {getCityYearlyVisibleCities().map((city) => (
              <Line 
                key={city.id} 
                type="monotone" 
                dataKey={city.name} 
                stroke={getColors(cities.findIndex(c => c.id === city.id))} 
                strokeWidth={2} 
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default Statistics;