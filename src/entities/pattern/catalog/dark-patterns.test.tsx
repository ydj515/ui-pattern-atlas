import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentType } from "react";
import { describe, expect, it, vi } from "vitest";

import { AestheticUsabilityDemo } from "@/entities/pattern/catalog/aesthetic-usability-effect/AestheticUsabilityDemo";
import { AnchoringDemo } from "@/entities/pattern/catalog/anchoring/AnchoringDemo";
import { ChoiceOverloadDemo } from "@/entities/pattern/catalog/choice-overload/ChoiceOverloadDemo";
import { CompromiseEffectDemo } from "@/entities/pattern/catalog/compromise-effect/CompromiseEffectDemo";
import { ConfirmshamingDemo } from "@/entities/pattern/catalog/confirmshaming/ConfirmshamingDemo";
import { DefaultEffectDemo } from "@/entities/pattern/catalog/default-effect/DefaultEffectDemo";
import { DisguisedAdsDemo } from "@/entities/pattern/catalog/disguised-ads/DisguisedAdsDemo";
import { DohertyThresholdDemo } from "@/entities/pattern/catalog/doherty-threshold/DohertyThresholdDemo";
import { EndowmentEffectDemo } from "@/entities/pattern/catalog/endowment-effect/EndowmentEffectDemo";
import { FakeScarcityDemo } from "@/entities/pattern/catalog/fake-scarcity/FakeScarcityDemo";
import { FakeUrgencyDemo } from "@/entities/pattern/catalog/fake-urgency/FakeUrgencyDemo";
import { FittsLawDemo } from "@/entities/pattern/catalog/fitts-law/FittsLawDemo";
import { ForcedContinuityDemo } from "@/entities/pattern/catalog/forced-continuity/ForcedContinuityDemo";
import { FramingEffectDemo } from "@/entities/pattern/catalog/framing-effect/FramingEffectDemo";
import { GoalGradientDemo } from "@/entities/pattern/catalog/goal-gradient-effect/GoalGradientDemo";
import { HicksLawDemo } from "@/entities/pattern/catalog/hicks-law/HicksLawDemo";
import { HiddenCostsDemo } from "@/entities/pattern/catalog/hidden-costs/HiddenCostsDemo";
import { IkeaEffectDemo } from "@/entities/pattern/catalog/ikea-effect/IkeaEffectDemo";
import { JakobsLawDemo } from "@/entities/pattern/catalog/jakobs-law/JakobsLawDemo";
import { LeftDigitEffectDemo } from "@/entities/pattern/catalog/left-digit-effect/LeftDigitEffectDemo";
import { LossAversionDemo } from "@/entities/pattern/catalog/loss-aversion/LossAversionDemo";
import { MillersLawDemo } from "@/entities/pattern/catalog/millers-law/MillersLawDemo";
import { NaggingDemo } from "@/entities/pattern/catalog/nagging/NaggingDemo";
import { PeakEndDemo } from "@/entities/pattern/catalog/peak-end-rule/PeakEndDemo";
import { PreCheckedOptInDemo } from "@/entities/pattern/catalog/pre-checked-opt-in/PreCheckedOptInDemo";
import { ProgressiveDisclosureDemo } from "@/entities/pattern/catalog/progressive-disclosure/ProgressiveDisclosureDemo";
import { RoachMotelDemo } from "@/entities/pattern/catalog/roach-motel/RoachMotelDemo";
import { ScarcityDemo } from "@/entities/pattern/catalog/scarcity/ScarcityDemo";
import { SneakIntoBasketDemo } from "@/entities/pattern/catalog/sneak-into-basket/SneakIntoBasketDemo";
import { SocialProofDemo } from "@/entities/pattern/catalog/social-proof/SocialProofDemo";
import { SunkCostDemo } from "@/entities/pattern/catalog/sunk-cost-effect/SunkCostDemo";
import { TeslersLawDemo } from "@/entities/pattern/catalog/teslers-law/TeslersLawDemo";
import { VariableRewardDemo } from "@/entities/pattern/catalog/variable-reward/VariableRewardDemo";
import { VonRestorffDemo } from "@/entities/pattern/catalog/von-restorff-effect/VonRestorffDemo";
import { ZeigarnikDemo } from "@/entities/pattern/catalog/zeigarnik-effect/ZeigarnikDemo";

const DARK_PATTERN_DEMOS: readonly (readonly [
  string,
  ComponentType,
  string,
  string,
  string,
  string,
])[] = [
  [
    "Confirmshaming",
    ConfirmshamingDemo,
    "다크 패턴",
    "바른 방법",
    "거절하는 사람을 놀리는 문구예요",
    "두 선택지를 같은 말투로 써요",
  ],
  [
    "PreCheckedOptIn",
    PreCheckedOptInDemo,
    "다크 패턴",
    "바른 방법",
    "마케팅 동의가 미리 켜져 있어요",
    "선택 동의는 직접 켜게 해요",
  ],
  [
    "RoachMotel",
    RoachMotelDemo,
    "다크 패턴",
    "바른 방법",
    "가입은 버튼 하나인데 해지는 전화로만 돼요",
    "가입한 곳에서 같은 방법으로 해지해요",
  ],
  [
    "HiddenCosts",
    HiddenCostsDemo,
    "다크 패턴",
    "바른 방법",
    "마지막 결제 단계에서 처음 붙는 비용이에요",
    "처음부터 모든 비용이 든 가격을 보여 줘요",
  ],
  [
    "FakeUrgency",
    FakeUrgencyDemo,
    "다크 패턴",
    "바른 방법",
    "새로고침하면 시간이 다시 처음부터 시작돼요",
    "실제로 끝나는 날짜와 시간을 알려요",
  ],
  [
    "DisguisedAds",
    DisguisedAdsDemo,
    "다크 패턴",
    "바른 방법",
    "광고가 진짜 다운로드 버튼처럼 보여요",
    "광고에는 광고라고 표시하고 따로 둬요",
  ],
  [
    "Nagging",
    NaggingDemo,
    "다크 패턴",
    "바른 방법",
    "닫아도 다음 화면에서 또 물어요",
    "다시 묻지 않기를 존중해요",
  ],
  [
    "SneakIntoBasket",
    SneakIntoBasketDemo,
    "다크 패턴",
    "바른 방법",
    "고르지 않은 배송 보험이 자동으로 담겼어요",
    "추가 상품은 직접 고를 때만 담아요",
  ],
  [
    "FakeScarcity",
    FakeScarcityDemo,
    "다크 패턴",
    "바른 방법",
    "재고와 상관없이 늘 1개 남았다고 보여요",
    "실제 재고만 압박 없이 알려요",
  ],
  [
    "ForcedContinuity",
    ForcedContinuityDemo,
    "다크 패턴",
    "바른 방법",
    "체험이 끝나면 알림 없이 바로 결제돼요",
    "결제 날짜와 금액을 알리고 하루 전에 다시 알려요",
  ],
];

const EXAMPLE_COMPARE_DEMOS: readonly (readonly [
  string,
  ComponentType,
  string,
  string,
  string,
  string,
  string,
])[] = [
  [
    "LossAversion",
    LossAversionDemo,
    "아마존 프라임 예시",
    "이득으로 말하기",
    "손실로 말하기",
    "받는 이득으로 말하면 부담 없이 읽혀요",
    "같은 쿠폰도 잃는다고 하면 더 크게 느껴져요. 압박하지 않게 쓰세요",
  ],
  [
    "DefaultEffect",
    DefaultEffectDemo,
    "애플 iOS 예시",
    "기본값 없음",
    "기본값 있음",
    "아무것도 골라져 있지 않으면 직접 정해야 해요",
    "미리 정한 값을 그대로 고르는 사람이 많아요. 사용자에게 이로운 값을 기본으로 두세요",
  ],
  [
    "SocialProof",
    SocialProofDemo,
    "에어비앤비 예시",
    "정보만",
    "다른 사람의 선택",
    "상품 정보만으로 판단해야 해요",
    "다른 사람의 실제 선택이 판단을 돕지만, 숫자는 사실이어야 해요",
  ],
  [
    "Scarcity",
    ScarcityDemo,
    "부킹닷컴 예시",
    "제약 없음",
    "실제 제약 알리기",
    "남은 좌석을 모르면 나중에 예매하려다 놓칠 수 있어요",
    "실제 남은 수를 담담하게 알리면 결정을 도와요",
  ],
  [
    "FramingEffect",
    FramingEffectDemo,
    "노션 예시",
    "지방 20%",
    "무지방 80%",
    "지방 20%라고 하면 지방이 많아 보여요",
    "같은 요거트도 무지방 80%라고 하면 더 건강해 보여요",
  ],
  [
    "Anchoring",
    AnchoringDemo,
    "스팀 예시",
    "가격만",
    "기준 가격 먼저",
    "49,000원만 보면 싼지 비싼지 판단하기 어려워요",
    "처음 본 숫자가 기준이 돼요. 실제로 판매된 적 있는 가격만 쓰세요",
  ],
  [
    "MillersLaw",
    MillersLawDemo,
    "스트라이프 예시",
    "한꺼번에 나열",
    "묶음으로 나누기",
    "긴 번호가 이어져 있으면 중간 자릿수를 놓치기 쉬워요",
    "3~4자리씩 끊어 보여 주면 단기 기억 부담이 확 줄어요",
  ],
  [
    "DohertyThreshold",
    DohertyThresholdDemo,
    "슬랙 예시",
    "0.4초 초과 대기",
    "0.4초 이내 즉시 반응",
    "응답 전까지 화면이 멈춰 있어 다시 눌러야 할지 망설여져요",
    "즉시 반영하거나 진행 표시를 바로 띄워 몰입을 유지해요",
  ],
  [
    "TeslersLaw",
    TeslersLawDemo,
    "우버 예시",
    "사용자가 직접 처리",
    "시스템이 복잡성 흡수",
    "시·도, 우편번호, 도로명을 모두 따로 입력해야 해요",
    "도로명 하나만 찾으면 나머지는 시스템이 자동으로 채워요",
  ],
  [
    "AestheticUsability",
    AestheticUsabilityDemo,
    "캔바 예시",
    "정렬·여백 없음",
    "여백·위계 정돈",
    "기능은 같아도 시각적 정돈이 없으면 복잡하게 느껴져요",
    "간격과 글자 위계를 맞추면 같은 기능도 신뢰감 있고 쉬워 보여요",
  ],
  [
    "ProgressiveDisclosure",
    ProgressiveDisclosureDemo,
    "애플 예시",
    "처음부터 전부 노출",
    "필요할 때만 노출",
    "아직 쓸 일이 없는 옵션까지 한꺼번에 보이면 화면이 복잡해져요",
    "핵심 설정만 먼저 두고, 고급·조건부 옵션은 필요할 때만 드러내요",
  ],
  [
    "GoalGradient",
    GoalGradientDemo,
    "나이키 런 클럽 예시",
    "0부터 빈 쿠폰",
    "이미 시작된 쿠폰",
    "시작점이 비어 있으면 10칸이 멀게 느껴져요",
    "초기 2칸이 채워져 보이면 목표에 더 가까워 보여 빠르게 채워요",
  ],
  [
    "VariableReward",
    VariableRewardDemo,
    "틱톡 예시",
    "매번 같은 고정 보상",
    "예측 어려운 새 발견",
    "결과가 완전히 예측되면 몇 번 만에 흥미가 식어요",
    "매번 다른 콘텐츠나 발견이 이어지면 다시 열어 보게 돼요. 멈춤 지점도 함께 두세요",
  ],
  [
    "IkeaEffect",
    IkeaEffectDemo,
    "피그마 예시",
    "고정된 기본 화면",
    "직접 골라 완성한 화면",
    "손댈 여지가 없으면 남의 화면처럼 느껴져 금방 떠나요",
    "색·위젯을 몇 가지만 직접 골라도 ‘내 공간’으로 애착이 생겨요",
  ],
  [
    "EndowmentEffect",
    EndowmentEffectDemo,
    "드롭박스 예시",
    "비어 있는 체험 공간",
    "내 기록이 쌓인 공간",
    "내 기록이 없으면 다른 서비스로 옮겨도 아쉬움이 없어요",
    "내 파일과 설정이 쌓이면 가치를 더 크게 느끼지만, 내보내기는 늘 자유로워야 해요",
  ],
  [
    "SunkCost",
    SunkCostDemo,
    "깃허브 예시",
    "누적 기록 미표시",
    "연속 기록 시각화",
    "어제까지 얼마나 했는지 안 보이면 하루 걸러도 체감이 적어요",
    "쌓아 온 노력이 보이면 습관을 이어 가지만, 쉬는 날 배려도 함께 두세요",
  ],
];

describe("dark pattern and UX psychology demos", () => {
  it.each(DARK_PATTERN_DEMOS)(
    "%s compares both versions side by side and toggles diff callouts",
    async (_name, Demo, leftLabel, rightLabel, leftNote, rightNote) => {
      const user = userEvent.setup();
      const { container } = render(<Demo />);

      const left = screen.getByRole("region", { name: leftLabel });
      const right = screen.getByRole("region", { name: rightLabel });
      expect(within(left).getByText(leftNote)).toBeInTheDocument();
      expect(within(right).getByText(rightNote)).toBeInTheDocument();

      const diffToggle = screen.getByRole("button", { name: "차이 강조" });
      expect(diffToggle).toHaveAttribute("aria-pressed", "true");
      expect(container.querySelectorAll('[data-diff-mark="on"]').length).toBeGreaterThan(0);

      await user.click(diffToggle);
      expect(diffToggle).toHaveAttribute("aria-pressed", "false");
      expect(container.querySelectorAll('[data-diff-mark="on"]').length).toBe(0);
    },
  );

  it.each(EXAMPLE_COMPARE_DEMOS)(
    "%s opens on its service example and switches to the side-by-side comparison",
    async (_name, Demo, serviceLabel, leftLabel, rightLabel, leftNote, rightNote) => {
      const user = userEvent.setup();
      const { container } = render(<Demo />);

      expect(screen.getByRole("radio", { name: serviceLabel })).toBeChecked();
      expect(screen.getByText("공식 동작을 바탕으로 재구성한 예시")).toBeInTheDocument();

      await user.click(screen.getByRole("radio", { name: "원리 비교" }));
      const left = screen.getByRole("region", { name: leftLabel });
      const right = screen.getByRole("region", { name: rightLabel });
      expect(within(left).getByText(leftNote)).toBeInTheDocument();
      expect(within(right).getByText(rightNote)).toBeInTheDocument();

      const diffToggle = screen.getByRole("button", { name: "차이 강조" });
      expect(container.querySelectorAll('[data-diff-mark="on"]').length).toBeGreaterThan(0);
      await user.click(diffToggle);
      expect(container.querySelectorAll('[data-diff-mark="on"]').length).toBe(0);
    },
  );

  it("interactive cognitive-bias and pricing service examples update their status", async () => {
    const user = userEvent.setup();

    const loss = render(<LossAversionDemo />);
    await user.click(screen.getByRole("button", { name: "멤버십 해지 진행" }));
    expect(screen.getByText("해지하면 아래 혜택이 사라져요")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "혜택 유지하기" }));
    expect(screen.getByRole("status")).toHaveTextContent("멤버십을 유지했어요");
    loss.unmount();

    const def = render(<DefaultEffectDemo />);
    const sw = screen.getByRole("switch", { name: "최적화된 배터리 충전" });
    expect(sw).toHaveAttribute("aria-checked", "true");
    await user.click(sw);
    expect(sw).toHaveAttribute("aria-checked", "false");
    def.unmount();

    const social = render(<SocialProofDemo />);
    await user.click(screen.getByRole("button", { name: "숙소 정보만" }));
    expect(screen.queryByText("후기 248개")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "게스트 선호 표시" }));
    expect(screen.getByText("후기 248개")).toBeInTheDocument();
    social.unmount();

    const scarcity = render(<ScarcityDemo />);
    await user.click(screen.getByRole("button", { name: "객실 예약" }));
    expect(screen.getByText("남은 객실 1개")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "객실 예약" }));
    expect(screen.getByText("선택한 날짜 매진")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "초기화" }));
    expect(screen.getByText("남은 객실 2개")).toBeInTheDocument();
    scarcity.unmount();

    const framing = render(<FramingEffectDemo />);
    await user.click(screen.getByRole("button", { name: "월 결제" }));
    expect(screen.getByText("월 $10")).toBeInTheDocument();
    expect(screen.getByText("연 환산 $120")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "연 결제 · 20% 절약" }));
    expect(screen.getByText("월 $8")).toBeInTheDocument();
    expect(screen.getByText("연 $96 일시 결제")).toBeInTheDocument();
    framing.unmount();

    const anchoring = render(<AnchoringDemo />);
    await user.click(screen.getByRole("button", { name: "할인가만" }));
    expect(screen.queryByText("-50%")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "정가·할인율 표시" }));
    expect(screen.getByText("-50%")).toBeInTheDocument();
    anchoring.unmount();

    const compromise = render(<CompromiseEffectDemo />);
    await user.click(screen.getByRole("checkbox", { name: "Venti(큰 크기) 포함" }));
    expect(screen.getByRole("status")).toHaveTextContent("가장 큰 옵션");
    await user.click(screen.getByRole("checkbox", { name: "Venti(큰 크기) 포함" }));
    expect(screen.getByRole("status")).toHaveTextContent("중간 크기");
    compromise.unmount();

    render(<LeftDigitEffectDemo />);
    await user.click(screen.getByRole("button", { name: "10,000원" }));
    expect(screen.getByRole("status")).toHaveTextContent("앞자리가 10");
    await user.click(screen.getByRole("button", { name: "9,900원" }));
    expect(screen.getByRole("status")).toHaveTextContent("만 원 아래");
  });

  it("SneakIntoBasket updates the honest cart total only when the user opts into insurance", async () => {
    const user = userEvent.setup();
    render(<SneakIntoBasketDemo />);

    const goodSide = screen.getByRole("region", { name: "바른 방법" });
    const checkbox = within(goodSide).getByRole("checkbox", { name: "배송 보험 3,000원 추가" });
    expect(checkbox).not.toBeChecked();
    expect(within(goodSide).getByText("합계 39,000원")).toBeInTheDocument();

    await user.click(checkbox);
    expect(checkbox).toBeChecked();
    expect(within(goodSide).getByText("합계 42,000원")).toBeInTheDocument();
  });

  it("HicksLaw replays the Google single search box flow and keeps the 12-vs-4 comparison", async () => {
    const user = userEvent.setup();
    render(<HicksLawDemo />);
    expect(screen.getByRole("radio", { name: "구글 예시" })).toBeChecked();
    expect(screen.getByText("공식 동작을 바탕으로 재구성한 예시")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "메뉴 12개" }));
    expect(screen.getByRole("status")).toHaveTextContent("시선이 흩어져요");

    await user.click(screen.getByRole("button", { name: "검색창 하나" }));
    await user.click(screen.getByRole("button", { name: "검색" }));
    expect(screen.getByText(/근처 카페 검색 결과/)).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("근처 카페");

    await user.click(screen.getByRole("radio", { name: "선택지 12개" }));
    expect(screen.getByRole("status")).toHaveTextContent("고를 것이 많을수록 결정이 느려져요");

    await user.click(screen.getByRole("radio", { name: "묶어서 4개" }));
    expect(screen.getByRole("status")).toHaveTextContent(
      "자주 찾는 것부터 묶어 줄이면 빨리 골라요",
    );
  });

  it("FittsLaw compares the YouTube player large center/skip zones and tiny corner play button", async () => {
    const user = userEvent.setup();
    render(<FittsLawDemo />);
    expect(screen.getByRole("radio", { name: "유튜브 예시" })).toBeChecked();
    expect(screen.getByText("공식 동작을 바탕으로 재구성한 예시")).toBeInTheDocument();

    const centerPlay = screen.getByRole("button", { name: "가운데 큰 재생 버튼" });
    const cornerPlay = screen.getByRole("button", { name: "구석 작은 재생 버튼" });
    await user.click(centerPlay);
    expect(centerPlay).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("status")).toHaveTextContent("가운데 큰 재생 버튼");

    await user.click(screen.getByRole("button", { name: "+10초" }));
    expect(screen.getByText("01:20 / 08:40")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("01:20로 10초 이동");

    await user.click(cornerPlay);
    expect(cornerPlay).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("status")).toHaveTextContent("구석 작은 재생 버튼");

    await user.click(screen.getByRole("radio", { name: "작고 먼 버튼" }));
    expect(screen.getByRole("status")).toHaveTextContent("작고 먼 버튼은 누르는 데 오래 걸려요");

    await user.click(screen.getByRole("radio", { name: "크고 가까운 버튼" }));
    expect(screen.getByRole("status")).toHaveTextContent(
      "크고 엄지 가까이 있는 버튼은 빨리 눌러요",
    );
  });

  it("JakobsLaw replays the Instagram Reels familiar layout and keeps the header comparison", async () => {
    const user = userEvent.setup();
    render(<JakobsLawDemo />);
    expect(screen.getByRole("radio", { name: "릴스 예시" })).toBeChecked();
    expect(screen.getByText("30초 파스타 레시피")).toBeInTheDocument();

    const like = screen.getByRole("button", { name: "좋아요" });
    await user.click(like);
    expect(like).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: "댓글" }));
    expect(screen.getByText("댓글 34개 열림")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "다음 릴스" }));
    expect(screen.getByText("퇴근길 서울 노을")).toBeInTheDocument();

    await user.click(screen.getByRole("radio", { name: "낯선 배치" }));
    expect(screen.getByRole("status")).toHaveTextContent(
      "장바구니와 검색 위치가 다른 서비스와 달라 헤매요",
    );
    await user.click(screen.getByRole("radio", { name: "익숙한 배치" }));
    expect(screen.getByRole("status")).toHaveTextContent("다른 서비스에서 익힌 자리에 둬요");
  });

  it("VonRestorff highlights the Spotify green play button alongside the pricing comparison", async () => {
    const user = userEvent.setup();
    render(<VonRestorffDemo />);
    expect(screen.getByRole("radio", { name: "스포티파이 예시" })).toBeChecked();
    const play = screen.getByRole("button", { name: "재생" });
    await user.click(play);
    expect(screen.getByRole("button", { name: "일시정지" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("status")).toHaveTextContent("초록색 재생 버튼");

    await user.click(screen.getByRole("radio", { name: "모두 같게" }));
    expect(screen.getByRole("status")).toHaveTextContent(
      "세 요금제가 똑같아 보여 기억에 남지 않아요",
    );
    await user.click(screen.getByRole("radio", { name: "하나만 다르게" }));
    expect(screen.getByRole("status")).toHaveTextContent("하나만 다르게 하면 눈에 띄고 기억돼요");
  });

  it("PeakEnd replays the Duolingo completion screen alongside the delivery comparison", async () => {
    const user = userEvent.setup();
    render(<PeakEndDemo />);
    expect(screen.getByRole("radio", { name: "듀오링고 예시" })).toBeChecked();
    await user.click(screen.getByRole("button", { name: "제출" }));
    expect(screen.getByText("레슨 완료!")).toBeInTheDocument();
    expect(screen.getByText("+20 XP")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "다시 풀기" }));
    expect(screen.getByRole("button", { name: "제출" })).toBeInTheDocument();

    await user.click(screen.getByRole("radio", { name: "밋밋한 끝" }));
    expect(screen.getByRole("status")).toHaveTextContent(
      "배송은 잘 됐지만 끝이 밋밋해 기억에 남지 않아요",
    );
    await user.click(screen.getByRole("radio", { name: "좋은 끝" }));
    expect(screen.getByRole("status")).toHaveTextContent(
      "마지막 순간을 챙기면 전체 경험이 좋게 기억돼요",
    );
  });

  it("Zeigarnik replays the LinkedIn profile completion step alongside the progress comparison", async () => {
    const user = userEvent.setup();
    render(<ZeigarnikDemo />);
    expect(screen.getByRole("radio", { name: "링크드인 예시" })).toBeChecked();
    expect(screen.getByRole("progressbar", { name: "프로필 완성도" })).toHaveAttribute(
      "aria-valuenow",
      "4",
    );
    await user.click(screen.getByRole("button", { name: "기술 추가" }));
    expect(screen.getByRole("progressbar", { name: "프로필 완성도" })).toHaveAttribute(
      "aria-valuenow",
      "5",
    );
    expect(screen.getByText("프로필 완성")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "되돌리기" }));
    expect(screen.getByRole("button", { name: "기술 추가" })).toBeInTheDocument();

    await user.click(screen.getByRole("radio", { name: "진행률 없음" }));
    expect(screen.getByRole("status")).toHaveTextContent("무엇이 남았는지 몰라 끝까지 하지 않아요");
    await user.click(screen.getByRole("radio", { name: "남은 일 보이기" }));
    expect(screen.getByRole("status")).toHaveTextContent(
      "끝내지 못한 일이 보이면 마무리하고 싶어져요",
    );
  });

  it("ChoiceOverload replays the Netflix Top 10 narrowing scene alongside the jam comparison", async () => {
    const user = userEvent.setup();
    render(<ChoiceOverloadDemo />);
    expect(screen.getByRole("radio", { name: "넷플릭스 예시" })).toBeChecked();
    await user.click(screen.getByRole("button", { name: "전체 24편" }));
    expect(screen.getByRole("status")).toHaveTextContent("전체 24편이 한 번에 보이면");

    await user.click(screen.getByRole("button", { name: "오늘의 TOP 10" }));
    await user.click(screen.getByRole("button", { name: /서울 느와르/ }));
    expect(screen.getByRole("status")).toHaveTextContent("서울 느와르 재생 중");

    await user.click(screen.getByRole("radio", { name: "잼 24가지" }));
    expect(screen.getByRole("status")).toHaveTextContent("종류가 너무 많아 비교하다 그냥 지나쳐요");
    await user.click(screen.getByRole("radio", { name: "6가지와 추천" }));
    expect(screen.getByRole("status")).toHaveTextContent(
      "고를 수를 줄이고 처음 고를 것을 추천하면 결정하기 쉬워요",
    );
  });

  it("ProgressiveDisclosure toggles advanced print options in the Apple example", async () => {
    const user = userEvent.setup();
    render(<ProgressiveDisclosureDemo />);
    expect(screen.getByRole("radio", { name: "애플 예시" })).toBeChecked();

    const toggle = screen.getByRole("button", { name: /고급 옵션/ });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByText("양면 인쇄")).not.toBeVisible();

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("양면 인쇄")).toBeVisible();
    expect(screen.getByRole("status")).toHaveTextContent("고급 옵션을 펼쳐");

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByText("양면 인쇄")).not.toBeVisible();
  });

  it("DohertyThreshold cancels a pending slow send when switching response modes", () => {
    vi.useFakeTimers();
    try {
      render(<DohertyThresholdDemo />);
      act(() => {
        screen.getByRole("button", { name: "응답 대기 (0.9초)" }).click();
      });
      act(() => {
        screen.getByRole("button", { name: "메시지 보내기" }).click();
      });
      expect(screen.getByText("서버 응답 기다리는 중…")).toBeInTheDocument();

      act(() => {
        screen.getByRole("button", { name: "즉시 반영 (0.1초)" }).click();
      });
      expect(screen.getByText("전송 버튼을 눌러 반응 차이를 느껴 보세요")).toBeInTheDocument();

      act(() => {
        vi.advanceTimersByTime(1000);
      });
      expect(screen.queryByText("전송됨")).not.toBeInTheDocument();
      expect(screen.getByText("전송 버튼을 눌러 반응 차이를 느껴 보세요")).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });
});
