import React from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import ProductCard from "../../components/ProductCard/ProductCard";
import { useStorefront } from "../../store/useStore";
import "./Home.css";

/** لوحات الواجهة: نفس بلاطات المتجر المرجع، الصور من CDN سلة. */
const BANNERS = [
  {
    title: "طاولات جانبية",
    sub: "اضف لمسة من الجمال لبيتك",
    category: "طاولات جانبية",
    image:
      "https://cdn.salla.sa/form-builder/0Kxdu8alguUwwMlCxYV8Knfn6qLez85RrWkE1sjf.webp",
  },
  {
    title: "وحدات تخزين",
    sub: "خزن وابدع بنفس الوقت",
    category: "وحدات التخزين",
    image:
      "https://cdn.salla.sa/form-builder/uXWs9s14kVqxrDfByHBOzFBHobOX91eMEVu6eQDr.webp",
  },
  {
    title: "ديكور",
    sub: "ديكورات ولا احلى",
    category: "ديكورات",
    image:
      "https://cdn.salla.sa/form-builder/WJ594FdxBq1NjF0d5gGKOkn8nCzI54QMtfhvPThf.webp",
  },
  {
    title: "اثاث مداخل",
    sub: "تصفح اساسيات المداخل",
    category: "اثاث مداخل",
    image:
      "https://cdn.salla.sa/form-builder/USzs9cZoZ8UurMqLYpUr5P44d7UYxsVcbkc5Wjxy.webp",
  },
  {
    title: "تسليم فوري",
    sub: "تسوق منتجاتنا المميزة",
    category: "تسليم فوري",
    image:
      "https://cdn.salla.sa/form-builder/8pf52BQuhtYOOCSrTTPL0laMO4FAewjXrsgL7PNF.jpg",
  },
];

/** صفوف المتجر المرجع: قسم لكل غرفة. */
const ROWS = ["اثاث غرفة المعيشة", "اثاث مداخل", "تسليم فوري"];

const ease = [0.22, 1, 0.36, 1] as [number, number, number, number];

const Home: React.FC = () => {
  // الأقسام المخفية من لوحة التحكم ومنتجاتها لا تظهر في الواجهة
  const { products, categories: allCategories, categoriesLoaded } = useStorefront();
  // ما أخفاه المدير من الرئيسية (homeHidden) يبقى في صفحة المنتجات
  const categories = allCategories.filter((c) => !c.homeHidden);
  const homeHiddenNames = new Set(
    allCategories.filter((c) => c.homeHidden).map((c) => c.name),
  );
  // ست بلاطات متساوية بنسبة الصور (3:2) فلا تُكبَّر فوق دقتها الأصلية.
  // البلاطات الثابتة أولاً، ثم تكمّلها أقسام لها صورة حتى ست.
  const fixed = BANNERS.filter((b) => !homeHiddenNames.has(b.category));
  const used = new Set(fixed.map((b) => b.category));
  const banners = [
    ...fixed,
    ...categories
      .filter((c) => c.image && !used.has(c.name))
      .map((c) => ({ title: c.name, sub: "تسوّق الآن", category: c.name, image: c.image! })),
  ].slice(0, 6);
  const reduce = useReducedMotion();

  const rise = (i = 0) => ({
    initial: reduce ? false : { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.2 },
    transition: { duration: 0.6, delay: i * 0.06, ease },
  });

  // روابط الأقسام تحتاج معرّف التصنيف في قاعدة البيانات، والبلاطات تعرف الاسم فقط.
  const linkFor = (name: string) => {
    const c = categories.find((x) => x.name === name);
    return c
      ? `/products?category=${c.id}`
      : `/products?search=${encodeURIComponent(name)}`;
  };

  const inCategory = (name: string) => {
    const c = categories.find((x) => x.name === name);
    return c ? products.filter((p) => p.category === c.id) : [];
  };

  // الرئيسية خفيفة: ست مميزة كحد أقصى، والباقي في صفحة المميزة.
  // بلا منتجات مميزة بعد، نعرض أحدث ست حتى لا يفرغ القسم.
  const featuredAll = products.filter((p) => p.featured);
  const featured = (featuredAll.length ? featuredAll : products).slice(0, 6);
  const featuredLink = featuredAll.length ? "/products?featured=true" : "/products";

  return (
    <div className="home">
      {/* ١. شريط الإعلان صار في AnnouncementBar أعلى كل صفحات المتجر */}

      {/* ٢. بلاطات الأقسام */}
      <section className="section-tight">
        <div className="container banner-grid">
          {/* قبل وصول الأقسام لا نعرف المخفي منها: ست بلاطات فارغة بنفس المقاس
              بدل عرض بلاطات خاطئة ثم استبدالها */}
          {!categoriesLoaded &&
            Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="banner banner-skeleton" aria-hidden="true">
                <span className="banner-media" />
                <span className="banner-text">
                  <span className="banner-title">&nbsp;</span>
                  <span className="banner-sub">&nbsp;</span>
                </span>
              </div>
            ))}
          {categoriesLoaded && banners.map((b, i) => (
            <motion.div key={b.title} className="banner" {...rise(i)}>
              <Link to={linkFor(b.category)} className="banner-link">
                <span className="banner-media">
                  <img src={b.image} alt={b.title} loading="lazy" />
                </span>
                <span className="banner-text">
                  <span className="banner-title">{b.title}</span>
                  <span className="banner-sub">{b.sub}</span>
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ٣. الأقسام */}
      {categories.length > 0 && (
        <section className="section-tight cats">
          <div className="container">
            <motion.header className="sec-head" {...rise()}>
              <h2 className="display">الأقسام</h2>
              <Link to="/products" className="section-link">
                كل المنتجات
              </Link>
            </motion.header>
            <div className="cat-row">
              {categories.map((c, i) => (
                <motion.div key={c.id} {...rise(i)}>
                  <Link to={`/products?category=${c.id}`} className="cat">
                    <span className="cat-ring">
                      {c.image ? (
                        <img src={c.image} alt={c.name} loading="lazy" />
                      ) : (
                        <span className="cat-blank" />
                      )}
                    </span>
                    <span className="cat-label">{c.name}</span>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ٤. منتجات مميزة */}
      <section className="section">
        <div className="container">
          <motion.header className="sec-head" {...rise()}>
            <h2 className="display">منتجات مميزة</h2>
            <Link to={featuredLink} className="section-link">
              عرض الكل
            </Link>
          </motion.header>
          {featured.length > 0 ? (
            <div className="grid grid-3">
              {featured.map((p, i) => (
                <motion.div key={p.id} {...rise(i)}>
                  <ProductCard product={p} />
                </motion.div>
              ))}
            </div>
          ) : (
            <p className="quiet-note">
              لا توجد منتجات بعد. أضف أول منتج من لوحة التحكم ليظهر هنا.
            </p>
          )}
        </div>
      </section>

      {/* ٥. صف لكل غرفة */}
      {ROWS.map((name) => {
        const items = inCategory(name).slice(0, 3);
        if (!items.length) return null;
        return (
          <section className="section" key={name}>
            <div className="container">
              <motion.header className="sec-head" {...rise()}>
                <h2 className="display">{name}</h2>
                <Link to={linkFor(name)} className="section-link">
                  عرض الكل
                </Link>
              </motion.header>
              <div className="grid grid-3">
                {items.map((p, i) => (
                  <motion.div key={p.id} {...rise(i)}>
                    <ProductCard product={p} />
                  </motion.div>
                ))}
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
};

export default Home;
