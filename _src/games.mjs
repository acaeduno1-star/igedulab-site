// 게임 목록. 새 게임 = 아래에 한 덩어리 추가 → `node _src/build.mjs`
// status: 'live'(출시) | 'soon'(출시 준비 중) | 'dev'(개발 중)
export const GAMES = [
  {
    id: 'qed',
    status: 'dev',
    name: { ko: 'QED: 끝의 증명', en: 'QED: Proof of the End' },
    genre: { ko: '수학 카드 RPG', en: 'Math card RPG' },
    platform: { ko: '모바일 (Android 먼저 예정)', en: 'Mobile (Android first)' },
    icon: '/img/qed/icon.webp',
    banner: '/img/qed/banner.webp',
    keyArt: '/img/qed/key-art.webp',
    short: {
      ko: '숫자 카드로 식을 세워, 0이 사라진 세계를 되돌리는 수학 카드 RPG.',
      en: 'A math card RPG — build equations from number cards to bring zero back to a world that lost it.',
    },
    long: {
      ko: [
        '어느 날 세계에서 0이 사라지자, 끝나야 할 것들이 끝나지 않고 숫자가 끝없이 불어나기 시작했다.',
        '지휘관이 되어 수학 학파의 동료들과 함께, 숫자 카드로 식을 만들어 불어나는 적을 정확히 0으로 되돌리자. 원정은 매번 길이 달라지는 덱빌딩 로그라이크, 마을을 지키는 방어전은 동료를 세워 막는 디펜스.',
        '소수·제곱·로그·극한 같은 수학 개념이 동료와 규칙이 되어, 이야기를 따라가며 자연스럽게 다시 만나게 된다. 수채화풍 그림으로 그린 여섯 학파와 사라진 0의 비밀.',
      ],
      en: [
        'One day zero vanished from the world, and nothing that should end could end — numbers began to grow without limit.',
        'As the commander, gather companions from six schools of mathematics and build equations from number cards to bring swelling enemies back to exactly zero. Expeditions are deck-building roguelikes where the path changes every run; the battles to protect your town are defense stages where you place companions to hold the line.',
        'Primes, squares, logarithms and limits become companions and rules, and you meet them again naturally as the story unfolds. Six schools painted in watercolor, and the secret of the missing zero.',
      ],
    },
    shots: [],
    privacy: null,
    store: null,
  },
  {
    id: 'taptapworld',
    status: 'soon',
    name: { ko: '탭탭월드', en: 'Tap Tap World' },
    genre: { ko: '원탭 미니게임 놀이공원', en: 'One-tap mini-game theme park' },
    platform: { ko: 'Android', en: 'Android' },
    icon: '/img/icon.png',
    banner: { ko: '/img/feature-ko.png', en: '/img/feature-en.png' },
    short: {
      ko: '탭 하나로 즐기는 놀이공원. 미니게임 7개를 골라 타고, 레벨을 올려 새 놀이기구를 열어요.',
      en: 'A theme park you play with one tap. Pick from seven mini-game rides and level up to open new ones.',
    },
    long: {
      ko: [
        '손가락 하나로 모든 놀이기구를 타는 놀이공원입니다. 탑 쌓기, 색 맞추기, 풍선 그네, 펭귄 미끄럼, 케이크 초 꽂기, 행성 점프, 리듬 정원까지 미니게임 7개가 놀이기구로 들어 있습니다.',
        '게임에서 모은 것이 공원 지도를 바꾸고, 컬렉션 박물관과 이야기 카드, 공원 꾸미기로 오래 즐길 수 있습니다. 업데이트마다 새 놀이기구가 늘어납니다.',
      ],
      en: [
        'A theme park where every ride takes just one finger. Seven mini-games — tower stacking, color matching, balloon swinging, penguin sliding, candle tossing, planet hopping and a rhythm garden — each one a ride.',
        'What you collect changes the park map, with a collection museum, story cards and park decorating to enjoy for a long time. New rides arrive with updates.',
      ],
    },
    shots: {
      ko: ['/img/ko-1-map.jpg', '/img/ko-2-item.jpg', '/img/ko-7-haneultop.jpg', '/img/ko-8-bloombeat.jpg'],
      en: ['/img/en-1-map.jpg', '/img/en-2-item.jpg', '/img/en-7-haneultop.jpg', '/img/en-8-bloombeat.jpg'],
    },
    privacy: '/taptapworld/privacy.html',
    store: null, // 출시하면 'https://play.google.com/store/apps/details?id=kr.taptapworld.game' 와 status: 'live'
  },
];

// 커뮤니티: 디스코드 초대 링크 (만료 없음으로 만든 것). 비어 있으면 「준비 중」으로 표시
export const DISCORD = '';
export const EMAIL = 'acaeduno1@gmail.com';
export const COMPANY = {
  name: 'IG EduLab',
  address: '3F, G121, 25, Deongneung-ro 82-gil, Nowon-gu, Seoul 01715, Republic of Korea',
};
