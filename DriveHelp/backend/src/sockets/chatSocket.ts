import { WebSocketServer, WebSocket } from "ws";
import { Server as HttpServer } from "http";
import Message from "../models/Message";
import Company from "../models/Company";

interface JoinCompanyPayload {
  type: "join_company";
  companyId: string;
  userId: string;
}

interface SendMessagePayload {
  type: "send_message";
  companyId: string;
  userId: string;
  senderName: string;
  text: string;
}

type ClientMessage = JoinCompanyPayload | SendMessagePayload;

const companyRooms = new Map<string, Set<WebSocket>>();
const socketCompany = new Map<WebSocket, string>();

export function initChatSocket(server: HttpServer) {
  const wss = new WebSocketServer({ server });
  console.log("WebSocket Server Initialized and sharing Express port");

  wss.on("connection", (socket: WebSocket) => {
    console.log("Client Connected via WebSocket");

    socket.on("message", async (message) => {
      try {
        const data: ClientMessage = JSON.parse(message.toString());

        // JOIN COMPANY ROOM
        if (data.type === "join_company") {
          const { companyId } = data;
          if (!companyRooms.has(companyId)) {
            companyRooms.set(companyId, new Set());
          }
          companyRooms.get(companyId)?.add(socket);
          socketCompany.set(socket, companyId);
          console.log(`Socket Joined Company ${companyId}`);
          return;
        }

        // SEND MESSAGE
        if (data.type === "send_message") {
          const room = companyRooms.get(data.companyId);
          if (!room) {
            return;
          }

          // Active / Expiry check
          const company = await Company.findById(data.companyId);
          if (!company || !company.isActive || new Date(company.driveDate) < new Date()) {
            console.log(`Blocked WS message: room ${data.companyId} is inactive/expired.`);
            return;
          }

          const savedMessage = await Message.create({
            companyId: data.companyId,
            senderId: data.userId,
            text: data.text,
          });
          await savedMessage.populate("senderId", "name email");

          const payload = JSON.stringify({
            type: "receive_message",
            message: savedMessage,
          });

          room.forEach((clientSocket) => {
            if (clientSocket.readyState === WebSocket.OPEN) {
              clientSocket.send(payload);
            }
          });
        }
      } catch (error) {
        console.error("WebSocket Error:", error);
      }
    });

    socket.on("close", () => {
      const companyId = socketCompany.get(socket);
      if (companyId) {
        companyRooms.get(companyId)?.delete(socket);
        if (companyRooms.get(companyId)?.size === 0) {
          companyRooms.delete(companyId);
        }
        socketCompany.delete(socket);
      }
      console.log("Client Disconnected from WebSocket");
    });
  });
}
