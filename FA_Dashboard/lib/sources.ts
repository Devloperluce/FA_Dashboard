/**
 * 뉴스 출처 걸러내기
 * Google News 검색 결과에는 언론사 기사 외에 네이버 블로그·카페, 티스토리, 커뮤니티 글이 섞여 옵니다.
 * 언론사 기사만 남기기 위해 매체명과 매체 주소(도메인)로 걸러냅니다.
 */

/** 블로그·카페·커뮤니티·SNS 도메인 (주소에 이 문자열이 들어가면 제외) */
const BLOCKED_DOMAINS = [
  "blog.naver.com", "m.blog.naver.com", "cafe.naver.com", "m.cafe.naver.com", "post.naver.com", "in.naver.com",
  "kin.naver.com", "tistory.com", "brunch.co.kr", "cafe.daum.net", "blog.daum.net", "velog.io", "medium.com",
  "blogspot.", "wordpress.com", "substack.com", "youtube.com", "youtu.be", "instagram.com", "facebook.com",
  "twitter.com", "x.com", "threads.net", "tiktok.com", "reddit.com", "fmkorea.com", "dcinside.com", "ppomppu.co.kr",
  "clien.net", "instiz.net", "theqoo.net", "ruliweb.com", "mlbpark.donga.com", "bobaedream.co.kr", "inven.co.kr",
  "namu.wiki", "wikipedia.org", "quora.com", "pann.nate.com",
];

/** 블로그·커뮤니티를 뜻하는 매체명 */
const BLOCKED_NAMES =
  /(naver\s?blog|네이버\s?블로그|블로그|tistory|티스토리|brunch|브런치|카페|cafe|youtube|유튜브|instagram|facebook|reddit|에펨코리아|디시인사이드|더쿠|인스티즈|엠팍|mlbpark|나무위키|wikipedia)/i;

export function domainOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return "";
  }
}

/** 언론사 기사가 아니면 true (블로그·카페·커뮤니티·SNS·위키) */
export function isNonPress(source: string, sourceUrl = "") {
  const domain = domainOf(sourceUrl) || domainOf(source);
  if (
    domain &&
    BLOCKED_DOMAINS.some((d) =>
      d.endsWith(".") ? domain.includes(d) : domain === d || domain.endsWith("." + d),
    )
  )
    return true;
  return BLOCKED_NAMES.test(source);
}

/** 네이버 뉴스 결과에 매체명이 없어서, 원문 주소로 주요 언론사 이름을 붙임 */
const PRESS_BY_DOMAIN: Record<string, string> = {
  "yna.co.kr": "연합뉴스", "yonhapnewstv.co.kr": "연합뉴스TV", "news1.kr": "뉴스1", "newsis.com": "뉴시스",
  "sports.chosun.com": "스포츠조선", "chosun.com": "조선일보", "biz.chosun.com": "Chosunbiz", "osen.co.kr": "OSEN",
  "osen.mt.co.kr": "OSEN", "spotvnews.co.kr": "SPOTV NEWS", "mydaily.co.kr": "마이데일리", "xportsnews.com": "엑스포츠뉴스",
  "sportalkorea.com": "스포탈코리아", "isplus.com": "일간스포츠", "isplus.joins.com": "일간스포츠",
  "starnewskorea.com": "스타뉴스", "sports.donga.com": "스포츠동아", "donga.com": "동아일보",
  "sportsseoul.com": "스포츠서울", "sports.khan.co.kr": "스포츠경향", "khan.co.kr": "경향신문", "mt.co.kr": "머니투데이",
  "joongang.co.kr": "중앙일보", "hani.co.kr": "한겨레", "mk.co.kr": "매일경제", "hankyung.com": "한국경제",
  "sbs.co.kr": "SBS", "news.kbs.co.kr": "KBS", "imbc.com": "MBC", "jtbc.co.kr": "JTBC", "ytn.co.kr": "YTN",
  "dailian.co.kr": "데일리안", "fnnews.com": "파이낸셜뉴스", "edaily.co.kr": "이데일리", "heraldcorp.com": "헤럴드경제",
  "sedaily.com": "서울경제", "interfootball.co.kr": "인터풋볼", "besteleven.com": "베스트일레븐",
  "footballist.co.kr": "풋볼리스트", "goal.com": "Goal.com", "stnsports.co.kr": "STN SPORTS", "mhnse.com": "MHN스포츠",
  "thegate.kr": "더게이트", "newspim.com": "뉴스핌", "nocutnews.co.kr": "노컷뉴스", "ohmynews.com": "오마이뉴스",
  "segye.com": "세계일보", "kmib.co.kr": "국민일보", "seoul.co.kr": "서울신문", "munhwa.com": "문화일보",
  "hankookilbo.com": "한국일보", "asiae.co.kr": "아시아경제", "ajunews.com": "아주경제", "inews24.com": "아이뉴스24",
  "tvreport.co.kr": "TV리포트", "maniareport.com": "마니아타임즈", "mbn.co.kr": "MBN", "tvchosun.com": "TV조선",
  "ichannela.com": "채널A", "news.mtn.co.kr": "MTN", "sportsworldi.com": "스포츠월드", "wikitree.co.kr": "위키트리",
};

export function pressName(url: string) {
  const domain = domainOf(url);
  if (!domain) return "";
  const hit = Object.keys(PRESS_BY_DOMAIN)
    .sort((a, b) => b.length - a.length)
    .find((d) => domain === d || domain.endsWith("." + d));
  return hit ? PRESS_BY_DOMAIN[hit] : domain;
}
