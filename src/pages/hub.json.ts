/**
 * hub.json — 「아롱별 교실」 허브가 빌드할 때 읽어 가는 목록 (수업 게임 탐험소용)
 *
 * 넣는 곳: 게임 사이트 저장소(arongstar/arongstar-game-site)의  src/pages/hub.json.ts  (이 파일 그대로)
 * 결과 주소: https://arongstar.github.io/arongstar-game-site/hub.json
 *
 * 단원(src/content/units)과 게임(src/content/games)을 그대로 읽으므로,
 * 단원·게임을 새로 올리면 이 파일은 손대지 않아도 허브에 자동으로 들어갑니다.
 * 학생 기록·개인정보는 넣지 않습니다.
 */
import type { APIRoute } from 'astro';
import { SITE } from '../site.config';
import { allUnits, gamesOf } from '../lib/content';
import { url } from '../lib/url';

export const prerender = true;

// 홈 화면에 따로 걸려 있는 특별 게임 (src/pages/index.astro 의 배너와 같은 내용)
// 홈 배너 문구를 바꾸면 여기도 같이 바꿔 주세요.
const SPECIALS = [
  {
    id: 'math-dungeon',
    path: '/math-dungeon/',
    title: '수학 던전 런 — 6학년 1학기 분수의 나눗셈',
    description: '오늘 배운 차시(1~5차시)를 고르면 던전이 열려요. 수 카드로 식을 만들고, 개념 조커를 모으고, 보스의 틀린 풀이를 찾아요.',
    emoji: '🏰',
    subject: '수학',
    grade: 6,
    semester: 1,
    unit: 1,
    standards: ['6수01-10', '6수01-11'],
    button: '던전 입장',
  },
  {
    id: 'rpg',
    path: '/rpg/',
    title: '영어 RPG — Lingo Island 대모험',
    description: '내 캐릭터로 섬을 여행하며 Lesson 1~12 를 공부해요. 퀘스트 · 낱말 요정 · 지역 대장 도전!',
    emoji: '🏝️',
    subject: '영어',
    grade: 6,
    standards: [] as string[],
    button: '모험 시작',
  },
];

export const GET: APIRoute = async ({ site }) => {
  // 배포할 때 SITE_URL 이 채워짐. 로컬 빌드에서는 실제 주소를 기본값으로 쓴다.
  const origin = site ?? new URL('https://arongstar.github.io');
  const abs = (path: string) => new URL(url(path), origin).href;

  const specials = SPECIALS.map(({ path, button, ...s }) => ({
    ...s,
    type: 'game' as const,
    url: abs(path),
    links: [{ label: button, url: abs(path) }],
  }));

  const units = await Promise.all(
    (await allUnits()).map(async (u) => {
      const d = u.data;
      const page = abs(`/u/${u.id}/`);
      return {
        id: u.id,
        type: 'game' as const,
        title: d.title,
        description: d.story,
        url: page,
        emoji: d.emoji,
        subject: d.subject,
        grade: d.grade,
        semester: d.semester,
        unit: d.unitNo,
        standards: d.standards.map((s) => s.code),
        gameCount: (await gamesOf(u.id)).length,
        tags: [d.domain],
        links: [
          { label: '단원 열기', url: page },
          { label: '선생님용', url: abs(`/teacher/${u.id}/`) },
        ],
      };
    }),
  );

  const feed = {
    version: 1,
    site: { id: 'games', title: SITE.title, url: abs('/') },
    items: [...specials, ...units],
  };

  return new Response(JSON.stringify(feed, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
