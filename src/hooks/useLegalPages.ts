import { useEffect, useState } from "react";
import { getLegalPages } from "../services/firestore";
import type { LegalPage } from "../data/legalContent";

// قراءة واحدة لكل زيارة يتشاركها التذييل وصفحة /pages/:slug، لا مستمع دائم:
// الصفحات القانونية لا تتغير أثناء تصفح العميل.
let cache: LegalPage[] | null = null;
let pending: Promise<LegalPage[]> | null = null;

const load = () =>
  (pending ??= getLegalPages()
    .catch((error) => {
      console.error("[Legal] تعذّرت قراءة settings/legal:", error);
      return [] as LegalPage[];
    })
    .then((pages) => (cache = pages)));

/** تُستدعى بعد حفظ الأدمن ليرى التذييل الصفحات الجديدة بلا إعادة تحميل */
export const setLegalPagesCache = (pages: LegalPage[]) => {
  cache = pages;
  pending = Promise.resolve(pages);
};

/** null أثناء التحميل الأول */
export const useLegalPages = (): LegalPage[] | null => {
  const [pages, setPages] = useState(cache);
  useEffect(() => {
    let active = true;
    load().then((p) => active && setPages(p));
    return () => {
      active = false;
    };
  }, []);
  return pages;
};
