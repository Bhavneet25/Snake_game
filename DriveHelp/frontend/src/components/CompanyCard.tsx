import { Company } from "../types/company";
import { Link } from "react-router-dom";

interface CompanyCardProps {
  company: Company;
}

export function CompanyCard({ company }: CompanyCardProps) {
  const formattedDate = new Date(company.driveDate).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <div
      className="glass-panel"
      style={{
        padding: "1.75rem",
        display: "flex",
        flexDirection: "column",
        gap: "1.25rem",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Glow highlight stripe on top */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "2px",
          background: "linear-gradient(90deg, var(--primary) 0%, var(--accent) 100%)",
          opacity: 0.8,
        }}
      />

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem" }}>
        <div>
          <h3 style={{ fontSize: "1.35rem", fontWeight: "700", letterSpacing: "-0.02em", color: "var(--text-primary)", marginBottom: "0.5rem" }}>
            {company.companyName}
          </h3>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
            <span
              style={{
                fontSize: "0.75rem",
                background: "rgba(168, 85, 247, 0.1)",
                border: "1px solid rgba(168, 85, 247, 0.2)",
                color: "var(--accent-hover)",
                padding: "0.25rem 0.6rem",
                borderRadius: "var(--radius-full)",
                fontWeight: "700",
                letterSpacing: "0.03em",
              }}
            >
              💰 {company.package}
            </span>
            <span
              style={{
                fontSize: "0.75rem",
                background: "rgba(255, 255, 255, 0.04)",
                border: "1px solid var(--border)",
                color: "var(--text-secondary)",
                padding: "0.25rem 0.6rem",
                borderRadius: "var(--radius-full)",
                fontWeight: "600",
              }}
            >
              📅 {formattedDate}
            </span>
          </div>
        </div>
      </div>

      <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", lineHeight: "1.5", margin: 0 }}>
        {company.description}
      </p>

      <div
        style={{
          fontSize: "0.8rem",
          background: "rgba(255, 255, 255, 0.02)",
          border: "1px solid var(--border)",
          padding: "0.75rem 1rem",
          borderRadius: "var(--radius-md)",
          color: "var(--text-secondary)",
          lineHeight: "1.4",
        }}
      >
        <span style={{ fontWeight: "700", color: "var(--text-primary)", marginRight: "0.25rem", textTransform: "uppercase", fontSize: "0.75rem", letterSpacing: "0.05em" }}>
          Eligibility:
        </span>
        {company.eligibility}
      </div>

      <div style={{ display: "flex", gap: "0.75rem", marginTop: "0.25rem" }}>
        <a
          href={company.registrationLink}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-secondary"
          style={{ flex: 1, textDecoration: "none", textAlign: "center" }}
        >
          Registration Link
        </a>
        <Link
          to={`/chat/${company._id}`}
          className="btn btn-primary"
          style={{ flex: 1, textDecoration: "none", textAlign: "center" }}
        >
          Discuss & Prep
        </Link>
      </div>
    </div>
  );
}

export default CompanyCard;
