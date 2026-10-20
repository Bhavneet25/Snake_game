import { Message } from "../types/message";
import { User } from "../types/user";

interface MessageBubbleProps {
  message: Message;
  currentUser: User | null;
}

// Helper to extract initials
const getInitials = (name: string) => {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

// Helper to generate a unique gradient for the user avatar based on their name hash
const getAvatarGradient = (name: string) => {
  const gradients = [
    "linear-gradient(135deg, #FF6B6B 0%, #FF8E53 100%)",
    "linear-gradient(135deg, #4E65FF 0%, #92EFFD 100%)",
    "linear-gradient(135deg, #76B852 0%, #8DC26F 100%)",
    "linear-gradient(135deg, #B06AB3 0%, #4568DC 100%)",
    "linear-gradient(135deg, #E65C00 0%, #F9D423 100%)",
    "linear-gradient(135deg, #2193b0 0%, #6dd5ed 100%)",
    "linear-gradient(135deg, #8A2387 0%, #E94057 100%, #F27121 100%)",
  ];
  if (!name) return gradients[0];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % gradients.length;
  return gradients[index];
};

export function MessageBubble({ message, currentUser }: MessageBubbleProps) {
  // Determine if current user is sender
  const isMe =
    typeof message.senderId === "string"
      ? message.senderId === currentUser?.id
      : message.senderId?._id === currentUser?.id || message.senderId?.id === currentUser?.id;

  const senderName =
    typeof message.senderId === "string"
      ? isMe
        ? "You"
        : "Participant"
      : message.senderId?.name || "Participant";

  const timeString = new Date(message.createdAt).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  const avatarGradient = getAvatarGradient(senderName);
  const initials = getInitials(senderName);

  return (
    <div
      style={{
        display: "flex",
        gap: "0.75rem",
        alignItems: "flex-end",
        justifyContent: isMe ? "flex-end" : "flex-start",
        margin: "1rem 0",
        width: "100%",
        animation: "slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
      }}
    >
      {/* Sender Avatar for other users */}
      {!isMe && (
        <div
          style={{
            width: "32px",
            height: "32px",
            borderRadius: "50%",
            background: avatarGradient,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#FFF",
            fontWeight: "700",
            fontSize: "0.8rem",
            flexShrink: 0,
            boxShadow: "0 2px 6px rgba(0,0,0,0.3)",
          }}
          title={senderName}
        >
          {initials}
        </div>
      )}

      {/* Message Text Bubble Panel */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: isMe ? "flex-end" : "flex-start",
          maxWidth: "68%",
        }}
      >
        {!isMe && (
          <div
            style={{
              fontSize: "0.75rem",
              color: "var(--text-secondary)",
              marginBottom: "0.25rem",
              marginLeft: "0.25rem",
              fontWeight: "600",
            }}
          >
            {senderName}
          </div>
        )}
        <div
          className="glass-panel"
          style={{
            padding: "0.75rem 1.15rem",
            borderRadius: isMe ? "16px 16px 2px 16px" : "16px 16px 16px 2px",
            background: isMe
              ? "linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)"
              : "rgba(255, 255, 255, 0.03)",
            borderColor: isMe ? "transparent" : "var(--border)",
            boxShadow: isMe ? "0 4px 15px hsla(263, 89%, 62%, 0.3)" : "var(--shadow-sm)",
            color: "var(--text-primary)",
            wordBreak: "break-word",
            fontSize: "0.95rem",
            lineHeight: "1.5",
          }}
        >
          <div style={{ whiteSpace: "pre-wrap" }}>{message.text}</div>
          <div
            style={{
              fontSize: "0.65rem",
              color: isMe ? "rgba(255, 255, 255, 0.7)" : "var(--text-muted)",
              textAlign: "right",
              marginTop: "0.35rem",
              fontWeight: "500",
            }}
          >
            {timeString}
          </div>
        </div>
      </div>

      {/* Self Avatar on the right */}
      {isMe && (
        <div
          style={{
            width: "32px",
            height: "32px",
            borderRadius: "50%",
            background: "linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#FFF",
            fontWeight: "700",
            fontSize: "0.8rem",
            flexShrink: 0,
            boxShadow: "0 2px 6px hsla(263, 89%, 62%, 0.3)",
          }}
          title="You"
        >
          {initials}
        </div>
      )}
    </div>
  );
}

export default MessageBubble;
