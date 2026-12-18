import { User, Mail, ShieldCheck, CalendarDays, LogOut, Settings as SettingsIcon } from "lucide-react";

function SettingsPage({ user, onLogout }) {
  const joinedDate = user?.created_at
    ? new Date(user.created_at).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Not available";

  return (
    <div className="page-content">
      <section className="welcome-row">
        <div>
          <div className="eyebrow">
            <SettingsIcon size={15} /> ACCOUNT PREFERENCES
          </div>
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
              <p>Your registered account details.</p>
            </div>
          </div>
          <span className="beta-tag">ACCOUNT</span>
        </div>

        <div className="settings-profile">
          <div className="settings-avatar">
            {(user?.email || "U").charAt(0).toUpperCase()}
          </div>
          <div>
            <strong>{user?.email || "User"}</strong>
            <p>ReviewIQ Developer Account</p>
          </div>
        </div>

        <div className="settings-grid">
          <article className="settings-item">
            <Mail size={18} />
            <span>Email address</span>
            <strong>{user?.email || "Not available"}</strong>
          </article>

          <article className="settings-item">
            <User size={18} />
            <span>Account ID</span>
            <strong>{user?.id ?? "Not available"}</strong>
          </article>

          <article className="settings-item">
            <ShieldCheck size={18} />
            <span>Account status</span>
            <strong className={user?.is_active ? "account-active" : "account-inactive"}>
              {user?.is_active ? "Active" : "Inactive"}
            </strong>
          </article>

          <article className="settings-item">
            <CalendarDays size={18} />
            <span>Member since</span>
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
          <LogOut size={17} />
          Log out of ReviewIQ
        </button>
      </section>
    </div>
  );
}

export default SettingsPage;
