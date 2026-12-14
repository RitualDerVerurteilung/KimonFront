import { useState } from "react";

// Обложка с запасным вариантом, если картинка не загрузилась
export default function CoverImage({ src, title, className = "" }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return <div className={`cover cover--fallback ${className}`} aria-label={title}>{title?.[0]?.toUpperCase() || "?"}</div>;
  }
  return <img className={`cover ${className}`} src={src} alt={title} loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(true)} />;
}
