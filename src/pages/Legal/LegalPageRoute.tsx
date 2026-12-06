import React from "react";
import { useParams } from "react-router-dom";
import { useLegalPages } from "../../hooks/useLegalPages";
import LegalDocumentView from "./LegalDocumentView";
import NotFound from "../NotFound/NotFound";

/** /pages/:slug — صفحة أضافها الأدمن من قسم "القانونية" في لوحة التحكم */
const LegalPageRoute: React.FC = () => {
  const { slug = "" } = useParams();
  const pages = useLegalPages();

  if (!pages) return <div className="legal-page" aria-busy="true" />;
  const page = pages.find((p) => p.slug === slug);
  return page ? <LegalDocumentView doc={page} /> : <NotFound />;
};

export default LegalPageRoute;
