import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { existsSync, readFileSync, statSync } from "node:fs";
import { networkInterfaces } from "node:os";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { WebSocketServer, type WebSocket } from "ws";
import { RoomManager } from "./rooms/room-manager.ts";
import { createApiRoutes } from "./routes/api.ts";
import {
  createWebSocketHandlers,
  type GameWebSocket,
  type WSData,
} from "./ws/websocket-handler.ts";
import { FileRoomStore, NullRoomStore } from "./rooms/room-store.ts";
import { NoticeService } from "./notice.ts";

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || "0.0.0.0";

const __dirname = dirname(fileURLToPath(import.meta.url));
const serverRoot = resolve(__dirname, "..");

// Resolve built frontend folder: prefer ../client/dist, fallback to ./public
const clientDistDir = resolve(serverRoot, "../client/dist");
const publicDir = resolve(serverRoot, "public");
const staticRoot = existsSync(join(clientDistDir, "index.html"))
  ? clientDistDir
  : existsSync(join(publicDir, "index.html"))
    ? publicDir
    : null;

const ROOM_SNAPSHOT_PATH =
  process.env.ROOM_SNAPSHOT_PATH || join(serverRoot, "data", "rooms.json");
const roomStore =
  process.env.ROOM_PERSISTENCE === "false"
    ? new NullRoomStore()
    : new FileRoomStore(ROOM_SNAPSHOT_PATH);

const SNAPSHOT_INTERVAL_MS = Number(process.env.ROOM_SNAPSHOT_INTERVAL_MS) || 0;
const roomManager = new RoomManager(roomStore, undefined, SNAPSHOT_INTERVAL_MS);

const notices = new NoticeService(
  process.env.NOTICE_PATH || join(serverRoot, "data", "notice.json"),
);
notices.load();

const { handlers: wsHandlers, resumeBotTurns, stopBroadcasting } =
  createWebSocketHandlers(roomManager, notices);

const restoredRooms = roomManager.restore();
resumeBotTurns(restoredRooms);

const app = new Hono();

// API routes
app.route("/api", createApiRoutes(roomManager, notices));

// Health check
app.get("/health", (c) =>
  c.json({ status: "ok", rooms: roomManager.getRoomCount() }),
);

const MIME_TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
};

// Serve built React frontend + SPA fallback when available
if (staticRoot) {
  app.get("/*", (c) => {
    const reqPath = c.req.path === "/" ? "/index.html" : c.req.path;
    const safeRel = reqPath.replace(/^\/+/, "");
    const candidate = resolve(staticRoot, safeRel);

    // Prevent path traversal outside staticRoot
    if (
      candidate.startsWith(staticRoot) &&
      existsSync(candidate) &&
      statSync(candidate).isFile()
    ) {
      const ext = extname(candidate).toLowerCase();
      const mime = MIME_TYPES[ext] ?? "application/octet-stream";
      const cacheControl = reqPath.startsWith("/assets/")
        ? "public, max-age=31536000, immutable"
        : "no-cache";
      return new Response(readFileSync(candidate), {
        headers: {
          "Content-Type": mime,
          "Cache-Control": cacheControl,
        },
      });
    }

    // SPA client-side route fallback (e.g. /test/cards, /room/XXXXXX)
    const indexPath = join(staticRoot, "index.html");
    return new Response(readFileSync(indexPath), {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-cache",
      },
    });
  });
}

const httpServer = serve(
  {
    fetch: app.fetch,
    port: PORT,
    hostname: HOST,
  },
  (info) => {
    const nets = networkInterfaces();
    const lanAddrs: Array<{ iface: string; address: string }> = [];
    for (const [iface, entries] of Object.entries(nets)) {
      if (!entries) continue;
      for (const entry of entries) {
        if (entry.family === "IPv4" && !entry.internal) {
          lanAddrs.push({ iface, address: entry.address });
        }
      }
    }

    console.log(`\nMonopoly Deal multiplayer server running!`);
    console.log(`  Local:   http://localhost:${info.port}`);
    for (const { iface, address } of lanAddrs) {
      console.log(`  Network: http://${address}:${info.port}  (${iface})`);
    }
    if (staticRoot) {
      console.log(`  Static:  serving frontend from ${staticRoot}`);
    } else {
      console.log(`  Static:  no client/dist found (API + WebSocket only)`);
    }
    console.log("");
  },
);

// Attach WebSocket server on /ws using the exact same game handlers
const wss = new WebSocketServer({ noServer: true });

httpServer.on("upgrade", (req, socket, head) => {
  const url = new URL(req.url ?? "/", `http://${req.headers.host ?? "localhost"}`);
  if (url.pathname !== "/ws") {
    socket.destroy();
    return;
  }

  wss.handleUpgrade(req, socket, head, (rawWs: WebSocket) => {
    const data: WSData = {
      playerId: null,
      roomCode: null,
      spectatingRoom: null,
      watchingLobby: false,
    };

    const wrapped: GameWebSocket = {
      data,
      send(payload) {
        if (rawWs.readyState === rawWs.OPEN) {
          rawWs.send(payload);
        }
      },
      close(code, reason) {
        rawWs.close(code, reason);
      },
    };

    wsHandlers.open(wrapped);

    rawWs.on("message", (msg) => {
      const text =
        typeof msg === "string"
          ? msg
          : Array.isArray(msg)
            ? Buffer.concat(msg).toString("utf8")
            : msg.toString("utf8");
      wsHandlers.message(wrapped, text);
    });

    rawWs.on("close", () => {
      wsHandlers.close(wrapped);
    });
  });
});

function shutdown() {
  console.log("Shutting down Monopoly Deal server...");
  roomManager.persist();
  stopBroadcasting();
  notices.destroy();
  roomManager.destroy();
  wss.close();
  httpServer.close(() => {
    process.exit(0);
  });
  setTimeout(() => process.exit(0), 1500).unref();
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
