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

## 컴포넌트 속성 규칙 (12/8 수빈 요청)
- 문구 = Text 속성, 아이콘 = Instance swap(아이콘 38개를 추천 목록으로), 켜고 끄는 레이어 = Boolean, 상태·스타일 = Variant.
- 안쪽에 넣은 부품(아바타·가격·버튼 등)은 「노출된 인스턴스」로 켜서 바깥에서 바로 문구를 바꿀 수 있게 함.
- 12/8 결정: 버튼 '눌림' 상태는 Variant로 만들지 않음 — 수빈 「앱 그대로」(앱은 누를 때 0.99로 줄어들기만 함). 기본/비활성만.
- 12/8 점검·보강(시작·홈·제품 상세): Avatar 이니셜 · MY 포인트 · SegTabs 탭 1·2 · SectionHead 제목 · NavItem 글자+아이콘 · TextField 안내 글·입력 값 · PlaceRow 장소+변경 보이기 · DateField 안내 글·기간+지우기 보이기 · PickerRow 안내 글·값+화살표 보이기 · CalendarDay 날짜 · DestinationCard 도시·동네 · Calendar 월 · AmountInput 금액·환산 · PriorityMark 브랜드 · IconButton·FAB·CloseHeader 아이콘 swap · DetailHeader 왼쪽/오른쪽 아이콘 swap + 오른쪽 아이콘 보이기 · PriorityPill 하트 보이기 · ReviewCard 평가 아이콘 swap.
- 일부러 고정한 글자: 현지 가격 · 나만의 메모 · 환율 라벨 · 따옴표 · 'P' 등 디자인 글자, SocialButton·TripProgress·DecisionButton처럼 변형 이름이 곧 글자인 것.
- 알아 둘 점: Variant 묶음에 Text 속성을 걸면 모든 변형이 같은 기본 문구를 보여 줌(예: PillSmall은 기본 '버튼', FormRow 채움도 '위치 추가'). 화면에서는 인스턴스마다 문구를 넣음.

## ③ 발견 탭 (12/8)
- 새 화면 4장(모바일 x2000~ y6142, 라벨 y6030 「발견 탭 · 컴포넌트판」): 17 매거진 홈(높이 1676) · 18 작성글 상세(1236) · 19 글쓰기(874) · 20 여행자 프로필(874). 사진은 옛 화면 이미지를 그대로 씀.
- 컴포넌트 보드 「5-5 콤포넌트 · 발견 탭」(53:2384) 21개: AvatarS(20/32/40/80) · PillSmall(진함/연함/비활성 × 36/44) · TabHeader · CoverCard · FindCard(피드/프로필 × 저장 끔/켬) · AuthorBar · InfoRow · FormRow(비었음/채움) · CommentItem · CommentInput · ReactionCount · SavePill(끔/켬) · PhotoThumb · ProfileStat · TitleCount(18/14) · WriteHeader · MapPreview · TitleInput · WriteToolbar · DetailActionBar.
- 발견 그리드는 옛 화면·앱 그대로 카드 174 + 칸 사이 14(짝수). 홈 그리드(칸 사이 12, 카드 175)와 다름 → 12/8 수빈 결정: 짝수 규칙대로 174 + 14로 통일.
- 보드: /mnt/project-files/figma-comp/c8-explore-before-after.jpg · c8-explore-components.jpg

## ④ 지도 탭 (12/8)
- 새 화면 4장(모바일 x2000~ y7989, 라벨 y7877 「지도 탭 · 컴포넌트판」): 21 지도 · 21-1 지도 · 검색 · 22 매장 상세(높이 1492) · 23 매장 상세 · 주소 크게 보기. 지도 바탕은 옛 화면 타일 15장을 묶은 MapBase 컴포넌트.
- 컴포넌트 보드 「5-6 콤포넌트 · 지도 탭」(58:2698): MapChip(검색 / 글자 끔·켬, 아이콘 swap + 아이콘 보이기) · StorePin(고름 끔/켬, 하트 보이기·하트 수·매장 이름) · FindPin · MyLocation · Checkbox(체크 끔/켬) · StoreCard · MapSearchBar · RecentRow · StoreTitle · MiniPill · InfoLine · OpenLine · GroupTitle · CollapseRow · ChecklistRow(샀어요 끔/켬) · NearbyCard · LocalCard · MapBase.
- 아이콘 세트에 없던 4개를 옛 화면에서 옮겨 컴포넌트로: Icon/copy · Icon/maximize-2 · Icon/route · Icon/mic.
- 매장 시트는 사진 위로 32 겹침(오토레이아웃 간격 -32). 길찾기 버튼은 아래 고정.
- LocalCard는 제품 상세 15-2 현지어 카드에도 쓸 수 있는 모양(15-2는 아직 묶음 프레임 그대로).
- 보드: /mnt/project-files/figma-comp/c9-map-before-after.jpg · c9-map-components.jpg

## ⑤ 캐리어 탭 (12/8)

- 화면 6장(모바일 페이지 y9634, x2000부터 482 간격, 이름표 64:3521): 24 목록 64:3163 · 25 스티커 보관함 64:3237 · 26 꾸미기 64:3271 · 26-1 스티커 팩 열림 64:3333 · 27 내부 64:3391 · 27-1 평가 카드 64:3431. 옛 화면(4:5329 · 4:5399 · 4:5358 · 5:9081 · 4:5425 · 4:5445)은 그대로 둠.
- 콤포넌트 보드 5-7(63:3247): CenterHeader · CarrierCard · CountRow · StickerTrayButton · StickerPackCard · Barcode · LuggageTag · Sticker · TotalBar · RatingButton(평가 × 고름) · RatedProduct · QuestionLabel · TextLink.
- SegTabs를 변형 세트로 바꿈(63:3253, 고름=1/2, 문구 속성 탭 1·탭 2). 27 내부는 고름=2.
- 캐리어 3D·스티커 사진·상품 누끼는 이미지 채움 그대로(그림으로만 둠).
- 보드: /mnt/project-files/figma-comp/c10-carrier-before-after.jpg · c10-carrier-components.jpg
- 이로써 모바일 다섯 탭(시작·홈·발견·지도·캐리어) 컴포넌트판 완료. 담기 시트 06~09는 수빈이 「상자」로 직접.

## 2열 그리드 통일 (12/8, 수빈 결정)

- 모든 2열 카드 줄을 카드 174 + 칸 사이 14로 맞춤: 05 홈 빈 화면 · 12 홈 그리드 · 13-1 · 13-2 · 02 여행 만들기 1/3.
- 원본도 174로: ProductCard(사진 1:1 174×174) · EmptySlot(점선 칸 174×174) · DestinationCard(사진 4:5 174×218).
- 보드: /mnt/project-files/figma-comp/c11-grid-174-14.jpg

## 모바일 페이지 전부 컴포넌트판으로 (12/8 밤, 수빈 "모바일 화면 컴포넌트로 다 바꿔줘")

- 빠져 있던 28 캐리어 내부 목록을 컴포넌트판으로 만듦(71:3563, y9634 x4892). 새 부품 InsideRow(71:3562, 보드 5-7): 평가=최고에요/좋아요/별로에요 변형 + 이름 Text 속성, 가격은 Price 인스턴스.
- SegTabs 고름=2 변형 글자 색이 고름=1과 같던 실수를 고침(이제 고른 탭 글자가 진하게). 27·28 화면에 함께 반영.
- 컴포넌트판이 있는 옛 화면 29장은 이름 앞에 「_이전 · 」을 붙임(자리는 그대로, 지우지 않음).
- 남겨 둔 것: 담기 시트 06~09(3:1683 · 3:1784 · 3:1909 · 3:2095)는 수빈이 「상자」(30:14447)·「시트」(27:14291)로 짜는 중이라 손대지 않음. 지금은 옛 고정 배치이고 내비·FAB·아이콘만 인스턴스.
- 점검 결과 컴포넌트판 안에 그림으로 둔 것: 3D 캐리어, 고른 사진 겹침, 스와이프 카드 더미, 스티커 판(일부러 고정 배치). 16 구매 후기의 엄지 아이콘 하나는 Icon 컴포넌트가 아니라 그린 모양.
- 보드: /mnt/project-files/figma-comp/c12-carrier-list-28.jpg
