# UI Pattern Atlas v1.1.0

UI Pattern Atlas에 읽기 전용 MCP 서버가 생겼습니다. 이제 AI 도구가 에디터를 떠나지 않고 카탈로그를
검색하고, 패턴을 언제 쓰면 좋은지 읽고, 코드까지 가져올 수 있습니다.

주소: `https://ui-pattern-atlas.pages.dev/mcp`

## 연결하기

```sh
claude mcp add --transport http ui-pattern-atlas https://ui-pattern-atlas.pages.dev/mcp
```

Streamable HTTP를 쓰고 로그인은 필요 없습니다. MCP 2026-07-28을 지원하고, `initialize`로 시작하는
이전 버전 클라이언트도 쓸 수 있습니다.

## 도구

| 도구                 | 돌려주는 내용                                                                            |
| -------------------- | ---------------------------------------------------------------------------------------- |
| `search_patterns`    | 화면, 화면의 한 영역, 사용자 작업에 맞는 패턴. 한국어·영어 키워드나 페이지 설명으로 검색 |
| `get_pattern`        | 언제 쓰고 언제 피할지, 대안, 접근성, 헷갈리는 패턴, 소스 파일 이름                       |
| `get_pattern_source` | 컴포넌트 코드(React + TypeScript + Tailwind CSS)와 사용 예시                             |
| `list_topics`        | 주제별 패턴 목록. 결제나 예약처럼 화면 단위 주제도 포함                                  |
| `list_comparisons`   | 토스트와 스낵바처럼 헷갈리는 패턴 쌍과 둘을 구분하는 기준                                |

이름, 요약, 안내는 기본으로 한국어로 오고, `language: "en"`을 주면 영어로 옵니다.

## 페이지 구성하기

`plan_page` 프롬프트는 페이지 설명을 받아 위에서 아래로 영역을 나누고, 영역마다 쓸 패턴과 그 이유,
고르지 않은 대안을 알려 줍니다. Claude Code에서는 명령 뒤에 설명을 이어서 적습니다.

```text
/mcp__ui-pattern-atlas__plan_page 미용실 예약 변경 화면, 주말은 요금이 다름
```

## 제공하는 범위

사이트와 같은 카탈로그를 제공합니다. 46개 주제의 패턴 604개, 비교 65쌍, 컴포넌트 455개의 소스입니다.
배포할 때마다 카탈로그를 다시 만들기 때문에 새 패턴도 따로 작업하지 않아도 들어갑니다.

MCP 서버는 [이슈 #24](https://github.com/ydj515/ui-pattern-atlas/issues/24)에서도 제안해 주셨습니다.
감사합니다.

## 수정

- 카탈로그를 스크롤할 때 썸네일 커서가 상단에 고정된 카테고리 탭 바 위에 그려지던 문제를 고쳤습니다
  ([#29](https://github.com/ydj515/ui-pattern-atlas/issues/29)). 제보부터 수정까지 해 주신
  [@sysilion](https://github.com/sysilion) 님께 감사드립니다
  ([#30](https://github.com/ydj515/ui-pattern-atlas/pull/30)).

## 알려진 한계

- MCP 검색은 아직 사이트 검색처럼 일상 표현이나 제품 분야로 찾지 못합니다.
- 데모 문구와 컴포넌트 소스는 한국어로만 제공합니다.

## 다음 계획

- **v1.2: 상황별 선택.** 제품에서 마주한 상황에서 출발해 어떤 패턴을 고를지 따라가는 가이드.

## 라이선스

MIT
