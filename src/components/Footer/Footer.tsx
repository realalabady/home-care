import React from "react";
import { Link } from "react-router-dom";
import { useStore } from "../../store/useStore";
import { useLegalPages } from "../../hooks/useLegalPages";
import { pagePath } from "../../data/legalContent";
import "./Footer.css";

// السجل التجاري — من businessInfo (الإعدادات)، وقيمه الافتراضية هي أرقام شهادة
// وزارة التجارة في src/config/business.ts. مصدر واحد مع الفاتورة، فلا يختلف
// التذييل عن المستند المطبوع.
const FABRIC_LINKS = [
  { to: "/products?search=سرير", label: "أسرّة" },
  { to: "/products?search=كنب", label: "كنب وصوفا" },
  { to: "/products?search=طاولة", label: "طاولات" },
  { to: "/products?search=كونسول", label: "كونسول ومداخل" },
  { to: "/products?search=تسريحة", label: "تسريحات" },
  { to: "/products", label: "كل المنتجات" },
];

const Footer: React.FC = () => {
  const { storeInfo, businessInfo } = useStore();
  const storeName = storeInfo.storeName || "HomeCare";
  const crNumber = businessInfo.crNumber;
  const crUnified = businessInfo.crUnifiedNumber;
  const crVerifyUrl = businessInfo.crVerifyUrl;
  const legalPages = useLegalPages() ?? [];

  return (
    <footer className="footer band">

      <div className="footer-main">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-section footer-brand">
              <h3 className="footer-wordmark display">{storeName}</h3>
              <p className="footer-about">
                HomeCare متخصصون في بيع الأثاث المنزلي بأسعار مناسبة:
                أسرّة، كنب، طاولات، كونسول وديكورات، مع شحن مجاني.
              </p>
              <div className="footer-social">
                <a href="https://instagram.com" target="_blank" rel="noreferrer">
                  إنستقرام
                </a>
                <a href="https://x.com" target="_blank" rel="noreferrer">
                  إكس
                </a>
                <a href="https://wa.me/966506730176" target="_blank" rel="noreferrer">
                  واتساب
                </a>
              </div>
            </div>

            <div className="footer-section">
              <h4 className="footer-title meta">المنتجات</h4>
              <ul className="footer-links">
                {FABRIC_LINKS.map((l) => (
                  <li key={l.label}>
                    <Link to={l.to}>{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="footer-section">
              <h4 className="footer-title meta">المتجر</h4>
              <ul className="footer-links">
                <li>
                  <Link to="/about">عن HomeCare</Link>
                </li>
                <li>
                  <Link to="/contact">تواصل</Link>
                </li>
              </ul>
            </div>

            {legalPages.length > 0 && (
              <div className="footer-section">
                <h4 className="footer-title meta">القانونية</h4>
                <ul className="footer-links">
                  {legalPages.map((p) => (
                    <li key={p.id}>
                      <Link to={pagePath(p)}>{p.title}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="footer-section">
              <h4 className="footer-title meta">تواصل</h4>
              <ul className="footer-contact">
                <li>{storeInfo.storeAddress || "المملكة العربية السعودية"}</li>
                {storeInfo.storePhone && (
                  <li>
                    <a
                      href={`tel:${storeInfo.storePhone.replace(/\s+/g, "")}`}
                      dir="ltr"
                    >
                      <bdi dir="ltr">{storeInfo.storePhone}</bdi>
                    </a>
                  </li>
                )}
                {storeInfo.storeEmail && (
                  <li>
                    <a href={`mailto:${storeInfo.storeEmail}`}>
                      {storeInfo.storeEmail}
                    </a>
                  </li>
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="footer-cr">
        <div className="container footer-cr-inner">
          <div className="footer-cr-body">
            <img
              className="footer-cr-logo"
              src="/images/sbc-logo.svg"
              alt="المركز السعودي للتنافسية والأعمال"
              width={247}
              height={48}
            />
            <dl className="footer-cr-nums">
              <div>
                <dt>السجل التجاري</dt>
                <dd>{crNumber}</dd>
              </div>
              <div>
                <dt>الرقم الوطني الموحد</dt>
                <dd>{crUnified}</dd>
              </div>
            </dl>
          </div>

          <a
            className="footer-cr-verify"
            href={crVerifyUrl}
            target="_blank"
            rel="noreferrer"
          >
            تحقّق من السجل لدى المركز السعودي للأعمال
          </a>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-content">
          <p className="meta">
            © {new Date().getFullYear()} {storeName} · جميع الحقوق محفوظة
          </p>
          <p className="meta footer-line">أثاث يليق ببيتك</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
