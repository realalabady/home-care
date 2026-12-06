import React from "react";
import { useStore } from "../../store/useStore";
import type { Announcement } from "../../store/useStore";
import "./AnnouncementBar.css";

// نسختان متطابقتان من المجموعة: الحركة تنزاح 50% فتلتقي الثانية بمكان الأولى بلا قفزة.
const COPIES = 6;

/** value: معاينة لوحة التحكم قبل الحفظ؛ بدونها يقرأ الإعداد المحفوظ. */
const AnnouncementBar: React.FC<{ value?: Announcement }> = ({ value }) => {
  const saved = useStore((s) => s.announcement);
  const { enabled, text, bg, color } = value ?? saved;
  if (!value && (!enabled || !text.trim())) return null;

  const group = (hidden: boolean) => (
    <div className="ann-group" aria-hidden={hidden || undefined}>
      {Array.from({ length: COPIES }, (_, i) => (
        <span key={i} className="ann-item" aria-hidden={i > 0 || undefined}>
          {text}
        </span>
      ))}
    </div>
  );

  return (
    <div
      className="ann-bar"
      role="region"
      aria-label="إعلان"
      style={{ background: bg, color }}
    >
      <div className="ann-track">
        {group(false)}
        {group(true)}
      </div>
    </div>
  );
};

export default AnnouncementBar;
