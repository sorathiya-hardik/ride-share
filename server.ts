import { createServer } from "http";
import next from "next";
import { loadEnvConfig } from "@next/env";
import { Server } from "socket.io";
import { getToken } from "next-auth/jwt";
import { registerChatHandlers } from "@/lib/socket/chatHandler";

const dev = process.env.NODE_ENV !== "production";
loadEnvConfig(process.cwd(), dev);

const hostname = "localhost";
const port = parseInt(process.env.PORT || "3000", 10);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer((req, res) => {
    handle(req, res);
  });

  const io = new Server(httpServer, {
    cors: {
      origin: process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3000",
      methods: ["GET", "POST"],
    },
  });

  global.io = io;

  io.on("connection", (socket) => {
    console.log(`[Socket.io] Client connected: ${socket.id}`);

    // Authenticate via NextAuth JWT before joining private user room.
    // Never trust the userId provided by the client — extract it from the token.
    socket.on("auth:join", async () => {
      try {
        const req = socket.handshake as unknown as Parameters<typeof getToken>[0]["req"];
        const token = await getToken({
          req,
          secret: process.env.NEXTAUTH_SECRET,
        });
        if (!token?.sub) {
          socket.disconnect();
          return;
        }
        socket.join(`user:${token.sub}`);
      } catch {
        socket.disconnect();
      }
    });

    socket.on("join-ride-room", async (rideId: string) => {
      // Validate the user is authenticated before joining any ride room.
      try {
        const req = socket.handshake as unknown as Parameters<typeof getToken>[0]["req"];
        const token = await getToken({
          req,
          secret: process.env.NEXTAUTH_SECRET,
        });
        if (!token?.sub || typeof rideId !== "string" || !rideId) {
          return;
        }
        socket.join(`ride:${rideId}`);
      } catch {
        // Silently ignore — no private data is exposed via ride rooms
      }
    });

    // Register chat handlers
    registerChatHandlers(io, socket);

    socket.on("disconnect", () => {
      console.log(`[Socket.io] Client disconnected: ${socket.id}`);
    });
  });

  httpServer.listen(port, hostname, () => {
    console.log(`> Ready on http://${hostname}:${port}`);
  });
});
