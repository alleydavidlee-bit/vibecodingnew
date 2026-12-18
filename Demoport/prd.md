# PRD: Demoport, David Lee 개발자 프로필 웹사이트

| 항목 | 내용 |
|---|---|
| 문서 버전 | v0.1 (초안) |
| 작성일 | 2026-12-18 |
| 담당자 | David Lee |
| 상태 | Draft |

---

## 1. 개요

**Demoport**는 개발자 David Lee를 소개하는 개인 프로필(포트폴리오) 웹사이트다.
방문자(채용 담당자, 클라이언트, 협업 개발자)가 David의 기술 스택, 전기 분야 전문성, 어학 능력, 프로젝트를 빠르게 파악하고 이메일로 바로 연락할 수 있게 하는 것이 목적이다.

## 2. 목표

| 구분 | 목표 |
|---|---|
| 비즈니스 | 채용과 프리랜스 문의 연결 |
| 사용자 | 30초 안에 "누구인지, 무엇을 잘하는지, 어떻게 연락하는지"를 파악 |
| 차별화 | **개발(Python, HTML5)과 전기 분야 지식**을 함께 갖췄고 **영어, 일본어** 소통이 가능하다는 점을 부각 |

### 비목표 (v1 범위 밖)
- 블로그나 CMS 기능
- 회원가입, 로그인
- 관리자 페이지

## 3. 대상 사용자

| 페르소나 | 니즈 |
|---|---|
| 채용 담당자 (국내, 해외, 일본) | 기술 스택, 경력, 어학 능력을 빠르게 확인 |
| 클라이언트 (전기, 산업 분야) | 전기 지식과 소프트웨어 개발 역량을 함께 가진 개발자 탐색 |
| 동료 개발자 | 프로젝트 소스와 GitHub 확인 |

## 4. 프로필 정보 (콘텐츠 원천)

| 항목 | 내용 |
|---|---|
| 이름 | David Lee |
| 이메일 | alleydavidlee@gmail.com |
| 주 개발 분야 | Python, HTML5 |
| 도메인 전문성 | 전기(Electricity) 분야에 대한 폭넓은 지식 |
| 언어 능력 | 한국어, 영어(English), 일본어(日本語) |

## 5. 기능 요구사항

### 5.1 페이지와 섹션 구성 (원페이지 스크롤)

| ID | 섹션 | 설명 | 우선순위 |
|---|---|---|---|
| F-01 | Hero | 이름, 한 줄 소개(예: "Python & Web Developer with Electrical Expertise"), 연락하기 CTA 버튼 | P0 |
| F-02 | About | 자기소개, 전기 분야 배경, 개발자로서의 강점 | P0 |
| F-03 | Skills | Python, HTML5(+CSS3, JavaScript), 전기 분야 지식을 카드나 태그로 표시 | P0 |
| F-04 | Languages | 한국어, 영어, 일본어 능력 표시 | P0 |
| F-05 | Projects | 프로젝트 카드(제목, 설명, 사용 기술, 링크). 초기에는 샘플 2~3개 | P1 |
| F-06 | Contact | 이메일 주소 표시, `mailto:` 링크, 이메일 복사 버튼 | P0 |
| F-07 | Footer | 저작권 표기, (선택) GitHub, LinkedIn 링크 | P1 |

### 5.2 공통 기능

| ID | 기능 | 설명 | 우선순위 |
|---|---|---|---|
| F-10 | 반응형 레이아웃 | 모바일(375px)부터 데스크톱(1440px)까지 대응 | P0 |
| F-11 | 상단 내비게이션 | 섹션 앵커 이동, 스크롤 시 고정 헤더 | P0 |
| F-12 | 다국어 전환 | KO / EN / JA 토글. 어학 능력을 직접 보여주는 장치 | P1 |
| F-13 | 다크 모드 | 시스템 설정 연동과 수동 토글 | P2 |
| F-14 | 이메일 복사 | 클릭 시 클립보드 복사와 토스트 알림 | P1 |

## 6. 비기능 요구사항

| 항목 | 기준 |
|---|---|
| 성능 | Lighthouse Performance 90점 이상, 첫 로딩 2초 이내 |
| 접근성 | 시맨틱 HTML5 태그 사용, 이미지 alt, 키보드 탐색 가능, Lighthouse Accessibility 90점 이상 |
| SEO | `<title>`, meta description, Open Graph 태그 |
| 호환성 | 최신 Chrome, Edge, Safari, Firefox |
| 개인정보 | 이메일 스크래핑 방지를 위해 JS로 이메일 조립을 고려 |

## 7. 기술 스택 (제안)

주 개발 분야(Python, HTML5)에 맞춘다.

| 영역 | 선택 | 비고 |
|---|---|---|
| 마크업 | HTML5 (시맨틱 태그) | 핵심 |
| 스타일 | CSS3 (Flexbox, Grid, CSS 변수) | 프레임워크 없이 작성 |
| 스크립트 | Vanilla JavaScript | 다국어 전환, 다크 모드, 복사 기능 |
| 다국어 데이터 | JSON (`i18n/ko.json`, `en.json`, `ja.json`) | |
| 빌드/도구 (선택) | Python 스크립트 | 프로필 데이터(JSON)로 HTML 생성, 로컬 서버(`python -m http.server`) |
| 배포 | GitHub Pages 또는 Netlify (정적 호스팅) | |

## 8. 폴더 구조 (예정)

```
Demoport/
├── prd.md
├── index.html
├── css/
│   └── style.css
├── js/
│   └── main.js
├── i18n/
│   ├── ko.json
│   ├── en.json
│   └── ja.json
└── assets/
    └── images/
```

## 9. 마일스톤

| 단계 | 내용 | 산출물 |
|---|---|---|
| M1 | PRD 확정 | `prd.md` |
| M2 | 레이아웃과 디자인 (와이어프레임) | 섹션별 구조 |
| M3 | HTML5 + CSS 구현 (P0 섹션) | `index.html`, `style.css` |
| M4 | JS 기능 (이메일 복사, 다국어, 다크 모드) | `main.js`, `i18n/*.json` |
| M5 | 반응형, 접근성 점검과 배포 | 배포 URL |

## 10. 성공 지표

- Lighthouse Performance, Accessibility, SEO 각각 90점 이상
- 모바일과 데스크톱 모두에서 레이아웃 깨짐 없음
- 연락하기(CTA, 이메일) 클릭 동작 정상

## 11. 미결 사항

- [ ] 프로필 사진 사용 여부
- [ ] Projects 섹션에 넣을 실제 프로젝트 목록 (예: DemoBoard)
- [ ] GitHub, LinkedIn 등 외부 링크 주소
- [ ] 전기 분야 관련 자격증이나 경력 상세
- [ ] 영어, 일본어 수준 표기 방식 (예: Business / Fluent, JLPT 등급)
- [ ] 다국어 전환을 v1에 포함할지 여부
