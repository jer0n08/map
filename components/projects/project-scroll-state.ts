export const PROJECT_SCROLL_Y_KEY = "projectModalScrollY";
export const PROJECT_SCROLL_RESTORE_KEY = "projectModalShouldRestore";

export function markProjectModalOpenScroll() {
  if (typeof window === "undefined") {
    return;
  }

  sessionStorage.setItem(PROJECT_SCROLL_Y_KEY, String(window.scrollY));
  sessionStorage.setItem(PROJECT_SCROLL_RESTORE_KEY, "1");
}
