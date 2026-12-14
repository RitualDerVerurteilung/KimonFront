import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { errorMessage } from "./errors.js";

// Загрузка данных: { data, error, loading, reload }. Устаревшие ответы игнорируются.
export function useAsync(fn, deps) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const [tick, setTick] = useState(0);
  const fnRef = useRef(fn);
  fnRef.current = fn;
  const silentRef = useRef(false); // reload() обновляет данные без экрана «Загрузка…»

  useEffect(() => {
    let cancelled = false;
    const silent = silentRef.current;
    silentRef.current = false;
    if (!silent) setState((s) => ({ ...s, loading: true, error: null }));
    fnRef.current()
      .then((data) => !cancelled && setState({ data, error: null, loading: false }))
      .catch((err) => !cancelled && setState({ data: null, error: err, loading: false }));
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);

  const reload = useCallback(() => { silentRef.current = true; setTick((t) => t + 1); }, []);
  return { ...state, errorText: state.error ? errorMessage(state.error) : null, status: state.error?.response?.status, reload };
}

// Параметры списка (filter, sort, page) живут в адресной строке
export function useListParams() {
  const [params, setParams] = useSearchParams();
  const filter = params.get("filter") || "";
  const sort = params.get("sort") === "desc" ? "desc" : "asc";
  const page = Math.max(1, Number(params.get("page")) || 1);

  // Берём актуальные параметры из самого URL (prev), а не из замыкания рендера
  const update = (changes) => {
    setParams((prev) => {
      const next = {
        filter: prev.get("filter") || "",
        sort: prev.get("sort") === "desc" ? "desc" : "asc",
        page: Math.max(1, Number(prev.get("page")) || 1),
        ...changes,
      };
      const out = {};
      if (next.filter) out.filter = next.filter;
      if (next.sort === "desc") out.sort = "desc";
      if (next.page > 1) out.page = String(next.page);
      return out;
    });
  };

  return {
    filter, sort, page,
    apiParams: { ...(filter && { filter }), sort, page },
    setFilter: (f) => update({ filter: f.trim(), page: 1 }),
    setSort: (s) => update({ sort: s, page: 1 }),
    setPage: (p) => update({ page: p }),
  };
}
