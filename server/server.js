import express from "express";
import http from "http";
import cors from "cors";
import { Server } from "socket.io";
import { connectDB } from "./db.js";
import { Message } from "./models/Message.js";

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" },
});

const users = {}; // socket.id -> username

// 🔌 connect database
connectDB();

io.on("connection", async (socket) => {
  console.log("🟢 connected:", socket.id);

  // Send last 50 messages from DB
  const recentMessages = await Message.find()
    .sort({ createdAt: 1 })
    .limit(50)
    .lean();

  socket.emit("chat_history", recentMessages);

  socket.on("join", (username) => {
    users[socket.id] = username;

    io.emit(
      "users_update",
      Object.entries(users).map(([id, name]) => ({ id, name }))
    );
  });

  socket.on("send_message", async ({ user, text }) => {
    // 💾 save to MongoDB
    const saved = await Message.create({ user, text });

    io.emit("receive_message", {
      user: saved.user,
      text: saved.text,
      createdAt: saved.createdAt,
    });
  });

  socket.on("disconnect", () => {
    delete users[socket.id];
    io.emit(
      "users_update",
      Object.entries(users).map(([id, name]) => ({ id, name }))
    );
  });
});

server.listen(5000, "0.0.0.0", () =>
  console.log("🚀 Server on 5000")
);
