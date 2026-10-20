import { useEffect, useRef, useState } from "react";
import { Message } from "../types/message";
import { getMessages } from "../api/messageApi";

const WS_URL = import.meta.env.VITE_WS_URL || "ws://localhost:5000";

export function useSocket(
  companyId: string | undefined,
  userId: string | undefined,
  senderName: string | undefined
) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const socketRef = useRef<WebSocket | null>(null);

  // Load message history from DB via HTTP API
  useEffect(() => {
    if (!companyId) return;

    let isMounted = true;
    getMessages(companyId)
      .then((history) => {
        if (isMounted) {
          setMessages(history);
          setError(null);
        }
      })
      .catch((err) => {
        if (isMounted) {
          console.error("Error loading message history:", err);
          setError("Failed to load message history");
        }
      });

    return () => {
      isMounted = false;
    };
  }, [companyId]);

  // Connect to WebSocket Server and join room
  useEffect(() => {
    if (!companyId || !userId) return;

    const socket = new WebSocket(WS_URL);
    socketRef.current = socket;

    socket.onopen = () => {
      setIsConnected(true);
      // Join the company room
      socket.send(
        JSON.stringify({
          type: "join_company",
          companyId,
          userId,
        })
      );
    };

    socket.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        if (payload.type === "receive_message" && payload.message) {
          setMessages((prev) => {
            // Check for duplicates (e.g. if the message is somehow already in the list)
            const exists = prev.some((m) => m._id === payload.message._id);
            if (exists) return prev;
            return [...prev, payload.message];
          });
        }
      } catch (err) {
        console.error("WebSocket message parsing error:", err);
      }
    };

    socket.onclose = () => {
      setIsConnected(false);
    };

    socket.onerror = (err) => {
      console.error("WebSocket error:", err);
    };

    return () => {
      socket.close();
      setIsConnected(false);
    };
  }, [companyId, userId]);

  // Send message via WebSocket
  const sendMessage = (text: string) => {
    if (!socketRef.current || socketRef.current.readyState !== WebSocket.OPEN) {
      console.error("WebSocket is not connected");
      return;
    }
    if (!companyId || !userId || !senderName) return;

    socketRef.current.send(
      JSON.stringify({
        type: "send_message",
        companyId,
        userId,
        senderName,
        text,
      })
    );
  };

  return { messages, isConnected, error, sendMessage };
}
