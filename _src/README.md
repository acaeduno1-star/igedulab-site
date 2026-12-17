# 사이트 고치는 법

빌드: 저장소 최상위에서 `node _src/build.mjs` → 커밋 → 푸시하면 1~2분 뒤 https://apps.acaeduno1.com 에 반영.

## 소식(공지·업데이트) 추가
`_src/news/날짜-짧은이름.md` 파일 하나 = 글 하나. 주소는 `/news/날짜-짧은이름/`.

```
---
date: 2026-12-17
game: taptapworld        ← 게임 id (qed, taptapworld). 회사 전체 공지면 비워 둠
type: update             ← notice(공지) 또는 update(업데이트)
title_ko: 한국어 제목
title_en: English title
---
:::ko
한국어 본문. 빈 줄로 문단을 나눔. - 로 시작하면 목록, **굵게**, [링크](https://…)
:::en
English body.
```

## 게임 추가·변경
`_src/games.mjs`의 `GAMES`에 한 덩어리. 그림은 줄여서 `img/<게임id>/`에 (webp, 배너 1600px·세로 그림 800px·아이콘 256px).
- 출시하면 `status: 'live'`, `store:`에 Google Play 주소
- 디스코드 초대 링크가 생기면 `DISCORD`에 넣기

## 그대로 둘 것
`taptapworld/privacy.html`(플레이 콘솔에 등록), `app-ads.txt`(AdMob), `CNAME`, `.nojekyll`, 홈의 google-site-verification 태그(빌드가 넣음)
