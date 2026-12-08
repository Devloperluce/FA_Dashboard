// RSS 파싱·정리 테스트: npx tsx tests/news.test.ts
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { parseRss, mergeItems, buildQueries } from "../lib/news";
import { parseNaver } from "../lib/naver";
import { isNonPress, pressName } from "../lib/sources";
import { teamById } from "../lib/teams";

const read = (f: string) => readFileSync(new URL(`./fixtures/${f}`, import.meta.url), "utf8");

const g = parseRss(read("google-ko.xml"));
assert.equal(g.length, 3);
assert.equal(g[0].source, "mlbkor.com", "주소로 온 매체명은 도메인으로");
assert.ok(!g[0].title.includes("https://"), "제목 끝의 주소 매체명 제거");
assert.ok(g[1].title.endsWith("냉정한 평가도"), "반복된 매체명 제거: " + g[1].title);

const m = parseRss(read("mlbtr.xml"), "MLB Trade Rumors");
assert.equal(m.length, 3);
assert.equal(m[0].source, "MLB Trade Rumors");
assert.ok(m[2].title.includes("’"), "숫자 엔티티 디코딩: " + m[2].title);

const nyy = teamById("mlb-nyy")!;
const merged = mergeItems(nyy, [
  { lang: "ko", items: g },
  { lang: "en", items: m.map((i) => ({ ...i, teamFeed: true })) },
]);
const nonTender = merged.find((i) => i.title.startsWith("2026 Non-Tenders"))!;
assert.equal(nonTender.mentionsTeam, true, "팀 전용 피드는 팀 기사로 취급");
assert.equal(nonTender.status, "leaving");

const q = buildQueries(teamById("mlb-lad")!, "baseball", true);
assert.ok(q[0].q.includes('"다저스"'), "한글 별칭 검색: " + q[0].q);
assert.ok(!q.some((x) => x.url), "기본 출처는 Google News만 (MLB Trade Rumors 꺼짐)");
process.env.ENABLE_MLBTR = "1";
assert.ok(buildQueries(teamById("mlb-lad")!, "baseball", true).some((x) => x.url?.includes("los-angeles-dodgers")), "ENABLE_MLBTR=1이면 포함");
delete process.env.ENABLE_MLBTR;
const tot = buildQueries(teamById("epl-mun")!, "soccer", false);
assert.ok(tot[0].q.includes('"맨유"'), tot[0].q);

// 다른 팀 계약: 다저스 화면에서는 '다른 팀 계약', 메츠 화면에서는 '확정'
const skubal = [{ title: "Tarik Skubal Signs Record Contract With Mets: What's Next For The Dodgers?", source: "Bleacher Report", link: "https://x/s", publishedAt: "2026-11-22T00:00:00.000Z" }];
const lad = mergeItems(teamById("mlb-lad")!, [{ lang: "en", items: skubal }])[0];
assert.equal(lad.status, "other");
assert.equal(lad.otherTeam, true);
const nym = mergeItems(teamById("mlb-nym")!, [{ lang: "en", items: skubal }])[0];
assert.equal(nym.status, "done", "뒤에 붙은 물음 문장 때문에 루머로 내려가지 않음");
assert.equal(nym.otherTeam, undefined);

// 블로그·카페·커뮤니티 글은 언론사 기사가 아니므로 제외
const blog = parseRss(read("google-blog.xml"));
assert.deepEqual(blog.map((i) => i.source), ["FT스포츠"], "블로그·티스토리·커뮤니티 제외: " + blog.map((i) => i.source));
assert.equal(isNonPress("Naver Blog"), true);
assert.equal(isNonPress("넷플릭스", "https://www.netflix.com"), false, "x.com 같은 짧은 도메인이 다른 주소에 오인되지 않음");
assert.equal(isNonPress("연합뉴스", "https://www.yna.co.kr"), false);

// 네이버 뉴스: 네이버에서 열리는 제휴 언론사 기사만, 매체명은 원문 주소로
const nv = parseNaver(JSON.parse(read("naver.json")));
assert.equal(nv.length, 2, "네이버 밖 개인 사이트 링크 제외");
assert.equal(nv[0].title, 'LG, FA 포수 박동원과 4년 계약…"잔류 확정"', "태그·엔티티 제거");
assert.equal(nv[0].source, "연합뉴스");
assert.equal(nv[1].source, "스포츠조선");
assert.equal(pressName("https://osen.mt.co.kr/article/1"), "OSEN", "더 구체적인 도메인 우선");

console.log("news tests OK");
