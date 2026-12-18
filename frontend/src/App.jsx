
import { useEffect, useState } from "react";
import Auth from "./Auth";
import Dashboard from "./Dashboard";
import api from "./services/api";

function App() {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    const verifySession = async () => {
      const token = localStorage.getItem("access_token");

      if (!token) {
        setCheckingSession(false);
        return;
      }

      try {
        const response = await api.get("/users/me");
        setUser(response.data);
      } catch {
        localStorage.removeItem("access_token");
        setUser(null);
      } finally {
        setCheckingSession(false);
      }
    };

    verifySession();
  }, []);

  const handleLogin = async () => {
    try {
      const response = await api.get("/users/me");
      setUser(response.data);
    } catch {
      localStorage.removeItem("access_token");
      setUser(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    setUser(null);
  };

  if (checkingSession) {
    return <div style={{ padding: 40, color: "white" }}>Checking session...</div>;
  }

  if (!user) {
    return <Auth onLogin={handleLogin} />;
  }

  return <Dashboard user={user} onLogout={handleLogout} onUserUpdate={setUser} />;
}

export default App;
