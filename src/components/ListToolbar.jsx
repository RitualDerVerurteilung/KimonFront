import { useEffect, useState } from "react";

// Поиск по названию + сортировка по алфавиту
export default function ListToolbar({ filter, sort, onFilter, onSort, placeholder }) {
  const [text, setText] = useState(filter);
  useEffect(() => setText(filter), [filter]);

  return (
    <form className="toolbar" onSubmit={(e) => { e.preventDefault(); onFilter(text); }}>
      <input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} aria-label="Поиск по названию" />
      <button className="btn btn--primary" type="submit">Найти</button>
      <select value={sort} onChange={(e) => onSort(e.target.value)} aria-label="Сортировка">
        <option value="asc">А → Я</option>
        <option value="desc">Я → А</option>
      </select>
    </form>
  );
}
