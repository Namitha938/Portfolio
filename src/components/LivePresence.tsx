import { useEffect, useRef, useState } from 'react';
import { MessageCircle, Send, Users, X } from 'lucide-react';

interface RemoteCursor {
  id: string;
  name: string;
  color: string;
  x: number;
  y: number;
}

interface ChatMessage {
  id: string;
  name: string;
  text: string;
  color: string;
  time: string;
}

const WS_URL = import.meta.env.VITE_WS_URL as string | undefined;
const CURSOR_COLORS = ['#38bdf8', '#a78bfa', '#34d399', '#f472b6', '#fbbf24', '#2dd4bf'];

/**
 * Optional real-time multiplayer cursors & live chat widget.
 * Activates automatically only when VITE_WS_URL is configured (no fake visitors,
 * no failed network errors when running on static hosting without a WS backend).
 */
export default function LivePresence() {
  const [connected, setConnected] = useState(false);
  const [onlineCount, setOnlineCount] = useState(1);
  const [cursors, setCursors] = useState<Record<string, RemoteCursor>>({});
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const wsRef = useRef<WebSocket | null>(null);
  const selfIdRef = useRef<string>(`v-${Math.random().toString(36).slice(2, 8)}`);
  const selfColorRef = useRef<string>(
    CURSOR_COLORS[Math.floor(Math.random() * CURSOR_COLORS.length)]
  );
  const selfNameRef = useRef<string>(`Guest-${selfIdRef.current.slice(-4)}`);

  useEffect(() => {
    if (!WS_URL) return;

    let socket: WebSocket;
    try {
      socket = new WebSocket(WS_URL);
      wsRef.current = socket;
    } catch {
      return;
    }

    socket.onopen = () => {
      setConnected(true);
      socket.send(
        JSON.stringify({
          type: 'join',
          id: selfIdRef.current,
          name: selfNameRef.current,
          color: selfColorRef.current,
        })
      );
    };

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'count' && typeof data.count === 'number') {
          setOnlineCount(data.count);
        } else if (data.type === 'cursor' && data.id !== selfIdRef.current) {
          setCursors((prev) => ({
            ...prev,
            [data.id]: {
              id: data.id,
              name: data.name || 'Visitor',
              color: data.color || '#38bdf8',
              x: data.x,
              y: data.y,
            },
          }));
        } else if (data.type === 'leave' && data.id) {
          setCursors((prev) => {
            const next = { ...prev };
            delete next[data.id];
            return next;
          });
        } else if (data.type === 'chat' && data.text) {
          setMessages((prev) => [
            ...prev.slice(-39),
            {
              id: `${Date.now()}-${Math.random()}`,
              name: data.name || 'Visitor',
              text: String(data.text),
              color: data.color || '#38bdf8',
              time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            },
          ]);
        }
      } catch {
        // Ignore malformed socket payloads
      }
    };

    socket.onclose = () => {
      setConnected(false);
    };

    let lastSent = 0;
    const handlePointerMove = (e: MouseEvent) => {
      const now = Date.now();
      if (now - lastSent < 80 || socket.readyState !== WebSocket.OPEN) return;
      lastSent = now;
      socket.send(
        JSON.stringify({
          type: 'cursor',
          id: selfIdRef.current,
          name: selfNameRef.current,
          color: selfColorRef.current,
          x: e.clientX / window.innerWidth,
          y: e.clientY / window.innerHeight,
        })
      );
    };

    window.addEventListener('mousemove', handlePointerMove, { passive: true });

    return () => {
      window.removeEventListener('mousemove', handlePointerMove);
      if (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING) {
        socket.close();
      }
    };
  }, []);

  if (!WS_URL || !connected) return null;

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;
    wsRef.current.send(
      JSON.stringify({
        type: 'chat',
        id: selfIdRef.current,
        name: selfNameRef.current,
        color: selfColorRef.current,
        text,
      })
    );
    setDraft('');
  };

  return (
    <>
      {/* Live Visitor Cursors */}
      <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden" aria-hidden="true">
        {Object.values(cursors).map((cursor) => (
          <div
            key={cursor.id}
            className="absolute transition-transform duration-75 ease-out"
            style={{
              transform: `translate(${cursor.x * 100}vw, ${cursor.y * 100}vh)`,
            }}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path
                d="M1 1L14 6.5L8 8.5L6 14.5L1 1Z"
                fill={cursor.color}
                stroke="white"
                strokeWidth="1"
              />
            </svg>
            <span
              className="ml-2 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold text-white shadow"
              style={{ backgroundColor: cursor.color }}
            >
              {cursor.name}
            </span>
          </div>
        ))}
      </div>

      {/* Live Online Pill & Chat Drawer */}
      <div className="fixed bottom-5 left-5 z-50 flex flex-col items-start gap-2">
        {chatOpen && (
          <div className="glass w-72 sm:w-80 overflow-hidden rounded-2xl border border-border shadow-2xl">
            <div className="flex items-center justify-between border-b border-border/70 px-4 py-2.5">
              <span className="inline-flex items-center gap-2 text-xs font-semibold text-foreground">
                <Users className="size-3.5 text-primary" />
                Live Visitor Chat ({onlineCount})
              </span>
              <button
                type="button"
                onClick={() => setChatOpen(false)}
                aria-label="Close live chat"
                className="rounded-full p-1 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="size-3.5" />
              </button>
            </div>
            <div className="max-h-56 space-y-2 overflow-y-auto p-3 text-xs">
              {messages.length === 0 ? (
                <p className="text-center text-muted-foreground py-6">
                  Say hello to other visitors online!
                </p>
              ) : (
                messages.map((msg) => (
                  <div key={msg.id} className="rounded-xl bg-secondary/40 px-3 py-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold" style={{ color: msg.color }}>
                        {msg.name}
                      </span>
                      <span className="text-[10px] text-muted-foreground">{msg.time}</span>
                    </div>
                    <p className="mt-0.5 text-foreground/90 break-words">{msg.text}</p>
                  </div>
                ))
              )}
            </div>
            <form onSubmit={sendMessage} className="flex items-center gap-2 border-t border-border/70 p-2.5">
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 rounded-full border border-border bg-secondary/40 px-3 py-1.5 text-xs text-foreground outline-none focus:border-primary"
              />
              <button
                type="submit"
                aria-label="Send chat message"
                className="rounded-full bg-gradient-brand p-2 text-primary-foreground cursor-pointer hover:scale-105 transition-transform"
              >
                <Send className="size-3.5" />
              </button>
            </form>
          </div>
        )}

        <button
          type="button"
          onClick={() => setChatOpen((prev) => !prev)}
          className="glass inline-flex items-center gap-2 rounded-full border border-primary/40 px-3.5 py-2 text-xs font-semibold text-foreground shadow-lg hover:border-primary transition-all cursor-pointer"
        >
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
          </span>
          <MessageCircle className="size-3.5 text-primary" />
          <span>{onlineCount} online</span>
        </button>
      </div>
    </>
  );
}
