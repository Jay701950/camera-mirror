const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*" }
});

app.use(express.static("public"));

io.on("connection", socket => {
  socket.on("join-room", roomId => {
    socket.join(roomId);

    const users =
      [...(io.sockets.adapter.rooms.get(roomId) || [])]
        .filter(id => id !== socket.id);

    socket.emit("all-users", users);
    socket.to(roomId).emit("user-joined", socket.id);

    socket.on("offer", data =>
      socket.to(data.target).emit("offer", {
        sender: socket.id,
        sdp: data.sdp
      })
    );

    socket.on("answer", data =>
      socket.to(data.target).emit("answer", {
        sender: socket.id,
        sdp: data.sdp
      })
    );

    socket.on("candidate", data =>
      socket.to(data.target).emit("candidate", {
        sender: socket.id,
        candidate: data.candidate
      })
    );

    socket.on("disconnect", () => {
      socket.to(roomId).emit("user-left", socket.id);
    });
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () =>
  console.log("Running on", PORT)
);
