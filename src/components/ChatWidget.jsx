import { useEffect, useRef, useState } from 'react';
import api from '../api/client.js';

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    api
      .get('/chat/history')
      .then((r) => setMessages(r.data))
      .catch(() => {});
  }, [open]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages, sending]);

  async function send(e) {
    e.preventDefault();
    const text = input.trim();
    if (!text || sending) return;
    setMessages((m) => [...m, { role: 'user', content: text }]);
    setInput('');
    setSending(true);
    try {
      const { data } = await api.post('/chat', { message: text });
      setMessages((m) => [...m, { role: 'assistant', content: data.reply }]);
    } catch (err) {
      setMessages((m) => [
        ...m,
        { role: 'assistant', content: 'Sorry, I had trouble responding. Please try again.' },
      ]);
    } finally {
      setSending(false);
    }
  }

  async function clearHistory() {
    await api.delete('/chat/history');
    setMessages([]);
  }

  return (
    <>
      <button
        onClick={() => setOpen((o) => !o)}
        className="fixed bottom-5 right-5 z-40 rounded-full bg-brand-600 p-4 text-white shadow-lg hover:bg-brand-700"
        aria-label="Open assistant"
      >
        💬
      </button>
      {open && (
        <div className="fixed bottom-24 right-5 z-40 flex h-[28rem] w-80 flex-col rounded-lg border border-slate-200 bg-white shadow-xl sm:w-96">
          <div className="flex items-center justify-between border-b border-slate-200 px-3 py-2">
            <div className="font-semibold text-slate-800">Hospital Assistant</div>
            <div className="flex gap-2">
              <button onClick={clearHistory} className="text-xs text-slate-500 hover:underline">
                clear
              </button>
              <button onClick={() => setOpen(false)} className="text-slate-500 hover:text-slate-800">
                ✕
              </button>
            </div>
          </div>
          <div ref={scrollRef} className="flex-1 space-y-2 overflow-y-auto p-3 text-sm">
            {messages.length === 0 && (
              <div className="text-slate-500">
                Hi! Ask me about your appointments, prescriptions, bills, or reports.
              </div>
            )}
            {messages.map((m, i) => (
              <div
                key={i}
                className={`whitespace-pre-wrap rounded-lg px-3 py-2 ${
                  m.role === 'user'
                    ? 'ml-8 bg-brand-50 text-brand-900'
                    : 'mr-8 bg-slate-100 text-slate-800'
                }`}
              >
                {m.content}
              </div>
            ))}
            {sending && (
              <div className="mr-8 rounded-lg bg-slate-100 px-3 py-2 text-slate-500">…thinking</div>
            )}
          </div>
          <form onSubmit={send} className="flex gap-2 border-t border-slate-200 p-2">
            <input
              className="input"
              placeholder="Ask anything…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button className="btn-primary" disabled={sending}>
              Send
            </button>
          </form>
        </div>
      )}
    </>
  );
}
