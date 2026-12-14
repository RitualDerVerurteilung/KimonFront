import { gamesApi } from "../api/endpoints.js";
import GameCard from "../components/GameCard.jsx";
import ListToolbar from "../components/ListToolbar.jsx";
import Pagination from "../components/Pagination.jsx";
import StateBox from "../components/StateBox.jsx";
import { useAsync, useListParams } from "../utils/hooks.js";
import "./GamesPage.css";

export default function GamesPage() {
  const list = useListParams();
  const { data, loading, errorText, reload } = useAsync(() => gamesApi.list(list.apiParams), [list.filter, list.sort, list.page]);

  return (
    <section>
      <div className="page-head">
        <h1>Настольные игры</h1>
        {data && <p className="muted">Найдено: {data.total}</p>}
      </div>

      <ListToolbar filter={list.filter} sort={list.sort} onFilter={list.setFilter} onSort={list.setSort} placeholder="Название игры…" />

      <StateBox loading={loading} error={errorText} onRetry={reload} empty={data && !data.data.length} emptyText="Игры не найдены" />

      {data && !loading && data.data.length > 0 && (
        <>
          <div className="games-grid">
            {data.data.map((g) => <GameCard key={g.id} game={g} />)}
          </div>
          <Pagination page={data.page} totalPages={data.total_pages} onChange={list.setPage} />
        </>
      )}
    </section>
  );
}
