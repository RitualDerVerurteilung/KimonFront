export const STATUS_LABELS = {
  not_purchased: "Не куплена",
  not_played: "Не сыграна",
  played: "Сыграна",
};

export const ROLE_LABELS = {
  user: "Пользователь",
  publisher: "Издатель",
  admin: "Администратор",
};

export const formatPlayers = (g) => (g.min_players === g.max_players ? `${g.min_players}` : `${g.min_players}–${g.max_players}`);
export const formatTime = (g) => (g.min_time === g.max_time ? `${g.min_time} мин` : `${g.min_time}–${g.max_time} мин`);
