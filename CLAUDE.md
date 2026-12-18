# RAINFOREST MEMORIES — 작업 메모 (Claude Code 가 자동으로 읽음)

사장님 개인 탐사 아카이브 · **https://rainforestmemories.com** (2026-12-17 구매 · 2026-12-18 연결 · 호스팅케이알 도메인)
만든 이 = **Gecko in the Library · Vivarium Atelier** (사장님 로고) · plantmatter.kr 과는 다른 사이트

- 저장소 plantmatter/rainforestmemories (**공개** · 2026-12-18 사장님 허락) — GitHub Pages: 브랜치 `claude/practical-hawking-htqdik` `/ (root)` · 도메인 파일 `CNAME` · Enforce HTTPS 켬
  DNS (호스팅케이알 › 네임서버/DNS › DNS 레코드 관리): A @ 185.199.108~111.153 4줄 · CNAME www → plantmatter.github.io
  GitHub Pages 화면에서 도메인을 Remove/다시 Save 하면 GitHub 가 CNAME 을 지웠다 다시 만드는 커밋을 올림 → 푸시가 거부되면 fetch 후 merge
  Pages 화면의 빨간 'DNS check unsuccessful' 은 예전 확인 결과가 남은 것일 수 있음 — 사이트가 열리면 Remove 누르지 말 것 (누르면 인증서부터 다시 해서 잠깐 404)
- Supabase 프로젝트 **Rainforest Memories** (`xalkwawbdusqrdrrqjsm` · 서울 · 무료) — plantmatter(`qssrtzvipwvxcfszxomo`)와 따로 씀
- 빌드 없는 정적 사이트: 공통 `assets/js/rm.js` (언어 · DB 읽기 · 학명 · 지역 지도 · 날짜)
  **지금은 메인 화면(index.html)만 있음** — 탐사 목록 · 탐사 화면 · 식물 목록 · 식물 화면 · 소개 · 404 페이지는 사장님 지시로 지움 (2026-12-18 "메인 페이지 이외의 모든 페이지 삭제")
  메인 화면의 메뉴(Expeditions · Plants · About)와 카드 링크는 지운 페이지를 가리킴 → 다시 만들 때 메인 화면 디자인에 맞춰 새로 (예전 파일은 git 기록에 있음)
  파일을 바꾸면 HTML 의 `?v=` 숫자를 올림

## 언어 (사장님 지시 2026-12-18)

- **한국어 · 영어 · 일본어** — 화면 글은 rm.js `I18N` · DB 글 칸은 jsonb `{ko, en, ja}` (비어 있으면 한국어 → 영어 → 일본어 순)
- 언어는 `?lang=` → 기기에 기억(`rm-lang`) → 브라우저 언어 순 · 상단 메뉴(Expeditions · Plants · About)와 작은 영어 라벨은 세 언어 모두 영어
- **언어 설정 = plantmatter.kr 처럼** (사장님 지시 2026-12-18): 아래 띠 오른쪽 지금 언어 'READ IN ENGLISH ›' → 누르면 오른쪽에서 창(언어 설정 · 한국어/English/日本語 고르기 · [적용하기]) — home.js `LT` · `setDrawer` · rm.js `setLang`
  위 띠의 KO · EN · JA 버튼은 없앰 · 버튼 글씨는 세 언어 모두 영어 (Read in Korean · English · Japanese) · 창 안 글씨는 그 언어로
  **언어 설정 창 글꼴과 크기는 plantmatter.kr 과 같게** (Figtree + Noto Sans KR/JP 300 · 창 제목 20px · 안내 14px · 고르기 16px · 버튼 15px · 창 폭 560px · home.css `--pm-font`)
  **아래 띠 글씨('© Gecko in the Library' · 'Read in …') = 흰색 손글씨** (사장님 지시 2026-12-18 "흰색 손글씨채로 변경" — 위 손글씨 줄과 같은 Homemade Apple · PC 15px · 모바일 13px · 대문자 · 넓은 자간 없음)
  **언어 설정 창 = 찢긴 종이** (사장님 지시 2026-12-18 · 받은 종이 사진 → tools/make_drawer_paper.py → assets/img/drawer-paper.webp): 사진 위쪽 찢긴 면(접힌 귀퉁이 포함)을 창 왼쪽으로 돌려 세움 · 위 · 아래 · 오른쪽은 화면 밖으로 이어짐 · 비율 유지(cover · 위쪽 기준) · 왼쪽 여백 = 찢긴 면 깊이만큼 더 · 모바일은 왼쪽 16px 덜 덮어 찢긴 면이 보이게 · 종이 색 · 결은 사진 그대로
  지금 메인 화면은 글이 영어 포스터라 언어를 바꿔도 달라지는 곳이 거의 없음 — 다른 페이지를 다시 만들면 거기서 쓰임

## 기록 올리는 방법 (사장님 지시 2026-12-18)

- **관리자 페이지** (아직 없음 — 다음 단계: 로그인 · 탐사/일지/식물/만난 기록/사진/환경 데이터 쓰기 · 사진 올리기) **+ 채팅으로 받으면 Claude 가 넣음** — 둘 다
- 관리자 = 표 `site_admins` (auth 사용자) · 권한 확인 `private.is_admin()`

## DB (supabase/rm01_core.sql · rm02)

- `expeditions` 탐사 (id = 영어 소문자-하이픈 · title · summary · region(지역 이름) · region_shape(지도 모양) · start/end_date · cover · visible · sort)
- `journal_entries` 날짜별 일지 · `plants` 식물(종 · taxon · name · family · notes · cover) · `sightings` 만난 식물(탐사 × 식물 · 그날 일지 · 고도 · 서식 메모)
- `photos` 사진(탐사 · 일지 · 만난 기록에 붙음 · src = 저장소 안 경로 또는 https:// · 사진 보관함 버킷 `photos`) · `env_readings` 현장 환경(시각 · 고도 · 기온 · 습도 · 빛 · pH · 바닥)
- 누구나 공개(visible) 탐사의 기록을 읽음 · 쓰기는 관리자만 (RLS)
- 현장 환경 시각 `recorded_at` = **현지 시각 그대로 (시간대 없는 timestamp)** · 예: `2026-03-05 10:20` — 화면도 적은 시각 그대로 (rm.js `fmtTime` · supabase/rm03)

## 위치 공개 = 지역까지만 (사장님 지시 2026-12-18)

- 희귀 식물 채집 · 도굴을 막으려고 사이트에는 **지역 이름 + 지역 모양(assets/maps)** 만 · 위치 점 · 좌표 · 세부 지명은 넣지 않음
- 정확한 좌표는 `sighting_locations` — 관리자만 읽음 (anon 권한 아예 없음)
- **사진은 위치 정보(EXIF GPS 등)를 지우고 올림** — 채팅으로 받은 사진은 Claude 가 지움 · 관리자 페이지에서 올릴 때도 브라우저에서 다시 저장해 지울 것
- 지역 모양 = `assets/maps/<shape>.json` (plantmatter-web 과 같은 파일 · `tools/make_origin_maps.js` 로 만듦) — 새 지역이 생기면 거기 SHAPES 에 더해 만들고 두 저장소에 복사

## 학명 표기 (plantmatter-web 과 같은 규칙 · rm.js `taxonParts`)

- Genus [sp. · aff. · cf.] 종소명 [subsp. · var. · f. 종하소명] [명명자] [‘식별명’] — 속명 · 종소명 · 종하소명만 이탤릭
- 영어 화면 이름 = 학명 · 한국어 · 일본어 화면 = 그 언어 이름(없으면 학명)
- 글에서 나열은 '및'(영어 and · 일본어 および) — plantmatter 상품 정보 글과 같게

## 디자인 (사장님이 보낸 참고 이미지 2026-12-18)

- 빈티지 탐사 기록장: 종이색 바탕 `#eeeadf`(+ 옅은 종이 결) · 짙은 숲 초록 `#22382a` · 올리브 · 잎 초록(지역 모양)
- 글꼴: 제목 Instrument Serif(+ 이탤릭 섞기) · 작은 라벨 Courier Prime(타자기) · 본문 Newsreader / Noto Serif KR · JP
- 얇은 선으로 나눈 칸 · 테두리만 있는 둥근 라벨(.pill) · 모서리 둥근 사진 · 폴더 탭(첫 화면 Expeditions / Plants) · 표본 라벨 같은 식물 칸 · 숲색 띠
- 로고: 사장님 로고(Gecko in the Library)의 도마뱀 그림 = `assets/img/gecko-mark.png` · 로고 전체 = `gecko-lockup.png` (흰색 + 투명 — CSS/SVG 가림판으로 글자색 칠함)
  머리 · 바닥의 동그란 도장(rm.js `seal`) 가운데에 도마뱀 · 소개 화면에 로고 전체 · 파비콘 · 홈 화면 아이콘도 도마뱀(숲 초록 · 종이색 바탕)

## 메인 화면 = The Meadows 포스터와 거의 같게 (사장님 지시 2026-12-17)

- "메인 화면 하나만 집중" · "보낸 이미지와 거의 유사하게" · "꽃바구니 쪽에 내 로고" · "The Meadows 대신 Rainforest Memories"
- **종이 판 둘레 = 사장님 수료증 테두리** ("꽃 잘라서 쓰지 말고 태두리를 내 수료증 태두리를 사용하자") — 로고에서 잘라 낸 난초 장식 · 타원 배지 · 원형 도장은 뺌
  tools/make_frame.py <수료증 원본> → `frame-top.png` · `frame-mid.png`(가운데 4줄 · 세로로 늘림) · `frame-bot.png` — 테두리(덩굴 · 꽃 · 리본)만 남기고 안쪽 글씨 · 이름 · 서명은 지움
  **수료증 원본(이름 · 서명 있음)은 저장소에 올리지 않음** · 늘리는 길이 `.frame --fs` (PC 60 · 모바일 400 — 모바일은 세로로 길게)
- 파일: index.html · assets/css/home.css · assets/js/home.js
- **나무 액자는 넣지 않음** — 종이 판을 수료증 액자처럼 나무 틀에 넣어 봤다가 (그린 나무 · 사진 속 실제 나무 모두) 사장님 지시로 되돌림 (2026-12-18 "별로다 · 액자 이전으로 복귀")
- 짜임 (포스터 1200 기준 위치 그대로 · 단위 `--u` = 화면 너비 ÷ 1200, 최대 1.2px · 819px 이하는 600 기준으로 다시 배치):
  **아래 띠도 올리브색 찢긴 종이 띠** (사장님 지시 2026-12-18 · 시안 "밑에는 이렇게 · 밑에 카키가 안 보이게"): 같은 띠 사진 180° 그림의 위쪽 → band-olive-bot.webp · 깊게 물결친 찢긴 면(밝은 속살)이 위로 와서 사진 아래쪽을 덮음(4.96vw · 좁은 화면 32px) · 카피라이트 · 언어 버튼은 진한 잉크색 · 바탕(body)도 올리브색 — 예전 카키 띠는 어디에도 안 보이게
  위 띠(**올리브색 찢긴 종이 띠** · 글씨 없음, 메뉴 글씨는 뺌 — 사장님 지시 2026-12-18 · 시안 그대로: 받은 띠 사진을 180° 돌려 완만한 찢긴 면이 아래로 · tools/make_band_paper.py → assets/img/band-olive.webp · 띠 높이 그대로, 찢긴 면만 종이 위로 걸침 PC 2.3vw · 모바일 3.5vw) → 종이 판 1200×912 (**종이 = 오래된 카드 종이** — 사장님 지시 2026-12-18 · 받은 카드 사진 → tools/make_main_paper.py → assets/img/main-paper.webp · "꽉 채우려 하지 말고 확대해서 써 빈 공간 안 보이게" → 카드 둘레 80px(바랜 가장자리 · 귀퉁이)를 잘라 낸 안쪽 종이만 비율 그대로 확대해 덮음(cover) · **아래 끝만 카드의 실제 가장자리(바랜 띠 · 갈색 선)** — "여기 마감은 종이 질감이 살아있게 · 바로 직전에 준 거 써" · 사진 맨 위에 옅은 그림자 / 수료증 테두리 안에: **꽃바구니 자리 = 도마뱀 로고** · 로고 바로 아래 작은 글씨 'Written by GECKO IN THE LIBRARY' ('Written by' 는 소문자 그대로 · 이름만 대문자 · 사장님 지시 2026-12-18) · 제목 RAINFOREST MEMORIES · 흐린 회색 도장 · 'SINCE 2026' 글씨만 (가운데 RM 모노그램은 뺌 · 사장님 지시 2026-12-18) · 손글씨 줄 + 밑줄 · 두 줄 대문자)
  → 사진 판 1200×800 (사진 + 카드 한 장 **'The Field Journal'** (사장님 지시 2026-12-18 · 예전 'The Field Book' — 'Journal' 이 길어 지역 이름 두 줄은 'Field' 옆으로 올림) = 가장 최근 탐사로 이어짐 · **종이 = 아래 끝이 찢긴 크림색 카드, 받은 사진 원본 그대로** (사장님 지시 2026-12-18 "이거로 노트 변경" — 노란 포스트잇 → 노란 줄 노트 → 지금 크림색 카드 · "클립같은거 하지 말고 그냥 이거 원본으로" → 자르거나 늘리지 않음 · 클립 · 두 줄 테두리 없음) · 가로 580 cu × 세로 420.4 cu (사진 비율) · **"크기 조금 작게" → --cu = --u × 0.84** (.art--photo · 모바일 × 520/580 × 0.84 · 가운데 자리는 그대로) · 제목 · 지역 모양 · 지역 이름은 한 덩어리로 카드 가운데 · 살짝 삐뚤게 rotate(-2.2deg) ("너무 반듯하게 하지는 말고" · 그대로 두기로) · **그림자는 직접 그린 것** ("너무 작위적이니까 다시" — CSS drop-shadow 안 씀 · 위는 얇게 · 아래로 갈수록 들떠 넓고 옅게 · 각 장에 같이 그려 넣음) · **스크롤을 내리면 구겨진 카드가 순서대로 펴짐** (사장님 지시 2026-12-18 "마우스 커서 내리면 순서대로 구겨지게" → "반대로 구겨진거에서 펴지게" — 처음엔 4(가장 구겨짐) → 3 → 2 → 1 → 0(펴짐) · 올리면 다시 구겨짐 · 스크립트가 안 돌면 펴진 카드 — 받은 구겨진 네 장(2×2 사진 · 왼쪽 위 → 오른쪽 위 → 왼쪽 아래 → 오른쪽 아래) · **스톱모션처럼 뚝뚝 바뀜** ("너무 부드러워" — 서서히 겹치거나 글씨가 천천히 줄지 않음) · 카드 가운데가 화면 맨 아래(100%)에서 시작 → 화면 60% 높이에서 다 펴짐("여기서 다 펴지게" — 카드가 가운데쯤 보일 때는 이미 펴져 있게 · 페이지 끝에서도 다 펴짐) · tools/make_card_sheets.py → card-sheet-0~4.webp(그림자 포함) · crumple-map-1~4.png · home.js crumple · 글씨는 종이 크기만큼 줄고 SVG filter #crumple-1~4 로 주름을 따라 휨)) · 지역 모양 · 지역 이름 두 줄 · 오른쪽 아래 흰 RM 은 뺌 · 사장님 지시 2026-12-18) → 아래 띠 (왼쪽 '© Gecko in the Library' (연도는 뺌) · 'Gecko in the Library · Vivarium Atelier' 줄은 지움 · 오른쪽 = 언어 설정 버튼 'READ IN …' · 사장님 지시 2026-12-18)
- 글꼴: 제목 · 카드 = Roboto Serif (wdth 50 · opsz 144 — 참고 이미지 글씨와 나란히 비교해 고름) · 손글씨 **Homemade Apple** (사장님 지시 2026-12-18 · 후보 8개 비교 중 5번 '만년필로 적은 현장 메모' · 예전 Sacramento 와 같은 폭 = PC 30u · 모바일 24u · 글씨 바닥선 자리 그대로 · 따로 기울이지 않음) · 작은 대문자 Jost 500
- **글씨는 깔끔하게 — 번짐 · 점처럼 닳은 자국 같은 효과 넣지 않음** (사장님 지시 2026-12-18 "점 같은 거로 이상한 효과 노노") · 종이 바탕에도 검은 티끌 점 없음 (결 · 얼룩만) · 카드 지도는 단색
- **검색 = 맨 위 노란 탭** (사장님 지시 2026-12-18 "누르면 내려오게" → "아니 모션을 적용하라고") — 닫혀 있을 때는 위 띠에 노란 탭(돋보기)만 걸려 있음
  누르면 **탭을 당겨 천이 팽팽하게 내려와(주름이 탭으로 모임) 검색 카드가 됨** (탭 → 열림 1 · 2 · 3 → 카드) · 다 내려오면 검색 칸에 글씨를 쓸 수 있음(바로 커서)
  다시 탭 · Esc · 바깥을 누르면 **천이 탭 쪽에 뭉치며 올라감** (카드 → 닫힘 1 · 2 · 3 → 탭) — **열 때 · 닫을 때 장면이 다름** (사장님이 따로 준 사진) · 움직이는 도중 반대로 누르면 같은 높이의 다른 장면에서 되돌아감
  **스톱모션처럼 한 장 0.14초** (처음 0.11초 → "조금만 더 느리게" 0.16초 → "0.14초로") · 카드 종이를 눌러서는 안 닫힘 · 움직임 줄이기 설정이면 바로 펼치고 접음 · 글씨 '기록 검색' / Search the field notes / 記録を検索
  (지나온 것: 처음 받은 다섯 장 스톱모션 → "열고 닫는거 이거로 변경"(열림 · 닫힘 두 장) → 카드가 위에서 미끄러져 내려오게 해 봤으나 "아니 모션을 적용하라고" → 지금 장면 사진)
  **PC 크기 = 받은 판의 70%** (사장님 지시 2026-12-18 "PC 버젼 검색창 크기 줄여줄 수 있어?" — 처음엔 카드가 포스터 폭만큼 · home.css `.srch` 의 `--sk` · 가운데 기준으로 줆 · 모바일은 화면 폭 그대로)
  **PC 와 모바일은 받은 사진이 따로** · 탭 · 카드 = 큰 원본(PC 2000×784 · 모바일 1458×1080 — 같은 그림을 작게 다시 받아도 큰 원본을 씀) · 열림 · 닫힘 장면 = 받은 크기(PC 900×353 · 모바일 810×600 · 움직이는 동안만 보임)
  원본 그대로 + 그림자 · tools/make_search_frames.py → search-pc-*.webp · search-mo-*.webp (tab · o1~3 · card · c1~3) · 자리 값(판 기준 %)은 도구가 찍어 줌 → home.css `.srch` · home.js 검색 탭
  보내기 = /search/?q=… (**검색 결과 화면은 아직 없음** — 메인 화면만 작업 중)
- **로그인 = 노란 검색 탭 옆 빨간 탭** (사장님 지시 2026-12-18 "노란 포스티잇 옆에 로그인 페이지" · 받은 사진 PC · 모바일 따로 — **PC 는 탭이 종이 안쪽 · 모바일은 탭이 오른쪽 아래 귀퉁이**(종이가 화면 폭을 거의 채움) · 사장님이 고름)
  닫혀 있을 때 = 테이프 붙은 빨간 탭(사람 표시) · 누르면 **난초 붙은 노트 종이가 스톱모션으로 내려옴** (사장님 지시 2026-12-18 "스탑 모션으로 나오게 해. 너가 부드럽게 이어주지 말고" · **"이 홈페이지의 정체성은 스탑모션이야"** — 움직임은 모두 뚝뚝 끊어지는 스톱모션 · 부드러운 transition 으로 잇지 않음)
  검색과 같게 한 장 0.14초 · 열 때 tab → o1 → o2 → o3 → page · 닫을 때 page → c1 → c2 → c3 → tab (장마다 종이 높이 · 기울기를 조금씩 다르게 — home.css `.lgn[data-f]` · 사장님이 그린 장면을 보내면 그걸로 바꿈)
  **모바일 빨간 탭 = 노란 검색 탭과 얼추 같은 크기** (사장님 지시 2026-12-18 · 받은 사진의 테이프 + 탭만 56% 로 줄임 · 종이는 그대로 화면 폭을 거의 채움 · 종이 위 원래 테이프 자리는 옆 종이로 덮고 귀퉁이 쪽 종이 끝을 비스듬히 이음 — make_login_frames.py `shrink_tab` · `mo 39 38 assets/img 0.56 485.8`)
  종이의 두 줄 = 이메일 · 비밀번호 → [로그인 →] · 로그인돼 있으면 이메일과 [로그아웃 →] · 다시 탭 · Esc · 바깥을 누르면 올라감 · 검색과 로그인은 하나만 열림 (서로 닫음)
  = Supabase Auth (rm.js `auth` — 비밀번호 로그인 · 접속 토큰은 기기에 1시간 `rm-auth` · 주소에 비밀번호가 안 실리게 POST + JS) · 관리자인지는 DB 가 확인(`site_admins`) · **관리자 페이지는 아직 없음**
  계정 만들기 = Supabase 대시보드 › Authentication › Users › Add user (Auto Confirm) → Claude 가 site_admins 에 넣음 · 공개 가입 화면은 없음
  그림 = 받은 사진 원본 + 그림자 · tools/make_login_frames.py → login-pc/mo-tab · page.webp · 자리 값(판 기준 %)은 도구가 찍어 줌 → home.css `.lgn` · home.js 로그인 탭
- 그림: 도마뱀 `gecko-ink.png` (받은 로고에서 잘라 진하게 한 흰색 + 투명 가림판) · 테두리 `frame-*.png` · 종이 = 받은 사진들 (main-paper · card-sheet-0~4 · search-pc/mo-*(tab · o1~3 · card · c1~3) · login-pc/mo-*(tab · page) · band-olive(-bot) · drawer-paper .webp — tools/make_*_paper.py) · 예전 그린 종이 결(paper.jpg · card-paper.jpg · tools/make_textures.py)은 안 씀
  **로고 그림을 잘라 장식으로 쓰지 않음** (사장님 지시 2026-12-17)
- 사진 판 = 사장님 사진 `home-photo.jpg` (**2026-12-18 교체** "뒤에 이미지 이걸로 변경" · 빛 받은 큰 야자 잎들이 있는 우림 숲속 · 2000×1333 · EXIF · 위치 정보 없음 확인 · 예전 = 이끼 낀 콘크리트 벽과 잎) — 바꿀 때는 EXIF(GPS) 지우고 `?v=` 올리기 · 모바일은 `object-position: 50%` 로 가운데 야자 잎을 보여 줌
  **필름 사진처럼 웜 톤** (사장님 지시 2026-12-18 "필름 사진처럼 바꿔줘봐" → 웜(1번) · 쿨(2번) 시안 → 쿨을 적용했다가 "1번 사진으로 적용" = 웜): 들린 검정 · 녹색은 올리브 · 노랑 쪽 · 밝은 잎 금빛 + 붉은 번짐 · 필름 입자 · 가장자리 어둡게 — `python3 tools/make_film_photo.py <원본> assets/img/home-photo.jpg` (끝에 `cool` 을 붙이면 쿨) · **효과 없는 원본에 한 번만** (원본 = git 기록 686bb6e 의 home-photo.jpg) · 사진을 새로 바꿔도 같은 도구로 같은 톤
- 숫자 줄(탐사 · 식물 수)과 카드(최근 탐사)는 DB 에서 읽음 · 도장 = 위 'BOTANICAL FIELD NOTES'(12시 가운데) · 아래 'EST. KOREA 2026'(6시 가운데 · 바로 선 글씨) · 3시 · 9시 점 · 가운데 'GECKO / IN THE / LIBRARY' 세 줄 같은 크기 (사장님 지시 2026-12-18) — 둘레 글씨는 두 원 사이 한가운데 · PC 는 가운데 글씨가 제목 끝에 가리지 않게 left 930 · 손글씨 아래 대문자 줄 = **'A Book of Plants & Nature'** (사장님 지시 2026-12-18 · 예전 'Journals, Photographs & Plants' → 'A Library of Plants & Nature' → 지금) · 손글씨 줄 'notes from the forest floor' 등 남은 글귀는 임시 — 사장님이 바꾸라 하면 index.html 에서

## 예시 데이터 (2026-12-18 · 화면 확인용)

- 탐사 `sample-kalimantan` · `sample-ecuador` + 식물 6종 (사진은 plantmatter.kr 상품 사진을 잠시 빌려 씀 · 글과 숫자는 임시)
- 실제 기록이 들어오면 지움: `delete from expeditions where id like 'sample-%';` 그 뒤 기록 없는 식물 삭제
