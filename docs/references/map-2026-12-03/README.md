# 지도 탭 레퍼런스 (2026-12-03)

## ① 위쪽 (위치 · 검색 · 거르기 칩) — `top/`
보드: `/mnt/project-files/map-tab/m1-top-refboard.jpg`, 시안: `m1-top-drafts.jpg`

| 출처 | 파일 | 링크 | 고른 이유 |
|---|---|---|---|
| Mobbin | mb-airbnb.jpg | https://mobbin.com/screens/a0b46571-859a-4e22-814d-bb147ad2c10e | 많이 쓰는 여행 앱. 지도 위에는 '지도 검색' 알약 하나만 |
| Mobbin | mb-wolt.jpg | https://mobbin.com/screens/ab3f783b-8b75-460b-9b6c-da385ff1b4e0 | 같은 문제(가게 지도). 위쪽은 뒤로 + 작은 동그라미 버튼만 |
| Mobbin | mb-mindtrip.jpg | https://mobbin.com/screens/915b8b44-9102-408d-af2a-60266072067c | 여행 앱. 검색창 한 줄 + 오른쪽 거르기 |
| Mobbin | mb-doordash.jpg | https://mobbin.com/screens/510bb65b-ddc8-4690-a482-2d442aa25dbf | 커머스. 뒤로 + 검색창 한 줄 |
| Dribbble | dr-kopiku-map.jpg | https://dribbble.com/shots/27093067-Kopiku-Store-Location-Map-Mobile-App-UI | 같은 문제(매장 지도). 위쪽 거의 비움 |
| Dribbble | dr-storeloc-dark.jpg | https://dribbble.com/shots/24368546-Store-locations-map-app-mobile-ui | 같은 문제. 검색창 한 줄 |
| 핀터레스트 | pin-mapview-search.jpg | https://kr.pinterest.com/pin/404479610298816994/ | 지도 위 검색창 한 줄 + 아래 카드 |
| 핀터레스트 | pin-realestate-chips.jpg | https://kr.pinterest.com/pin/930204498056100845/ | 칩 한 줄 + 오른쪽 거르기 아이콘 |
| MCP 21st | 21st-filter-chip.jpg | https://21st.dev/@alexander-rukin/components/chip | 작은 칩 한 줄 |
| MCP 21st | 21st-expanding-search.jpg | https://21st.dev/@emiralbayrak038/components/expanding-search-bar | 돋보기가 검색창으로 커짐(지금 지도 검색과 같음) |
| 국내 DS | — | https://oh-my-design.kr/design-systems/dabang · /kakaot · /triple | 다방 지도 검색 42 알약, 카카오T '지도가 곧 제품', 트리플 칩 13/500 회색 채움 |

못 찾음: Layro(지도 컴포넌트는 점 지도 하나), Behance('store map app ui', 'map app pin marker' 두 번 모두 빗나감).
검색어: Mobbin 'map filter chips', 'map search bar', 'google maps', 'store locator', 'nearby map pins'.

## ② 지도 표시(매장 아이콘 · 발견 깃발) — `markers/`

보드: `/mnt/project-files/map-tab/m2-markers-refboard.jpg`, 시안 `m2-markers-drafts.jpg` (`?mp=now|a|b|c`).

| 칸 | 레퍼런스 | 링크 | 고른 이유 |
|---|---|---|---|
| Mobbin | OpenTable 지도 | https://mobbin.com/screens/0e16b7f7-e24e-48c4-87ce-afab5ba1f9cf | 같은 문제: 작은 아이콘 핀 + 가게 이름, 고르면 말풍선 |
| Mobbin | Airbnb 근처 장소 | (Mobbin 검색 'nearby stores map' 2번째) | 많이 쓰는 앱: 안 고른 핀은 작게, 고른 핀은 큰 검정 + 하트 — Packit과 같은 구조 |
| Mobbin | Klook 지도 | (Mobbin 검색 'map with photo pins' 3번째) | 같은 업종(여행, 도쿄): 사진을 넣은 핀 + 아래 카드 |
| Mobbin | Glovo 핀 | https://mobbin.com/screens/ef91407d-ba53-42fe-acd9-a4d90d25b96d | 물방울 핀 안 아이콘 |
| Mobbin | Cash App 매장 찾기 | (Mobbin 검색 'nearby stores map' 5번째) | 매장 로고 동그라미 + 겹치면 숫자 묶음 |
| Dribbble | strangehelix Map Pin Component | https://dribbble.com/shots/27075099 | 핀 상태 5가지(점·숫자·로고·아이콘·사진) |
| Dribbble | Social Discovery Location App | https://dribbble.com/shots/27848682 | 사람 글은 얼굴 동그라미 핀 — 발견 깃발과 같은 문제 |
| 핀터레스트 | A beautiful map of places to go | https://kr.pinterest.com/pin/838021443206580756/ | Packit 'PLAY' 콘셉트: 사진·로고를 스티커처럼 |
| 핀터레스트 | AllTrails 지도 | https://kr.pinterest.com/pin/1069464242781853240/ | 멀면 점, 가까우면 사진 핀 |
| 국내 | 직방 · 카카오T · 트리플 DESIGN.md | oh-my-design.kr/design-systems/zigbang · kakaot · triple | 핀 크기 고정 + 옅은 그림자 / 고른 표시만 강조 / 핀 누르면 카드 |
| MCP | 21st mapcn MarkerLabel · wensity Marker | https://21st.dev/@mapcn/components/mapcn-marker-label · https://21st.dev/@wensity/components/marker | 핀 + 이름표, 상태별 핀 |
| 못 찾음 | Layro(지도 핀 없음), 비핸스('map marker app', 'travel map pin ui'), 다방(핀 기록 없음) | | |

## ③ 아래 매장 카드 — `cards/`

보드: `/mnt/project-files/map-tab/m3-card-refboard.jpg`, 시안 `m3-card-drafts.jpg` (`?mc=now|a|b|c`).

| 칸 | 레퍼런스 | 링크 | 고른 이유 |
|---|---|---|---|
| Mobbin | Wolt 지도 카드 | https://mobbin.com/screens/ab3f783b-8b75-460b-9b6c-da385ff1b4e0 | 같은 문제: 작은 가로 카드 + 다음 카드 살짝 |
| Mobbin | Klook 지도 | (②와 같음) | 같은 업종(여행, 도쿄): 가로 카드 + 오른쪽 길찾기 |
| Mobbin | Airbnb 매장 목록 | https://mobbin.com/screens/69ae862c-b11e-4c9c-94ce-d645ca8ccc0a | 사진 + 이름·종류·주소 줄 |
| Mobbin | Airbnb 큰 카드 | https://mobbin.com/screens/538cf0e6-0926-489b-bfd9-c8669cf2bf29 | 반대 사례: 큰 사진 카드가 지도를 가림 |
| Dribbble | Location Card UI | https://dribbble.com/shots/27389166 | 이름 + 주소 + 거리 + 동그라미 버튼 |
| Dribbble | Trip Planner Map | https://dribbble.com/shots/27734500 | 지도 넓게, 카드 아래 |
| 핀터레스트 | 지도 + 가로 카드 | https://kr.pinterest.com/pin/526499012706570193/ | 사진 72 + 글 3줄 가로 카드 |
| 핀터레스트 | corner | https://kr.pinterest.com/pin/89649848826407129/ | 반대 사례: 사진이 주인공일 때 큰 카드 |
| 국내 | 카카오T · 당근 · 트리플 · 직방 DESIGN.md | oh-my-design.kr/design-systems/kakaot · karrot · triple · zigbang | 지도가 주인공 / 1:1 사진 + 두 줄 / 옆으로 넘김 / 폭 고정 |
| MCP | 21st Map Placeholder · Place Card | https://21st.dev/@aadixc0de/components/map-placeholder · https://21st.dev/@shadcnspace/components/card-23 | 장소 카드 + 길찾기 |
| 못 찾음 | Layro('map marker pin', 'location card'), 비핸스 | | |
