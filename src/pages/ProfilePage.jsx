import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { collectionsApi, usersApi } from "../api/endpoints.js";
import CollectionCard from "../components/CollectionCard.jsx";
import StateBox from "../components/StateBox.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useAsync } from "../utils/hooks.js";
import { errorMessage } from "../utils/errors.js";
import { ROLE_LABELS } from "../utils/labels.js";
import "./ProfilePage.css";

function CreateCollectionForm({ onCreated }) {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const created = await collectionsApi.create(title.trim(), description.trim() || null);
      onCreated?.();
      navigate(`/collections/${created.id}`);
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <form className="form" onSubmit={submit}>
      <label>Название
        <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={255} required />
      </label>
      <label>Описание <span className="muted">(необязательно)</span>
        <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
      </label>
      {error && <div className="form-error" role="alert">{error}</div>}
      <button className="btn btn--primary" disabled={busy}>{busy ? "Создаём…" : "Создать коллекцию"}</button>
    </form>
  );
}

export default function ProfilePage() {
  const { id } = useParams();
  const { user, logout } = useAuth();
  const isOwn = !id || (user && Number(id) === user.id);
  const userId = isOwn ? user?.id : id;

  const profile = useAsync(() => (isOwn ? usersApi.me() : usersApi.get(id)), [userId, isOwn]);
  const cols = useAsync(() => collectionsApi.listByUser(Number(userId)), [userId]);
  const [showForm, setShowForm] = useState(false);

  if (profile.loading || profile.errorText) {
    return (
      <StateBox
        loading={profile.loading}
        error={profile.status === 404 || profile.status === 400 ? "Пользователь не найден" : profile.errorText}
        onRetry={profile.reload}
      />
    );
  }

  const p = profile.data;

  return (
    <section>
      <header className="profile-head">
        <div className="avatar" aria-hidden="true">{p.username[0].toUpperCase()}</div>
        <div className="profile-head__info">
          <h1>{p.username}</h1>
          <p className="muted">
            <span className="chip chip--accent">{ROLE_LABELS[p.user_role] || p.user_role}</span>
            {isOwn && p.email && <> · {p.email}</>}
          </p>
        </div>
        {isOwn && (
          <button className="btn btn--ghost" onClick={logout}>Выйти</button>
        )}
      </header>

      <div className="page-head">
        <h2>{isOwn ? "Мои коллекции" : "Коллекции"}</h2>
        {isOwn && (
          <button className="btn btn--primary btn--sm" onClick={() => setShowForm((v) => !v)}>
            {showForm ? "Отмена" : "+ Новая коллекция"}
          </button>
        )}
      </div>

      {isOwn && showForm && (
        <div className="panel profile__create"><CreateCollectionForm onCreated={cols.reload} /></div>
      )}

      <StateBox
        loading={cols.loading}
        error={cols.errorText}
        onRetry={cols.reload}
        empty={cols.data && !cols.data.length}
        emptyText={isOwn ? "У вас пока нет коллекций" : "У пользователя нет публичных коллекций"}
      />
      {cols.data?.length > 0 && (
        <div className="collections-grid">
          {cols.data.map((c) => <CollectionCard key={c.id} collection={c} showOwner={false} />)}
        </div>
      )}
    </section>
  );
}
