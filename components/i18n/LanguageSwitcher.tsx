"use client";
import { useI18n } from "@/src/i18n";
export default function LanguageSwitcher(): React.JSX.Element {
  const { language, setLanguage, ready } = useI18n();
  return (
    <label className="language-choice">
      <span className="sr-only">{language === "zh" ? "语言" : "Language"}</span>
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        stroke="currentColor"
        fill="none"
        strokeWidth="1.7"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9.5" />
        <path d="M2.5 12h19M12 2.5c-5 4-5 15 0 19 5-4 5-15 0-19Z" />
      </svg>
      <select
        name="language"
        disabled={!ready}
        value={language}
        onChange={(e) => setLanguage(e.target.value === "zh" ? "zh" : "en")}
      >
        <option value="en">English</option>
        <option value="zh">中文</option>
      </select>
      <svg
        width="12"
        height="12"
        viewBox="0 0 12 12"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="m2 4 4 4 4-4" />
      </svg>
    </label>
  );
}
