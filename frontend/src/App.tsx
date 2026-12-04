import { useAuth } from "./auth/authContext";
import AuthPage from "./pages/AuthPage";
import HomePage from "./pages/HomePage";

export default function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return <p style={{ margin: "4rem auto" }}>Loading...</p>;
  }
  return user ? <HomePage /> : <AuthPage />;
}
