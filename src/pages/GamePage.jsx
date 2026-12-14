import { useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { collectionsApi, gamesApi } from "../api/endpoints.js";
import CoverImage from "../components/CoverImage.jsx";
import StateBox from "../components/StateBox.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useAsync } from "../utils/hooks.js";
import { errorMessage } from "../utils/errors.js";
import { STATUS_LABELS, formatPlayers, formatTime } from "../utils/labels.js";
import "./GamePage.css";

function AddToCollection({ gameId, user }) {
  const { data: collections, loading } = useAsync(() => collectionsApi.listByUser(user.id), [user.id]);
  const [collectionId, setCollectionId] = useState("");
  const [rating, setRating] = useState("");
  const [status, setStatus] = useState("");
  const [msg, setMsg] = useState(null); // { ok, text, id }
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      await collectionsApi.addGame(Number(collectionId), gameId, rating ? Number(rating) : null, status || null);
      setMsg({ ok: true, text: "Игра добавлена в коллекцию", id: collectionId });
    } catch (err) {
      setMsg({ ok: false, text: errorMessage(err) });
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <p className="muted">Загружаем ваши коллекции…</p>;
  if (!collections?.length) {
    return <p>У вас пока нет коллекций. <Link to="/profile">Создайте первую в профиле</Link>.</p>;
  }

  return (
    <form className="form add-form" onSubmit={submit}>
      <label>Коллекция
        <select value={collectionId} onChange={(e) => setCollectionId(e.target.value)} required>
          <option value="" disabled>Выберите коллекцию</option>
          {collections.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
        </select>
      </label>
      <div className="form-row">
        <label>Оценка
          <select value={rating} onChange={(e) => setRating(e.target.value)}>
            <option value="">Без оценки</option>
            {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{"★".repeat(n)}</option>)}
          </select>
        </label>
        <label>Статус
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">Не указан</option>
            {Object.entries(STATUS_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
      </div>
      {msg && (
        <div className={msg.ok ? "form-success" : "form-error"} role="status">
          {msg.text}{msg.ok && <> — <Link to={`/collections/${msg.id}`}>открыть</Link></>}
        </div>
      )}
      <button className="btn btn--primary" disabled={busy}>{busy ? "Добавляем…" : "Добавить"}</button>
    </form>
  );
}

export default function GamePage() {
  const { id } = useParams();
  const { user } = useAuth();
  const location = useLocation();
  const { data: game, loading, errorText, status, reload } = useAsync(() => gamesApi.get(id), [id]);

  if (loading || errorText) {
    return <StateBox loading={loading} error={status === 404 || status === 400 ? "Игра не найдена" : errorText} onRetry={reload} />;
  }

  return (
    <article className="game">
      <Link to="/games" className="back-link">← Все игры</Link>
      <div className="game__layout">
        <CoverImage src={game.image_url} title={game.title} className="game__cover" />

        <div className="game__info">
          <h1>{game.title}</h1>
          <div className="chips">{game.genres.map((g) => <span key={g.id} className="chip">{g.title}</span>)}</div>
          <p className="game__description">{game.description}</p>

          <dl className="facts">
            <div><dt>Игроков</dt><dd>{formatPlayers(game)}</dd></div>
            <div><dt>Время партии</dt><dd>{formatTime(game)}</dd></div>
            <div><dt>Возраст</dt><dd>{game.min_age}+</dd></div>
            <div><dt>Год выпуска</dt><dd>{game.year_publication}</dd></div>
            <div><dt>Издатель</dt><dd>{game.publisher}</dd></div>
          </dl>
        </div>
      </div>

      <section className="panel">
        <h2>Добавить в коллекцию</h2>
        {user ? <AddToCollection gameId={game.id} user={user} /> : (
          <p><Link to="/auth" state={{ from: location.pathname }}>Войдите</Link>, чтобы добавлять игры в свои коллекции.</p>
        )}
      </section>
    </article>
  );
}
