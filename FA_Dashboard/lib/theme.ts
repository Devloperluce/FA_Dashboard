// 서버(layout)와 클라이언트(ThemeToggle)가 함께 쓰는 테마 설정
export const THEME_KEY = "fa:theme";

/** 페이지가 그려지기 전에 실행되는 스크립트 (layout <head>) — 깜빡임 없이 테마 적용 */
export const THEME_INIT_SCRIPT = `(function(){try{var m=localStorage.getItem('${THEME_KEY}');m=m?JSON.parse(m):'system';var t=m==='system'?(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'):m;document.documentElement.dataset.theme=t;}catch(e){document.documentElement.dataset.theme='dark';}})();`;

