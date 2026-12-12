import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it, vi } from "vitest";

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

const picker = () => within(screen.getByRole("dialog", { name: "사진 선택" }));

/** Picks the first album photos in order and adds them. */
async function addPhotos(user: ReturnType<typeof userEvent.setup>, count: number) {
  await user.click(photos().getByRole("button", { name: /사진 추가/ }));
  for (let photo = 1; photo <= count; photo += 1) {
    await user.click(picker().getByRole("button", { name: `앨범 사진 ${photo}` }));
  }
  await user.click(picker().getByRole("button", { name: /^완료/ }));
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
    // Only the dropped photo goes up again; the one already up still counts.
    await user.click(screen.getByRole("button", { name: "다시 시도" }));
    expect(screen.getByRole("status")).toHaveTextContent("사진 올리는 중 1/2");
    expect(await screen.findByText("판매 글을 올렸어요.", {}, wait)).toBeVisible();
  });

  it("keeps the form when the chosen connection is pressed again", async () => {
    const user = await renderGuide();
    await addPhotos(user, 1);
    await user.click(screen.getByRole("button", { name: "빠름", pressed: true }));
    expect(photos().getAllByRole("listitem")).toHaveLength(2);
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

  it("keeps the posted sale and its uploads after the form closes", async () => {
    const user = await renderGuide();
    await user.click(method("등록 후 뒤에서"));
    await addPhotos(user, 1);
    await user.click(screen.getByRole("button", { name: "등록하기" }));
    await user.click(screen.getByRole("button", { name: "닫기" }));
    expect(mine().getByText("원목 접이식 의자")).toBeVisible();
    expect(await mine().findByText("판매 중", {}, wait)).toBeVisible();
  });

  it("keeps an earlier sale when another one is posted", async () => {
    const user = await renderGuide();
    await user.click(method("등록 후 뒤에서"));
    await addPhotos(user, 1);
    await user.click(screen.getByRole("button", { name: "등록하기" }));
    await user.click(screen.getByRole("button", { name: "닫기" }));
    await user.click(screen.getByRole("button", { name: "글쓰기" }));
    const title = screen.getByRole("textbox", { name: "제목" });
    await user.clear(title);
    await user.type(title, "철제 책장");
    await addPhotos(user, 1);
    await user.click(screen.getByRole("button", { name: "등록하기" }));
    expect(mine().getByText("철제 책장")).toBeVisible();
    expect(mine().getByText("원목 접이식 의자")).toBeVisible();
    // Both sales finish their own uploads.
    await waitFor(() => expect(mine().getAllByText("판매 중")).toHaveLength(2), wait);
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

  it("removes a photo and makes the next one the cover", async () => {
    const user = await renderGuide();
    await addPhotos(user, 3);
    expect(photos().getByRole("listitem", { name: "사진 1 (대표 사진), 올리기 전" })).toBeVisible();
    await user.click(photos().getByRole("button", { name: "사진 1 지우기" }));
    expect(photos().getAllByRole("listitem")).toHaveLength(3);
    expect(photos().getByRole("listitem", { name: "사진 1 (대표 사진), 올리기 전" })).toBeVisible();
    await waitFor(() =>
      expect(photos().getByRole("button", { name: "사진 1 지우기" })).toHaveFocus(),
    );
    expect(photos().getByRole("button", { name: /사진 추가/ })).toHaveTextContent("2/5");
  });

  it("asks for a title and a price before posting, and lists a giveaway as free", async () => {
    const user = await renderGuide();
    await addPhotos(user, 1);
    const title = screen.getByRole("textbox", { name: "제목" });
    const price = screen.getByRole("textbox", { name: "가격" });
    expect(price).toHaveValue("25,000");
    await user.clear(title);
    await user.clear(price);
    await user.click(screen.getByRole("button", { name: "등록하기" }));
    expect(title).toHaveFocus();
    expect(title).toHaveAccessibleDescription("제목을 적어 주세요.");
    expect(price).toHaveAccessibleDescription("가격을 적거나 나눔하기를 골라 주세요.");
    await user.type(title, "캠핑 의자 두 개");
    await user.type(price, "0012000");
    expect(price).toHaveValue("12,000");
    await user.click(screen.getByRole("checkbox", { name: "가격 제안 받기" }));
    await user.click(screen.getByRole("checkbox", { name: "나눔하기" }));
    expect(price).toBeDisabled();
    expect(screen.getByRole("checkbox", { name: "가격 제안 받기" })).not.toBeChecked();
    await user.type(screen.getByRole("textbox", { name: "설명" }), "성수역 앞");
    expect(screen.getByText("5/1,000")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "등록하기" }));
    expect(await mine().findByText("캠핑 의자 두 개", {}, wait)).toBeVisible();
    expect(mine().getByText("나눔")).toBeVisible();
  });

  it("picks photos in order from the album and refuses a video and a sixth photo", async () => {
    const user = await renderGuide();
    await addPhotos(user, 2);
    await user.click(photos().getByRole("button", { name: /사진 추가/ }));
    expect(picker().getByRole("heading", { name: "사진 선택" })).toHaveFocus();
    await user.click(picker().getByRole("button", { name: "동영상 0:12" }));
    expect(picker().getByRole("alert")).toHaveTextContent("동영상은 올릴 수 없어요.");
    for (const photo of [3, 4, 5]) {
      await user.click(picker().getByRole("button", { name: `앨범 사진 ${photo}` }));
    }
    await user.click(picker().getByRole("button", { name: "앨범 사진 6" }));
    expect(picker().getByRole("alert")).toHaveTextContent("사진은 5장까지 올릴 수 있어요.");
    await user.click(picker().getByRole("button", { name: "완료 3" }));
    expect(photos().getByRole("button", { name: /사진 추가/ })).toHaveTextContent("5/5");
    expect(photos().getByRole("button", { name: /사진 추가/ })).toBeDisabled();
  });

  it("adds pictures from the device and says which files it left out", async () => {
    await renderGuide();
    const user = userEvent.setup({ applyAccept: false });
    await user.click(photos().getByRole("button", { name: /사진 추가/ }));
    // The form behind the picker is out of reach while it is open.
    expect(
      screen.getByRole("button", { name: "사진을 넣어 주세요" }).closest("[inert]"),
    ).not.toBeNull();
    const big = new File(["x"], "큰사진.jpg", { type: "image/jpeg" });
    Object.defineProperty(big, "size", { value: 12 * 1024 * 1024 });
    await user.upload(picker().getByLabelText("내 기기에서 고르기"), [
      new File(["x"], "의자.jpg", { type: "image/jpeg" }),
      new File(["x"], "영수증.pdf", { type: "application/pdf" }),
      big,
    ]);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(photos().getByRole("listitem", { name: "사진 1 (대표 사진), 올리기 전" })).toBeVisible();
    expect(photos().getByRole("alert")).toHaveTextContent(
      "영수증.pdf은(는) JPG·PNG·HEIC 파일이 아니라 넣지 못했어요. 큰사진.jpg은(는) 10MB가 넘어 넣지 못했어요.",
    );
  });

  it("moves a photo to the cover", async () => {
    const user = await renderGuide();
    await addPhotos(user, 3);
    await user.click(photos().getByRole("button", { name: "사진 3 순서 바꾸기" }));
    const tools = within(screen.getByRole("toolbar", { name: "사진 3 옮기기" }));
    expect(tools.getByRole("button", { name: "뒤로" })).toBeDisabled();
    await user.click(tools.getByRole("button", { name: "앞으로" }));
    expect(screen.getByText("2번째로 옮겼어요.")).toBeInTheDocument();
    await user.click(
      within(screen.getByRole("toolbar", { name: "사진 2 옮기기" })).getByRole("button", {
        name: "대표 사진으로",
      }),
    );
    expect(screen.getByText("대표 사진으로 옮겼어요.")).toBeInTheDocument();
    expect(
      within(screen.getByRole("toolbar", { name: "사진 1 옮기기" })).getByRole("button", {
        name: "앞으로",
      }),
    ).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "완료" }));
    expect(screen.queryByRole("toolbar")).not.toBeInTheDocument();
  });

  it("keeps a draft on closing and brings it back", async () => {
    const user = await renderGuide();
    await addPhotos(user, 1);
    await user.selectOptions(screen.getByRole("combobox", { name: "카테고리" }), "생활/주방");
    const title = screen.getByRole("textbox", { name: "제목" });
    await user.clear(title);
    await user.type(title, "캠핑 의자");
    await user.click(screen.getByRole("button", { name: "닫기" }));
    const ask = within(
      screen.getByRole("alertdialog", { name: "작성 중인 글을 임시 저장할까요?" }),
    );
    await user.click(ask.getByRole("button", { name: "임시 저장하고 닫기" }));
    expect(screen.getByText("임시 저장한 글이 있어요.")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "이어서 쓰기" }));
    expect(await screen.findByText("임시 저장한 글을 불러왔어요.")).toBeVisible();
    expect(screen.getByRole("textbox", { name: "제목" })).toHaveValue("캠핑 의자");
    expect(screen.getByRole("combobox", { name: "카테고리" })).toHaveValue("kitchen");
    expect(photos().getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByRole("button", { name: "임시저장" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "등록하기" }));
    expect(await mine().findByText("생활/주방 · 방금 전", {}, wait)).toBeVisible();
    // The draft went out with the sale, so it is not offered again.
    await user.click(screen.getByRole("button", { name: "닫기" }));
    expect(screen.queryByText("임시 저장한 글이 있어요.")).not.toBeInTheDocument();
  });

  it("lets go of a device photo once nothing shows it", async () => {
    const created = vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:chair");
    const revoked = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
    try {
      await renderGuide();
      const user = userEvent.setup({ applyAccept: false });
      await user.click(photos().getByRole("button", { name: /사진 추가/ }));
      await user.upload(picker().getByLabelText("내 기기에서 고르기"), [
        new File(["x"], "의자.jpg", { type: "image/jpeg" }),
      ]);
      expect(revoked).not.toHaveBeenCalled();
      await user.click(screen.getByRole("button", { name: "닫기" }));
      await user.click(screen.getByRole("button", { name: "저장 안 함" }));
      expect(revoked).toHaveBeenCalledWith("blob:chair");
    } finally {
      created.mockRestore();
      revoked.mockRestore();
    }
  });

  it("keeps a device photo a saved draft still holds after it is removed", async () => {
    const created = vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:chair");
    const revoked = vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
    try {
      await renderGuide();
      const user = userEvent.setup({ applyAccept: false });
      await user.click(photos().getByRole("button", { name: /사진 추가/ }));
      await user.upload(picker().getByLabelText("내 기기에서 고르기"), [
        new File(["x"], "의자.jpg", { type: "image/jpeg" }),
      ]);
      await user.click(screen.getByRole("button", { name: "임시저장" }));
      await user.click(photos().getByRole("button", { name: "사진 1 지우기" }));
      expect(revoked).not.toHaveBeenCalledWith("blob:chair");
    } finally {
      created.mockRestore();
      revoked.mockRestore();
    }
  });

  it("keeps Tab inside the close question and gives the focus back on staying", async () => {
    const user = await renderGuide();
    await user.type(screen.getByRole("textbox", { name: "제목" }), "!");
    await user.click(screen.getByRole("button", { name: "닫기" }));
    const ask = within(
      screen.getByRole("alertdialog", { name: "작성 중인 글을 임시 저장할까요?" }),
    );
    expect(ask.getByRole("button", { name: "임시 저장하고 닫기" })).toHaveFocus();
    await user.tab({ shift: true });
    expect(ask.getByRole("button", { name: "계속 쓰기" })).toHaveFocus();
    await user.tab();
    expect(ask.getByRole("button", { name: "임시 저장하고 닫기" })).toHaveFocus();
    await user.click(ask.getByRole("button", { name: "계속 쓰기" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "닫기" })).toHaveFocus());
  });

  it("keeps Tab inside the picker and focuses a photo when every slot is taken", async () => {
    const user = await renderGuide();
    await user.click(photos().getByRole("button", { name: /사진 추가/ }));
    const close = picker().getByRole("button", { name: "사진 선택 닫기" });
    await user.tab({ shift: true });
    expect(close).toHaveFocus();
    await user.tab({ shift: true });
    expect(screen.getByRole("dialog", { name: "사진 선택" })).toContainElement(
      document.activeElement as HTMLElement,
    );
    expect(close).not.toHaveFocus();
    await user.tab();
    expect(close).toHaveFocus();
    await user.keyboard("{Escape}");
    await addPhotos(user, 5);
    await waitFor(() =>
      expect(photos().getByRole("button", { name: "사진 1 지우기" })).toHaveFocus(),
    );
  });

  it("closes an untouched form without asking", async () => {
    const user = await renderGuide();
    await user.click(screen.getByRole("button", { name: "닫기" }));
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("button", { name: "글쓰기" })).toHaveFocus());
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
