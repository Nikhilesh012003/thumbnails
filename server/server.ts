// --------------------
// 1. Imports & Setup
// --------------------
import "dotenv/config"; // Load environment variables
import express from "express";
import mongoose from "mongoose";
import dns from "dns";
import cors from "cors";
import session from "express-session";
import MongoStore from "connect-mongo";

// Routers
import AuthRouter from "./routes/AuthRoutes.js";
import ThumbnailRouter from "./routes/ThumbnailsRoutes.js";
import UserRouter from "./routes/UserRoutes.js";

// Optional DNS override (fixes SRV issues on some networks)
dns.setServers(["8.8.8.8", "8.8.4.4"]);

// --------------------
// 2. Session Typing
// --------------------
declare module "express-session" {
  interface SessionData {
    isLoggedIn: boolean;
    userId: string;
  }
}

// --------------------
// 3. Express App Setup
// --------------------
const app = express();

// CORS
app.use(
  cors({
    origin: ["http://localhost:5173", "http://localhost:3000"],
    credentials: true,
  }),
);

// Session
app.use(
  session({
    secret: process.env.SESSION_SECRET as string,
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 * 24 * 7 }, // 7 days
    store: MongoStore.create({
      mongoUrl: process.env.MONGO_URI as string,
      collectionName: "session",
    }),
  }),
);

// Body Parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --------------------
// 4. Database Connection
// --------------------
const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    console.error("❌ MONGO_URI is not defined in .env");
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 30000,
    });
    console.log("✅ MongoDB Connected");
  } catch (error) {
    console.error("❌ MongoDB Connection Error:", error);
    process.exit(1);
  }
};

// --------------------
// 5. Routes
// --------------------
app.get("/", (req, res) => {
  res.send("Hello from TSX + MongoDB server!");
});

app.use("/api/auth", AuthRouter);
app.use("/api/thumbnail", ThumbnailRouter);
app.use("/api/user", UserRouter);

// --------------------
// 6. Start Server (Local)
// --------------------
const PORT = process.env.PORT || 5000;
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Server is running at http://localhost:${PORT}`);
  });
});

export default app;
