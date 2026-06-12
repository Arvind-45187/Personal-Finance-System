import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles } from 'lucide-react';
import api from '../utils/api';
import toast from 'react-hot-toast';

export default function AiMentorPage() {
    const [messages, setMessages] = useState([
        { id: 1, sender: 'bot', text: "Hello! I'm your AI Budgeting Mentor. I can review your spending patterns and give you actionable advice. What's on your mind today?" }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMsg = input.trim();
        setInput('');
        const newMessages = [...messages, { id: Date.now(), sender: 'user', text: userMsg }];
        setMessages(newMessages);
        setLoading(true);

        try {
            const res = await api.post('/api/chat/message', { message: userMsg });
            setMessages(prev => [...prev, { id: Date.now() + 1, sender: 'bot', text: res.data.data }]);
        } catch (error) {
            toast.error("Failed to connect to AI Mentor");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="animate-fade-in" style={{ height: 'calc(100vh - 120px)', display: 'flex', flexDirection: 'column' }}>
            <div className="page-header" style={{ flexShrink: 0 }}>
                <div>
                    <h1 className="page-header-title">AI Budgeting Mentor</h1>
                    <p className="page-header-subtitle">Your personal financial advisor.</p>
                </div>
            </div>

            <div className="card-glass" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: 0 }}>
                {/* Chat Area */}
                <div style={{ flex: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {messages.map(msg => (
                        <div key={msg.id} style={{ display: 'flex', justifyContent: msg.sender === 'user' ? 'flex-end' : 'flex-start' }}>
                            <div style={{
                                maxWidth: '75%',
                                padding: '12px 16px',
                                borderRadius: msg.sender === 'user' ? '20px 20px 4px 20px' : '20px 20px 20px 4px',
                                background: msg.sender === 'user' ? 'var(--gradient-primary)' : 'var(--bg-input)',
                                color: msg.sender === 'user' ? '#fff' : 'var(--text-primary)',
                                boxShadow: msg.sender === 'user' ? 'var(--shadow-md)' : 'none',
                                display: 'flex',
                                gap: '12px',
                                alignItems: 'flex-start',
                                lineHeight: '1.5'
                            }}>
                                {msg.sender === 'bot' && (
                                    <div style={{ flexShrink: 0, color: 'var(--primary)', marginTop: '2px' }}>
                                        <Bot size={20} />
                                    </div>
                                )}
                                <div style={{ whiteSpace: 'pre-line' }}>{msg.text}</div>
                                {msg.sender === 'user' && (
                                    <div style={{ flexShrink: 0, color: 'rgba(255,255,255,0.8)', marginTop: '2px' }}>
                                        <User size={20} />
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                    {loading && (
                        <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                            <div style={{ padding: '12px 16px', borderRadius: '20px', background: 'var(--bg-input)', display: 'flex', gap: '8px', alignItems: 'center' }}>
                                <Sparkles size={16} color="var(--primary)" className="animate-spin" />
                                <span className="text-muted text-sm">Thinking...</span>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div style={{ borderTop: '1px solid var(--border)', padding: '16px 24px', background: 'var(--bg-card)' }}>
                    <form onSubmit={handleSend} style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Ask me for tips, insights, or advice..."
                            className="form-input"
                            style={{ flex: 1, borderRadius: '99px', paddingLeft: '20px' }}
                            disabled={loading}
                        />
                        <button
                            type="submit"
                            className="btn btn-primary"
                            style={{ borderRadius: '50%', width: '44px', height: '44px', padding: 0, display: 'flex', justifyContent: 'center', alignItems: 'center' }}
                            disabled={loading || !input.trim()}
                        >
                            <Send size={18} />
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
