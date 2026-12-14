// Единое отображение загрузки / ошибки / пустого результата
export default function StateBox({ loading, error, empty, emptyText = "Ничего не найдено", onRetry }) {
  if (loading) return <div className="state-box">Загрузка…</div>;
  if (error) {
    return (
      <div className="state-box state-box--error">
        <p>{error}</p>
        {onRetry && <button className="btn btn--ghost btn--sm" onClick={onRetry}>Повторить</button>}
      </div>
    );
  }
  if (empty) return <div className="state-box">{emptyText}</div>;
  return null;
}
