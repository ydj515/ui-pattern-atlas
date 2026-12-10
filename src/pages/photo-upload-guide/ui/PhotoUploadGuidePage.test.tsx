import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it } from "vitest";

import { routes } from "@/app/router/routes";
import { LocaleProvider } from "@/shared/i18n/locale";

async function renderGuide() {
  const router = createMemoryRouter(routes, { initialEntries: ["/guides/sell-used-item"] });
  render(<RouterProvider router={router} />);
  await screen.findByRole("heading", { level: 1 });
  return userEvent.setup();
}

const choice = () => within(screen.getByRole("region", { name: "이 조건에서의 선택" }));
const method = (name: string) => screen.getByRole("radio", { name });
const photos = () => within(screen.getByRole("group", { name: "사진" }));
const mine = () => within(screen.getByRole("list", { name: "판매내역" }));
const wait = { timeout: 3000 };

async function addPhotos(user: ReturnType<typeof userEvent.setup>, count: number) {
  for (let photo = 0; photo < count; photo += 1) {
    await user.click(photos().getByRole("button", { name: /사진 추가/ }));
  }
}

describe("photo upload guide", () => {
  it("uploads every photo on posting and then lists the sale", async () => {
    const user = await renderGuide();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("고른 사진을 언제 올릴까?");
    expect(choice().getByText("등록할 때", { selector: "p" })).toBeVisible();
    expect(screen.getByRole("button", { name: "사진을 넣어 주세요" })).toBeDisabled();
    await addPhotos(user, 3);
    expect(photos().getByRole("listitem", { name: "사진 3, 올리기 전" })).toBeVisible();
    await user.click(screen.getByRole("button", { name: "등록하기" }));
    expect(screen.getByRole("status")).toHaveTextContent(/사진 올리는 중 \d\/3/);
    expect(await screen.findByText("판매 글을 올렸어요.", {}, wait)).toBeVisible();
    expect(mine().getByText("판매 중")).toBeVisible();
  });

  it("holds the whole post back when one photo drops", async () => {
    const user = await renderGuide();
    await user.click(screen.getByRole("button", { name: "자주 끊김" }));
    expect(choice().getByText("고르는 즉시", { selector: "p" })).toBeVisible();
    await addPhotos(user, 2);
    await user.click(screen.getByRole("button", { name: "등록하기" }));
    expect(await screen.findByRole("alert", {}, wait)).toHaveTextContent(
      "사진 1장을 올리지 못해 등록하지 못했어요.",
    );
    await user.click(screen.getByRole("button", { name: "다시 시도" }));
    expect(await screen.findByText("판매 글을 올렸어요.", {}, wait)).toBeVisible();
  });

  it("retries a dropped photo in place when photos go up as they are picked", async () => {
    const user = await renderGuide();
    await user.click(screen.getByRole("button", { name: "자주 끊김" }));
    await user.click(method("고르는 즉시"));
    await addPhotos(user, 2);
    expect(screen.getByRole("button", { name: "사진 올리는 중" })).toBeDisabled();
    await user.click(await photos().findByRole("button", { name: "사진 2 다시 올리기" }, wait));
    expect(await photos().findByRole("listitem", { name: "사진 2, 올림" }, wait)).toBeVisible();
    await user.click(screen.getByRole("button", { name: "등록하기" }));
    expect(mine().getByText("판매 중")).toBeVisible();
  });

  it("posts at once and uploads from the listings after posting", async () => {
    const user = await renderGuide();
    await user.click(screen.getByRole("button", { name: "느림" }));
    expect(choice().getByText("등록 후 뒤에서", { selector: "p" })).toBeVisible();
    await user.click(method("등록 후 뒤에서"));
    await addPhotos(user, 1);
    await user.click(screen.getByRole("button", { name: "등록하기" }));
    expect(mine().getByText("원목 접이식 의자")).toBeVisible();
    expect(mine().getByText("사진 올리는 중 0/1")).toBeVisible();
  });

  it("shows a dropped photo in the listings after posting", async () => {
    const user = await renderGuide();
    await user.click(screen.getByRole("button", { name: "자주 끊김" }));
    await user.click(method("등록 후 뒤에서"));
    await addPhotos(user, 2);
    await user.click(screen.getByRole("button", { name: "등록하기" }));
    expect(await mine().findByText("사진 1장을 올리지 못했어요.", {}, wait)).toBeVisible();
    await user.click(mine().getByRole("button", { name: "다시 시도" }));
    expect(await mine().findByText("판매 중", {}, wait)).toBeVisible();
  });

  it("opens in English", async () => {
    const router = createMemoryRouter(routes, { initialEntries: ["/guides/sell-used-item"] });
    render(
      <LocaleProvider locale="en">
        <RouterProvider router={router} />
      </LocaleProvider>,
    );
    expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent(
      "When should chosen photos go up?",
    );
    expect(screen.getByRole("button", { name: "Add a photo first" })).toBeDisabled();
  });
});
