# UI Pattern Atlas

[![CI](https://github.com/ydj515/ui-pattern-atlas/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/ydj515/ui-pattern-atlas/actions/workflows/ci.yml)
[![Deploy to Cloudflare Pages](https://github.com/ydj515/ui-pattern-atlas/actions/workflows/deploy-cloudflare.yml/badge.svg?branch=main)](https://github.com/ydj515/ui-pattern-atlas/actions/workflows/deploy-cloudflare.yml)
[![Sync Development Standards](https://github.com/ydj515/ui-pattern-atlas/actions/workflows/sync-dev-standards.yml/badge.svg)](https://github.com/ydj515/ui-pattern-atlas/actions/workflows/sync-dev-standards.yml)
![Node.js](https://img.shields.io/badge/Node.js-24.22-339933?logo=nodedotjs&logoColor=white)
![pnpm](https://img.shields.io/badge/pnpm-11.28-F69220?logo=pnpm&logoColor=white)
![React](https://img.shields.io/badge/React-19.3-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8.4-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3-06B6D4?logo=tailwindcss&logoColor=white)

[English](README.md) · **한국어**

**현대적인 UI 패턴과 UX 원리를 탐색하고 바로 구현하세요.**

웹사이트: <https://ui-pattern-atlas.pages.dev/>

[![UX 심리·UI 컴포넌트 미리보기를 둘러보고 드롭다운 메뉴 라이브 데모와 React·Tailwind 코드 복사를 시연하는 화면](docs/hero.gif)](https://ui-pattern-atlas.pages.dev/)

UI Pattern Atlas는 React, TypeScript, Tailwind CSS로 만든 오픈소스 UI·UX 패턴 도감입니다. 직접 눌러 보는 인터랙티브 미리보기, 실무 사용 가이드, 별도 라이브러리 없이 바로 복사해 쓸 수 있는 컴포넌트 구현 코드를 함께 제공합니다.

기본 컴포넌트부터 상황별 화면, UX 심리, 디자인 스타일, 헷갈리는 UI 비교까지 원하는 패턴을 빠르게 찾고 동작 원리를 이해해 실제 서비스에 적용할 수 있습니다.

## 주요 기능

- **UI 패턴 카탈로그**: 정확한 용어를 몰라도 한글·영어 이름, 생김새 키워드(`"고정 헤더"`, `"바텀시트"`), 서비스명(`"넷플릭스"`, `"에어비앤비"`)으로 검색하거나 카테고리별로 탐색할 수 있습니다. 모든 카드는 동작을 반복 재생하는 애니메이션 미리보기를 제공합니다.
- **문제로 찾기**: 패턴 이름을 몰라도 [`/problems`](https://ui-pattern-atlas.pages.dev/problems)에 사용자가 겪는 문제를 적으면 검토할 컴포넌트와 UX 원칙을 쓸 때·피할 때와 함께 보여 줍니다.
- **인터랙티브 미리보기와 가이드**: 각 패턴 페이지에서 클릭·입력·키보드 조작이 가능한 라이브 데모를 바로 써 볼 수 있으며, 언제 써야 하는지·피해야 할 상황·대안 패턴·접근성 체크포인트와 실서비스 비교 예시를 확인할 수 있습니다.
- **바로 복사해 쓰는 구현 코드**: 컴포넌트 패턴은 React + TypeScript + Tailwind CSS 단일 파일로 구성되어 있습니다. 별도 UI 라이브러리 없이 프로젝트에 그대로 복사해 사용할 수 있습니다.

## 패턴 사용하기

패턴 페이지를 열고 **코드** 탭에서 컴포넌트 파일을 복사하세요. 필요한 의존성은 아래 두 가지뿐입니다.

- React 19
- Tailwind CSS v4 (기본 팔레트)

옆의 `Usage` 탭에서 데모 사용 예시 코드를 확인할 수 있습니다.

## AI 도구에서 쓰기 (MCP)

사이트는 `https://ui-pattern-atlas.pages.dev/mcp`에서 읽기 전용
[MCP](https://modelcontextprotocol.io/) 서버를 제공합니다(Streamable HTTP, MCP 2026-07-28과 이전 버전 클라이언트 지원, 로그인 없음).
만들 페이지를 설명하면 AI 도구가 카탈로그 패턴으로 배치를 정하고 코드까지 가져옵니다.
이미 있는 페이지를 알려 주면 사용을 막는 지점을 찾고 카탈로그를 근거로 수정안을 제시합니다.

```sh
claude mcp add --transport http ui-pattern-atlas https://ui-pattern-atlas.pages.dev/mcp
```

- 도구: `plan_page`, `audit_page`, `search_patterns`, `recommend_patterns`, `get_pattern`,
  `list_topics`, `list_comparisons`, `get_comparison`, `list_guides`, `get_guide`,
  `get_pattern_source`, `review_implementation`
- 사용자가 패턴이 아니라 문제를 말하면("선택지가 너무 많아서 어디부터 봐야 할지 모르겠어")
  `recommend_patterns`가 컴포넌트와 UX 개념 후보를 적용·제외 조건, 선택을 가르는 사용 흐름 가이드
  규칙과 비교, 판정 규칙과 함께 돌려줍니다. 채택은 AI 도구가 판단하고 서버는 근거만 모읍니다.
- 구현을 마친 뒤 `review_implementation`에 적용한 패턴 slug를 넘기면 패턴별 가이드와 패턴 사이의
  상호작용에서 나온 점검 항목을 받습니다. 변경 전후 같은 조건에서 항목마다 통과, 실패, 확인 불가를
  판정합니다. 예를 들어 `{ "slugs": ["sticky-action-bar", "text-field"] }`에는 화면 키보드가
  열렸을 때 하단 고정 버튼이 입력창을 가리지 않는지 확인하는 항목이 들어갑니다.
- 프롬프트(프롬프트를 지원하지 않는 클라이언트는 같은 이름의 도구로 같은 절차를 받습니다):
  - `plan_page`는 페이지 설명을 받아 페이지 골격과 영역마다 고른 패턴, 휴대폰과 넓은 화면에서
    달라지는 배치를 정리해 줍니다. Claude Code에서는 명령 뒤에 설명을 이어서 적습니다:
    `/mcp__ui-pattern-atlas__plan_page 미용실 예약 변경 화면, 주말은 요금이 다름`
  - `audit_page`는 이미 있는 페이지를 진단합니다. 잘 동작해서 유지할 부분을 먼저 정리하고, 문제를
    우선순위대로 위치, 관찰 근거(브라우저, 스크린샷, 소스, 추정), 최소 수정안과 패턴, 변경 전후에
    같은 조건으로 확인할 방법과 함께 제시합니다. 페이지를 열 수 없으면 스크린샷이나 소스를 요청하고,
    스크린샷만으로 알 수 없는 키보드 동작 같은 항목은 확인 불가로 표시합니다:
    `/mcp__ui-pattern-atlas__audit_page https://example.com 모바일에서 문의하기 쉽게, 브랜드 색상은 유지`

## 로컬 실행

```sh
mise install
mise run dev        # 카탈로그 개발 서버
mise run storybook  # Storybook에서 모든 컴포넌트·상태 확인
```

[mise](https://mise.jdx.dev/)가 필요합니다. 전체 스크립트, 프로젝트 구조, 새 패턴 추가 방법은 [CONTRIBUTING.md](CONTRIBUTING.md)를 참고하세요.

## 기여하기

새로운 패턴 제안과 오류 수정을 환영합니다.

- 빠진 패턴이나 비교 가이드 제안, 버그 제보, 질문과 의견은 [GitHub Issues](https://github.com/ydj515/ui-pattern-atlas/issues/new/choose)에 남겨 주세요.
- Pull Request를 올리기 전에 [CONTRIBUTING.md](CONTRIBUTING.md)를 먼저 확인해 주세요. 프로젝트 규칙은 [AGENTS.md](AGENTS.md), 디자인 규칙은 [DESIGN.md](DESIGN.md)에 정리되어 있습니다.

## 라이선스

[MIT](LICENSE)
