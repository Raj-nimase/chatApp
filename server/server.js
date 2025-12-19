const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" },
});

const users = {}; // socket.id -> username

io.on("connection", (socket) => {
  console.log("🟢 connected:", socket.id);

  socket.on("join", (username) => {
    users[socket.id] = username;
    console.log("👤 join:", username);

    io.emit(
      "users_update",
      Object.entries(users).map(([id, name]) => ({ id, name }))
    );
  });

  socket.on("send_message", (msg) => {
    console.log("💬", msg);
    io.emit("receive_message", msg);
  });

  socket.on("disconnect", () => {
    delete users[socket.id];
    console.log("🔴 disconnected:", socket.id);

    io.emit(
      "users_update",
      Object.entries(users).map(([id, name]) => ({ id, name }))
    );
  });
});

server.listen(5000, "0.0.0.0", () =>
  console.log("🚀 Server on 5000")
);
