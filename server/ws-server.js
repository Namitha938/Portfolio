/**
 * Minimal WebSocket server for LivePresence (live cursors, online count, and chat).
 *
 * Deploy on Render / Railway / Fly.io:
 * - Build Command: npm install
 * - Start Command: node ws-server.js
 * - Then set VITE_WS_URL=wss://<your-server-url> in Vercel Environment Variables.
 */

const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 8080;
const wss = new WebSocketServer({ port: PORT });

const clients = new Map(); // socket -> { id, name, color }

function broadcast(payload, excludeSocket = null) {
  const raw = JSON.stringify(payload);
  for (const client of wss.clients) {
    if (client.readyState === 1 && client !== excludeSocket) {
      client.send(raw);
    }
  }
}

function broadcastCount() {
  broadcast({ type: 'count', count: wss.clients.size });
}

wss.on('connection', (socket) => {
  broadcastCount();

  socket.on('message', (buffer) => {
    let data;
    try {
      data = JSON.parse(buffer.toString());
    } catch {
      return;
    }

    if (data.type === 'join') {
      clients.set(socket, {
        id: String(data.id || ''),
        name: String(data.name || 'Visitor').slice(0, 24),
        color: String(data.color || '#38bdf8'),
      });
      broadcastCount();
    } else if (data.type === 'cursor') {
      broadcast(
        {
          type: 'cursor',
          id: data.id,
          name: data.name,
          color: data.color,
          x: Number(data.x) || 0,
          y: Number(data.y) || 0,
        },
        socket
      );
    } else if (data.type === 'chat' && typeof data.text === 'string') {
      const text = data.text.trim().slice(0, 240);
      if (!text) return;
      broadcast({
        type: 'chat',
        id: data.id,
        name: String(data.name || 'Visitor').slice(0, 24),
        color: String(data.color || '#38bdf8'),
        text,
      });
    }
  });

  socket.on('close', () => {
    const info = clients.get(socket);
    clients.delete(socket);
    if (info && info.id) {
      broadcast({ type: 'leave', id: info.id });
    }
    broadcastCount();
  });
});

console.log(`LivePresence WebSocket server listening on port ${PORT}`);
