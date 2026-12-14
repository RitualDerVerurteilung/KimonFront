import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

// Пускает только авторизованных, остальных отправляет на /auth и потом возвращает назад
export default function RequireAuth({ children }) {
  const { user, loading, loggedOut } = useAuth();
  const location = useLocation();
  if (loading) return <div className="state-box">Загрузка…</div>;
  if (!user) {
    return loggedOut
      ? <Navigate to="/games" replace />
      : <Navigate to="/auth" replace state={{ from: location.pathname }} />;
  }
  return children;
}
