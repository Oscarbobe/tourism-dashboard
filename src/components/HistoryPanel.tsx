import { City } from '../types';

interface HistoryPanelProps {
  city: City | null;
  onClose: () => void;
}

function HistoryPanel({ city, onClose }: HistoryPanelProps) {
  if (!city) {
    return null;
  }

  const historyInfo = city.historyInfo;

  return (
    <div style={{
      width: '420px',
      height: '100%',
      backgroundColor: 'white',
      boxShadow: '-2px 0 8px rgba(0,0,0,0.15)',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden'
    }}>
      <div style={{
        padding: '16px 20px',
        backgroundColor: '#1890ff',
        color: 'white',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <h2 style={{ margin: '0', fontSize: '18px', fontWeight: 'bold' }}>
          📜 {city.name}历史文化
        </h2>
        <button
          onClick={onClose}
          style={{
            backgroundColor: 'transparent',
            border: 'none',
            color: 'white',
            fontSize: '24px',
            cursor: 'pointer',
            padding: '0',
            width: '32px',
            height: '32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '4px',
            transition: 'background-color 0.2s'
          }}
          onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.2)'}
          onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
        >
          ×
        </button>
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: '20px' }}>
        {historyInfo ? (
          <>
            {/* 历史文化标题 */}
            <div style={{ marginBottom: '24px' }}>
              <h3 style={{
                margin: '0 0 12px 0',
                fontSize: '16px',
                fontWeight: 'bold',
                color: '#1890ff',
                borderBottom: '2px solid #1890ff',
                paddingBottom: '8px'
              }}>
                {historyInfo.title}
              </h3>
              <p style={{
                margin: '0',
                fontSize: '14px',
                lineHeight: '1.8',
                color: '#333',
                textAlign: 'justify'
              }}>
                {historyInfo.content}
              </p>
            </div>

            {/* 历史时期 */}
            <div style={{ marginBottom: '24px' }}>
              <h4 style={{
                margin: '0 0 12px 0',
                fontSize: '15px',
                fontWeight: 'bold',
                color: '#333'
              }}>
                🕰️ 历史时期
              </h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {historyInfo.historicalPeriods.map((period, index) => (
                  <span
                    key={index}
                    style={{
                      padding: '6px 14px',
                      backgroundColor: '#e6f7ff',
                      color: '#1890ff',
                      borderRadius: '16px',
                      fontSize: '13px',
                      border: '1px solid #91d5ff'
                    }}
                  >
                    {period}
                  </span>
                ))}
              </div>
            </div>

            {/* 文化特色 */}
            <div style={{ marginBottom: '24px' }}>
              <h4 style={{
                margin: '0 0 12px 0',
                fontSize: '15px',
                fontWeight: 'bold',
                color: '#333'
              }}>
                ✨ 文化特色
              </h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {historyInfo.culturalFeatures.map((feature, index) => (
                  <span
                    key={index}
                    style={{
                      padding: '6px 14px',
                      backgroundColor: '#f6ffed',
                      color: '#52c41a',
                      borderRadius: '16px',
                      fontSize: '13px',
                      border: '1px solid #b7eb8f'
                    }}
                  >
                    {feature}
                  </span>
                ))}
              </div>
            </div>

            {/* 城市简介 */}
            <div style={{
              padding: '16px',
              backgroundColor: '#fafafa',
              borderRadius: '8px',
              border: '1px solid #e8e8e8'
            }}>
              <h4 style={{
                margin: '0 0 8px 0',
                fontSize: '14px',
                fontWeight: 'bold',
                color: '#333'
              }}>
                📍 城市简介
              </h4>
              <p style={{
                margin: '0',
                fontSize: '13px',
                lineHeight: '1.6',
                color: '#666'
              }}>
                {city.description}
              </p>
              {city.bestTime && (
                <p style={{
                  margin: '8px 0 0 0',
                  fontSize: '13px',
                  lineHeight: '1.6',
                  color: '#666'
                }}>
                  <strong>最佳旅游时间：</strong>{city.bestTime}
                </p>
              )}
            </div>
          </>
        ) : (
          <div style={{
            textAlign: 'center',
            padding: '40px 20px',
            color: '#999'
          }}>
            <p style={{ fontSize: '16px', marginBottom: '8px' }}>🔍 该城市历史文化信息暂未收录</p>
            <p style={{ fontSize: '13px' }}>我们正在持续更新中...</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default HistoryPanel;
