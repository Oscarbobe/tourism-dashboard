import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { Icon } from 'leaflet';
import { City } from '../types';
import { useEffect } from 'react';

// 地图初始化组件
function MapInitializer() {
  const map = useMap();
  useEffect(() => {
    // 确保地图正确初始化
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

interface MapProps {
  cities: City[];
  onCityClick: (city: City) => void;
}

function MapView({ cities, onCityClick }: MapProps) {
  return (
    <div style={{ height: '100%', width: '100%', position: 'relative' }}>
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
        
        {/* 城市标记 */}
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
                  <button
                    onClick={() => onCityClick(city)}
                    style={{
                      marginTop: '8px',
                      padding: '4px 12px',
                      backgroundColor: '#1890ff',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer'
                    }}
                  >
                    查看详情
                  </button>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}

export default MapView;