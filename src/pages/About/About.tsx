import React from "react";
import { Link } from "react-router-dom";
import { useStore } from "../../store/useStore";
import { useReveal } from "../../hooks/useReveal";
import "./About.css";

// كيف نختار القطعة — معايير لا شعارات.
const CRITERIA = [
  {
    k: "الخامة",
    v: "خشب طبيعي، معدن، رخام أو قماش مخملي. نكتب الخامة كما هي في وصف كل قطعة قبل الشراء.",
  },
  {
    k: "المقاس",
    v: "الطول والعرض والارتفاع بالسنتيمتر لكل قطعة، حتى تقيس مكانها في البيت قبل الطلب.",
  },
  {
    k: "السعر",
    v: "سعر واضح وشحن مجاني داخل المملكة. لا رسوم تظهر في آخر خطوة.",
  },
  {
    k: "التسليم",
    v: "قسم «تسليم فوري» لما هو جاهز في المستودع، وبقية القطع بمدة تجهيز مذكورة.",
  },
];

const About: React.FC = () => {
  const { storeInfo } = useStore();
  const storeName = storeInfo.storeName || "HomeCare";
  const revealRef = useReveal<HTMLDivElement>();

  return (
    <div className="about-page" ref={revealRef}>
      <section className="about-hero">
        <div className="container about-hero-grid">
          <div className="reveal">
            <span className="meta about-eyebrow">عن {storeName}</span>
            <h1 className="display about-title">
              أثاث منزلي بسعر مناسب ومواصفة واضحة
            </h1>
            <p className="about-lede">
              {storeName} متخصصون في بيع منتجات الأثاث المنزلي بأسعار مناسبة
              جداً: أسرّة، كنب، طاولات، كونسول، وحدات تخزين وديكورات — مع
              مقاسات وخامات مكتوبة وشحن مجاني.
            </p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="fold-rule" />
          <div className="criteria">
            <h2 className="display criteria-title">كيف نختار القطعة</h2>
            <dl className="criteria-list">
              {CRITERIA.map((c) => (
                <div key={c.k} className="criteria-row reveal">
                  <dt className="criteria-key display">{c.k}</dt>
                  <dd className="criteria-value">{c.v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>


      <section className="section">
        <div className="container about-close">
          <div className="reveal">
            <h2 className="display">
              الأثاث يُشترى مرة، ويُستعمل كل يوم
            </h2>
            <p>
              لذلك لا نستعجل التشكيلة. ندخل القطعة إذا استحقت، ونخرجها إذا نزل
              مستواها. إن لم تجد ما تبحث عنه، اسأل — غالباً نعرف أين نجده.
            </p>
            <div className="about-actions">
              <Link to="/products" className="btn btn-primary btn-lg">
                تصفّح المنتجات
              </Link>
              <Link to="/contact" className="btn btn-secondary btn-lg">
                اسألنا
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
