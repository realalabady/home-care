// ==================== الصفحات القانونية ====================
// صفحات يضيفها الأدمن من لوحة التحكم (قسم "القانونية") وتُحفظ في
// Firestore: settings/legal = { pages: LegalPage[] }. لا صفحات مكتوبة في
// الكود: ما لم يضفه الأدمن لا يظهر في المتجر ولا في التذييل.

export type LegalListType = "none" | "ul" | "ol";

/** قسم واحد داخل الصفحة: عنوان + فقرة + قائمة + ملاحظة مميزة (كلها اختيارية) */
export interface LegalSection {
  id: string;
  heading: string;
  body: string;
  listType: LegalListType;
  items: string[];
  /** نص يظهر داخل صندوق مميز أسفل القسم */
  highlight: string;
}

export interface LegalDocument {
  title: string;
  subtitle: string;
  sections: LegalSection[];
  contactTitle: string;
  contactText: string;
  contactButton: string;
  lastUpdated: string;
}

/** صفحة قانونية يضيفها الأدمن، تُعرض على /pages/:slug */
export interface LegalPage extends LegalDocument {
  id: string;
  slug: string;
}

export const newId = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

/** رابط مقروء من العنوان؛ يقبل الحروف العربية (المتصفح يرمّزها في العنوان) */
export const slugify = (text: string) =>
  text
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\p{L}\p{N}-]/gu, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

export const pagePath = (page: Pick<LegalPage, "slug">) =>
  `/pages/${encodeURIComponent(page.slug)}`;

export const emptySection = (): LegalSection => ({
  id: newId("section"),
  heading: "قسم جديد",
  body: "",
  listType: "none",
  items: [],
  highlight: "",
});

export const emptyPage = (): LegalPage => {
  const id = newId("page");
  return {
    id,
    slug: id,
    title: "صفحة جديدة",
    subtitle: "",
    sections: [emptySection()],
    contactTitle: "",
    contactText: "",
    contactButton: "",
    lastUpdated: "",
  };
};

/** يقبل بيانات Firestore كما هي ويعيد صفحات سليمة البنية فقط */
export const normalizePages = (raw: unknown): LegalPage[] => {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((p): p is Partial<LegalPage> => !!p && typeof p === "object")
    .map((p) => ({
      ...emptyPage(),
      ...p,
      id: p.id || newId("page"),
      slug: p.slug || p.id || newId("page"),
      sections: Array.isArray(p.sections)
        ? p.sections.map((s) => ({
            ...emptySection(),
            ...s,
            items: Array.isArray(s?.items) ? s.items : [],
          }))
        : [],
    }));
};
