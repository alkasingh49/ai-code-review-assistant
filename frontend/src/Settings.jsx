
import { useState } from "react";
import { User, Mail, ShieldCheck, CalendarDays, LogOut, Settings as SettingsIcon, Save } from "lucide-react";
import api from "./services/api";

function SettingsPage({ user, onLogout, onUserUpdate }) {
  const [fullName, setFullName] = useState(user?.full_name || "");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const initials = (user?.full_name || "U")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0].toUpperCase())
    .join("");

  const joinedDate = user?.created_at
    ? new Date(user.created_at).toLocaleDateString("en-IN", {
        day: "numeric", month: "long", year: "numeric",
      })
    : "Not available";

  const saveProfile = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");

    if (fullName.trim().length < 2) {
      setError("Please enter at least 2 characters.");
      return;
    }

    setSaving(true);
    try {
      const response = await api.patch("/users/me", {
        full_name: fullName.trim(),
      });
      onUserUpdate?.(response.data);
      setFullName(response.data.full_name);
      setMessage("Your profile name has been updated.");
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to update your profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-content">
      <section className="welcome-row">
        <div>
          <div className="eyebrow"><SettingsIcon size={15} /> ACCOUNT PREFERENCES</div>
          <h2>Settings</h2>
          <p>Manage your profile and review your account information.</p>
        </div>
      </section>

      <section className="panel security-panel">
        <div className="panel-heading">
          <div>
            <div className="panel-title-icon"><User size={18} /></div>
            <div>
              <h3>Profile information</h3>
              <p>Update the name displayed across your workspace.</p>
            </div>
          </div>
          <span className="beta-tag">ACCOUNT</span>
        </div>

        <div className="settings-profile">
          <div className="settings-avatar">{initials || "U"}</div>
          <div>
            <strong>{user?.full_name || "User"}</strong>
            <p>{user?.email || "Your account"}</p>
          </div>
        </div>

        <form onSubmit={saveProfile} className="settings-edit-form">
          <label htmlFor="profile-full-name">Full name</label>
          <input
            id="profile-full-name"
            type="text"
            value={fullName}
            onChange={e => setFullName(e.target.value)}
            minLength={2}
            maxLength={100}
            required
          />
          {error && <p className="auth-error">{error}</p>}
          {message && <p className="account-active">{message}</p>}
          <button className="auth-submit" type="submit" disabled={saving}>
            <Save size={16} /> {saving ? "Saving..." : "Save profile"}
          </button>
        </form>

        <div className="settings-grid">
          <article className="settings-item">
            <Mail size={18} /><span>Email address</span>
            <strong>{user?.email || "Not available"}</strong>
          </article>
          <article className="settings-item">
            <User size={18} /><span>Account ID</span>
            <strong>{user?.id ?? "Not available"}</strong>
          </article>
          <article className="settings-item">
            <ShieldCheck size={18} /><span>Account status</span>
            <strong className={user?.is_active ? "account-active" : "account-inactive"}>
              {user?.is_active ? "Active" : "Inactive"}
            </strong>
          </article>
          <article className="settings-item">
            <CalendarDays size={18} /><span>Member since</span>
            <strong>{joinedDate}</strong>
          </article>
        </div>
      </section>

      <section className="panel settings-security">
        <div>
          <h3>Session & security</h3>
          <p>Your account is protected by authenticated access.</p>
        </div>
        <button className="settings-logout" onClick={onLogout}>
          <LogOut size={17} /> Log out of ReviewIQ
        </button>
      </section>
    </div>
  );
}

export default SettingsPage;
