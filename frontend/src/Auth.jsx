
import { useState } from "react";
import { loginUser, registerUser } from "./services/auth";
import { Code2, Lock, Mail, User, ArrowRight, LoaderCircle } from "lucide-react";
import "./Auth.css";

function Auth({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (isRegister && fullName.trim().length < 2) {
      setError("Please enter your full name (at least 2 characters).");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      if (isRegister) {
        await registerUser(fullName.trim(), email, password);
      }

      await loginUser(email, password);
      await onLogin();
    } catch (err) {
      const detail = err.response?.data?.detail;
      setError(typeof detail === "string" ? detail : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-brand">
          <div className="auth-logo"><Code2 size={25} /></div>
          <h1>Review<span>IQ</span></h1>
          <p>AI CODE INTELLIGENCE</p>
        </div>

        <div className="auth-heading">
          <h2>{isRegister ? "Create your account" : "Welcome back"}</h2>
          <p>{isRegister ? "Get started with intelligent code reviews." : "Sign in to access your developer workspace."}</p>
        </div>

        <form onSubmit={handleSubmit}>
          {isRegister && (
            <>
              <label>Full name</label>
              <div className="auth-input">
                <User size={17} />
                <input
                  type="text"
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  placeholder="Your full name"
                  minLength={2}
                  maxLength={100}
                  autoComplete="name"
                  required
                />
              </div>
            </>
          )}

          <label>Email address</label>
          <div className="auth-input">
            <Mail size={17} />
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
          </div>

          <label>Password</label>
          <div className="auth-input">
            <Lock size={17} />
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              minLength={8}
              maxLength={128}
              autoComplete={isRegister ? "new-password" : "current-password"}
              required
            />
          </div>

          {error && <div className="auth-error">{error}</div>}

          <button className="auth-submit" type="submit" disabled={loading}>
            {loading ? <><LoaderCircle size={17} /> Please wait...</> :
              <>{isRegister ? "Create account" : "Sign in"} <ArrowRight size={17} /></>}
          </button>
        </form>

        <div className="auth-switch">
          {isRegister ? "Already have an account?" : "New to ReviewIQ?"}
          <button type="button" onClick={() => {
            setIsRegister(!isRegister);
            setError("");
          }}>
            {isRegister ? "Sign in" : "Create account"}
          </button>
        </div>

        <p className="auth-security">
          <Lock size={13} /> Secured with JWT authentication
        </p>
      </section>
    </main>
  );
}

export default Auth;
