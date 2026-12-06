import React from "react";
import { ChevronRight, ChevronLeft } from "lucide-react";

/** أرقام الصفحات الظاهرة: الأولى والأخيرة وجاران للحالية، والباقي "…". */
export const pageWindow = (current: number, total: number): (number | "…")[] => {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set([1, total, current - 1, current, current + 1]);
  if (current <= 3) [2, 3, 4].forEach((p) => pages.add(p));
  if (current >= total - 2) [total - 3, total - 2, total - 1].forEach((p) => pages.add(p));
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  sorted.forEach((p, i) => {
    if (i && p - sorted[i - 1] > 1) out.push("…");
    out.push(p);
  });
  return out;
};

interface Props {
  page: number;
  pageSize: number;
  total: number;
  unit: string;
  onChange: (page: number) => void;
}

const Pagination: React.FC<Props> = ({ page, pageSize, total, unit, onChange }) => {
  const pages = Math.ceil(total / pageSize);
  if (total === 0) return null;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <nav className="pagination" aria-label="ترقيم الصفحات">
      <span className="pagination-info">
        {from.toLocaleString("ar-SA-u-nu-latn")}-{to.toLocaleString("ar-SA-u-nu-latn")} من{" "}
        <strong>{total.toLocaleString("ar-SA-u-nu-latn")}</strong> {unit}
      </span>
      {pages > 1 && (
        <div className="pagination-buttons">
          <button
            className="pagination-btn pagination-step"
            disabled={page === 1}
            onClick={() => onChange(page - 1)}
            aria-label="الصفحة السابقة"
          >
            <ChevronRight size={16} />
          </button>
          {pageWindow(page, pages).map((p, i) =>
            p === "…" ? (
              <span key={`gap${i}`} className="pagination-gap" aria-hidden="true">
                …
              </span>
            ) : (
              <button
                key={p}
                className={`pagination-btn ${page === p ? "active" : ""}`}
                aria-current={page === p ? "page" : undefined}
                onClick={() => onChange(p)}
              >
                {p}
              </button>
            ),
          )}
          <button
            className="pagination-btn pagination-step"
            disabled={page === pages}
            onClick={() => onChange(page + 1)}
            aria-label="الصفحة التالية"
          >
            <ChevronLeft size={16} />
          </button>
        </div>
      )}
    </nav>
  );
};

export default Pagination;
