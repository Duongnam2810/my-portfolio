import type { Alignment, Side } from "driver.js";

export const GAME_TOUR_STORAGE_KEY = "dnam_game_tour_seen_v1";

export const GAME_TOUR_LABELS = {
  next: "Tiếp",
  prev: "Quay lại",
  done: "Xong",
  close: "Đóng hướng dẫn",
  progress: "{{current}} / {{total}}",
} as const;

export type IframeTargetMatcher = {
  selector: string;
  /** Optional pattern matched against textContent, aria-label, or title. */
  labelMatch?: RegExp;
  /** Optional selector requiring at least one visible descendant to confirm active controls. */
  requireVisibleChild?: string;
};

export type GameTourStepTarget =
  | {
      kind: "parent";
      selector: string;
    }
  | {
      kind: "iframe";
      matchers: IframeTargetMatcher[];
    };

export type GameTourStepConfig = {
  id: string;
  target: GameTourStepTarget;
  title: string;
  description: string;
  side?: Side;
  align?: Alignment;
};

const OUTLINE_LABEL_RE = /\b(outline|mục lục|muc luc)\b/i;
const NOTES_LABEL_RE = /\b(notes?|ghi chú|ghi chu|closed captions?)\b/i;

/**
 * Shared tour sequence for the PowerPoint game player page.
 * Steps whose target element does not exist or is hidden in the current game/viewport
 * are automatically skipped at runtime.
 */
export const GAME_TOUR_STEPS: readonly GameTourStepConfig[] = [
  {
    id: "game-switcher",
    target: {
      kind: "parent",
      selector: '[data-tour="game-switcher"]',
    },
    title: "Chuyển nhanh trò chơi",
    description:
      "Chọn hoặc kéo ngang để đổi sang trò chơi PowerPoint khác mà không cần quay về trang chủ.",
    side: "bottom",
    align: "center",
  },
  {
    id: "ispring-outline",
    target: {
      kind: "iframe",
      matchers: [
        { selector: ".universal-control-panel__button_std-outline" },
        { selector: ".universal-side-panel__outline-button" },
        { selector: ".universal-top-panel__button", labelMatch: OUTLINE_LABEL_RE },
        { selector: ".universal-side-panel__panel-title", labelMatch: OUTLINE_LABEL_RE },
        { selector: ".bottom_panel .outline" },
        { selector: 'button, [role="button"], [role="tab"]', labelMatch: OUTLINE_LABEL_RE },
      ],
    },
    title: "Mục lục slide (Outline)",
    description:
      "Bấm để mở danh sách toàn bộ slide của trò chơi, giúp giáo viên nhảy thẳng tới câu hỏi hoặc vòng chơi mong muốn.",
    side: "top",
    align: "start",
  },
  {
    id: "ispring-notes",
    target: {
      kind: "iframe",
      matchers: [
        { selector: ".universal-control-panel__button_cc" },
        { selector: ".universal-side-panel__notes-button" },
        { selector: ".universal-top-panel__button", labelMatch: NOTES_LABEL_RE },
        { selector: ".universal-side-panel__panel-title", labelMatch: NOTES_LABEL_RE },
        { selector: ".bottom_panel .notes" },
        { selector: 'button, [role="button"], [role="tab"]', labelMatch: NOTES_LABEL_RE },
      ],
    },
    title: "Ghi chú người dẫn (Notes)",
    description:
      "Bật phần ghi chú đi kèm từng slide để xem nhanh lời dẫn, gợi ý hoặc đáp án khi tổ chức trò chơi cho lớp.",
    side: "top",
    align: "center",
  },
  {
    id: "ispring-navigation",
    target: {
      kind: "iframe",
      matchers: [
        {
          selector: ".universal-control-panel",
          requireVisibleChild:
            ".universal-control-panel__progress-bar, .universal-control-panel__button_prev, .universal-control-panel__button_next, .universal-control-panel__button_play-pause",
        },
        {
          selector: ".universal_mini .bottom_panel",
          requireVisibleChild: ".prev, .next, .progress",
        },
        {
          selector: ".simple-navigation-panel",
          requireVisibleChild: ".simple-navigation-panel__button",
        },
      ],
    },
    title: "Thanh điều hướng slide",
    description:
      "Dùng các nút Prev / Next, tạm dừng hoặc kéo thanh tiến trình để chủ động điều khiển nhịp trình chiếu giữa các slide.",
    side: "top",
    align: "center",
  },
  {
    id: "restart",
    target: {
      kind: "parent",
      selector: '[data-tour="restart"]',
    },
    title: "Chơi lại từ đầu",
    description:
      "Tải lại toàn bộ trò chơi về trạng thái ban đầu — tiện khi bắt đầu lượt mới hoặc dạy lớp tiếp theo.",
    side: "bottom",
    align: "end",
  },
  {
    id: "fullscreen",
    target: {
      kind: "parent",
      selector: '[data-tour="fullscreen"]',
    },
    title: "Trình chiếu toàn màn hình",
    description:
      "Phóng to khung trò chơi 16:9 ra toàn màn hình cho máy chiếu hoặc bảng tương tác. Nhấn Esc để thu nhỏ.",
    side: "bottom",
    align: "end",
  },
  {
    id: "theme-toggle",
    target: {
      kind: "parent",
      selector: '[data-tour="theme-toggle"]',
    },
    title: "Giao diện sáng / tối",
    description:
      "Chuyển giữa nền sáng và nền tối để phù hợp ánh sáng phòng học và giảm chói khi trình chiếu.",
    side: "bottom",
    align: "end",
  },
  {
    id: "game-footer",
    target: {
      kind: "parent",
      selector: '[data-tour="game-footer"]',
    },
    title: "Giới thiệu trò chơi",
    description:
      "Xem nhanh mô tả ngắn và phiên bản hiện tại của học liệu PowerPoint đang mở.",
    side: "top",
    align: "start",
  },
  {
    id: "tour-trigger",
    target: {
      kind: "parent",
      selector: '[data-tour="tour-trigger"]',
    },
    title: "Xem lại hướng dẫn",
    description:
      "Bấm nút Hướng dẫn bất cứ lúc nào nếu bạn muốn mở lại phần giới thiệu các nút điều khiển này.",
    side: "bottom",
    align: "end",
  },
];
