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

let waitingUser = null;

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("find-stranger", () => {
    if (!waitingUser) {
      waitingUser = socket;
      socket.emit("waiting");
      console.log(`${socket.id} is waiting...`);
    } else {
      const partner = waitingUser;
      waitingUser = null;

      socket.emit("stranger-found", partner.id);
      partner.emit("stranger-found", socket.id);

      console.log(`Matched: ${socket.id} ↔ ${partner.id}`);
    }
  });

  socket.on("signal", (data) => {
    if (data.to) {
      io.to(data.to).emit("signal", {
        from: socket.id,
        signal: data.signal,
      });
    }
  });

  socket.on("disconnect", () => {
    if (waitingUser === socket) waitingUser = null;
    console.log("User disconnected:", socket.id);
  });
});

const PORT = 5000;
server.listen(PORT, () => {
  console.log("🔥 Server running on http://localhost:" + PORT);
});
