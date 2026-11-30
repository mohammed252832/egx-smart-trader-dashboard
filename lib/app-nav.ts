/**
 * App-style back navigation.
 *
 * Top-level sections behave like tabs: from the home screen a section is pushed (so Back returns
 * home), and moving between sections replaces the entry instead of stacking, so one Back press
 * from any section always lands on the home screen.
 */
export const TOP_SECTIONS = ["/market", "/charts", "/tools", "/status", "/account"] as const;

export type NavAction = "push" | "replace" | "back";

export const isTopSection = (path: string) => (TOP_SECTIONS as readonly string[]).includes(path);

/** `homeBelow`: the entry right under the current one is the home screen. */
export function navAction(from: string, to: string, homeBelow: boolean): NavAction {
  if (from === "/") return "push";
  if (isTopSection(from)) {
    if (to === "/") return homeBelow ? "back" : "replace";
    return isTopSection(to) ? "replace" : "push";
  }
  return "push";
}

/** The `homeBelow` flag after navigating. */
export function nextHomeBelow(from: string, to: string, action: NavAction, homeBelow: boolean): boolean {
  if (to === "/" || action === "back") return false;
  if (from === "/") return isTopSection(to);
  if (action === "replace") return homeBelow;
  return false;
}
