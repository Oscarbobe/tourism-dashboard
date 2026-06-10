import { useState, useEffect } from 'react';
import MapView from './components/MapView';
import HeatmapView from './components/HeatmapView';
import CityDetail from './components/CityDetail';
import Statistics from './components/Statistics';
import { cities } from './data';
import { City } from './types';

function App() {
  // 从localStorage读取状态，如果不存在则使用默认值
  const [selectedCity, setSelectedCity] = useState<City | null>(() => {
    const savedCity = localStorage.getItem('selectedCity');
    return savedCity ? JSON.parse(savedCity) : null;
  });
  const [activeTab, setActiveTab] = useState<'map' | 'heatmap' | 'statistics'>(() => {
    const savedTab = localStorage.getItem('activeTab');
    return savedTab as 'map' | 'heatmap' | 'statistics' || 'map';
  });
  
  // 当状态变化时，将状态保存到localStorage
  useEffect(() => {
    localStorage.setItem('activeTab', activeTab);
  }, [activeTab]);
  
  useEffect(() => {
    if (selectedCity) {
      localStorage.setItem('selectedCity', JSON.stringify(selectedCity));
    } else {
      localStorage.removeItem('selectedCity');
    }
  }, [selectedCity]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', fontFamily: 'Arial, sans-serif' }}>
      <header style={{
        backgroundColor: '#001529',
        color: 'white',
        padding: '16px 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
      }}>
        <h1 style={{ margin: '0', fontSize: '24px', fontWeight: 'bold' }}>
          🗺️ 旅游数据可视化平台
        </h1>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={() => setActiveTab('map')}
            style={{
              padding: '8px 24px',
              backgroundColor: activeTab === 'map' ? '#1890ff' : 'transparent',
              color: 'white',
              border: activeTab === 'map' ? 'none' : '1px solid rgba(255,255,255,0.3)',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '14px',
              transition: 'all 0.3s'
            }}
          >
            地图视图
          </button>
          <button
            onClick={() => setActiveTab('heatmap')}
            style={{
              padding: '8px 24px',
              backgroundColor: activeTab === 'heatmap' ? '#1890ff' : 'transparent',
              color: 'white',
              border: activeTab === 'heatmap' ? 'none' : '1px solid rgba(255,255,255,0.3)',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '14px',
              transition: 'all 0.3s'
            }}
          >
            热力图
          </button>
          <button
            onClick={() => setActiveTab('statistics')}
            style={{
              padding: '8px 24px',
              backgroundColor: activeTab === 'statistics' ? '#1890ff' : 'transparent',
              color: 'white',
              border: activeTab === 'statistics' ? 'none' : '1px solid rgba(255,255,255,0.3)',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '14px',
              transition: 'all 0.3s'
            }}
          >
            数据统计
          </button>
        </div>
      </header>

      <div style={{ flex: 1, display: 'flex', position: 'relative', overflow: 'hidden' }}>
        <main style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
          {activeTab === 'map' ? (
            <MapView cities={cities} onCityClick={setSelectedCity} />
          ) : activeTab === 'heatmap' ? (
            <HeatmapView cities={cities} onCityClick={setSelectedCity} />
          ) : (
            <Statistics cities={cities} />
          )}
        </main>

        {(activeTab === 'map' || activeTab === 'heatmap') && (
          <CityDetail city={selectedCity} onClose={() => setSelectedCity(null)} />
        )}
      </div>
    </div>
  );
}

export default App;