import { Link } from "react-router-dom";

const plural = (n) => (n % 10 === 1 && n % 100 !== 11 ? "игра" : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? "игры" : "игр");

export default function CollectionCard({ collection, showOwner = true }) {
  return (
    <Link to={`/collections/${collection.id}`} className="card collection-card">
      <div className="card__body">
        <h3 className="card__title">{collection.title}</h3>
        <p className="collection-card__desc">{collection.description || <span className="muted">Без описания</span>}</p>
        <p className="muted">
          {collection.games_count} {plural(collection.games_count)}
          {showOwner && <> · автор {collection.owner_username}</>}
        </p>
      </div>
    </Link>
  );
}
