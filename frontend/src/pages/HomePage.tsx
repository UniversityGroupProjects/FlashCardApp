import { useEffect, useState } from "react";
import { useAuth } from "../auth/authContext";
import "./auth.css";

// Placeholder main page shown after login. Decks and practice will be added here later.
export default function HomePage() {
  const { user, logout } = useAuth();
  const [apiStatus, setApiStatus] = useState("Connecting to the API...");

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("API request failed");
        return response.json() as Promise<{ message: string }>;
      })
      .then((data) => setApiStatus(data.message))
      .catch(() => {
        if (!controller.signal.aborted) setApiStatus("Cannot connect to the API.");
      });
    return () => controller.abort();
  }, []);

  return (
    <main className="home">
      <header className="home-header">
        <span className="auth-logo small">Recall</span>
        <button type="button" className="auth-link" onClick={logout}>
          Log out
        </button>
      </header>
      <h1>Hello, {user?.name}!</h1>
      <p>You are logged in as {user?.email}.</p>
      <p className="home-status">{apiStatus}</p>
    </main>
  );
}
