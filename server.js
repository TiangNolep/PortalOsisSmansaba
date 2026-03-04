const express = require("express");
const app = express();
const http = require("http").createServer(app);
const io = require("socket.io")(http);

// In-memory message history
let messages = [];

// Serve frontend files from "public" folder
app.use(express.static("public"));

io.on("connection", (socket) => {
  console.log("A user connected");

  // Send chat history to new user
  socket.emit("chat history", messages);

  // When user joins
  socket.on("user joined", (name) => {
    io.emit("chat message", {
      name: "System",
      text: `${name} joined the chat`,
      color: "#FAA61A",
      time: new Date().toISOString()
    });
  });

  // When user sends message
  socket.on("chat message", (msg) => {
    if (!msg || !msg.name || !msg.text) return;
    if (msg.text.length > 500) return;

    msg.time = new Date().toISOString();

    messages.push(msg);
    io.emit("chat message", msg);
  });

  socket.on("disconnect", () => {
    console.log("A user disconnected");
  });
});

// Start server
const PORT = process.env.PORT || 3000;
app.get("/", (req, res) => {
  res.status(200).send("Server is running");
});
http.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

