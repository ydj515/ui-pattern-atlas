import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it } from "vitest";

import { routes } from "@/app/router/routes";
import { LocaleProvider } from "@/shared/i18n/locale";

async function renderGuide() {
  const router = createMemoryRouter(routes, { initialEntries: ["/guides/delete-confirmation"] });
  render(<RouterProvider router={router} />);
  await screen.findByRole("heading", { level: 1 });
  return userEvent.setup();
}

const choice = () => within(screen.getByRole("region", { name: "이 조건에서의 선택" }));
const method = (name: string) => screen.getByRole("radio", { name });
const mailbox = () => within(screen.getByRole("region", { name: "메일함" }));
// The mail the guide asks to delete is the first from 북촌 서점 about new arrivals.
const target = () => mailbox().getAllByRole("checkbox", { name: /^북촌 서점새로 들어온 상품/ })[0]!;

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
    await user.click(within(dialog).getByRole("button", { name: "취소" }));
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(target()).toBeChecked();
    await user.click(mailbox().getByRole("button", { name: "삭제" }));
    await user.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "삭제" }));
    expect(await screen.findByText("1통을 영구 삭제했어요.")).toBeVisible();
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

  it("opens in English", async () => {
    const router = createMemoryRouter(routes, { initialEntries: ["/guides/delete-confirmation"] });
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
