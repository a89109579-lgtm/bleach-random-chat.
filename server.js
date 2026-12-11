const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");
const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, "public")));
app.get("/", (req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));

let waiting = [];
const rooms = new Map();

function removeFromQueue(id) {
  waiting = waiting.filter(item => item.id !== id);
}
function leaveRoom(socket) {
  const room = rooms.get(socket.id);
  if (!room) return;
  const partnerId = room.partner;
  rooms.delete(socket.id);
  rooms.delete(partnerId);
  socket.leave(room.room);
  const partner = io.sockets.sockets.get(partnerId);
  if (partner) {
    partner.leave(room.room);
    partner.emit("partner-left");
  }
}
io.on("connection", socket => {
  socket.on("find-partner", ({ categories = [] } = {}) => {
    removeFromQueue(socket.id);
    leaveRoom(socket);
    const wanted = Array.isArray(categories) ? categories.slice(0, 4) : [];
    const index = waiting.findIndex(item => item.id !== socket.id &&
      (wanted.length === 0 || item.categories.length === 0 ||
       wanted.some(category => item.categories.includes(category))));
    if (index >= 0) {
      const other = waiting.splice(index, 1)[0];
      const room = "room-" + other.id + "-" + socket.id;
      rooms.set(socket.id, { room, partner: other.id });
      rooms.set(other.id, { room, partner: socket.id });
      socket.join(room);
      const partner = io.sockets.sockets.get(other.id);
      if (partner) partner.join(room);
      socket.emit("matched");
      if (partner) partner.emit("matched");
    } else {
      waiting.push({ id: socket.id, categories: wanted });
      socket.emit("waiting");
    }
  });
  socket.on("chat-message", message => {
    const room = rooms.get(socket.id);
    if (room && typeof message === "string") {
      socket.to(room.room).emit("chat-message", message.slice(0, 300));
    }
  });
  socket.on("cancel-search", () => removeFromQueue(socket.id));
  socket.on("leave", () => {
    removeFromQueue(socket.id);
    leaveRoom(socket);
  });
  socket.on("disconnect", () => {
    removeFromQueue(socket.id);
    leaveRoom(socket);
  });
});

server.listen(PORT, () => console.log(`Bleach random chat running on ${PORT}`));
