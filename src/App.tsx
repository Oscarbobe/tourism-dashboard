import { useState, useEffect } from 'react';
import HeatmapView from './components/HeatmapView';
import CityDetail from './components/CityDetail';
import HistoryPanel from './components/HistoryPanel';
import Statistics from './components/Statistics';
import ChatBot from './components/ChatBot';
import { cities } from './data';
import { City } from './types';

function App() {
  const [selectedCity, setSelectedCity] = useState<City | null>(() => {
    const savedCity = localStorage.getItem('selectedCity');
    return savedCity ? JSON.parse(savedCity) : null;
  });
  const [historyCity, setHistoryCity] = useState<City | null>(null);
  const [statisticsOpen, setStatisticsOpen] = useState(false);
  const [selectedYear, setSelectedYear] = useState<number>(() => {
    const savedYear = localStorage.getItem('heatmapYear');
    return savedYear ? Number(savedYear) : 2024;
  });
  const [selectedMonth, setSelectedMonth] = useState<number>(() => {
    const savedMonth = localStorage.getItem('heatmapMonth');
    return savedMonth ? Number(savedMonth) : 1;
  });
  const [chatBotVisible, setChatBotVisible] = useState(false);
  const [selectedAttractions, setSelectedAttractions] = useState<any[]>([]);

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
        <p style={{ margin: '0', fontSize: '14px', color: 'rgba(255,255,255,0.7)' }}>
          点击地图上的城市标记查看详细信息
        </p>
      </header>

      <div style={{ flex: 1, display: 'flex', position: 'relative', overflow: 'hidden' }}>
        {/* 左侧：数据统计可缩入窗口 */}
        <div style={{ width: statisticsOpen ? '450px' : '0', transition: 'width 0.3s', overflow: 'hidden', display: 'flex', flexDirection: 'column', backgroundColor: 'white' }}>
          {statisticsOpen && (
            <>
              <div style={{ padding: '10px 16px', backgroundColor: '#f5f5f5', borderBottom: '1px solid #e8e8e8' }}>
                <h2 style={{ margin: '0', fontSize: '16px', fontWeight: 'bold', color: '#333' }}>📊 数据统计</h2>
              </div>
              <div style={{ flex: 1, overflow: 'auto' }}>
                <Statistics
                  cities={cities}
                  selectedYear={selectedYear}
                  selectedMonth={selectedMonth}
                />
              </div>
            </>
          )}
        </div>

        {/* 数据统计切换按钮 */}
        <button
          onClick={() => setStatisticsOpen(!statisticsOpen)}
          style={{
            position: 'absolute',
            left: statisticsOpen ? '450px' : '0',
            top: '50%',
            transform: 'translateY(-50%)',
            width: '32px',
            height: '80px',
            backgroundColor: '#52c41a',
            color: 'white',
            border: 'none',
            borderRadius: statisticsOpen ? '0 8px 8px 0' : '8px 0 0 8px',
            cursor: 'pointer',
            writingMode: 'vertical-rl',
            textOrientation: 'mixed',
            fontSize: '14px',
            fontWeight: 'bold',
            boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
            transition: 'all 0.3s',
            zIndex: 1001
          }}
        >
          {statisticsOpen ? '收起' : '数据'}
        </button>

        {/* 中间：热力图视图 */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', transition: 'all 0.3s' }}>
          <div style={{ padding: '10px 16px', backgroundColor: '#f5f5f5', borderBottom: '1px solid #e8e8e8' }}>
            <h2 style={{ margin: '0', fontSize: '16px', fontWeight: 'bold', color: '#333' }}>
              🔥 {selectedYear}年各城市旅游人数热力图
            </h2>
          </div>
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <HeatmapView
              cities={cities}
              selectedYear={selectedYear}
              selectedMonth={selectedMonth}
              onYearChange={setSelectedYear}
              onMonthChange={setSelectedMonth}
              onCityClick={(city) => {
                setSelectedCity(city);
                setHistoryCity(null);
              }}
              onHistoryClick={(city) => {
                setHistoryCity(city);
                setSelectedCity(null);
              }}
            />
          </div>
        </div>

        {/* 城市详情面板 */}
        <CityDetail 
          city={selectedCity} 
          onClose={() => setSelectedCity(null)}
          onAttractionsChange={(attractions) => {
            // 将景点名称转换为完整对象
            const attractionObjects = attractions.map(name => {
              const attraction = selectedCity?.attractions.find(a => a.name === name);
              return attraction ? { id: attraction.id, name: attraction.name, description: attraction.description } : null;
            }).filter(Boolean);
            setSelectedAttractions(attractionObjects);
          }}
        />

        {/* 历史信息面板 */}
        <HistoryPanel city={historyCity} onClose={() => setHistoryCity(null)} />
      </div>

      {/* AI聊天助手悬浮按钮 */}
      {!chatBotVisible && (
        <button
          onClick={() => setChatBotVisible(true)}
          style={{
            position: 'fixed',
            bottom: '24px',
            right: '24px',
            width: '60px',
            height: '60px',
            borderRadius: '50%',
            backgroundColor: '#1890ff',
            color: 'white',
            border: 'none',
            boxShadow: '0 4px 12px rgba(24, 144, 255, 0.4)',
            cursor: 'pointer',
            fontSize: '28px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.3s',
            zIndex: 2500,
            animation: 'pulse 2s infinite'
          }}
          title="AI旅游助手"
        >
          🤖
        </button>
      )}

      {/* AI聊天助手窗口 */}
      <ChatBot
        visible={chatBotVisible}
        onClose={() => setChatBotVisible(false)}
        selectedCity={selectedCity?.name}
        selectedAttractions={selectedAttractions}
      />

      <style>{`
        @keyframes pulse {
          0% {
            box-shadow: 0 0 0 0 rgba(24, 144, 255, 0.7);
          }
          70% {
            box-shadow: 0 0 0 15px rgba(24, 144, 255, 0);
          }
          100% {
            box-shadow: 0 0 0 0 rgba(24, 144, 255, 0);
          }
        }
      `}</style>
    </div>
  );
}

export default App;
