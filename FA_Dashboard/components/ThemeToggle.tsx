"use client";

import { useEffect, useState } from "react";

export type ThemeMode = "system" | "light" | "dark";
import { THEME_KEY as KEY } from "@/lib/theme";

function apply(mode: ThemeMode) {
  const theme =
    mode === "system" ? (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark") : mode;
  document.documentElement.dataset.theme = theme;
}

const OPTIONS: { mode: ThemeMode; label: string; icon: React.ReactNode }[] = [
  {
    mode: "system",
    label: "시스템 설정 따르기",
    icon: (
      <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden>
        <path fill="currentColor" d="M4 4h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1h-6v2h3v2H7v-2h3v-2H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zm1 2v9h14V6z" />
      </svg>
    ),
  },
  {
    mode: "light",
    label: "라이트 모드",
    icon: (
      <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden>
        <circle cx="12" cy="12" r="4.5" fill="currentColor" />
        <g stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </g>
      </svg>
    ),
  },
  {
    mode: "dark",
    label: "다크 모드",
    icon: (
      <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden>
        <path fill="currentColor" d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" />
      </svg>
    ),
  },
];

/** 테마 선택: 시스템(기본) / 라이트 / 다크 — 선택은 이 브라우저에 저장 */
export default function ThemeToggle() {
  const [mode, setMode] = useState<ThemeMode>("system");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved) setMode(JSON.parse(saved));
    } catch {
      /* 저장소를 못 쓰면 시스템 설정 */
    }
  }, []);

  useEffect(() => {
    apply(mode);
    try {
      localStorage.setItem(KEY, JSON.stringify(mode));
    } catch {
      /* 무시 */
    }
    if (mode !== "system") return;
    // 시스템 모드면 OS 설정이 바뀔 때(예: 저녁에 자동 다크) 바로 따라감
    const mq = matchMedia("(prefers-color-scheme: light)");
    const onChange = () => apply("system");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [mode]);

  return (
    <div className="theme-toggle" role="radiogroup" aria-label="화면 테마">
      {OPTIONS.map((o) => (
        <button
          key={o.mode}
          role="radio"
          aria-checked={mode === o.mode}
          aria-label={o.label}
          title={o.label}
          className={mode === o.mode ? "on" : ""}
          onClick={() => setMode(o.mode)}
        >
          {o.icon}
        </button>
      ))}
    </div>
  );
}
