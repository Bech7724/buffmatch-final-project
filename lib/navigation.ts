export type View =
  | "home"
  | "quiz"
  | "board"
  | "discover"
  | "finder"
  | "saved"
  | "interests"
  | "detail"
  | "compare";
export type LocationState = {
  view: View;
  query: string;
  category: string;
  interest: string;
  selected: string | null;
  step: number;
  from: string;
};
const VIEWS = new Set<View>([
  "home",
  "quiz",
  "board",
  "discover",
  "finder",
  "saved",
  "interests",
  "compare",
]);
export const safeReturnPath = (value: string | null) =>
  value && /^\/(?:\?|$)/.test(value) && !value.includes("\\")
    ? value
    : "/?view=discover";
export function readLocation(url: URL): LocationState {
  const id = /^\/clubs\/([a-z0-9-]+)\/?$/.exec(url.pathname)?.[1] || null;
  const view = url.searchParams.get("view") as View;
  return {
    view: id ? "detail" : VIEWS.has(view) ? view : "home",
    query: (url.searchParams.get("q") || "").slice(0, 200),
    category: (url.searchParams.get("category") || "All").slice(0, 100),
    interest: (url.searchParams.get("interest") || "All").slice(0, 100),
    selected: id,
    step: Math.min(
      3,
      Math.max(0, Math.floor(Number(url.searchParams.get("step"))) || 0),
    ),
    from: safeReturnPath(url.searchParams.get("from")),
  };
}
export function locationPath(state: LocationState): string {
  const params = new URLSearchParams();
  if (state.view === "detail" && state.selected) {
    if (state.from) params.set("from", safeReturnPath(state.from));
    return `/clubs/${encodeURIComponent(state.selected)}${params.size ? "?" + params : ""}`;
  }
  if (state.view !== "home") params.set("view", state.view);
  if (state.view === "quiz" && state.step)
    params.set("step", String(state.step));
  if (state.view === "discover") {
    if (state.query) params.set("q", state.query);
    if (state.category !== "All") params.set("category", state.category);
    if (state.interest !== "All") params.set("interest", state.interest);
  }
  return "/" + (params.size ? "?" + params : "");
}
export const HOME_LOCATION = readLocation(new URL("http://localhost/"));
