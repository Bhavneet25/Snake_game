import { useEffect, useRef, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getCompanyById } from "../api/companyApi";
import { Company } from "../types/company";
import { User } from "../types/user";
import { useSocket } from "../hooks/useSocket";
import MessageBubble from "../components/MessageBubble";
import MessageInput from "../components/MessageInput";

export function CompanyChat() {
  const { companyId } = useParams<{ companyId: string }>();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const messagesContainerRef = useRef<HTMLDivElement>(null);

  // Retrieve user details from localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        setCurrentUser(JSON.parse(storedUser));
      } catch (err) {
        console.error("Failed to parse user details from local storage:", err);
      }
    }
  }, []);

  // Fetch company details by ID
  useEffect(() => {
    if (!companyId) return;

    setLoading(true);
    getCompanyById(companyId)
      .then((data) => {
        setCompany(data);
        setError(null);
      })
      .catch((err) => {
        console.error("Failed to fetch company details:", err);
        setError("Recruitment drive not found or has been deleted.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [companyId]);

  // Hook into WebSocket messages and state
  const { messages, isConnected, error: wsError, sendMessage } = useSocket(
    companyId,
    currentUser?.id,
    currentUser?.name
  );

  // Automatically scroll to bottom of chat when messages arrive
  useEffect(() => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  }, [messages]);

  if (loading) {
    return (
      <div className="app-container" style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}>
        <div style={{ color: "var(--text-secondary)", fontWeight: "500" }}>Loading prep room...</div>
      </div>
    );
  }

  if (error || !company) {
    return (
      <div className="app-container" style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}>
        <div className="glass-panel" style={{ padding: "2.5rem", maxWidth: "450px", textAlign: "center" }}>
          <div className="alert alert-danger" style={{ marginBottom: "1.5rem" }}>{error || "Company not found"}</div>
          <Link to="/dashboard" className="btn btn-primary">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const formattedDate = new Date(company.driveDate).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <div
      style={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        background: "var(--bg-base)",
        position: "relative",
      }}
    >
      {/* Centered chat wrapper */}
      <div
        style={{
          width: "100%",
          maxWidth: "900px",
          margin: "0 auto",
          padding: "1.5rem 1.5rem 1rem 1.5rem",
          display: "flex",
          flexDirection: "column",
          height: "100%",
        }}
      >
        {/* Chat Header */}
        <header
          className="header-bar"
          style={{
            flexShrink: 0,
            marginBottom: "1.25rem",
            paddingBottom: "1.25rem",
            borderBottom: "1px solid var(--border)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <Link
              to="/dashboard"
              className="btn btn-secondary"
              style={{
                padding: "0.5rem 0.85rem",
                borderRadius: "var(--radius-md)",
                fontSize: "0.85rem",
                fontWeight: "700",
              }}
            >
              ← Back
            </Link>
            <div>
              <h2
                style={{
                  fontSize: "1.25rem",
                  fontWeight: "800",
                  color: "var(--text-primary)",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  letterSpacing: "-0.03em",
                }}
              >
                {company.companyName}
                <span
                  style={{
                    fontSize: "0.7rem",
                    background: "rgba(168, 85, 247, 0.12)",
                    border: "1px solid rgba(168, 85, 247, 0.2)",
                    color: "var(--accent-hover)",
                    padding: "0.15rem 0.5rem",
                    borderRadius: "var(--radius-full)",
                    fontWeight: "700",
                  }}
                >
                  {company.package}
                </span>
              </h2>
              <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginTop: "0.2rem" }}>
                Date: {formattedDate} | Eligibility: {company.eligibility}
              </div>
            </div>
          </div>

          {/* Real-time Status Indicator */}
          <div
            className="glass-panel"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              fontSize: "0.75rem",
              padding: "0.4rem 0.75rem",
              borderRadius: "var(--radius-full)",
              background: "rgba(255, 255, 255, 0.02)",
            }}
          >
            <span
              style={{
                width: "8px",
                height: "8px",
                borderRadius: "50%",
                background: isConnected ? "var(--success)" : "var(--warning)",
                boxShadow: isConnected
                  ? "0 0 10px hsla(142, 76%, 45%, 0.6)"
                  : "0 0 10px hsla(45, 93%, 47%, 0.6)",
                display: "inline-block",
              }}
            />
            <span style={{ color: isConnected ? "var(--text-primary)" : "var(--text-secondary)", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.03em" }}>
              {isConnected ? "Live Chat" : "Connecting..."}
            </span>
          </div>
        </header>

        {/* Main Chat Box */}
        <main
          className="glass-panel"
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
            background: "rgba(20, 20, 23, 0.5)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-lg)",
            marginBottom: "1rem",
          }}
        >
          {/* Messages List Area */}
          <div
            ref={messagesContainerRef}
            style={{
              flex: 1,
              overflowY: "auto",
              padding: "1.5rem 1.75rem",
              display: "flex",
              flexDirection: "column",
            }}
          >
            {wsError && <div className="alert alert-danger">{wsError}</div>}

            {messages.length === 0 ? (
              <div
                style={{
                  margin: "auto",
                  textAlign: "center",
                  color: "var(--text-secondary)",
                  maxWidth: "350px",
                  padding: "2rem",
                }}
              >
                <div style={{ fontSize: "2.25rem", marginBottom: "0.75rem" }}>💬</div>
                <h4 style={{ color: "var(--text-primary)", fontWeight: "700", marginBottom: "0.25rem" }}>Prep Room Open</h4>
                <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                  Ask questions, share interview round updates or online assessment questions.
                </p>
              </div>
            ) : (
              messages.map((msg) => (
                <MessageBubble key={msg._id} message={msg} currentUser={currentUser} />
              ))
            )}
          </div>

          {/* Message Input Box Area */}
          <div
            style={{
              padding: "1.25rem 1.5rem",
              borderTop: "1px solid var(--border)",
              background: "rgba(10, 10, 12, 0.4)",
            }}
          >
            <MessageInput onSendMessage={sendMessage} disabled={!isConnected} />
          </div>
        </main>
      </div>
    </div>
  );
}

export default CompanyChat;
