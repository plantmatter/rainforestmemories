# RAINFOREST MEMORIES — 작업 메모 (Claude Code 가 자동으로 읽음)

사장님 개인 탐사 아카이브 · 도메인 rainforestmemories.com (2026-12 구매 · 아직 연결 전)
만든 이 = **Gecko in the Library · Vivarium Atelier** (사장님 로고) · plantmatter.kr 과는 다른 사이트

- 저장소 plantmatter/rainforestmemories (**비공개** — GitHub Pages 로 띄우려면 공개로 바꾸거나 유료 요금제 · plantmatter-web 은 공개)
- Supabase 프로젝트 **Rainforest Memories** (`xalkwawbdusqrdrrqjsm` · 서울 · 무료) — plantmatter(`qssrtzvipwvxcfszxomo`)와 따로 씀
- 빌드 없는 정적 사이트: 모든 페이지 공통 `assets/js/rm.js` (언어 · 머리/바닥 · DB 읽기 · 학명 · 지역 지도 · 날짜)
  첫 화면 · 탐사 목록 · 식물 목록 = `lists.js` · 탐사 화면 `/expedition/?id=` = `expedition.js` · 식물 화면 `/plant/?id=` = `plant.js` · 소개 = `about.js`
  파일을 바꾸면 HTML 의 `?v=` 숫자를 올림

## 언어 (사장님 지시 2026-12-18)

- **한국어 · 영어 · 일본어** — 화면 글은 rm.js `I18N` · DB 글 칸은 jsonb `{ko, en, ja}` (비어 있으면 한국어 → 영어 → 일본어 순)
- 언어는 `?lang=` → 기기에 기억(`rm-lang`) → 브라우저 언어 순 · 상단 메뉴(Expeditions · Plants · About)와 작은 영어 라벨은 세 언어 모두 영어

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

## 예시 데이터 (2026-12-18 · 화면 확인용)

- 탐사 `sample-kalimantan` · `sample-ecuador` + 식물 6종 (사진은 plantmatter.kr 상품 사진을 잠시 빌려 씀 · 글과 숫자는 임시)
- 실제 기록이 들어오면 지움: `delete from expeditions where id like 'sample-%';` 그 뒤 기록 없는 식물 삭제
