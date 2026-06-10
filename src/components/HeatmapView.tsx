import { MapContainer, TileLayer, Marker, Popup, CircleMarker, Tooltip, useMap } from 'react-leaflet';
import { Icon } from 'leaflet';
import { useEffect } from 'react';
import { City } from '../types';

function MapInitializer() {
  const map = useMap();
  useEffect(() => {
    setTimeout(() => {
      map.invalidateSize();
    }, 100);
  }, [map]);
  return null;
}

const customIcon = new Icon({
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

interface HeatmapProps {
  cities: City[];
  selectedYear: number;
  selectedMonth: number;
  onYearChange: (year: number) => void;
  onMonthChange: (month: number) => void;
  onCityClick: (city: City) => void;
  onHistoryClick?: (city: City) => void;
}

function HeatmapView({ cities, selectedYear, selectedMonth, onYearChange, onMonthChange, onCityClick, onHistoryClick }: HeatmapProps) {
  useEffect(() => {
    localStorage.setItem('heatmapYear', selectedYear.toString());
  }, [selectedYear]);

  useEffect(() => {
    localStorage.setItem('heatmapMonth', selectedMonth.toString());
  }, [selectedMonth]);

  const months = [
    { value: 1, label: '1月' },
    { value: 2, label: '2月' },
    { value: 3, label: '3月' },
    { value: 4, label: '4月' },
    { value: 5, label: '5月' },
    { value: 6, label: '6月' },
    { value: 7, label: '7月' },
    { value: 8, label: '8月' },
    { value: 9, label: '9月' },
    { value: 10, label: '10月' },
    { value: 11, label: '11月' },
    { value: 12, label: '12月' }
  ];

  const years = [2020, 2021, 2022, 2023, 2024];

  const getHeatColor = (count: number) => {
    const intensity = Math.min(count / 3000000, 1);
    if (intensity < 0.2) {
      return '#3498db';
    } else if (intensity < 0.4) {
      return '#2980b9';
    } else if (intensity < 0.6) {
      return '#2ecc71';
    } else if (intensity < 0.8) {
      return '#f1c40f';
    } else {
      return '#e74c3c';
    }
  };

  const getHeatRadius = (count: number) => {
    const intensity = Math.min(count / 3000000, 1);
    return 10 + intensity * 20;
  };

  return (
    <div style={{ height: '100%', width: '100%', position: 'relative' }}>
      <div style={{
        position: 'absolute',
        top: '10px',
        left: '10px',
        zIndex: 1000,
        backgroundColor: 'white',
        padding: '10px',
        borderRadius: '8px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px'
      }}>
        <h4 style={{ margin: '0 0 8px 0', fontSize: '14px', color: '#333' }}>选择时间</h4>
        <div style={{ display: 'flex', gap: '8px' }}>
          <select
            value={selectedYear}
            onChange={(e) => onYearChange(Number(e.target.value))}
            style={{
              padding: '4px 8px',
              border: '1px solid #d9d9d9',
              borderRadius: '4px',
              fontSize: '12px'
            }}
          >
            {years.map(year => (
              <option key={year} value={year}>{year}年</option>
            ))}
          </select>
          <select
            value={selectedMonth}
            onChange={(e) => onMonthChange(Number(e.target.value))}
            style={{
              padding: '4px 8px',
              border: '1px solid #d9d9d9',
              borderRadius: '4px',
              fontSize: '12px'
            }}
          >
            {months.map(month => (
              <option key={month.value} value={month.value}>{month.label}</option>
            ))}
          </select>
        </div>
        <p style={{ margin: '8px 0 0 0', fontSize: '12px', color: '#666' }}>
          热力图显示 {selectedYear}年{selectedMonth}月各城市游客量分布
        </p>
      </div>

      <div style={{
        position: 'absolute',
        bottom: '10px',
        right: '10px',
        zIndex: 1000,
        backgroundColor: 'white',
        padding: '10px',
        borderRadius: '8px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
        display: 'flex',
        flexDirection: 'column',
        gap: '6px'
      }}>
        <h4 style={{ margin: '0 0 8px 0', fontSize: '14px', color: '#333' }}>游客量图例</h4>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '20px', height: '20px', backgroundColor: '#3498db', borderRadius: '50%' }}></div>
          <span style={{ fontSize: '12px', color: '#666' }}>0-60万人次</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '20px', height: '20px', backgroundColor: '#2980b9', borderRadius: '50%' }}></div>
          <span style={{ fontSize: '12px', color: '#666' }}>60-120万人次</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '20px', height: '20px', backgroundColor: '#2ecc71', borderRadius: '50%' }}></div>
          <span style={{ fontSize: '12px', color: '#666' }}>120-180万人次</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '20px', height: '20px', backgroundColor: '#f1c40f', borderRadius: '50%' }}></div>
          <span style={{ fontSize: '12px', color: '#666' }}>180-240万人次</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: '20px', height: '20px', backgroundColor: '#e74c3c', borderRadius: '50%' }}></div>
          <span style={{ fontSize: '12px', color: '#666' }}>240万人次以上</span>
        </div>
      </div>

      <MapContainer
        center={[35.8617, 104.1954]}
        zoom={4}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.amap.com">高德地图</a> contributors'
          url="https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}"
          subdomains="1234"
          maxZoom={19}
          minZoom={2}
        />
        <MapInitializer />

        {cities.map((city) => {
          if (!city || typeof city.lat !== 'number' || typeof city.lng !== 'number') {
            return null;
          }
          const data = city.yearlyData.find(d => d.year === selectedYear && d.month === selectedMonth);
          const count = data?.count || 0;
          const color = getHeatColor(count);
          const radius = getHeatRadius(count);

          return (
            <CircleMarker
              key={`heat-${city.id}`}
              center={[city.lat, city.lng]}
              radius={radius}
              fillColor={color}
              color={color}
              weight={1}
              opacity={0.7}
              fillOpacity={0.5}
            >
              <Tooltip direction="top" offset={[0, -radius]}>
                <div>
                  <strong>{city.name}</strong>
                  <p>游客量: {(count / 10000).toFixed(0)}万人次</p>
                </div>
              </Tooltip>
            </CircleMarker>
          );
        })}

        {cities.map((city) => {
          if (!city || typeof city.lat !== 'number' || typeof city.lng !== 'number') {
            return null;
          }
          return (
            <Marker
              key={city.id}
              position={[city.lat, city.lng]}
              icon={customIcon}
              eventHandlers={{
                click: () => onCityClick(city)
              }}
            >
              <Popup>
                <div className="popup-content">
                  <h3 style={{ margin: '0 0 8px 0', fontSize: '16px' }}>{city.name}</h3>
                  <p style={{ margin: '0', fontSize: '14px', color: '#666' }}>
                    年游客量: {(city.touristCount / 10000).toFixed(0)}万人次
                  </p>
                  <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <button
                      onClick={() => onHistoryClick && onHistoryClick(city)}
                      style={{
                        padding: '6px 12px',
                        backgroundColor: '#52c41a',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '13px',
                        width: '100%',
                        transition: 'background-color 0.2s'
                      }}
                      onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#389e0d'}
                      onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#52c41a'}
                    >
                      📜 人文历史
                    </button>
                    <button
                      onClick={() => onCityClick(city)}
                      style={{
                        padding: '6px 12px',
                        backgroundColor: '#1890ff',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '13px',
                        width: '100%',
                        transition: 'background-color 0.2s'
                      }}
                      onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#096dd9'}
                      onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#1890ff'}
                    >
                      🏞️ 景点攻略
                    </button>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}

export default HeatmapView;
