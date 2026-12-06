# 피그마 모바일 컴포넌트화 기록 (Packit 12.03)

파일: https://www.figma.com/design/OySP2BNBs0S8XbCFsfzuXe/ · 페이지 모바일(0:1) · 디자인시스템(5:5630). 웹 페이지는 손대지 않음(웹 설계 보류).

## 완료 기준 (제안, 수빈 확인 대기)
1. 탭에서 두 번 이상 나오는 부품은 모두 디자인시스템 컴포넌트 인스턴스
2. 화면과 그 안 묶음은 오토레이아웃 (사진·3D·지도 배경만 예외)
3. 수정 전·후 캡처가 앱과 똑같아 보임

## 진행 방식
- 순서: 흐름 순서(시작 → 홈 → 발견 → 지도 → 캐리어) — 12/3 수빈 확정
- 새 화면은 옛 화면 옆에 「· 컴포넌트판」으로 만들고, 확인 뒤 옛 화면은 「_이전」으로 옮김

## ① 시작 탭 (12/3)
- 새 화면: 모바일 페이지 x2400~ 줄 「시작 · 컴포넌트판 (12/3)」 5장 (로그인 · 1/3 · 2/3 · 예산 시트 · 3/3)
- 새 컴포넌트(디자인시스템 「5-1 콤포넌트 · 시작 탭」 24:878): StepHeader · SearchField · FieldLabel · BottomCTA · SheetHeader · AmountInput · SoftButton · ColorSwatch · FlapTile · SocialButton
- 기존 컴포넌트 보강: Button에 Soft 변형 + 글자 속성, Chip에 Outline 변형 + 글자 속성, TripProgress 막대가 폭에 맞게 늘어나도록
- 옮기며 빠졌던 것 되살림(앱 코드 CreateTrip.tsx 대조): 검색 칸·지역 칩 테두리 #DCDCDA, 캐리어 색 동그라미 얇은 테두리(흰색이 바탕에 묻혔음), 예산 시트 아래 버튼 2개(나중에 정할게요 / 금액을 입력해 주세요)와 딤
- 남은 확인: #DCDCDA는 변수에 없음(테두리 변수 추가 여부) · 2열 카드 폭 175(칸 사이 12라서 홀수)

## ② 홈 탭 (12/3 ~ 12/5)
- 12/3 새 화면 5장: 05 빈 화면(x3700 y2346) · 12 그리드 · 13 리스트 · 13-1 여행 바꾸기 메뉴 · 13-2 정렬 메뉴(x2000~ y3435). 컴포넌트 보드 「5-2 콤포넌트 · 홈 탭」(32:896): TripHeader · PriorityMark · ProductCard · ProductRow · SortBar · EmptySlot · Tooltip · MenuItem · TripMenuItem
- 12/5 시작 탭 컴포넌트판 5장이 지워져 있어서 수빈 결정(다시 만들기)으로 같은 구성으로 다시 만듦
- 12/5 제품 상세 4장(x2000~ y4524): 15 제품 상세 · 15-1 우선순위 메뉴 · 15-2 현지어 카드 · 16 구매 후기. 컴포넌트 보드 「5-3 콤포넌트 · 제품 상세」(40:1914): DetailHeader · PriorityPill · PriceCard · MemoCard · ReviewCard · ReviewRow · ActionPill · PageDots + 아이콘 3개(thumbs-up · pencil · message-square-text, 아이콘 세트에 없어서 옛 화면에서 옮김)
- 담기 시트 06~09: 12/6 수빈 결정 — 수빈이 「상자」 컴포넌트로 직접 짬(Claude는 건너뜀)
- 12/5 AI 분석 · 스와이프 3장(x4200~ y2346, 앱 코드 Home2.tsx Analyze2·Swipe2 기준으로 다시): 10 찾는 중 · 10-1 다 찾음 · 11 스와이프. 컴포넌트 보드 「5-4 콤포넌트 · AI 분석 · 스와이프」(45:2251): CloseHeader · ScanRow(켬/끔/찾는 중) · SkeletonRow · SwipeCard · DecisionButton(안 살래/고민/꼭 살래) · DecisionTag. 샘플 상품은 피그마에 있는 4개만 씀(앱은 8개를 찾음)
- 작은 차이: 후기 평가 아이콘이 옛 화면은 초록·주황, 새 화면은 회색 선 아이콘 / 우선순위 메뉴 '꼭 살래' 앞 하트 없음(MenuItem 그대로)
