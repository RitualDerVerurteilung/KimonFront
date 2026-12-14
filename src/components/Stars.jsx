export default function Stars({ value }) {
  if (!value) return <span className="muted">Без оценки</span>;
  return <span className="stars" aria-label={`Оценка ${value} из 5`}>{"★".repeat(value)}<span className="stars__off">{"★".repeat(5 - value)}</span></span>;
}
