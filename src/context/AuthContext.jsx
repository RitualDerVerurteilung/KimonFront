import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { authApi, usersApi } from "../api/endpoints.js";
import { tokenStorage, LOGOUT_EVENT } from "../api/client.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // true после явного выхода: защищённые страницы ведут на главную, а не на форму входа
  const [loggedOut, setLoggedOut] = useState(false);
  // loading, пока проверяем сохранённый токен
  const [loading, setLoading] = useState(Boolean(tokenStorage.access || tokenStorage.refresh));

  useEffect(() => {
    if (!loading) return;
    usersApi.me().then(setUser).catch(() => tokenStorage.clear()).finally(() => setLoading(false));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Интерцептор сообщает, что обновить токен не удалось
  useEffect(() => {
    const onLogout = () => setUser(null);
    window.addEventListener(LOGOUT_EVENT, onLogout);
    return () => window.removeEventListener(LOGOUT_EVENT, onLogout);
  }, []);

  const startSession = useCallback((res) => {
    tokenStorage.set(res.access_token, res.refresh_token);
    setUser(res.user);
    setLoggedOut(false);
  }, []);

  const login = useCallback(async (email, password) => startSession(await authApi.login(email, password)), [startSession]);
  const register = useCallback(
    async (username, email, password) => startSession(await authApi.register(username, email, password)),
    [startSession]
  );
  const logout = useCallback(() => {
    tokenStorage.clear();
    setUser(null);
    setLoggedOut(true);
  }, []);

  const value = useMemo(() => ({ user, loading, loggedOut, login, register, logout }), [user, loading, loggedOut, login, register, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

