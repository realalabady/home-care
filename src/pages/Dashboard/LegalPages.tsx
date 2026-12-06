import React, { useEffect, useMemo, useState } from "react";
import {
  Save,
  Loader,
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  ExternalLink,
  FileText,
  MessageCircle,
} from "lucide-react";
import { useToast } from "../../components/Toast/Toast";
import { getLegalPages, saveLegalPages } from "../../services/firestore";
import { setLegalPagesCache } from "../../hooks/useLegalPages";
import {
  emptyPage,
  emptySection,
  pagePath,
  slugify,
  type LegalListType,
  type LegalPage,
  type LegalSection,
} from "../../data/legalContent";
import "./LegalPages.css";

/** نقل عنصر داخل مصفوفة؛ يعيد نفس المصفوفة إذا كانت الوجهة خارج الحدود */
const move = <T,>(list: T[], index: number, delta: number): T[] => {
  const target = index + delta;
  if (target < 0 || target >= list.length) return list;
  const next = [...list];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
};

const LegalPages: React.FC = () => {
  const { showToast } = useToast();
  const [pages, setPages] = useState<LegalPage[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [savedSnapshot, setSavedSnapshot] = useState("[]");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // تُحمّل مرة واحدة (getDoc لا onSnapshot): اشتراك حي أثناء الكتابة يعيد
  // كتابة ما تحت يد الأدمن ويفقد ما لم يُحفظ بعد.
  useEffect(() => {
    getLegalPages()
      .then((stored) => {
        setPages(stored);
        setActiveId(stored[0]?.id ?? null);
        setSavedSnapshot(JSON.stringify(stored));
      })
      .catch((error) => {
        console.error("Error loading legal pages:", error);
        showToast("تعذّر تحميل الصفحات القانونية", "error");
      })
      .finally(() => setLoading(false));
    // showToast ثابت من الـ context؛ التحميل مرة واحدة عند فتح الصفحة.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isDirty = useMemo(
    () => !loading && JSON.stringify(pages) !== savedSnapshot,
    [pages, savedSnapshot, loading],
  );

  useEffect(() => {
    if (!isDirty) return;
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isDirty]);

  const active = pages.find((p) => p.id === activeId) ?? null;

  const patchPage = (patch: Partial<LegalPage>) =>
    setPages((prev) =>
      prev.map((p) => (p.id === activeId ? { ...p, ...patch } : p)),
    );

  const setSections = (sections: LegalSection[]) => patchPage({ sections });

  const patchSection = (index: number, patch: Partial<LegalSection>) =>
    active &&
    setSections(
      active.sections.map((s, i) => (i === index ? { ...s, ...patch } : s)),
    );

  const handleAddPage = () => {
    const page = emptyPage();
    setPages((prev) => [...prev, page]);
    setActiveId(page.id);
  };

  const handleDeletePage = () => {
    if (!active) return;
    if (!window.confirm(`حذف صفحة "${active.title}"؟ تُحذف من المتجر بعد "حفظ ونشر".`))
      return;
    const rest = pages.filter((p) => p.id !== active.id);
    setPages(rest);
    setActiveId(rest[0]?.id ?? null);
  };

  const handleSave = async () => {
    const seen = new Set<string>();
    for (const page of pages) {
      if (!page.title.trim()) {
        setActiveId(page.id);
        return showToast("اكتب عنواناً لكل صفحة", "error");
      }
      if (!page.slug || seen.has(page.slug)) {
        setActiveId(page.id);
        return showToast(`رابط الصفحة "${page.title}" فارغ أو مكرر`, "error");
      }
      seen.add(page.slug);
    }

    setSaving(true);
    try {
      await saveLegalPages(pages);
      setSavedSnapshot(JSON.stringify(pages));
      setLegalPagesCache(pages);
      showToast("تم حفظ الصفحات ونشرها في المتجر", "success");
    } catch (error) {
      console.error("Error saving legal pages:", error);
      showToast("تعذّر الحفظ. تأكد من صلاحيات الأدمن ثم أعد المحاولة", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="legal-admin-page">
        <div className="legal-admin-loading">
          <Loader className="spinner" size={28} />
          <p>جاري تحميل الصفحات...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="legal-admin-page">
      <div className="page-header">
        <div>
          <h1>القانونية</h1>
          <p className="legal-admin-lead">
            أضف صفحات مثل الشحن والاسترجاع والخصوصية. كل صفحة تظهر في تذييل
            المتجر تحت "القانونية".
          </p>
        </div>
        <div className="legal-admin-head-actions">
          {isDirty && (
            <span className="legal-admin-dirty">تغييرات غير محفوظة</span>
          )}
          {active && (
            <a
              className="btn btn-outline"
              href={pagePath(active)}
              target="_blank"
              rel="noreferrer"
            >
              <ExternalLink size={18} />
              معاينة
            </a>
          )}
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleSave}
            disabled={saving || !isDirty}
          >
            {saving ? <Loader className="spinner" size={18} /> : <Save size={18} />}
            حفظ ونشر
          </button>
        </div>
      </div>

      <div className="legal-admin-layout">
        <div className="legal-admin-tabs">
          {pages.map((page) => (
            <button
              key={page.id}
              type="button"
              className={`tab-btn ${page.id === activeId ? "active" : ""}`}
              onClick={() => setActiveId(page.id)}
            >
              <FileText size={20} />
              <span>{page.title || "صفحة بلا عنوان"}</span>
            </button>
          ))}
          <button type="button" className="legal-admin-add" onClick={handleAddPage}>
            <Plus size={18} />
            إضافة صفحة
          </button>
        </div>

        <div className="legal-admin-content">
          {!active ? (
            <div className="legal-admin-card legal-admin-empty">
              <FileText size={32} />
              <h2>لا توجد صفحات بعد</h2>
              <p>أضف أول صفحة قانونية لتظهر في تذييل المتجر.</p>
              <button type="button" className="btn btn-primary" onClick={handleAddPage}>
                <Plus size={18} />
                إضافة صفحة
              </button>
            </div>
          ) : (
            <>
              <div className="legal-admin-card">
                <div className="legal-admin-card-head">
                  <FileText size={20} />
                  <h2 className="legal-admin-section-title">رأس الصفحة</h2>
                  <div className="legal-admin-actions">
                    <button
                      type="button"
                      className="danger"
                      title="حذف الصفحة"
                      onClick={handleDeletePage}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
                <div className="legal-admin-body">
                  <div className="legal-admin-row">
                    <div className="legal-admin-field">
                      <label>عنوان الصفحة</label>
                      <input
                        type="text"
                        value={active.title}
                        onChange={(e) => {
                          const title = e.target.value;
                          // الرابط يتبع العنوان ما دام الأدمن لم يكتبه بنفسه
                          const auto =
                            active.slug === active.id ||
                            active.slug === slugify(active.title);
                          patchPage(
                            auto ? { title, slug: slugify(title) || active.id } : { title },
                          );
                        }}
                      />
                    </div>
                    <div className="legal-admin-field">
                      <label>
                        رابط الصفحة
                        <span className="legal-admin-hint" dir="ltr">
                          /pages/<bdi>{active.slug}</bdi>
                        </span>
                      </label>
                      <input
                        type="text"
                        value={active.slug}
                        onChange={(e) => patchPage({ slug: slugify(e.target.value) })}
                      />
                    </div>
                  </div>
                  <div className="legal-admin-row">
                    <div className="legal-admin-field">
                      <label>الوصف تحت العنوان</label>
                      <input
                        type="text"
                        value={active.subtitle}
                        onChange={(e) => patchPage({ subtitle: e.target.value })}
                      />
                    </div>
                    <div className="legal-admin-field">
                      <label>آخر تحديث</label>
                      <input
                        type="text"
                        value={active.lastUpdated}
                        placeholder="ديسمبر 2026"
                        onChange={(e) => patchPage({ lastUpdated: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {active.sections.map((section, index) => (
                <div className="legal-admin-card" key={section.id}>
                  <div className="legal-admin-card-head">
                    <span className="legal-admin-index">{index + 1}</span>
                    <h2 className="legal-admin-section-title">
                      {section.heading || "قسم بلا عنوان"}
                    </h2>
                    <div className="legal-admin-actions">
                      <button
                        type="button"
                        title="تحريك لأعلى"
                        disabled={index === 0}
                        onClick={() => setSections(move(active.sections, index, -1))}
                      >
                        <ChevronUp size={18} />
                      </button>
                      <button
                        type="button"
                        title="تحريك لأسفل"
                        disabled={index === active.sections.length - 1}
                        onClick={() => setSections(move(active.sections, index, 1))}
                      >
                        <ChevronDown size={18} />
                      </button>
                      <button
                        type="button"
                        className="danger"
                        title="حذف القسم"
                        onClick={() =>
                          window.confirm("حذف هذا القسم؟") &&
                          setSections(active.sections.filter((_, i) => i !== index))
                        }
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>

                  <div className="legal-admin-body">
                    <div className="legal-admin-field">
                      <label>عنوان القسم</label>
                      <input
                        type="text"
                        value={section.heading}
                        onChange={(e) => patchSection(index, { heading: e.target.value })}
                      />
                    </div>

                    <div className="legal-admin-field">
                      <label>
                        الفقرة
                        <span className="legal-admin-hint">
                          أحِط النص بـ ** لإبرازه، مثل: **7 أيام**
                        </span>
                      </label>
                      <textarea
                        rows={4}
                        value={section.body}
                        onChange={(e) => patchSection(index, { body: e.target.value })}
                      />
                    </div>

                    <div className="legal-admin-field">
                      <label>نوع القائمة</label>
                      <select
                        value={section.listType}
                        onChange={(e) =>
                          patchSection(index, { listType: e.target.value as LegalListType })
                        }
                      >
                        <option value="none">بدون قائمة</option>
                        <option value="ul">نقاط</option>
                        <option value="ol">خطوات مرقّمة</option>
                      </select>
                    </div>

                    {section.listType !== "none" && (
                      <div className="legal-admin-field">
                        <label>بنود القائمة</label>
                        {section.items.map((item, itemIndex) => (
                          <div className="legal-admin-item-row" key={itemIndex}>
                            <span className="legal-admin-bullet">
                              {section.listType === "ol" ? `${itemIndex + 1}.` : "•"}
                            </span>
                            <input
                              type="text"
                              value={item}
                              onChange={(e) =>
                                patchSection(index, {
                                  items: section.items.map((v, i) =>
                                    i === itemIndex ? e.target.value : v,
                                  ),
                                })
                              }
                            />
                            <button
                              type="button"
                              className="danger"
                              title="حذف البند"
                              onClick={() =>
                                patchSection(index, {
                                  items: section.items.filter((_, i) => i !== itemIndex),
                                })
                              }
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          className="legal-admin-add small"
                          onClick={() => patchSection(index, { items: [...section.items, ""] })}
                        >
                          <Plus size={16} />
                          إضافة بند
                        </button>
                      </div>
                    )}

                    <div className="legal-admin-field">
                      <label>
                        ملاحظة مميزة
                        <span className="legal-admin-hint">
                          تظهر داخل صندوق ملوّن أسفل القسم — اتركها فارغة لإخفائها
                        </span>
                      </label>
                      <textarea
                        rows={2}
                        value={section.highlight}
                        onChange={(e) => patchSection(index, { highlight: e.target.value })}
                      />
                    </div>
                  </div>
                </div>
              ))}

              <button
                type="button"
                className="legal-admin-add"
                onClick={() => setSections([...active.sections, emptySection()])}
              >
                <Plus size={18} />
                إضافة قسم
              </button>

              <div className="legal-admin-card">
                <div className="legal-admin-card-head">
                  <MessageCircle size={20} />
                  <h2>صندوق التواصل في نهاية الصفحة (اختياري)</h2>
                </div>
                <div className="legal-admin-body">
                  <div className="legal-admin-row">
                    <div className="legal-admin-field">
                      <label>العنوان</label>
                      <input
                        type="text"
                        value={active.contactTitle}
                        placeholder="عندك سؤال؟"
                        onChange={(e) => patchPage({ contactTitle: e.target.value })}
                      />
                    </div>
                    <div className="legal-admin-field">
                      <label>نص الزر</label>
                      <input
                        type="text"
                        value={active.contactButton}
                        placeholder="تواصل معنا"
                        onChange={(e) => patchPage({ contactButton: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="legal-admin-field">
                    <label>النص التوضيحي</label>
                    <input
                      type="text"
                      value={active.contactText}
                      onChange={(e) => patchPage({ contactText: e.target.value })}
                    />
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default LegalPages;
