import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { collectionsApi } from "../api/endpoints.js";
import CoverImage from "../components/CoverImage.jsx";
import Stars from "../components/Stars.jsx";
import StateBox from "../components/StateBox.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useAsync } from "../utils/hooks.js";
import { errorMessage } from "../utils/errors.js";
import { STATUS_LABELS } from "../utils/labels.js";
import "./CollectionPage.css";

function EditForm({ collection, onSaved, onCancel }) {
  const [title, setTitle] = useState(collection.title);
  const [description, setDescription] = useState(collection.description || "");
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await collectionsApi.update(collection.id, { title: title.trim(), description: description.trim() || null });
      onSaved();
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <form className="form panel" onSubmit={submit}>
      <label>Название
        <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={255} required />
      </label>
      <label>Описание
        <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
      </label>
      {error && <div className="form-error" role="alert">{error}</div>}
      <div className="btn-row">
        <button className="btn btn--primary" disabled={busy}>{busy ? "Сохраняем…" : "Сохранить"}</button>
        <button type="button" className="btn btn--ghost" onClick={onCancel}>Отмена</button>
      </div>
    </form>
  );
}

function GameRow({ game, collectionId, canEdit, onChanged, onError }) {
  const [busy, setBusy] = useState(false);

  const run = async (action) => {
    setBusy(true);
    onError(null);
    try {
      await action();
      onChanged();
    } catch (err) {
      onError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const changeRating = (e) =>
    run(() => collectionsApi.updateGame(collectionId, game.game_id, { rating: e.target.value ? Number(e.target.value) : null }));
  const changeStatus = (e) =>
    run(() => collectionsApi.updateGame(collectionId, game.game_id, { status: e.target.value || null }));
  const remove = () => {
    if (window.confirm(`Убрать «${game.title}» из коллекции?`)) run(() => collectionsApi.removeGame(collectionId, game.game_id));
  };

  return (
    <li className="game-row">
      <Link to={`/games/${game.game_id}`}><CoverImage src={game.image_url} title={game.title} className="game-row__cover" /></Link>
      <div className="game-row__main">
        <Link to={`/games/${game.game_id}`} className="game-row__title">{game.title}</Link>
        <p className="muted">{game.publisher}, {game.year_publication}</p>
      </div>

      {canEdit ? (
        <div className="game-row__controls">
          <select value={game.rating ?? ""} onChange={changeRating} disabled={busy} aria-label={`Оценка: ${game.title}`}>
            <option value="">Без оценки</option>
            {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{"★".repeat(n)}</option>)}
          </select>
          <select value={game.status ?? ""} onChange={changeStatus} disabled={busy} aria-label={`Статус: ${game.title}`}>
            <option value="">Не указан</option>
            {Object.entries(STATUS_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
          <button className="btn btn--danger btn--sm" onClick={remove} disabled={busy} aria-label={`Убрать ${game.title}`}>✕</button>
        </div>
      ) : (
        <div className="game-row__controls game-row__controls--read">
          <Stars value={game.rating} />
          {game.status && <span className={`chip status status--${game.status}`}>{STATUS_LABELS[game.status]}</span>}
        </div>
      )}
    </li>
  );
}

export default function CollectionPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: c, loading, errorText, status, reload } = useAsync(() => collectionsApi.get(id), [id, user?.id]);
  const [editing, setEditing] = useState(false);
  const [actionError, setActionError] = useState(null);

  if (loading || errorText) {
    return <StateBox loading={loading} error={status === 404 || status === 400 ? "Коллекция не найдена" : errorText} onRetry={reload} />;
  }

  const canEdit = Boolean(user) && (user.id === c.user_id || user.user_role === "admin");

  const remove = async () => {
    if (!window.confirm(`Удалить коллекцию «${c.title}»? Это действие нельзя отменить.`)) return;
    try {
      await collectionsApi.remove(c.id);
      navigate("/profile");
    } catch (err) {
      setActionError(errorMessage(err));
    }
  };

  return (
    <section>
      <Link to="/collections" className="back-link">← Все коллекции</Link>

      {editing ? (
        <EditForm collection={c} onCancel={() => setEditing(false)} onSaved={() => { setEditing(false); reload(); }} />
      ) : (
        <header className="collection-head">
          <div>
            <h1>{c.title}</h1>
            <p className="collection-head__desc">{c.description || <span className="muted">Без описания</span>}</p>
            <p className="muted">Автор: <Link to={`/users/${c.user_id}`}>{c.owner_username}</Link></p>
          </div>
          {canEdit && (
            <div className="btn-row">
              <button className="btn btn--ghost" onClick={() => setEditing(true)}>Редактировать</button>
              <button className="btn btn--danger" onClick={remove}>Удалить</button>
            </div>
          )}
        </header>
      )}

      {actionError && <div className="form-error" role="alert">{actionError}</div>}

      <h2>Игры ({c.games.length})</h2>
      {c.games.length === 0 ? (
        <div className="state-box">
          В коллекции пока нет игр.{" "}
          {canEdit && <>Добавьте их на <Link to="/games">странице игры</Link>.</>}
        </div>
      ) : (
        <ul className="game-list">
          {c.games.map((g) => (
            <GameRow key={g.game_id} game={g} collectionId={c.id} canEdit={canEdit} onChanged={reload} onError={setActionError} />
          ))}
        </ul>
      )}
    </section>
  );
}
