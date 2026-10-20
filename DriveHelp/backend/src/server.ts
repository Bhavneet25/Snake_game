import express from "express";
import http from "http";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db";
import authRoutes from "./routes/authRoutes";
import companyRoutes from "./routes/companyRoutes";
import messageRoutes from "./routes/messageRoutes";
import { initChatSocket } from "./sockets/chatSocket";
dotenv.config();
connectDB();
const app = express();
app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/companies", companyRoutes);
app.use("/api/messages", messageRoutes);
const PORT = process.env.PORT || 5000;

const server = http.createServer(app);
initChatSocket(server);

server.listen(PORT, () => {
  console.log(`Server Running On ${PORT}`);
});
