import 'dotenv/config';
import express, { type Request, Response, NextFunction } from "express";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { registerRoutes } from "./routes";
import { serveStatic } from "./static";
import { createServer } from "http";
import path from "path";
import { wsManager } from "./websocket";
import crypto from "crypto";

const app = express();
const httpServer = createServer(app);

app.set("trust proxy", 1);

const PgSession = connectPgSimple(session);

const SESSION_SECRET =
  process.env.SESSION_SECRET ||
  process.env.JWT_SECRET ||
  crypto.randomBytes(64).toString("hex");

const isProduction = process.env.NODE_ENV === "production";
const isDev = !isProduction;

/* ------------------------------------------
   SESSION STORE FIX
-------------------------------------------*/

let sessionStore: any;

if (isDev) {
  console.log("⚠️ Using in-memory session store (LOCAL DEV MODE)");
  sessionStore = undefined;
} else {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL missing in production");
  }

  sessionStore = new PgSession({
    conString: process.env.DATABASE_URL,
    tableName: "user_sessions",
    createTableIfMissing: true,
  });
}

app.use(
  session({
    store: sessionStore,
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    name: "lumina.sid",
    cookie: {
      secure: isProduction,
      httpOnly: true,
      sameSite: "lax",
      maxAge: 24 * 60 * 60 * 1000,
    },
    rolling: true,
  })
);

/* ------------------------------------------
   CSP FIX (DEV SAFE)
-------------------------------------------*/

app.use(
  helmet({
    contentSecurityPolicy: isDev
      ? false // Disable strict CSP in dev to avoid issues
      : {
          directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
            fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
            imgSrc: ["'self'", "data:", "blob:", "https:", "http:"],
            mediaSrc: ["'self'", "data:", "blob:", "https:", "http:"],
            connectSrc: ["'self'", "wss:", "ws:", "https:", "http:"],
            frameSrc: ["'self'", "https://www.youtube.com"],
            objectSrc: ["'none'"],
            baseUri: ["'self'"],
            formAction: ["'self'"],
          },
        },
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

/* ------------------------------------------
   RATE LIMIT
-------------------------------------------*/

app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 1000,
    message: { error: "Too many requests, please try again later." },
    standardHeaders: true,
    legacyHeaders: false,
  })
);

/* ------------------------------------------
   STATIC + BODY PARSERS
-------------------------------------------*/

app.use(
  "/attached_assets",
  express.static(path.join(process.cwd(), "attached_assets"), {
    maxAge: "1d",
    etag: true,
  })
);

app.use(
  express.json({
    verify: (req, _res, buf) => {
      (req as any).rawBody = buf;
    },
    limit: "10mb",
  })
);

app.use(express.urlencoded({ extended: false, limit: "10mb" }));

/* ------------------------------------------
   REQUEST LOGGER
-------------------------------------------*/

export function log(message: string, source = "express") {
  const formattedTime = new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  console.log(`${formattedTime} [${source}] ${message}`);
}

/* ------------------------------------------
   SERVER STARTUP
-------------------------------------------*/

(async () => {
  await registerRoutes(httpServer, app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    console.error(err);
    res.status(err.status || 500).json({ message: err.message });
  });

  // WebSocket Manager
  try {
    wsManager.initialize(httpServer);
  } catch (err) {
    console.warn("⚠️ WebSocket init failed in dev — ignored.");
  }

  if (isProduction) {
    serveStatic(app);
  } else {
    const { setupVite } = await import("./vite");
    await setupVite(httpServer, app);
  }

  const port = Number(process.env.PORT) || 3000;

 httpServer.listen(
  {
    port,
    host: "localhost",
  },
    () => {
      log(`🚀 Server running locally at http://localhost:${port}`);
    }
  );
})();

