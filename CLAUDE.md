# Packit 작업 지침 (새 채팅·프로젝트 이어받기용)

> 새 채팅에서 이 파일을 먼저 읽고 시작한다. 최종 갱신 2026-12-02 16시.
> 다음 할 일은 §7 맨 아래에 있다.

## 1. 대화 규칙
- 항상 **한국어**로 답한다.
- 빈칸·미정은 임의로 채우지 말고 결정권자 **수빈**에게 묻는다. 작업 시작 전 **완료 기준**을 수빈과 먼저 정한다.
- **결정 기록**: 수빈이 정하면 바로 문서(아래 §4)에 반영하고 한 줄로 알린다. 제안은 수빈이 고르기 전까지 확정이 아니다. 확정과 다른 말이 나오면 "이전 A → B로 바꿀까요?"라고 확인하고, 이전 결정은 폐기로 옮겨 이유를 적는다.
- **중간 점검**(큰 단계 시작 전 / 방향이 바뀔 때 / 대화 10번마다): 완료 기준 · 확정 사항 충돌 · 범위 변화를 3줄로.
- 대화가 길어지면 이 파일 기준으로 새 채팅을 제안한다.
- 수빈은 레퍼런스를 **통째로 따라가지 않고 섹션별로 벤치마킹**하길 원한다.

## 2. 디자인 제안 규칙 (Packit 전용)
- 모든 디자인 제안에 출처 **네 칸**을 보여 준다. 비면 "못 찾음 + 이유". 국내 디자인 시스템을 화면으로 확인하지 못하고 기억으로 적을 때는 그렇다고 밝힌다.
  1. MCP (21st · Layro) — 21st `search`(무료 메타데이터), Layro `search_components`
  2. 수빈 레퍼런스 (`docs/references/`, 피그마 「벤치마킹」 페이지)
  3. Dribbble + Mobbin — **데스크톱 앱 내장 브라우저**(Claude_Browser 도구)로 연다. Mobbin은 로그인되어 있다. 검색 주소 `https://mobbin.com/search/apps/ios?content_type=screens&q=<검색어>` 후 5초 기다리고 캡처. **Mobbin MCP는 유료 플랜이 필요해 쓰지 못한다.** Dribbble은 `https://dribbble.com/search/<검색어>`.
  4. 국내 디자인 시스템 (토스·당근·29CM·올리브영 등)
  5. (12/2 추가) 핀터레스트 · 비핸스 — 내장 브라우저로 연다. `https://www.pinterest.com/search/pins/?q=<검색어>`, `https://www.behance.net/search/projects?search=<검색어>`
- **UX 관점 근거**를 대고, 필요하면 반박한다. 시안은 URL 파라미터(`?xx=a|b|c`)로 만들고, 비교 보드 이미지(퍼펫티어 캡처)를 보낸다.
- 순서: 인터뷰 → 레퍼런스 → 시안 → 수빈 선택 → 확정(시안 코드 삭제) → 빌드 → 아티팩트 배포 → 커밋 → 문서.
- 레이아웃 값은 모두 짝수, 그림자 ≤ 0.08, 브랜드 색 미정, 사용자 흐름 밖 기능은 추가하지 않는다.
- **앱 공통 규칙(12/2 확정)**
  - 상단 오른쪽 MY = 아바타 44 + 아래 흰 포인트 알약(`PointBadge`). 홈·캐리어·탐색에 같은 자리.
  - 거르기 칩 = 회색 채움 #EDEDEB, 테두리 없음, 고르면 검정. 검색은 칩 줄 맨 앞 돋보기 칩.
  - 누끼 상품 그리드 = 카드 배경 없이 누끼 + 옅은 바닥 그림자(0.08, §5.4 예외).
  - 뒤로 버튼 = **사진 위에 뜰 때만 흰 동그라미**, 일반 바탕에서는 화살표만(`BackButton circle`은 지도 매장 상세·아티클 커버 두 곳만).

## 3. 보안·제약
- 21st API 키는 `~/.21st_token`에만 둔다. 출력 금지.
- 수빈 이메일은 커밋에만 쓴다. Higgsfield 생성 금지. 로그인·비밀번호는 수빈이 직접 입력한다. 캐릭터 IP 사진으로 스티커를 만들지 않는다.
- 샘플 사진이 필요하면 Unsplash 무료 사진만: WebSearch(allowed_domains unsplash.com)로 사진 페이지를 찾고 → 그 결과 링크를 WebFetch해 `images.unsplash.com/photo-…` 주소를 얻고 → `curl "https://images.unsplash.com/photo-<id>?fm=jpg&q=70&w=804&h=1000&fit=crop"`로 받는다. 받은 사진은 내용이 글과 맞는지 눈으로 확인한다.

## 4. 기준 문서·배포
- 아트 디렉션: `docs/ART_DIRECTION.md` (§9.1 캐리어, §9.2 홈 2차, §9.3 탐색, §15 변경 이력)
- 진행 기록 총정리: `docs/PROGRESS.md`
- 진행표: Claude Doc 「Packit 화면 정리 제안 — 최종 확인용」 https://claude.ai/artifact/K3nMnsidUJymVkrSQhdhMt
- 구글 드라이브: Packit 폴더 › 「최신 정리 (2026-12-02)」에 00 총정리 · 01 이 지침 · 02 아트 디렉션 · 03 진행표 (구글 문서 편집 연결이 없어 고칠 때는 새 파일로 올림)
- 프로토타입 아티팩트: https://claude.ai/artifact/8x3RJEb4P39UmfsQE6FtLY (patch 모드로 올리고 이전 해시 파일 삭제, bgdata는 올리지 않음)
- Vercel: https://packit-prototype.vercel.app — `main`에 푸시하면 자동 배포. **탭 하나가 다 끝났을 때만 main에 합친다**(작업은 탭별 브랜치: carrier-tab, home-tab 완료 / explore-tab 진행 중).
- 커밋 메시지는 한국어, 끝에 `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## 5. 기술 메모
- Vite + React 19 + TS + Tailwind v4 + motion/react + three + matter-js + @imgly/background-removal 1.4.5.
- 정리: `npx prettier --single-quote --no-semi --print-width 320 --write` → `npx tsc -b` → `npm run build`.
- 개발 서버: `cd /home/claude/packit && npx vite --port 5174 --strictPort` (백그라운드). 자주 꺼지니 캡처 전 확인.
- 화면 캡처: puppeteer-core + `/usr/bin/google-chrome`, 플래그 `--use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist`, 뷰포트 402×874 @2x. 개발 서버에서 `window.__pk`로 상태 조작(`setAuthed(true)`, `setTab('magazine')`, `open({type:'find',id:'f1'})` 등). 보드 글꼴: `/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc`.
- 누끼 모델(`public/bgdata`)은 git 제외, `scripts/fetch-bgdata.mjs`로 받는다. Vercel·localhost에서만 동작.
- 센서 권한은 로그인 버튼에서 `askMotionOnce()`로 한 번만 묻는다.

## 6. 진행 상황
- ✅ 캐리어 탭 완료(12/2, main 배포): 목록 3D 카드 · 꾸미기(겉면 스티커) · 스티커 보관함(트레이) · 사진 스티커 · 버리기 · 내부(둥둥 + 탭 평가 · 이유 칩 · 접힌 메모) · 내부 목록(분석 리스트 행, 탭 없음, 미평가 맨 위).
- ✅ 홈 탭 2차 완료(12/2, main 배포): MY 아바타 + 포인트 알약 · 돋보기 칩 + 회색 카테고리 칩 · '우선순위 다시 고르기'는 정렬 메뉴 안 · 그리드는 누끼 + 바닥 그림자(리스트는 그대로). 아바타 사진/이니셜은 미정(지금 이니셜).
- ◆ 탐색 탭 진행 중(explore-tab 브랜치, main 미합침)
  - 고침(커밋됨): ① 매거진 홈 MY·포인트 ② 커버 넘김 점을 제목 아래 왼쪽으로 ⑥⑧ 사진 없던 발견 f1·내 포스트 m1·m2에 Unsplash 사진(→ 매거진 홈 카드 짝수가 돼 ⑤도 풀림) ⑦ 뒤로 버튼 규칙.
  - **시안 코드가 남아 있음(커밋됨, 미확정)**: `ui.tsx`의 `SectionHead` `?sh=a|b`(A 큰 제목·선 없음 / B 선만 뺌), `Magazine2.tsx`의 `FindCard` `?fc=b|c`(B 홈과 같은 순서 / C 맨 위 '장소 · 작성자'). 추천은 3-A · 4-C였으나 수빈이 고르지 않음 → 아래 흐름 점검 때 다시 판단하고 확정 후 시안 코드 삭제.
  - 남은 점검 항목: ③ 섹션 제목 모양 ④ 카드 글자 순서 ⑨ 프로필 '내 포인트' 버튼(추천: 그대로) ⑩ 글쓰기 올리기 버튼 이름 '글쓰기' → '올리기' ⑪ 글쓰기 도구 막대 테두리 → 그림자. 발견 f2~f10은 아직 회색 그림(팁·코스 탭, 프로필에서 보임).
- 미뤄 둔 것: 아이콘·스티커 팩·3D 캐리어 디테일은 「디자인 깎기」 단계에서. 브랜드 색 미정.

## 7. 최종 목표 (2026-12-02 수빈 확정, 순서대로)
1. 홈 탭 한 번 더 수정 — ✅
2. 탐색 탭 최종 확인 — ◆ 진행 중
3. 지도 탭 최종 확인
4. 하단 내비게이션 탭 · 아이콘 디자인 통일 + 「디자인 깎기」 범위까지 완료
5. 피그마에 모바일 화면 · 컴포넌트 · 디자인 시스템 정리
6. 웹/태블릿 화면 제작

### 탐색 탭 진행 방식 (12/2 수빈 요청: "사용자 흐름에 따라 페이지별·섹션별로 네 칸 레퍼런스를 찾고 UX 관점으로 수정")

| 흐름 | 페이지 | 섹션 |
|---|---|---|
| ① 탭 들어옴 | 매거진 홈 | 위쪽(탭 + MY) · 커버 스토리 · 섹션 제목 · 발견 카드 그리드 |
| ② 카드 누름 | 작성글 상세 | 머리 · 작성자 줄(팔로잉) · 사진 · 제목·본문 · 정보 카드(지도·위치·카테고리·가격) · 아래 고정 바(좋아요·댓글·공유·내 여행에 저장) |
| ③ + 누름 | 글 작성 | 머리(취소·올리기) · 사진 · 제목 · 위치·카테고리·가격 줄 · 본문 · 도구 막대 |
| ④ 작성자 누름 | 여행자 프로필 | 머리 · 프로필 정보(아바타·이름·소개·숫자 3개) · 포인트 버튼 · 포스트 내역 |

**제안한 완료 기준(수빈 확인 필요)**: 한 페이지씩 → 섹션마다 출처 네 칸 + UX 판단(유지/고침 + 이유)을 표 하나로 → 고칠 섹션만 시안 → 수빈 선택 → 확정. 흐름 순서 ①→④. 확인: 짝수·44·그림자 0.08·§2 앱 공통 규칙. 네 페이지가 끝나면 빌드 → 아티팩트 → 커밋 → 문서 → main 합쳐 Vercel 배포.

**결정(12/2 2차)**: 아티클 화면은 보류(앱 완성 뒤). 위쪽 탭 'ALL' → '전체'(고침). 흐름 순서 ①홈 → ②상세 → ③글 작성 → ④프로필. 흐름 UX·뎁스 분석 먼저, 출처는 Mobbin · Dribbble · 국내 디자인 시스템 · MCP + 핀터레스트 · 비핸스 + 수빈 레퍼런스.

**다음 할 일**: 매거진 흐름 4단계 UX·뎁스 분석 → ① 매거진 홈부터 섹션별 벤치마킹 표(출처 여섯 갈래).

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
  - `Magazine2.tsx` 매거진 홈, 작성글(FindDetail2), 사용자 프로필(Profile2), 글쓰기(Write2) · `Editorial2.tsx` 커버 아티클·연재
  - `Map2.tsx` 지도, 매장 상세
  - `Carry2.tsx` 캐리어 리스트·꾸미기, `CarryInside.tsx` 내부(물리·평가 카드·목록), `StickerBin.tsx` 스티커 보관함·사진 스티커, `StickerPack.tsx` 트레이·팩
- `src/screens/Login.tsx`, `CreateTrip.tsx` — 1단계(로그인·여행 생성 3단계), 시안2 반영됨
- `src/screens/*` 나머지 — 이전 디자인. `Finds.tsx`의 `RichEditor / FormatPanel / PlaceSheet`는 v2에서 재사용 중. 커버 아티클(StoryArticle)·포인트(Benefits)는 아직 예전 디자인.
- `src/App.tsx` — 탭/오버레이 라우팅(오버레이 타입은 store.tsx의 `Overlay`)
- `src/lib/data.ts` — 샘플 데이터(상품 CATALOG, 여행 SEED_TRIPS, 발견 SEED_FINDS, 매장 STORES)
- `src/assets/` — 피그마 원본에서 받은 이미지(2x). `products/`(배경 없는 PNG), `photos/`, `onb/`

## 12. 피그마에서 이미지 받기

Figma MCP `download_assets`(raw 이미지 URL) → `curl`로 받기 → 2배 크기·짝수로 잘라 `src/assets/`에 저장. URL은 단기 유효.
