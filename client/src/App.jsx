import { useEffect, useState } from "react";
import { io } from "socket.io-client";

const SOCKET_URL = "http://192.168.1.35:5000";

const socket = io(SOCKET_URL, {
  autoConnect: false,
  transports: ["websocket"],
});

export default function App() {
  const [username, setUsername] = useState("");
  const [joined, setJoined] = useState(false);

  const [users, setUsers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");

  useEffect(() => {
    socket.connect();

    socket.on("users_update", setUsers);

    socket.on("chat_history", (history) => {
      setMessages(history); // 👈 from DB
    });

    socket.on("receive_message", (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    return () => {
      socket.off();
      socket.disconnect();
    };
  }, []);

  const join = () => {
    if (!username.trim()) return;
    socket.emit("join", username);
    setJoined(true);
  };

  const send = () => {
    if (!text.trim()) return;
    socket.emit("send_message", { user: username, text });
    setText("");
  };

  /* ---------- JOIN SCREEN ---------- */
  if (!joined) {
    return (
      <div className="h-screen flex items-center justify-center bg-linear-to-br from-blue-50 to-indigo-100">
        <div className="w-80 bg-white/80 backdrop-blur rounded-2xl shadow-xl p-6">
          <h2 className="text-2xl font-semibold text-center mb-1">Chat</h2>
          <p className="text-sm text-gray-500 text-center mb-4">
            Enter your name to continue
          </p>
          <input
            className="w-full px-4 py-2 rounded-xl border focus:outline-none focus:ring-2 focus:ring-blue-400"
            placeholder="Your name"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <button
            onClick={join}
            className="mt-4 w-full py-2 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 transition"
          >
            Join Chat
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-gray-100">
      {/* Header */}
      <div className="h-14 flex items-center justify-center bg-white shadow-sm font-semibold text-lg">
        Chat
      </div>

      {/* Users (stories-style) */}
      <div className="px-4 py-3 flex gap-4 overflow-x-auto bg-white border-b">
        {users.map((u) => (
          <div key={u.id} className="flex flex-col items-center gap-1 shrink-0">
            <div className="w-12 h-12 rounded-full bg-linear-to-br from-blue-400 to-indigo-500 text-white flex items-center justify-center font-semibold shadow">
              {u.name[0].toUpperCase()}
            </div>
            <span className="text-xs text-gray-600 max-w-12 truncate">
              {u.name}
            </span>
          </div>
        ))}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {messages.length === 0 && (
          <div className="text-center text-gray-400 text-sm mt-20">
            No messages yet. Say hi 👋
          </div>
        )}

        {messages.map((m, i) => {
          const isMe = m.user === username;
          return (
            <div
              key={i}
              className={`flex ${isMe ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[75%] rounded-2xl px-4 py-2 shadow-sm ${
                  isMe
                    ? "bg-blue-600 text-white rounded-br-md"
                    : "bg-white text-gray-800 rounded-bl-md"
                }`}
              >
                {!isMe && (
                  <div className="text-xs font-medium text-gray-500 mb-1">
                    {m.user}
                  </div>
                )}
                <div className="text-sm leading-snug">{m.text}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Input */}
      <div className="p-3 bg-white border-t sticky bottom-0">
        <div className="flex items-center gap-2">
          <input
            className="flex-1 px-4 py-2 rounded-full border focus:outline-none focus:ring-2 focus:ring-blue-400"
            placeholder="Type a message…"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
          />
          <button
            onClick={send}
            className="px-4 py-2 rounded-full bg-blue-600 text-white font-medium hover:bg-blue-700 transition"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
