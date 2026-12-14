import axios from "axios";

export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

const ACCESS_KEY = "kimon_access_token";
const REFRESH_KEY = "kimon_refresh_token";

// localStorage может быть недоступен (приватный режим) — не даём ему ронять приложение
const safe = (fn, fallback = null) => {
  try { return fn(); } catch { return fallback; }
};

export const tokenStorage = {
  get access() { return safe(() => localStorage.getItem(ACCESS_KEY)); },
  get refresh() { return safe(() => localStorage.getItem(REFRESH_KEY)); },
  set(access, refresh) {
    safe(() => {
      localStorage.setItem(ACCESS_KEY, access);
      if (refresh) localStorage.setItem(REFRESH_KEY, refresh);
    });
  },
  clear() {
    safe(() => {
      localStorage.removeItem(ACCESS_KEY);
      localStorage.removeItem(REFRESH_KEY);
    });
  },
};

export const LOGOUT_EVENT = "kimon:logout";

export const api = axios.create({ baseURL: API_URL });

// Добавляем Bearer-токен ко всем запросам
api.interceptors.request.use((config) => {
  const token = tokenStorage.access;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Одновременные 401 делят один запрос на обновление токена
let refreshing = null;

const refreshTokens = () => {
  if (!refreshing) {
    // refresh_token передаём в query: браузер не отправляет тело в GET-запросе
    refreshing = axios
      .get(`${API_URL}/auth/refresh`, { params: { refresh_token: tokenStorage.refresh } })
      .then(({ data }) => {
        tokenStorage.set(data.access_token, data.refresh_token);
        return data.access_token;
      })
      .finally(() => { refreshing = null; });
  }
  return refreshing;
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { config, response } = error;
    const canRefresh =
      response?.status === 401 &&
      config &&
      !config._retried &&
      tokenStorage.refresh &&
      !config.url.startsWith("/auth/");

    if (!canRefresh) throw error;

    config._retried = true;
    try {
      const newToken = await refreshTokens();
      config.headers.Authorization = `Bearer ${newToken}`;
      return api(config);
    } catch {
      tokenStorage.clear();
      window.dispatchEvent(new Event(LOGOUT_EVENT));
      throw error;
    }
  }
);
