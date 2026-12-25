/** 검색 결과와 공유 카드에 쓰는 기본값. 화면마다 다른 값은 buildMetadata({ ... }) 로 바꾼다. */
export const siteConfig = {
  name: "페일시더",
  /** 로고 글자. 관리자와 없는 화면에서 쓴다. 사이트의 이름은 식당 정보를 따른다. */
  wordmark: "Pale Cedar",
  title: "페일시더 Pale Cedar | 여덟 자리 스시 오마카세",
  description: "삼나무 카운터 여덟 자리, 저녁 두 번. 앉을 자리를 직접 고르고 못 먹는 재료를 미리 알려 주세요.",
  /** 1200×630, public/og.png */
  ogImage: "/og.png",
  locale: "ko_KR",
  lang: "ko",
  /** X(트위터) 계정. @ 를 포함해 적는다. */
  twitterHandle: "",
} as const;

export type SiteConfig = typeof siteConfig;
