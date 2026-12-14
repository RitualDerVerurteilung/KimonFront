import { collectionsApi } from "../api/endpoints.js";
import CollectionCard from "../components/CollectionCard.jsx";
import ListToolbar from "../components/ListToolbar.jsx";
import Pagination from "../components/Pagination.jsx";
import StateBox from "../components/StateBox.jsx";
import { useAsync, useListParams } from "../utils/hooks.js";
import "./CollectionsPage.css";

export default function CollectionsPage() {
  const list = useListParams();
  const { data, loading, errorText, reload } = useAsync(() => collectionsApi.list(list.apiParams), [list.filter, list.sort, list.page]);

  return (
    <section>
      <div className="page-head">
        <h1>Публичные коллекции</h1>
        {data && <p className="muted">Найдено: {data.total}</p>}
      </div>

      <ListToolbar filter={list.filter} sort={list.sort} onFilter={list.setFilter} onSort={list.setSort} placeholder="Название коллекции…" />

      <StateBox loading={loading} error={errorText} onRetry={reload} empty={data && !data.data.length} emptyText="Коллекций пока нет" />

      {data && !loading && data.data.length > 0 && (
        <>
          <div className="collections-grid">
            {data.data.map((c) => <CollectionCard key={c.id} collection={c} />)}
          </div>
          <Pagination page={data.page} totalPages={data.total_pages} onChange={list.setPage} />
        </>
      )}
    </section>
  );
}
