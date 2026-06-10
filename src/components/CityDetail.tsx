import { City } from '../types';

interface CityDetailProps {
  city: City | null;
  onClose: () => void;
}

function CityDetail({ city, onClose }: CityDetailProps) {
  if (!city) return null;

  return (
    <div style={{
      position: 'fixed',
      top: '0',
      right: '0',
      width: '450px',
      height: '100vh',
      backgroundColor: 'white',
      boxShadow: '-2px 0 10px rgba(0,0,0,0.1)',
      zIndex: 1000,
      overflow: 'auto',
      padding: '24px'
    }}>
      <button
        onClick={onClose}
        style={{
          position: 'absolute',
          top: '16px',
          right: '16px',
          backgroundColor: 'transparent',
          border: 'none',
          fontSize: '24px',
          cursor: 'pointer',
          color: '#666'
        }}
      >
        ×
      </button>

      <h2 style={{ marginTop: '0', marginBottom: '8px', fontSize: '28px', color: '#333' }}>
        {city.name}
      </h2>
      <p style={{ color: '#666', marginBottom: '24px' }}>
        年游客量: {(city.touristCount / 10000).toFixed(0)}万人次
      </p>

      {city.description && (
        <div style={{ marginBottom: '20px' }}>
          <h3 style={{ fontSize: '16px', marginBottom: '8px', color: '#333' }}>
            城市介绍
          </h3>
          <p style={{ fontSize: '14px', color: '#666', lineHeight: '1.6' }}>
            {city.description}
          </p>
        </div>
      )}

      {city.bestTime && (
        <div style={{ marginBottom: '20px' }}>
          <h3 style={{ fontSize: '16px', marginBottom: '8px', color: '#333' }}>
            最佳旅游时间
          </h3>
          <p style={{ fontSize: '14px', color: '#666' }}>
            {city.bestTime}
          </p>
        </div>
      )}

      {city.transportation && (
        <div style={{ marginBottom: '24px' }}>
          <h3 style={{ fontSize: '16px', marginBottom: '8px', color: '#333' }}>
            交通情况
          </h3>
          <p style={{ fontSize: '14px', color: '#666' }}>
            {city.transportation}
          </p>
        </div>
      )}

      <h3 style={{ fontSize: '20px', marginBottom: '16px', color: '#1890ff' }}>
        热门景点
      </h3>

      {city.attractions.map((attraction) => (
        <div
          key={attraction.id}
          style={{
            marginBottom: '24px',
            padding: '16px',
            border: '1px solid #e8e8e8',
            borderRadius: '8px',
            backgroundColor: '#fafafa'
          }}
        >
          <h4 style={{ margin: '0 0 12px 0', fontSize: '18px', color: '#333' }}>
            {attraction.name}
          </h4>
          <img
            src={attraction.imageUrl}
            alt={attraction.name}
            style={{
              width: '100%',
              height: '200px',
              objectFit: 'cover',
              borderRadius: '4px',
              marginBottom: '12px'
            }}
          />
          <p style={{ margin: '0 0 12px 0', fontSize: '14px', color: '#666', lineHeight: '1.6' }}>
            {attraction.description}
          </p>
          <div style={{
            padding: '12px',
            backgroundColor: '#e6f7ff',
            borderLeft: '3px solid #1890ff',
            borderRadius: '4px'
          }}>
            <strong style={{ color: '#1890ff', fontSize: '14px' }}>打卡攻略：</strong>
            <p style={{ margin: '8px 0 0 0', fontSize: '13px', color: '#666', lineHeight: '1.6' }}>
              {attraction.checkInGuide}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

export default CityDetail;