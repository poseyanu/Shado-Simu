const WebSocket = require("ws");

const PORT = process.env.PORT || 3000;
const wss = new WebSocket.Server({ port: PORT });

const rooms = new Map();

function send(ws, data) {
  if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(data));
        }
        }

        wss.on("connection", (ws) => {
          let currentRoom = null;

            ws.on("message", (message) => {
                let data;

                    try {
                          data = JSON.parse(message);
                              } catch {
                                    return;
                                        }

                                            if (data.type === "createRoom") {
                                                  let code;

                                                        do {
                                                                code = String(Math.floor(100000 + Math.random() * 900000));
                                                                      } while (rooms.has(code));

                                                                            rooms.set(code, [ws]);
                                                                                  currentRoom = code;

                                                                                        send(ws, {
                                                                                                type: "roomCreated",
                                                                                                        code
                                                                                                              });
                                                                                                                  }

                                                                                                                      else if (data.type === "joinRoom") {
                                                                                                                            const code = String(data.code);
                                                                                                                                  const room = rooms.get(code);

                                                                                                                                        if (!room || room.length >= 2) {
                                                                                                                                                send(ws, { type: "joinFailed" });
                                                                                                                                                        return;
                                                                                                                                                              }

                                                                                                                                                                    room.push(ws);
                                                                                                                                                                          currentRoom = code;

                                                                                                                                                                                send(ws, { type: "joinedRoom", code });

                                                                                                                                                                                      const host = room[0];

                                                                                                                                                                                            send(host, { type: "opponentJoined" });
                                                                                                                                                                                                  send(ws, { type: "opponentJoined" });
                                                                                                                                                                                                      }

                                                                                                                                                                                                          else if (data.type === "signal") {
                                                                                                                                                                                                                const room = rooms.get(currentRoom);

                                                                                                                                                                                                                      if (!room) return;

                                                                                                                                                                                                                            room.forEach((player) => {
                                                                                                                                                                                                                                    if (player !== ws) {
                                                                                                                                                                                                                                              send(player, {
                                                                                                                                                                                                                                                          type: "signal",
                                                                                                                                                                                                                                                                      data: data.data
                                                                                                                                                                                                                                                                                });
                                                                                                                                                                                                                                                                                        }
                                                                                                                                                                                                                                                                                              });
                                                                                                                                                                                                                                                                                                  }
                                                                                                                                                                                                                                                                                                    });

                                                                                                                                                                                                                                                                                                      ws.on("close", () => {
                                                                                                                                                                                                                                                                                                          if (!currentRoom) return;

                                                                                                                                                                                                                                                                                                              const room = rooms.get(currentRoom);
                                                                                                                                                                                                                                                                                                                  if (!room) return;

                                                                                                                                                                                                                                                                                                                      const remaining = room.filter(player => player !== ws);

                                                                                                                                                                                                                                                                                                                          if (remaining.length === 0) {
                                                                                                                                                                                                                                                                                                                                rooms.delete(currentRoom);
                                                                                                                                                                                                                                                                                                                                    } else {
                                                                                                                                                                                                                                                                                                                                          rooms.set(currentRoom, remaining);
                                                                                                                                                                                                                                                                                                                                                remaining.forEach(player => {
                                                                                                                                                                                                                                                                                                                                                        send(player, { type: "opponentLeft" });
                                                                                                                                                                                                                                                                                                                                                              });
                                                                                                                                                                                                                                                                                                                                                                  }
                                                                                                                                                                                                                                                                                                                                                                    });
                                                                                                                                                                                                                                                                                                                                                                    });

                                                                                                                                                                                                                                                                                                                                                                    console.log(`Signaling server running on port ${PORT}`);