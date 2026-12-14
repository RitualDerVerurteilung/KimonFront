// Достаёт понятное сообщение из ошибки axios
export const errorMessage = (err, fallback = "Что-то пошло не так. Попробуйте ещё раз.") => {
  if (err?.response?.data?.error) return err.response.data.error;
  if (err?.code === "ERR_NETWORK") return "Не удаётся связаться с сервером.";
  return fallback;
};
