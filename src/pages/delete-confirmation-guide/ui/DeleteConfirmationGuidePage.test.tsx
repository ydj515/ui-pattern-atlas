import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it } from "vitest";

import { routes } from "@/app/router/routes";
import { LocaleProvider } from "@/shared/i18n/locale";

async function renderGuide() {
  const router = createMemoryRouter(routes, { initialEntries: ["/guides/promo-mail-cleanup"] });
  render(<RouterProvider router={router} />);
  await screen.findByRole("heading", { level: 1 });
  return userEvent.setup();
}

const choice = () => within(screen.getByRole("region", { name: "이 조건에서의 선택" }));
const method = (name: string) => screen.getByRole("radio", { name });
const mailbox = () => within(screen.getByRole("region", { name: "메일함" }));
// The mail the guide asks to delete is the first from 북촌 서점 about new arrivals.
const target = () =>
  mailbox().getAllByRole("checkbox", { name: /^북촌 서점 새로 들어온 상품/ })[0]!;

describe("delete confirmation guide", () => {
  it("deletes one mail at once and brings it back with undo", async () => {
    const user = await renderGuide();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "메일을 지우기 전에 어떻게 확인할까?",
    );
    expect(choice().getByText("되돌리기", { selector: "p" })).toBeVisible();
    expect(screen.getByLabelText("별표 메일 섞임")).toBeDisabled();
    const before = mailbox().getAllByRole("listitem").length;
    await user.click(target());
    expect(mailbox().getByText("1통 선택")).toBeVisible();
    await user.click(mailbox().getByRole("button", { name: "삭제" }));
    expect(mailbox().getByText("1통을 삭제했어요.")).toBeVisible();
    expect(mailbox().getAllByRole("listitem")).toHaveLength(before - 1);
    await user.click(mailbox().getByRole("button", { name: "되돌리기" }));
    expect(await screen.findByText("1통을 되살렸어요.")).toBeVisible();
    expect(mailbox().getAllByRole("listitem")).toHaveLength(before);
  });

  it("moves mail deleted at once to the trash", async () => {
    const user = await renderGuide();
    await user.click(method("바로 삭제"));
    await user.click(target());
    await user.click(mailbox().getByRole("button", { name: "삭제" }));
    expect(await screen.findByText("1통을 휴지통으로 옮겼어요.")).toBeVisible();
    expect(mailbox().getByText("휴지통").parentElement).toHaveTextContent("휴지통1");
  });

  it("asks before deleting mail that cannot come back", async () => {
    const user = await renderGuide();
    await user.click(screen.getByLabelText("휴지통 없음"));
    expect(choice().getByText("확인 창", { selector: "p" })).toBeVisible();
    await user.click(method("확인 창"));
    await user.click(target());
    await user.click(mailbox().getByRole("button", { name: "삭제" }));
    const dialog = screen.getByRole("alertdialog", { name: "메일 1통을 삭제할까요?" });
    expect(dialog).toHaveAccessibleDescription("삭제하면 되살릴 수 없어요.");
    expect(within(dialog).getByRole("button", { name: "취소" })).toHaveFocus();
    // Tab and Shift+Tab go round the two buttons and never leave the dialog.
    await user.tab({ shift: true });
    expect(within(dialog).getByRole("button", { name: "삭제" })).toHaveFocus();
    await user.tab();
    expect(within(dialog).getByRole("button", { name: "취소" })).toHaveFocus();
    // The mailbox behind the dialog is out of reach until it closes.
    expect(target().closest("[inert]")).not.toBeNull();
    await user.click(within(dialog).getByRole("button", { name: "취소" }));
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(target()).toBeChecked();
    expect(target().closest("[inert]")).toBeNull();
    // Cancelling gives the focus back to Delete; once the mail is gone, it lands on the folder.
    await waitFor(() => expect(mailbox().getByRole("button", { name: "삭제" })).toHaveFocus());
    await user.click(mailbox().getByRole("button", { name: "삭제" }));
    await user.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "삭제" }));
    expect(await screen.findByText("1통을 영구 삭제했어요.")).toBeVisible();
    await waitFor(() => expect(mailbox().getByRole("heading", { name: "프로모션" })).toHaveFocus());
  });

  it("points out a starred mail among the promos deleted at once", async () => {
    const user = await renderGuide();
    await user.click(screen.getByRole("button", { name: "광고 30통" }));
    await user.click(screen.getByLabelText("별표 메일 섞임"));
    expect(choice().getByText("확인 창", { selector: "p" })).toBeVisible();
    await user.click(method("확인 창"));
    await user.click(mailbox().getByRole("checkbox", { name: "전체 선택" }));
    expect(mailbox().getByText("31통 선택")).toBeVisible();
    await user.click(mailbox().getByRole("button", { name: "삭제" }));
    expect(screen.getByRole("alertdialog", { name: "메일 31통을 삭제할까요?" })).toHaveTextContent(
      "별표 메일 1통이 포함돼 있어요.",
    );
  });

  it("stars a mail with its star, without ticking it, and warns before deleting it", async () => {
    const user = await renderGuide();
    await user.click(method("확인 창"));
    const star = mailbox().getAllByRole("button", { name: "북촌 서점 메일 별표" })[0]!;
    expect(star).toHaveAttribute("aria-pressed", "false");
    await user.click(star);
    expect(star).toHaveAttribute("aria-pressed", "true");
    expect(target()).not.toBeChecked();
    await user.click(target());
    await user.click(mailbox().getByRole("button", { name: "삭제" }));
    expect(screen.getByRole("alertdialog")).toHaveTextContent("별표 메일 1통이 포함돼 있어요.");
  });

  it("opens a mail, deletes it from there and restores it from the trash", async () => {
    const user = await renderGuide();
    await user.click(method("바로 삭제"));
    await user.click(mailbox().getAllByRole("button", { name: "북촌 서점 새로 들어온 상품" })[0]!);
    expect(mailbox().getByRole("heading", { name: "새로 들어온 상품" })).toBeVisible();
    await user.click(mailbox().getByRole("button", { name: "삭제" }));
    expect(screen.getByText("1통을 휴지통으로 옮겼어요.")).toBeVisible();
    await user.click(mailbox().getByRole("button", { name: /^휴지통/ }));
    await user.click(mailbox().getByRole("button", { name: "북촌 서점 메일 복원" }));
    expect(mailbox().getByText("휴지통이 비어 있어요.")).toBeVisible();
    await user.click(mailbox().getByRole("button", { name: /^프로모션/ }));
    expect(
      mailbox().getAllByRole("checkbox", { name: /^북촌 서점 새로 들어온 상품/ }),
    ).toHaveLength(2);
  });

  it("lists starred mail in its own folder", async () => {
    const user = await renderGuide();
    await user.click(mailbox().getAllByRole("button", { name: "을지 마트 메일 별표" })[0]!);
    await user.click(mailbox().getByRole("button", { name: /^별표편지함/ }));
    expect(mailbox().getByRole("button", { name: "을지 마트 이번 주 할인 소식" })).toBeVisible();
    await user.click(mailbox().getByRole("button", { name: /^받은편지함/ }));
    await user.click(
      mailbox().getByRole("button", { name: "성수 슈즈 주문하신 상품이 출발했어요" }),
    );
    expect(mailbox().getByText(/내일 도착할 예정이에요/)).toBeVisible();
  });

  it("finds mail by sender or subject and acts only on what it finds", async () => {
    const user = await renderGuide();
    const search = mailbox().getByRole("searchbox", { name: "메일 검색" });
    await user.type(search, "북촌");
    expect(screen.getByText("검색 결과 5통")).toBeInTheDocument();
    await user.click(mailbox().getByRole("checkbox", { name: "전체 선택" }));
    expect(mailbox().getByText("5통 선택")).toBeVisible();
    await user.clear(search);
    await user.type(search, "없는 메일");
    expect(mailbox().getByText("‘없는 메일’에 맞는 메일이 없어요.")).toBeVisible();
    await user.click(mailbox().getByRole("button", { name: "검색어 지우기" }));
    expect(search).toHaveValue("");
    expect(mailbox().getByRole("checkbox", { name: "전체 선택" })).not.toBeChecked();
  });

  it("counts unread mail and marks it read when opened or chosen", async () => {
    const user = await renderGuide();
    const promos = () => mailbox().getByRole("button", { name: /^프로모션/ });
    expect(promos()).toHaveTextContent("프로모션6");
    await user.click(mailbox().getAllByRole("button", { name: "북촌 서점 새로 들어온 상품" })[0]!);
    expect(promos()).toHaveTextContent("프로모션5");
    // The pressed row is gone, so the open mail takes the focus, and gives it back after.
    await waitFor(() =>
      expect(mailbox().getByRole("heading", { name: "새로 들어온 상품" })).toHaveFocus(),
    );
    await user.click(mailbox().getByRole("button", { name: "목록으로" }));
    await waitFor(() =>
      expect(
        mailbox().getAllByRole("button", { name: "북촌 서점 새로 들어온 상품" })[0],
      ).toHaveFocus(),
    );
    await user.click(mailbox().getByRole("checkbox", { name: "전체 선택" }));
    await user.click(mailbox().getByRole("button", { name: "읽음 표시" }));
    expect(screen.getByText("5통을 읽음으로 표시했어요.")).toBeVisible();
    expect(promos()).toHaveTextContent(/^프로모션$/);
    expect(mailbox().getByRole("button", { name: "읽음 표시" })).toBeDisabled();
  });

  it("stops a sender's promos from an open mail", async () => {
    const user = await renderGuide();
    await user.click(mailbox().getAllByRole("button", { name: "북촌 서점 새로 들어온 상품" })[0]!);
    await user.click(mailbox().getByRole("button", { name: "수신 거부" }));
    expect(mailbox().getAllByText("북촌 서점의 광고 메일을 더 이상 받지 않아요.")[0]).toBeVisible();
    expect(mailbox().queryByRole("button", { name: "수신 거부" })).not.toBeInTheDocument();
  });

  it("archives chosen mail and moves it back to Promotions", async () => {
    const user = await renderGuide();
    const before = mailbox().getAllByRole("listitem").length;
    await user.click(target());
    await user.click(mailbox().getByRole("button", { name: "보관" }));
    expect(screen.getByText("1통을 보관함으로 옮겼어요.")).toBeVisible();
    expect(mailbox().getAllByRole("listitem")).toHaveLength(before - 1);
    await user.click(mailbox().getByRole("button", { name: /^보관함/ }));
    await user.click(mailbox().getByRole("button", { name: "북촌 서점 메일 프로모션으로 옮기기" }));
    expect(screen.getByText("1통을 프로모션으로 옮겼어요.")).toBeVisible();
    expect(mailbox().getByText("보관한 메일이 없어요.")).toBeVisible();
    await user.click(mailbox().getByRole("button", { name: /^프로모션/ }));
    expect(mailbox().getAllByRole("listitem")).toHaveLength(before);
  });

  it("moves an open promo to the inbox", async () => {
    const user = await renderGuide();
    await user.click(mailbox().getAllByRole("button", { name: "북촌 서점 새로 들어온 상품" })[0]!);
    await user.click(mailbox().getByRole("button", { name: "받은편지함으로 옮기기" }));
    expect(screen.getByText("받은편지함으로 옮겼어요.")).toBeVisible();
    expect(
      mailbox().getAllByRole("checkbox", { name: /^북촌 서점 새로 들어온 상품/ }),
    ).toHaveLength(1);
    await user.click(mailbox().getByRole("button", { name: /^받은편지함/ }));
    expect(mailbox().getByRole("button", { name: "북촌 서점 새로 들어온 상품" })).toBeVisible();
  });

  it("ticks every promo from a sender to clear them together", async () => {
    const user = await renderGuide();
    await user.click(mailbox().getAllByRole("button", { name: "북촌 서점 새로 들어온 상품" })[0]!);
    await user.click(mailbox().getByRole("button", { name: "북촌 서점 메일 모두 선택" }));
    expect(
      screen.getByText("북촌 서점 메일 5통을 골랐어요. 한꺼번에 보관하거나 지울 수 있어요."),
    ).toBeVisible();
    expect(mailbox().getByRole("searchbox", { name: "메일 검색" })).toHaveValue("북촌 서점");
    expect(mailbox().getByText("5통 선택")).toBeVisible();
    await user.click(mailbox().getByRole("button", { name: "보관" }));
    expect(screen.getByText("5통을 보관함으로 옮겼어요.")).toBeVisible();
    expect(mailbox().getByText("‘북촌 서점’에 맞는 메일이 없어요.")).toBeVisible();
  });

  it("asks before emptying the trash and gives the focus back when kept", async () => {
    const user = await renderGuide();
    await user.click(method("바로 삭제"));
    await user.click(target());
    await user.click(mailbox().getByRole("button", { name: "삭제" }));
    await user.click(mailbox().getByRole("button", { name: /^휴지통/ }));
    const empty = mailbox().getByRole("button", { name: "휴지통 비우기" });
    await user.click(empty);
    const dialog = screen.getByRole("alertdialog", { name: "휴지통을 비울까요?" });
    expect(dialog).toHaveAccessibleDescription("메일 1통을 영구 삭제해요. 되살릴 수 없어요.");
    expect(within(dialog).getByRole("button", { name: "취소" })).toHaveFocus();
    await user.tab({ shift: true });
    expect(within(dialog).getByRole("button", { name: "비우기" })).toHaveFocus();
    await user.tab();
    expect(within(dialog).getByRole("button", { name: "취소" })).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    await waitFor(() => expect(empty).toHaveFocus());
    await user.click(empty);
    await user.click(
      within(screen.getByRole("alertdialog")).getByRole("button", { name: "비우기" }),
    );
    expect(screen.getByText("1통을 영구 삭제했어요.")).toBeVisible();
    expect(mailbox().getByText("휴지통이 비어 있어요.")).toBeVisible();
    expect(mailbox().getByRole("button", { name: "휴지통 비우기" })).toBeDisabled();
    await waitFor(() => expect(mailbox().getByRole("heading", { name: "휴지통" })).toHaveFocus());
  });

  it("brings back both mails when the second is deleted inside the first one's undo window", async () => {
    const user = await renderGuide();
    await user.click(screen.getByLabelText("휴지통 없음"));
    const before = mailbox().getAllByRole("listitem").length;
    await user.click(target());
    await user.click(mailbox().getByRole("button", { name: "삭제" }));
    // Another mail from the same sender.
    await user.click(target());
    await user.click(mailbox().getByRole("button", { name: "삭제" }));
    expect(mailbox().getByText("2통을 삭제했어요.")).toBeVisible();
    await user.click(mailbox().getByRole("button", { name: "되돌리기" }));
    expect(await screen.findByText("2통을 되살렸어요.")).toBeVisible();
    expect(mailbox().getAllByRole("listitem")).toHaveLength(before);
  });

  it("keeps the mailbox when the chosen amount is pressed again", async () => {
    const user = await renderGuide();
    const before = mailbox().getAllByRole("listitem").length;
    await user.click(target());
    await user.click(mailbox().getByRole("button", { name: "보관" }));
    await user.click(screen.getByRole("button", { name: "한 통", pressed: true }));
    expect(mailbox().getAllByRole("listitem")).toHaveLength(before - 1);
  });

  it("opens in English", async () => {
    const router = createMemoryRouter(routes, { initialEntries: ["/guides/promo-mail-cleanup"] });
    render(
      <LocaleProvider locale="en">
        <RouterProvider router={router} />
      </LocaleProvider>,
    );
    expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent(
      "How should a mailbox confirm before deleting mail?",
    );
    expect(screen.getByRole("checkbox", { name: "Select all" })).toBeVisible();
  });
});
