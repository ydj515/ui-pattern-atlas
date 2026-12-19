# UI Pattern Atlas v1.4.2

v1.4.2는 카탈로그를 쓰다가 걸리던 문제를 고칩니다. 복사한 예제가 Atlas 밖에서 컴파일되지 않거나,
데모가 실패하면 빈 화면으로 남거나, 뒤로 가면 검색이 사라지거나, 링크가 엉뚱한 페이지를 가리키던
문제입니다.

사이트: <https://ui-pattern-atlas.pages.dev>

## 복사한 코드가 그대로 동작

- Usage 파일이 컴포넌트를 같은 폴더에서 불러옵니다(Atlas의 `@/shared/ui/patterns/...` 대신
  `./DropdownMenu`). 컴포넌트와 Usage 파일을 함께 복사하면 그대로 동작합니다([#80](https://github.com/ydj515/ui-pattern-atlas/issues/80)).
- 코드 탭, Markdown 페이지 복사, MCP `get_pattern_source`가 같은 파일을 줍니다.
- 모든 컴포넌트를 Usage 파일과 함께 별도 폴더에 두고 React만으로, Atlas 경로 별칭 없이 컴파일하는
  테스트를 추가했습니다([#96](https://github.com/ydj515/ui-pattern-atlas/issues/96)).

## 불러오지 못한 데모

라이브 데모를 불러오지 못하면 빈 화면으로 두지 않고 그 사실을 알리며 다시 시도를 제공합니다. 처음부터
다시 하기도 재시도합니다. 재시도도 실패하면 페이지를 새로고침하도록 안내합니다([#82](https://github.com/ydj515/ui-pattern-atlas/issues/82)).

## 검색

- 전체 주제와 비교 가이드 검색도 카탈로그처럼 주소(`?q=`)에 남습니다. 상세 페이지에서 뒤로 가거나,
  새로고침하거나, 공유한 링크를 열어도 같은 검색이 보이고, 전체 주제는 고른 주제도 함께 유지합니다.
  입력할 때마다 방문 기록이 쌓이지는 않습니다([#83](https://github.com/ydj515/ui-pattern-atlas/issues/83)).
- `before-after-slider` 같은 패턴 slug로 검색하면 카탈로그 검색, 명령 팔레트, MCP `search_patterns`
  모두에서 그 패턴이 맨 앞에 나옵니다. MCP는 `kind`를 `"concept"`나 `"all"`로 주지 않으면
  컴포넌트만 찾으므로, 개념의 slug는 둘 중 하나와 함께 검색해야 합니다([#84](https://github.com/ydj515/ui-pattern-atlas/issues/84)).
- 카탈로그 전체 검색에 이름, 질문, 단계가 맞는 사용 흐름 가이드도 패턴과 비교 가이드 옆에 나옵니다.
  사용 흐름 검색은 띄어쓰기와 대소문자를 가리지 않고, 단어마다 흐름 어디에서든 찾습니다([#81](https://github.com/ydj515/ui-pattern-atlas/issues/81)).

## 그 밖의 수정

- Markdown으로 복사한 페이지에서 개념과 컴포넌트 사이의 대안 링크가 대상의 실제 주소(`/patterns/…`
  또는 `/concepts/…`)를 가리키고, 영어 페이지에서는 `/en/`을 유지합니다([#85](https://github.com/ydj515/ui-pattern-atlas/issues/85)).
- `pnpm run dev`, `test`, `build`에서 Vite 설정이 확장자 없이 파일을 불러온다는 경고가 더 이상 나오지
  않습니다. 곧 나올 네이티브 설정 로더가 지원하지 않는 방식입니다([#99](https://github.com/ydj515/ui-pattern-atlas/issues/99)).

## 알려진 한계

- 패턴 데모 문구, 썸네일, 컴포넌트 소스는 여전히 한국어로만 제공합니다.

## 라이선스

MIT
