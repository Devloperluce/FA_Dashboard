/**
 * 네이버 뉴스(스포츠) 검색 — 네이버 검색 API (무료, 하루 25,000회)
 * NAVER_CLIENT_ID / NAVER_CLIENT_SECRET 환경변수가 있을 때만 사용합니다.
 *  발급: https://developers.naver.com/apps → 애플리케이션 등록 → 사용 API '검색'
 *
 * 네이버 안에서 열리는 기사(링크가 n.news.naver.com, sports.naver.com 등)만 남깁니다.
 * 네이버에 기사를 공급하는 제휴 언론사 기사라는 뜻이라, 블로그나 개인 사이트가 섞이지 않습니다.
 */
import { isNonPress, pressName } from "./sources";
import type { Sport, Team } from "./teams";

export const naverEnabled = () => !!(process.env.NAVER_CLIENT_ID && process.env.NAVER_CLIENT_SECRET);

export type NaverRawItem = { title: string; source: string; link: string; publishedAt: string };

type NaverResponse = {
  items?: { title?: string; originallink?: string; link?: string; description?: string; pubDate?: string }[];
};

const NAVER_HOSTED = /^https?:\/\/([a-z0-9-]+\.)*(news|sports)\.naver\.com\//i;

const stripTags = (s: string) =>
  s
    .replace(/<[^>]+>/g, "")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&apos;|&#39;/g, "'")
    .trim();

/** 네이버 검색 API 응답 → 기사 목록 (네이버에서 열리는 제휴 언론사 기사만) */
export function parseNaver(json: NaverResponse): NaverRawItem[] {
  return (json.items ?? [])
    .filter((it) => it.link && NAVER_HOSTED.test(it.link))
    .map((it) => {
      const date = new Date(it.pubDate ?? "");
      const original = it.originallink || it.link || "";
      return {
        title: stripTags(it.title ?? ""),
        source: pressName(original) || "네이버 뉴스",
        link: it.link!,
        publishedAt: isNaN(date.getTime()) ? "" : date.toISOString(),
      };
    })
    .filter((x) => x.title && x.publishedAt && !isNonPress(x.source, x.link));
}

/** 네이버 검색은 OR 문법이 약해서 짧은 검색어 여러 개로 나눠 검색 */
export function naverQueries(team: Team, sport: Sport, isMlb: boolean): string[] {
  const name = team.ko;
  if (sport === "baseball" && !isMlb) return [`${name} FA`, `${name} 영입`, `${name} 계약`];
  if (isMlb) return [`${name} FA`, `${name} 영입 계약`, `${name} 트레이드`];
  return [`${name} 이적`, `${name} 영입`, `${name} 재계약`];
}

export async function fetchNaver(query: string): Promise<NaverRawItem[]> {
  const url = `https://openapi.naver.com/v1/search/news.json?query=${encodeURIComponent(query)}&display=50&sort=date`;
  const res = await fetch(url, {
    headers: {
      "X-Naver-Client-Id": process.env.NAVER_CLIENT_ID!,
      "X-Naver-Client-Secret": process.env.NAVER_CLIENT_SECRET!,
    },
    next: { revalidate: 300 },
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Naver API HTTP ${res.status}`);
  return parseNaver((await res.json()) as NaverResponse);
}
