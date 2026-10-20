import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { getCompanies, createCompany, CreateCompanyPayload } from "../api/companyApi";
import { Company } from "../types/company";
import { User } from "../types/user";
import CompanyCard from "../components/CompanyCard";

export function Dashboard() {
  const { logout } = useAuth();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal control states
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<CreateCompanyPayload>({
    companyName: "",
    package: "",
    eligibility: "",
    driveDate: "",
    registrationLink: "",
    description: "",
  });
  const [createLoading, setCreateLoading] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  // Fetch initial data
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        setCurrentUser(JSON.parse(storedUser));
      } catch (err) {
        console.error("Failed to parse user details from local storage:", err);
      }
    }
    fetchCompanies();
  }, []);

  const fetchCompanies = async () => {
    setLoading(true);
    try {
      const list = await getCompanies();
      setCompanies(list);
      setError(null);
    } catch (err: any) {
      console.error("Failed to load companies:", err);
      setError("Unable to retrieve recruitment drives. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogoutClick = () => {
    localStorage.removeItem("user");
    logout();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);

    // Simple URL validation
    try {
      new URL(formData.registrationLink);
    } catch (_) {
      setCreateError("Registration link must be a valid URL (e.g. https://example.com)");
      return;
    }

    setCreateLoading(true);
    try {
      await createCompany(formData);
      // Reset form
      setFormData({
        companyName: "",
        package: "",
        eligibility: "",
        driveDate: "",
        registrationLink: "",
        description: "",
      });
      setModalOpen(false);
      // Refresh list
      await fetchCompanies();
    } catch (err: any) {
      console.error("Failed to create drive:", err);
      const msg = err.response?.data?.message || err.response?.data?.errors?.[0]?.message || "Failed to create placement drive.";
      setCreateError(msg);
    } finally {
      setCreateLoading(false);
    }
  };

  // Filter companies based on search query
  const filteredCompanies = companies.filter((c) =>
    c.companyName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="app-container">
      {/* Top Header */}
      <header className="header-bar">
        <div className="logo-container" style={{ gap: "1rem" }}>
          <img src="/logo.png" alt="DriveHelp Logo" style={{ width: "2.75rem", height: "2.75rem", borderRadius: "var(--radius-md)", boxShadow: "var(--shadow-glow)" }} />
          <div>
            <h1 style={{ fontSize: "1.35rem", fontWeight: "800", letterSpacing: "-0.04em" }}>DriveHelp</h1>
            <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: "500" }}>Placement prep communities</p>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "1.5rem" }}>
          <div style={{ textAlign: "right", display: "block" }} className="user-profile-widget">
            <div style={{ fontSize: "0.85rem", fontWeight: "700", color: "var(--text-primary)" }}>{currentUser?.name}</div>
            <div style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{currentUser?.email}</div>
          </div>
          <button onClick={handleLogoutClick} className="btn btn-secondary">
            Sign Out
          </button>
        </div>
      </header>

      {/* Intro Panel */}
      <div
        className="glass-panel"
        style={{
          padding: "2rem",
          marginBottom: "2.25rem",
          background: "linear-gradient(135deg, rgba(99, 102, 241, 0.12) 0%, rgba(168, 85, 247, 0.04) 100%)",
          border: "1px solid var(--border)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <h2 style={{ fontSize: "1.6rem", fontWeight: "800", marginBottom: "0.5rem", letterSpacing: "-0.03em" }}>
          Explore Placement Drives
        </h2>
        <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem", maxWidth: "650px", lineHeight: "1.6" }}>
          Connect with peers, share screening interview queries, mock round dates, and collaborate in real-time rooms.
        </p>
      </div>

      {/* Toolbar - Search & Schedule Drive */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "1rem",
          marginBottom: "2rem",
          flexWrap: "wrap",
        }}
      >
        <div style={{ position: "relative", flex: "1", maxWidth: "400px", minWidth: "250px" }}>
          <input
            type="text"
            className="input-field"
            placeholder="Search active companies..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: "100%",
              paddingLeft: "1.25rem",
              borderRadius: "var(--radius-full)",
            }}
          />
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="btn btn-primary"
          style={{
            padding: "0.75rem 1.5rem",
            borderRadius: "var(--radius-full)",
            fontWeight: "700",
          }}
        >
          + Schedule Drive
        </button>
      </div>

      {/* Grid of Companies */}
      <div>
        {error && <div className="alert alert-danger">{error}</div>}

        {loading ? (
          <div style={{ padding: "4rem", textAlign: "center", color: "var(--text-secondary)" }}>
            Loading recruitment drives...
          </div>
        ) : filteredCompanies.length === 0 ? (
          <div
            className="glass-panel"
            style={{ padding: "5rem 2rem", textAlign: "center", color: "var(--text-secondary)" }}
          >
            {searchQuery ? (
              <>
                <h4 style={{ color: "var(--text-secondary)", marginBottom: "0.25rem" }}>No Drives Match "{searchQuery}"</h4>
                <p style={{ fontSize: "0.85rem" }}>Try adjusting your search criteria.</p>
              </>
            ) : (
              <>
                <h4 style={{ color: "var(--text-secondary)", marginBottom: "0.25rem" }}>No Active Recruitment Drives</h4>
                <p style={{ fontSize: "0.85rem", marginBottom: "1.25rem" }}>Be the first to schedule a drive to kickstart conversations!</p>
                <button onClick={() => setModalOpen(true)} className="btn btn-primary btn-sm">
                  Schedule First Drive
                </button>
              </>
            )}
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
              gap: "1.5rem",
            }}
          >
            {filteredCompanies.map((company) => (
              <CompanyCard key={company._id} company={company} />
            ))}
          </div>
        )}
      </div>

      {/* Modal Dialog for Scheduling a Drive */}
      {modalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            {/* Close Button */}
            <button
              onClick={() => setModalOpen(false)}
              style={{
                position: "absolute",
                top: "1.5rem",
                right: "1.5rem",
                background: "transparent",
                border: "none",
                color: "var(--text-secondary)",
                fontSize: "1.25rem",
                cursor: "pointer",
                padding: "0.25rem",
              }}
              title="Close Dialog"
            >
              ✕
            </button>

            <h3 style={{ fontSize: "1.35rem", fontWeight: "800", marginBottom: "0.25rem", letterSpacing: "-0.02em" }}>
              Schedule Drive
            </h3>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginBottom: "1.5rem" }}>
              Enter drive details to create a real-time discuss room.
            </p>

            {createError && <div className="alert alert-danger" style={{ fontSize: "0.8rem", padding: "0.6rem 1rem" }}>{createError}</div>}

            <form onSubmit={handleCreateSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div className="form-group" style={{ marginBottom: "0" }}>
                <label className="form-label" htmlFor="companyName">
                  Company Name
                </label>
                <input
                  type="text"
                  id="companyName"
                  name="companyName"
                  className="input-field"
                  placeholder="e.g. Google, Microsoft, Atlassian"
                  value={formData.companyName}
                  onChange={handleInputChange}
                  required
                  disabled={createLoading}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div className="form-group" style={{ marginBottom: "0" }}>
                  <label className="form-label" htmlFor="package">
                    Package (Compensation)
                  </label>
                  <input
                    type="text"
                    id="package"
                    name="package"
                    className="input-field"
                    placeholder="e.g. 18 LPA"
                    value={formData.package}
                    onChange={handleInputChange}
                    required
                    disabled={createLoading}
                  />
                </div>
                <div className="form-group" style={{ marginBottom: "0" }}>
                  <label className="form-label" htmlFor="driveDate">
                    Drive Date
                  </label>
                  <input
                    type="date"
                    id="driveDate"
                    name="driveDate"
                    className="input-field"
                    value={formData.driveDate}
                    onChange={handleInputChange}
                    required
                    disabled={createLoading}
                  />
                </div>
              </div>

              <div className="form-group" style={{ marginBottom: "0" }}>
                <label className="form-label" htmlFor="eligibility">
                  Eligibility Criteria
                </label>
                <input
                  type="text"
                  id="eligibility"
                  name="eligibility"
                  className="input-field"
                  placeholder="e.g. B.Tech CSE CGPA >= 7.5"
                  value={formData.eligibility}
                  onChange={handleInputChange}
                  required
                  disabled={createLoading}
                />
              </div>

              <div className="form-group" style={{ marginBottom: "0" }}>
                <label className="form-label" htmlFor="registrationLink">
                  Registration Link
                </label>
                <input
                  type="url"
                  id="registrationLink"
                  name="registrationLink"
                  className="input-field"
                  placeholder="https://jobs.company.com/apply"
                  value={formData.registrationLink}
                  onChange={handleInputChange}
                  required
                  disabled={createLoading}
                />
              </div>

              <div className="form-group" style={{ marginBottom: "1.25rem" }}>
                <label className="form-label" htmlFor="description">
                  Drive Details / Roles
                </label>
                <textarea
                  id="description"
                  name="description"
                  className="input-field"
                  placeholder="Roles, job descriptions, test formats..."
                  value={formData.description}
                  onChange={handleInputChange}
                  required
                  disabled={createLoading}
                  rows={3}
                  style={{ resize: "vertical" }}
                />
              </div>

              <div style={{ display: "flex", gap: "0.75rem", marginTop: "0.5rem" }}>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn btn-secondary"
                  style={{ flex: 1 }}
                  disabled={createLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ flex: 2 }}
                  disabled={createLoading}
                >
                  {createLoading ? "Creating..." : "Schedule Drive"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
