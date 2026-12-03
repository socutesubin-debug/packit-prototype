# 앱 → 웹 전환 기준 레퍼런스 (2026-12-03)

수빈 질문: "앱 화면을 웹으로 바꿀 때 기준을 잘 몰라서 레퍼런스를 찾던지 기준을 제시해줘."
캡처는 수빈 컴퓨터의 Claude 앱 내장 브라우저(1280×800)로 찍음. 보드: `/mnt/project-files/figma/f13-web-ref-board.jpg`

| 파일 | 출처 칸 | 링크 | 고른 이유 |
|---|---|---|---|
| s1-material3-breakpoints.jpg | 기준 문서 | https://m3.material.io/foundations/layout/breakpoints/overview | 많이 쓰는 기준. 600/840/1200 폭에서 1단→2단, 하단 시트→메뉴, 하단 내비→레일로 바꾸는 표 |
| k4-omd-krds-breakpoints.jpg | 국내 디자인 시스템 | https://oh-my-design.kr/design-systems/krds | 국내 표준. 360/768/1024/1280, 본문 최대 1200 + 좌우 24 |
| k5-omd-triple-breakpoints.jpg | 국내 디자인 시스템 | https://oh-my-design.kr/design-systems/triple | 같은 업종(여행). 태블릿 = 일정 + 지도 2단 |
| k1-29cm-home.jpg · k2-29cm-scrolled.jpg | 국내 서비스 | https://www.29cm.co.kr/ | 같은 업종(쇼핑·매거진). 아래 탭 → 위 메뉴, MY·좋아요·장바구니 오른쪽 위, 스크롤하면 머리 한 줄 |
| k3-ohouse-home.jpg | 국내 서비스 | https://ohou.se/ | 같은 문제(쇼핑 + 사용자 글). 앱의 + 글쓰기 → 웹 오른쪽 위 '글쓰기' 버튼 |
| d1-mobbin-tripadvisor-going.jpg | Mobbin | https://mobbin.com/search/apps/web?content_type=screens&q=wishlist | 같은 문제(여행 저장). 저장 시트가 웹에서 오른쪽 패널 |
| d2-mobbin-expensify-seatgeek.jpg | Mobbin | https://mobbin.com/search/apps/web?content_type=screens&q=map%20list | 같은 문제(지도 + 목록). 목록 왼쪽 + 지도 오른쪽, 시트 → 오른쪽 패널 |
| d3-dribbble-delisas.jpg | Dribbble | https://dribbble.com/shots/26912972-Travel-Booking-Website | 같은 화면을 앱·웹 나란히. 세로로 쌓인 입력칸이 웹에서 가로 한 줄 |
| d4-dribbble-belairtrip.jpg | Dribbble | https://dribbble.com/shots/27909253-Belairtrip-Travel-Booking-Website-Mobile-App-Design | 여행 앱·웹 한 벌 |
| m1-21st-animated-sidebar.jpg | MCP 21st | https://21st.dev/@starc007/components/animated-sidebar | 폰 = 시트, 데스크톱 = 아이콘 레일로 바뀌는 메뉴 |
| m2-layro-sidebar.jpg | MCP Layro | https://layro.dev/@preetsuthar17/sidebar | 아이콘으로 접히는 왼쪽 메뉴 |
| p1-pinterest-web-rail.jpg | 핀터레스트 | https://www.pinterest.com/search/pins/?q=app%20to%20desktop%20responsive%20ui | 많이 쓰는 앱. 핀터레스트 웹 자체가 왼쪽 아이콘 레일 + 만들기(+) |
| p2-behance-search.jpg | 비핸스 | https://www.behance.net/search/projects?search=mobile%20app%20and%20website%20travel%20shopping | 앱·웹 한 벌 사례 목록 |
| s2-airbnb-list-map.jpg | 실서비스 | https://www.airbnb.co.kr/s/Tokyo/homes | 같은 업종(여행). 칩 줄은 그대로, 목록 2열 + 지도 |

못 찾음: 수빈 레퍼런스(docs/references, 피그마 벤치마킹)에 웹 화면 없음. Mobbin은 무료 계정이라 검색마다 2장만 보임(검색어 wishlist · map list).
국내 디자인 시스템 중 29CM·오늘의집·무신사·KREAM·마이리얼트립 DESIGN.md는 "데스크톱만 측정, 반응형 기준 없음"이라고 적혀 있음 → 기준은 KRDS·트리플·Material 3에서 가져옴.
