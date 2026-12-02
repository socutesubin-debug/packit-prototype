# Packit 작업 지침 (새 채팅 이어받기용)

> 새 채팅에서 이 파일을 먼저 읽고 시작한다. 최종 갱신 2026-12-02.

## 1. 대화 규칙
- 항상 **한국어**로 답한다.
- 빈칸·미정은 임의로 채우지 말고 결정권자 **수빈**에게 묻는다. 작업 시작 전 **완료 기준**을 수빈과 먼저 정한다.
- **결정 기록**: 수빈이 정하면 바로 문서(아래 §4)에 반영하고 한 줄로 알린다. 제안은 수빈이 고르기 전까지 확정이 아니다. 확정과 다른 말이 나오면 "이전 A → B로 바꿀까요?"라고 확인하고, 이전 결정은 폐기로 옮겨 이유를 적는다.
- **중간 점검**(큰 단계 시작 전 / 방향이 바뀔 때 / 대화 10번마다): 완료 기준 · 확정 사항 충돌 · 범위 변화를 3줄로.
- 대화가 길어지면 이 파일 기준으로 새 채팅을 제안한다.

## 2. 디자인 제안 규칙 (Packit 전용)
- 모든 디자인 제안에 출처 **네 칸**을 보여 준다. 비면 "못 찾음 + 이유".
  1. MCP (21st · Layro)
  2. 수빈 레퍼런스 (`docs/references/`, 피그마 「벤치마킹」 페이지)
  3. Dribbble + Mobbin — **데스크톱 앱 내장 브라우저**(Claude_Browser 도구)로 연다. Mobbin은 로그인되어 있다.
  4. 국내 디자인 시스템
- **UX 관점 근거**를 대고, 필요하면 반박한다.
- 순서: 인터뷰 → 레퍼런스 → 시안 → 수빈 선택 → 확정(시안 코드 삭제) → 빌드 → 배포 → 커밋 → 문서.
- 레이아웃 값은 모두 짝수, 그림자 ≤ 0.08, 브랜드 색 미정, 사용자 흐름 밖 기능은 추가하지 않는다.

## 3. 보안·제약
- 21st API 키는 `~/.21st_token`에만 둔다. 출력 금지.
- 수빈 이메일은 커밋에만 쓴다. Higgsfield 생성 금지. 로그인·비밀번호는 수빈이 직접 입력한다. 캐릭터 IP 사진으로 스티커를 만들지 않는다.

## 4. 기준 문서·배포
- 아트 디렉션: `docs/ART_DIRECTION.md` (§9.1 화면별 결정, §15 변경 이력)
- 진행표: Claude Doc 「Packit 화면 정리 제안 — 최종 확인용」 https://claude.ai/artifact/K3nMnsidUJymVkrSQhdhMt
- 프로토타입 아티팩트: https://claude.ai/artifact/8x3RJEb4P39UmfsQE6FtLY (patch 모드로 올리고 이전 해시 파일 삭제, bgdata는 올리지 않음)
- Vercel: https://packit-prototype.vercel.app — `main`에 푸시하면 자동 배포. 탭 하나를 끝낼 때만 main에 합친다(작업은 탭별 브랜치).
- 커밋 메시지는 한국어, 끝에 `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## 5. 기술 메모
- Vite + React 19 + TS + Tailwind v4 + motion/react + three + matter-js + @imgly/background-removal 1.4.5.
- 정리: `npx prettier --single-quote --no-semi --print-width 320 --write` → `npx tsc -b` → `npm run build`.
- 누끼 모델(`public/bgdata`)은 git 제외, `scripts/fetch-bgdata.mjs`로 받는다. Vercel·localhost에서만 동작.
- 센서 권한은 로그인 버튼에서 `askMotionOnce()`로 한 번만 묻는다.

## 6. 진행 상황
- ✅ 캐리어 탭 완료(2026-12-02, main 배포): 목록 3D 카드 · 꾸미기(겉면 스티커) · 스티커 보관함(트레이) · 사진 스티커 · 버리기 · 내부(둥둥 + 탭 평가 · 이유 칩 · 접힌 메모) · 내부 목록(분석 리스트 행, 탭 없음, 미평가 맨 위).
- ✅ 홈 탭 2차 완료(2026-12-02, main 배포): MY 아바타 44 + 아래 포인트 알약 · 돋보기 칩을 카테고리 줄 맨 앞(회색 칩) · 다시 고르기는 정렬 메뉴 안 · 그리드는 카드 배경 없이 누끼 + 바닥 그림자(리스트는 그대로). 아바타 사진/이니셜은 미정(지금 이니셜).
- 미뤄 둔 것: 아이콘·스티커 팩·3D 캐리어 디테일은 「디자인 깎기」 단계에서.

## 7. 최종 목표 (2026-12-02 수빈 확정, 순서대로)
1. 홈 탭 한 번 더 수정
2. 탐색 탭 최종 확인
3. 지도 탭 최종 확인
4. 하단 내비게이션 탭 · 아이콘 디자인 통일 + 「디자인 깎기」 범위까지 완료
5. 피그마에 모바일 화면 · 컴포넌트 · 디자인 시스템 정리
6. 웹/태블릿 화면 제작

**다음 할 일**: 2번 탐색 탭 — 수빈과 완료 기준부터 정한다.

## 8. 실행

```bash
npm install
npm run dev        # http://localhost:5173/#app
npm run build      # dist/ — 정적 파일
npx tsc -b         # 타입 체크
```

로그인 화면 오른쪽 위 '둘러보기' → 샘플 도쿄여행(상품 4개)으로 바로 들어감.

## 9. 스택

Vite + React 19 + TypeScript + Tailwind v4 + motion/react + lucide-react. 상태는 `src/lib/store.tsx`의 React context 하나(`useApp()`).

## 10. 디자인 원칙 (꼭 지킬 것)

**기준 문서: `docs/ART_DIRECTION.md` (아트 디렉션 2판).** 범위·색·그림자·글꼴·이미지·인터랙션·QA 기준은 이 문서를 따른다. 아래는 요약.


- **피그마가 기준**: 파일 `HisWDC0eBBJVwZR3g2oPAz`, 페이지 `시안2`(node `480:2997`). 화면 프레임 402×874.
- **모든 레이아웃 값은 짝수**. 크기·간격·여백·줄 높이·글자 크기 모두. 피그마에 홀수가 있으면 가장 가까운 짝수로 바꾼다(예 92×75 → 92×76, 13px → 14px).
- 글꼴 Noto Sans KR(`.pk` 클래스), 자간 -3%. 타입 스케일은 `src/index.css`의 `t-h1 / t-h2 / t-h3 / t-title / t-body-l / t-body-m / t-label / t-cap / t-cap2 / t-price-l` 유틸리티(줄 높이 짝수 px 고정).
- 색 토큰은 `src/v2/ui.tsx`의 `C` 객체 = 아트 디렉션 §5 (bg #FAFAFA, ink #111, btn #24222D, sub #666661, ter #737370, gray #6B6B70, field border #949490, brand(임시 · 브랜드 색 미정) #8682F2 / brandStrong #5B55D6, 영업중 #1A7F37, 하트 #F2B5CA + 테두리 #E05A8A). 대비 4.5:1(글자) · 3:1(아이콘·필수 경계)을 넘는 값만 쓴다. 새 색이 필요하면 대비를 계산해 문서에 먼저 추가한다.
- 버튼 높이: 주요 48 · 보조 44 · 아이콘 44 · 칩 36(누르는 영역은 `.hit`로 44). 글자 링크도 `.hit`로 위아래 44.
- 움직임: `MOTION` 토큰(150/250/350ms + 곡선). spring은 스와이프·캐리어 담기 같은 작은 기쁨에만.
- 그림자는 떠 있는 요소(네비·FAB·시트·지도 카드·스와이프 카드)에만, 불투명도 0.08 이하. 콘텐츠 카드에는 넣지 않는다.
- 모바일 우선(최대 폭 480). 웹·태블릿 화면은 앱 화면 완성 후 이 화면을 기준으로 만든다(다음 작업).

## 11. 구조

- `src/v2/` — 피그마 시안2 기준 현재 화면
  - `ui.tsx` 공용 컴포넌트(BottomNav2, Sheet2, PillButton, Price, ProductImg, Chip2 …)
  - `Home2.tsx` 홈(빈 화면/그리드/리스트), 저장 시트, 스크린샷 분석, 스와이프 우선순위
  - `Product2.tsx` 제품 상세 + 현지어 카드
  - `Magazine2.tsx` 매거진 홈, 작성글, 사용자 프로필, 글쓰기
  - `Map2.tsx` 지도, 매장 상세
  - `Carry2.tsx` 캐리어 리스트·꾸미기, `CarryInside.tsx` 내부(물리·평가 카드·목록), `StickerBin.tsx` 스티커 보관함·사진 스티커, `StickerPack.tsx` 트레이·팩
- `src/screens/Login.tsx`, `CreateTrip.tsx` — 1단계(로그인·여행 생성 3단계), 시안2 반영됨
- `src/screens/*` 나머지 — 이전 디자인. `Finds.tsx`의 `RichEditor / FormatPanel / PlaceSheet`는 v2에서 재사용 중. 커버 아티클(StoryArticle)·포인트(Benefits)는 아직 예전 디자인.
- `src/App.tsx` — 탭/오버레이 라우팅(오버레이 타입은 store.tsx의 `Overlay`)
- `src/lib/data.ts` — 샘플 데이터(상품 CATALOG, 여행 SEED_TRIPS, 발견 SEED_FINDS, 매장 STORES)
- `src/assets/` — 피그마 원본에서 받은 이미지(2x). `products/`(배경 없는 PNG), `photos/`, `onb/`

## 12. 피그마에서 이미지 받기

Figma MCP `download_assets`(raw 이미지 URL) → `curl`로 받기 → 2배 크기·짝수로 잘라 `src/assets/`에 저장. URL은 단기 유효.
