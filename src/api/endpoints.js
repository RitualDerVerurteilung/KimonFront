import { api } from "./client.js";

const data = (promise) => promise.then((r) => r.data);

export const authApi = {
  register: (username, email, password) => data(api.post("/auth/register", { username, email, password })),
  login: (email, password) => data(api.post("/auth/login", { email, password })),
};

export const usersApi = {
  me: () => data(api.get("/me")),
  get: (id) => data(api.get(`/users/${id}`)),
};

export const gamesApi = {
  list: (params) => data(api.get("/games", { params })),
  get: (id) => data(api.get(`/games/${id}`)),
};

export const collectionsApi = {
  list: (params) => data(api.get("/collections", { params })),
  get: (id) => data(api.get(`/collections/${id}`)),
  create: (title, description) => data(api.post("/collections", { title, description })),
  update: (id, fields) => data(api.patch(`/collections/${id}`, fields)),
  remove: (id) => api.delete(`/collections/${id}`),

  addGame: (collectionId, gameId, rating, status) =>
    data(api.post(`/collections/${collectionId}/games`, { game_id: gameId, rating, status })),
  updateGame: (collectionId, gameId, fields) =>
    data(api.patch(`/collections/${collectionId}/games/${gameId}`, fields)),
  removeGame: (collectionId, gameId) => api.delete(`/collections/${collectionId}/games/${gameId}`),

  // В API нет ручки «коллекции пользователя», поэтому листаем публичный список
  // и оставляем коллекции нужного владельца.
  async listByUser(userId) {
    const result = [];
    let page = 1;
    let totalPages = 1;
    do {
      const res = await collectionsApi.list({ page });
      result.push(...res.data.filter((c) => c.user_id === userId));
      totalPages = res.total_pages;
      page += 1;
    } while (page <= totalPages);
    return result;
  },
};
