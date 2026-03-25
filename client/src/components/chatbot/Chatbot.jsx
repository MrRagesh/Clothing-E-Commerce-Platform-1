import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMessageCircle, FiX, FiSend, FiShoppingBag } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { chatbotAPI } from '../../services/api';

const WELCOME = {
  id: 'welcome',
  role: 'bot',
  text: "Hi! 👋 I'm ThreadBot, your personal style assistant.\n\nAsk me about products, sizing, shipping, returns, or anything else!",
  time: new Date()
};

const SUGGESTIONS = [
  "Show me trending products",
  "What's your return policy?",
  "Free shipping details",
  "Help me find a dress",
];

export default function Chatbot() {
  const [open,     setOpen]     = useState(false);
  const [messages, setMessages] = useState([WELCOME]);
  const [input,    setInput]    = useState('');
  const [typing,   setTyping]   = useState(false);
  const [badge,    setBadge]    = useState(true);
  const endRef     = useRef(null);
  const inputRef   = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  useEffect(() => {
    if (open) {
      setBadge(false);
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [open]);

  const sendMessage = async (text = input) => {
    const msg = text.trim();
    if (!msg) return;
    setInput('');

    // Add user message
    setMessages(prev => [...prev, {
      id:   Date.now(),
      role: 'user',
      text: msg,
      time: new Date()
    }]);

    setTyping(true);

    try {
      const res = await chatbotAPI.chat(msg);
      const { reply, type, products } = res.data;

      setMessages(prev => [...prev, {
        id:       Date.now() + 1,
        role:     'bot',
        text:     reply,
        type,
        products: products || [],
        time:     new Date()
      }]);
    } catch {
      setMessages(prev => [...prev, {
        id:   Date.now() + 1,
        role: 'bot',
        text: "Sorry, I'm having trouble connecting right now. Please try again in a moment! 🙏",
        time: new Date()
      }]);
    } finally {
      setTyping(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const formatTime = (d) => new Date(d).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

  return (
    <>
      {/* ── Floating Button ────────────────────────────────────── */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setOpen(!open)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-accent text-white rounded-full shadow-lg shadow-accent/40 flex items-center justify-center hover:bg-accent-dark transition-colors"
        aria-label="Open chat"
      >
        <AnimatePresence mode="wait">
          {open
            ? <motion.span key="x"    initial={{ rotate:-90,opacity:0 }} animate={{ rotate:0,opacity:1 }} exit={{ rotate:90,opacity:0 }}><FiX className="text-xl" /></motion.span>
            : <motion.span key="chat" initial={{ rotate:90,opacity:0 }}  animate={{ rotate:0,opacity:1 }} exit={{ rotate:-90,opacity:0 }}><FiMessageCircle className="text-xl" /></motion.span>
          }
        </AnimatePresence>

        {/* Notification badge */}
        {badge && !open && (
          <motion.span
            initial={{ scale: 0 }} animate={{ scale: 1 }}
            className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-xs font-bold"
          >
            1
          </motion.span>
        )}
      </motion.button>

      {/* ── Chat Window ────────────────────────────────────────── */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0,  scale: 1 }}
            exit={{  opacity: 0, y: 24, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed bottom-24 right-6 z-50 w-80 sm:w-96 flex flex-col bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden"
            style={{ height: '520px' }}
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-primary to-accent px-4 py-3 flex items-center gap-3">
              <div className="w-9 h-9 bg-white/20 rounded-full flex items-center justify-center">
                <FiShoppingBag className="text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white font-semibold text-sm">ThreadBot</p>
                <p className="text-white/70 text-xs flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-green-400 rounded-full inline-block" />
                  Online · Your style assistant
                </p>
              </div>
              <button onClick={() => setOpen(false)} className="text-white/70 hover:text-white p-1">
                <FiX />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50/50">
              {messages.map(msg => (
                <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] ${msg.role === 'user' ? '' : 'flex gap-2 items-start'}`}>

                    {/* Bot avatar */}
                    {msg.role === 'bot' && (
                      <div className="w-7 h-7 bg-accent rounded-full flex items-center justify-center shrink-0 mt-0.5">
                        <FiShoppingBag className="text-white text-xs" />
                      </div>
                    )}

                    <div>
                      {/* Bubble */}
                      <div className={`px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-line ${
                        msg.role === 'user'
                          ? 'bg-accent text-white rounded-tr-sm'
                          : 'bg-white text-gray-800 rounded-tl-sm shadow-sm border border-gray-100'
                      }`}>
                        {msg.text}
                      </div>

                      {/* Product Cards in chat */}
                      {msg.type === 'products' && msg.products?.length > 0 && (
                        <div className="mt-2 space-y-2">
                          {msg.products.map(p => (
                            <Link
                              key={p._id}
                              to={`/product/${p._id}`}
                              onClick={() => setOpen(false)}
                              className="flex gap-2 bg-white rounded-xl p-2 border border-gray-100 hover:border-accent/50 transition-colors shadow-sm"
                            >
                              <img
                                src={p.images?.[0]?.url || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=80'}
                                alt={p.name}
                                className="w-12 h-14 object-cover rounded-lg"
                              />
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-medium text-primary line-clamp-1">{p.name}</p>
                                <p className="text-xs text-gray-400 capitalize">{p.category}</p>
                                <p className="text-xs font-bold text-accent mt-1">
                                  ₹{(p.discountPrice > 0 ? p.discountPrice : p.price).toLocaleString()}
                                </p>
                              </div>
                            </Link>
                          ))}
                        </div>
                      )}

                      {/* Timestamp */}
                      <p className={`text-xs mt-1 text-gray-400 ${msg.role === 'user' ? 'text-right' : 'text-left ml-1'}`}>
                        {formatTime(msg.time)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}

              {/* Typing indicator */}
              {typing && (
                <div className="flex items-start gap-2">
                  <div className="w-7 h-7 bg-accent rounded-full flex items-center justify-center shrink-0">
                    <FiShoppingBag className="text-white text-xs" />
                  </div>
                  <div className="bg-white rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm border border-gray-100">
                    <div className="flex gap-1 items-center h-4">
                      {[0,1,2].map(i => (
                        <motion.div
                          key={i}
                          className="w-1.5 h-1.5 bg-gray-400 rounded-full"
                          animate={{ y: [0,-4,0] }}
                          transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>

            {/* Quick Suggestions */}
            {messages.length <= 1 && (
              <div className="px-3 py-2 border-t border-gray-100 bg-white">
                <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                  {SUGGESTIONS.map(s => (
                    <button
                      key={s}
                      onClick={() => sendMessage(s)}
                      className="shrink-0 text-xs px-3 py-1.5 bg-gray-100 hover:bg-accent/10 hover:text-accent text-gray-600 rounded-full transition-colors whitespace-nowrap"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input */}
            <div className="p-3 border-t border-gray-100 bg-white">
              <div className="flex gap-2 items-end">
                <textarea
                  ref={inputRef}
                  rows={1}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={handleKey}
                  placeholder="Ask me anything..."
                  className="flex-1 resize-none border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent/20 transition-all max-h-24 overflow-y-auto"
                  style={{ lineHeight: '1.4' }}
                />
                <button
                  onClick={() => sendMessage()}
                  disabled={!input.trim() || typing}
                  className="w-10 h-10 bg-accent text-white rounded-xl flex items-center justify-center hover:bg-accent-dark transition-colors disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
                >
                  <FiSend className="text-sm" />
                </button>
              </div>
              <p className="text-center text-xs text-gray-300 mt-2">ThreadBot · Powered by ThreadCraft AI</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
