import { Link } from "react-router-dom";
import CoverImage from "./CoverImage.jsx";
import { formatPlayers, formatTime } from "../utils/labels.js";

export default function GameCard({ game }) {
  return (
    <Link to={`/games/${game.id}`} className="card game-card">
      <CoverImage src={game.image_url} title={game.title} className="game-card__cover" />
      <div className="card__body">
        <h3 className="card__title">{game.title}</h3>
        <p className="muted">👥 {formatPlayers(game)} · ⏱ {formatTime(game)} · {game.min_age}+</p>
        <div className="chips">
          {game.genres?.map((g) => <span key={g.id} className="chip">{g.title}</span>)}
        </div>
      </div>
    </Link>
  );
}
