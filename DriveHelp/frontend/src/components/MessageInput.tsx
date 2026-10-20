import React, { useState } from "react";

interface MessageInputProps {
  onSendMessage: (text: string) => void;
  disabled?: boolean;
}

export function MessageInput({ onSendMessage, disabled }: MessageInputProps) {
  const [text, setText] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || disabled) return;
    onSendMessage(text.trim());
    setText("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        display: "flex",
        width: "100%",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          width: "100%",
          background: "var(--bg-input)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-xl)",
          padding: "0.25rem 0.5rem 0.25rem 1.25rem",
          transition: "var(--transition)",
          position: "relative",
        }}
        className="input-container-wrapper"
      >
        <input
          type="text"
          placeholder={disabled ? "Connecting to discussion board..." : "Write a query or prep notes..."}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          style={{
            flex: 1,
            background: "transparent",
            border: "none",
            color: "var(--text-primary)",
            fontFamily: "var(--font-family)",
            fontSize: "0.95rem",
            outline: "none",
            padding: "0.75rem 0",
          }}
        />
        <button
          type="submit"
          className="btn btn-primary"
          disabled={!text.trim() || disabled}
          style={{
            borderRadius: "var(--radius-full)",
            padding: "0.6rem 1.25rem",
            fontSize: "0.85rem",
            fontWeight: "700",
            minWidth: "75px",
            height: "36px",
            boxShadow: text.trim() ? "var(--shadow-glow)" : "none",
          }}
        >
          Send
        </button>
      </div>

      <style>{`
        .input-container-wrapper:focus-within {
          border-color: var(--border-focus) !important;
          box-shadow: 0 0 0 3px var(--primary-glow) !important;
          background: var(--bg-surface-solid) !important;
        }
      `}</style>
    </form>
  );
}

export default MessageInput;
