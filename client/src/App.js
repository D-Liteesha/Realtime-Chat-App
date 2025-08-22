import React, { useState, useEffect } from "react";
import io from "socket.io-client";
import EmojiPicker from "emoji-picker-react";
const socket = io("http://192.168.1.10:5000"); 

function App() {
  const [username, setUsername] = useState("");
  const [room, setRoom] = useState("");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [typingUser, setTypingUser] = useState("");
  const [joined, setJoined] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const joinRoom = () => {
    if (room !== "" && username !== "") {
      socket.emit("join_room", room);
      setJoined(true);
    }
  };

  const sendMessage = () => {
    if (message !== "") {
      const msgData = {
        room,
        user: username,
        message,
        time:
          new Date(Date.now()).getHours() +
          ":" +
          String(new Date(Date.now()).getMinutes()).padStart(2, "0"),
      };
      socket.emit("send_message", msgData);
      setMessage(""); // reset input after sending
    }
  };

  useEffect(() => {
    const handleReceive = (data) => {
      setMessages((list) => [...list, data]);
    };

    const handleTyping = (user) => {
      setTypingUser(user);
      setTimeout(() => setTypingUser(""), 2000);
    };

    socket.on("receive_message", handleReceive);
    socket.on("user_typing", handleTyping);

    return () => {
      socket.off("receive_message", handleReceive);
      socket.off("user_typing", handleTyping);
    };
  }, []);

  const sendTyping = () => {
    socket.emit("typing", { room, user: username });
  };

  const onEmojiClick = (emojiData) => {
    setMessage((prev) => prev + emojiData.emoji);
    setShowEmojiPicker(false); // close after selecting
  };

  // ---------------- UI ----------------
  if (!joined) {
    return (
      <div style={styles.loginPage}>
        <div style={styles.loginBox}>
          <h2 style={{ marginBottom: "20px" }}>🚪 Join Chat Room</h2>
          <input
            type="text"
            placeholder="Enter your name..."
            style={styles.input}
            onChange={(e) => setUsername(e.target.value)}
          />
          <input
            type="text"
            placeholder="Enter Room ID..."
            style={styles.input}
            onChange={(e) => setRoom(e.target.value)}
          />
          <button style={styles.button} onClick={joinRoom}>
            Join Room
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.chatPage}>
      <h2 style={{ textAlign: "center" }}>💬 Room: {room}</h2>
      <div style={styles.chatBox}>
        <div style={styles.messages}>
          {messages.map((msg, i) => (
            <div
              key={i}
              style={{
                ...styles.message,
                alignSelf: msg.user === username ? "flex-end" : "flex-start",
                backgroundColor: msg.user === username ? "#DCF8C6" : "#FFF",
              }}
            >
              <b>{msg.user}</b>: {msg.message}
              <div style={styles.time}>{msg.time}</div>
            </div>
          ))}
        </div>
        {typingUser && (
          <p style={styles.typing}>
            <i>{typingUser} is typing...</i>
          </p>
        )}

        {/* Input area */}
        <div style={styles.inputArea}>
          <button
            style={styles.emojiBtn}
            onClick={() => setShowEmojiPicker((prev) => !prev)}
          >
            😊
          </button>

          {showEmojiPicker && (
            <div style={styles.emojiPicker}>
              <EmojiPicker onEmojiClick={onEmojiClick} />
            </div>
          )}

          <input
            type="text"
            value={message}
            placeholder="Type a message..."
            style={styles.chatInput}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={sendTyping}
          />
          <button style={styles.sendBtn} onClick={sendMessage}>
            Send
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------------- Styles ----------------
const styles = {
  loginPage: {
    height: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#f0f2f5",
  },
  loginBox: {
    background: "#fff",
    padding: "30px",
    borderRadius: "12px",
    boxShadow: "0px 4px 12px rgba(0,0,0,0.1)",
    display: "flex",
    flexDirection: "column",
    width: "300px",
  },
  input: {
    padding: "10px",
    margin: "10px 0",
    border: "1px solid #ccc",
    borderRadius: "8px",
    outline: "none",
  },
  button: {
    padding: "10px",
    background: "#4CAF50",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
  },
  chatPage: {
    padding: "20px",
    background: "#e5ddd5",
    height: "100vh",
    display: "flex",
    flexDirection: "column",
  },
  chatBox: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    background: "#fff",
    borderRadius: "12px",
    padding: "10px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
  },
  messages: {
    flex: 1,
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
    padding: "10px",
  },
  message: {
    maxWidth: "60%",
    padding: "8px 12px",
    borderRadius: "10px",
    boxShadow: "0px 1px 3px rgba(0,0,0,0.1)",
    wordBreak: "break-word",
  },
  time: {
    fontSize: "10px",
    textAlign: "right",
    marginTop: "4px",
    color: "gray",
  },
  inputArea: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    marginTop: "10px",
  },
  chatInput: {
    flex: 1,
    padding: "10px",
    borderRadius: "20px",
    border: "1px solid #ccc",
    outline: "none",
  },
  sendBtn: {
    padding: "10px 15px",
    borderRadius: "20px",
    background: "#4CAF50",
    color: "white",
    border: "none",
    cursor: "pointer",
  },
  emojiBtn: {
    border: "none",
    background: "transparent",
    fontSize: "20px",
    cursor: "pointer",
  },
  emojiPicker: {
    position: "absolute",
    bottom: "60px",
    left: "20px",
    zIndex: 1000,
  },
  typing: {
    fontStyle: "italic",
    color: "gray",
    margin: "5px",
  },
};

export default App;
