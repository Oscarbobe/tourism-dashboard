import { useState, useEffect, useRef } from 'react';
import { Attraction } from '../types';
import { 
  cacheChatHistory, 
  getChatHistoryCache 
} from '../utils/cacheManager';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  plan?: TripPlan;
}

interface TripPlan {
  summary: string;
  days: {
    day: number;
    title: string;
    schedule: {
      time: string;
      activity: string;
      description: string;
      transport: string;
      tips: string;
    }[];
    foodRecommendation: string;
  }[];
}

interface ChatBotProps {
  selectedCity?: string;
  selectedAttractions?: Attraction[];
  visible: boolean;
  onClose: () => void;
}

const API_BASE_URL = 'http://localhost:3001';

export default function ChatBot({ selectedCity, selectedAttractions = [], visible, onClose }: ChatBotProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [displayedText, setDisplayedText] = useState('');
  const [isThinking, setIsThinking] = useState(false); // AI思考状态
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const typingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (visible && messages.length === 0) {
      // 尝试从缓存加载历史消息
      const cachedHistory = getChatHistoryCache();
      
      if (cachedHistory && cachedHistory.length > 0) {
        // 恢复历史消息
        const restoredMessages = cachedHistory.map(msg => ({
          ...msg,
          timestamp: new Date(msg.timestamp)
        }));
        setMessages(restoredMessages);
      } else {
        // 发送欢迎消息
        const welcomeMessage: Message = {
          id: `msg-${Date.now()}`,
          role: 'assistant',
          content: `你好！👋 我是你的专属旅游规划师。\n\n${selectedCity ? `我看到你当前在看 ${selectedCity}，这里有很多热门景点！` : '你可以告诉我你想去的地方，或者让我根据你的位置推荐。'}\n\n你可以这样跟我说：\n• "我想去成都玩3天，带父母，不想太累"\n• "帮我规划杭州西湖一日游"\n• "就玩这几个地方，帮我安排"${selectedAttractions.length > 0 ? `\n• 当前已选景点：${selectedAttractions.map(a => a.name).join('、')}` : ''}`,
          timestamp: new Date()
        };
        setMessages([welcomeMessage]);
      }
    }
  }, [visible, selectedCity, selectedAttractions]);

  // 每次消息更新时保存到缓存
  useEffect(() => {
    if (messages.length > 1) { // 不缓存欢迎消息
      const messagesToCache = messages.map(msg => ({
        ...msg,
        timestamp: msg.timestamp.toISOString()
      }));
      cacheChatHistory(messagesToCache);
    }
  }, [messages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, displayedText]);

  useEffect(() => {
    if (visible) {
      inputRef.current?.focus();
    }
  }, [visible]);

  // 清理typing动画
  useEffect(() => {
    return () => {
      if (typingIntervalRef.current) {
        clearInterval(typingIntervalRef.current);
      }
    };
  }, []);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: input.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    const currentInput = input;
    setInput('');
    setIsLoading(true);
    setIsThinking(true); // 开始思考动画
    setDisplayedText('');

    try {
      const response = await fetch(`${API_BASE_URL}/api/ai/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: currentInput,
          history: messages.map(m => ({
            role: m.role,
            content: m.content
          })),
          context: {
            currentCity: selectedCity,
            selectedAttractions: selectedAttractions.map(a => ({
              id: a.id,
              name: a.name,
              description: a.description
            }))
          }
        })
      });

      if (!response.ok) {
        throw new Error('API请求失败');
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let fullText = '';

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value);
          fullText += chunk;
          setDisplayedText(fullText);
        }
      } else {
        const result = await response.json();
        fullText = result.data?.content || result.data?.text || '抱歉，我遇到了一些问题。';
        setDisplayedText(fullText);
      }

      const assistantMessage: Message = {
        id: `msg-${Date.now()}`,
        role: 'assistant',
        content: fullText,
        timestamp: new Date(),
        plan: tryParsePlan(fullText)
      };

      setMessages(prev => [...prev, assistantMessage]);
      setDisplayedText('');
      setIsThinking(false); // 结束思考动画

    } catch (error) {
      console.error('发送消息失败:', error);
      const errorMessage: Message = {
        id: `msg-${Date.now()}`,
        role: 'assistant',
        content: '抱歉，网络似乎有点问题。请稍后再试，或者直接告诉我你想去哪里玩 😊',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
      setDisplayedText('');
      setIsThinking(false); // 结束思考动画
    } finally {
      setIsLoading(false);
    }
  };

  const tryParsePlan = (text: string): TripPlan | undefined => {
    try {
      const match = text.match(/```json\n([\s\S]*?)\n```/) || 
                    text.match(/```\n([\s\S]*?)\n```/) ||
                    text.match(/(\{[\s\S]*\})/);
      
      if (match) {
        const jsonStr = match[1] || match[0];
        const parsed = JSON.parse(jsonStr);
        if (parsed.days && Array.isArray(parsed.days)) {
          return parsed;
        }
      }
    } catch (error) {
      console.log('解析行程计划失败:', error);
    }
    return undefined;
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleQuickReply = (text: string) => {
    setInput(text);
    inputRef.current?.focus();
  };

  if (!visible) return null;

  return (
    <div style={{
      position: 'fixed',
      bottom: '24px',
      right: '24px',
      width: '400px',
      height: '600px',
      backgroundColor: 'white',
      borderRadius: '16px',
      boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
      display: 'flex',
      flexDirection: 'column',
      zIndex: 3000,
      overflow: 'hidden'
    }}>
      {/* 头部 */}
      <div style={{
        backgroundColor: '#1890ff',
        color: 'white',
        padding: '16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '24px' }}>🤖</span>
          <div>
            <div style={{ fontSize: '16px', fontWeight: 'bold' }}>旅游规划助手</div>
            <div style={{ fontSize: '12px', opacity: 0.9 }}>AI Powered</div>
          </div>
        </div>
        <button
          onClick={onClose}
          style={{
            backgroundColor: 'transparent',
            border: 'none',
            color: 'white',
            fontSize: '24px',
            cursor: 'pointer',
            padding: '4px 8px'
          }}
        >
          ×
        </button>
      </div>

      {/* 消息列表 */}
      <div style={{
        flex: 1,
        overflow: 'auto',
        padding: '16px',
        backgroundColor: '#f5f5f5'
      }}>
        {messages.map((msg) => (
          <div key={msg.id} style={{
            display: 'flex',
            justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
            marginBottom: '16px'
          }}>
            {msg.role === 'assistant' && (
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                backgroundColor: '#1890ff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '16px',
                marginRight: '8px',
                flexShrink: 0
              }}>
                🤖
              </div>
            )}
            
            <div style={{
              maxWidth: '70%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start'
            }}>
              <div style={{
                backgroundColor: msg.role === 'user' ? '#1890ff' : 'white',
                color: msg.role === 'user' ? 'white' : '#333',
                padding: '12px 16px',
                borderRadius: msg.role === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                whiteSpace: 'pre-wrap',
                lineHeight: '1.5',
                fontSize: '14px'
              }}>
                {msg.id === messages[messages.length - 1]?.id && isLoading ? displayedText + '▋' : msg.content}
              </div>
              
              {/* 行程卡片 */}
              {msg.plan && (
                <div style={{
                  marginTop: '12px',
                  backgroundColor: 'white',
                  borderRadius: '12px',
                  padding: '16px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                  maxWidth: '320px'
                }}>
                  <div style={{
                    fontSize: '14px',
                    fontWeight: 'bold',
                    color: '#1890ff',
                    marginBottom: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}>
                    📋 行程规划
                  </div>
                  
                  <div style={{
                    padding: '12px',
                    backgroundColor: '#e6f7ff',
                    borderRadius: '8px',
                    marginBottom: '12px',
                    fontSize: '13px',
                    color: '#1890ff'
                  }}>
                    {msg.plan.summary}
                  </div>

                  {msg.plan.days.map((day) => (
                    <div key={day.day} style={{
                      border: '1px solid #e8e8e8',
                      borderRadius: '8px',
                      marginBottom: '12px',
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        backgroundColor: '#1890ff',
                        color: 'white',
                        padding: '8px 12px',
                        fontSize: '13px',
                        fontWeight: 'bold'
                      }}>
                        📅 {day.title}
                      </div>
                      
                      <div style={{ padding: '12px' }}>
                        {day.schedule.slice(0, 3).map((item, idx) => (
                          <div key={idx} style={{
                            marginBottom: '8px',
                            fontSize: '12px'
                          }}>
                            <div style={{ color: '#666', marginBottom: '2px' }}>
                              ⏰ {item.time}
                            </div>
                            <div style={{ color: '#333', fontWeight: 'bold' }}>
                              {item.activity}
                            </div>
                          </div>
                        ))}
                        
                        {day.schedule.length > 3 && (
                          <div style={{ color: '#999', fontSize: '11px' }}>
                            ...还有{day.schedule.length - 3}个安排
                          </div>
                        )}

                        <div style={{
                          marginTop: '8px',
                          padding: '8px',
                          backgroundColor: '#fff7e6',
                          borderRadius: '4px',
                          fontSize: '11px',
                          color: '#fa8c16'
                        }}>
                          🍜 {day.foodRecommendation}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              
              <div style={{
                fontSize: '10px',
                color: '#999',
                marginTop: '4px'
              }}>
                {formatTime(msg.timestamp)}
              </div>
            </div>

            {msg.role === 'user' && (
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                backgroundColor: '#52c41a',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '14px',
                color: 'white',
                marginLeft: '8px',
                flexShrink: 0
              }}>
                👤
              </div>
            )}
          </div>
        ))}
        
        {isLoading && messages[messages.length - 1]?.role !== 'assistant' && (
          <div style={{
            display: 'flex',
            alignItems: 'flex-start',
            marginBottom: '16px'
          }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              backgroundColor: '#1890ff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '16px',
              marginRight: '8px',
              flexShrink: 0
            }}>
              🤖
            </div>
            <div style={{
              backgroundColor: 'white',
              padding: '12px 16px',
              borderRadius: '16px 16px 16px 4px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
              maxWidth: '70%'
            }}>
              {/* 骨架屏动画 */}
              <div style={{
                fontSize: '14px',
                color: '#666',
                marginBottom: '8px'
              }}>
                {isThinking && !displayedText ? (
                  <div>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}>
                      <span>🧠</span>
                      <span style={{
                        animation: 'pulse 1.5s ease-in-out infinite'
                      }}>
                        正在规划路线...
                      </span>
                    </div>
                    {/* 骨架屏线条 */}
                    <div style={{ marginTop: '12px' }}>
                      <div style={{
                        height: '12px',
                        backgroundColor: '#f0f0f0',
                        borderRadius: '4px',
                        marginBottom: '8px',
                        width: '200px',
                        animation: 'shimmer 1.5s infinite'
                      }} />
                      <div style={{
                        height: '12px',
                        backgroundColor: '#f0f0f0',
                        borderRadius: '4px',
                        marginBottom: '8px',
                        width: '150px',
                        animation: 'shimmer 1.5s infinite 0.2s'
                      }} />
                      <div style={{
                        height: '12px',
                        backgroundColor: '#f0f0f0',
                        borderRadius: '4px',
                        width: '180px',
                        animation: 'shimmer 1.5s infinite 0.4s'
                      }} />
                    </div>
                  </div>
                ) : (
                  displayedText + '▋'
                )}
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* 快捷回复 */}
      {messages.length === 1 && (
        <div style={{
          padding: '8px 16px',
          display: 'flex',
          gap: '8px',
          overflowX: 'auto',
          borderTop: '1px solid #e8e8e8',
          backgroundColor: 'white'
        }}>
          {[
            `就玩${selectedCity || '这几个地方'}`,
            '推荐热门景点',
            '适合亲子的路线',
            '休闲度假行程'
          ].map((text, idx) => (
            <button
              key={idx}
              onClick={() => handleQuickReply(text)}
              style={{
                padding: '6px 12px',
                backgroundColor: '#f5f5f5',
                border: '1px solid #d9d9d9',
                borderRadius: '16px',
                fontSize: '12px',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                color: '#666'
              }}
            >
              {text}
            </button>
          ))}
        </div>
      )}

      {/* 输入框 */}
      <div style={{
        padding: '12px 16px',
        borderTop: '1px solid #e8e8e8',
        backgroundColor: 'white'
      }}>
        <div style={{
          display: 'flex',
          gap: '8px',
          alignItems: 'flex-end'
        }}>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="输入你的旅行需求..."
            disabled={isLoading}
            style={{
              flex: 1,
              padding: '10px 16px',
              border: '1px solid #d9d9d9',
              borderRadius: '24px',
              fontSize: '14px',
              outline: 'none'
            }}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '50%',
              border: 'none',
              backgroundColor: input.trim() && !isLoading ? '#1890ff' : '#d9d9d9',
              color: 'white',
              fontSize: '20px',
              cursor: input.trim() && !isLoading ? 'pointer' : 'not-allowed',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.2s'
            }}
          >
            {isLoading ? '⏳' : '➤'}
          </button>
        </div>
      </div>

      <style>{`
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.6; }
        }
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
      `}</style>
    </div>
  );
}

function formatTime(date: Date): string {
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  return `${hours}:${minutes}`;
}
