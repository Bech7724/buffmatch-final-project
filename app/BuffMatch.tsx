"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  ArrowRight,
  ArrowLeft,
  Heart,
  Search,
  Sparkles,
  Compass,
  MessageCircle,
  ExternalLink,
  SlidersHorizontal,
  RotateCcw,
  Menu,
  X,
  Send,
  Check,
} from "lucide-react";
import {
  recommendClubs,
  completeRecommendations,
  rankClubs,
  type Club,
  type Preferences,
  type Match,
} from "../application-logic/recommendation-ranking";
import { conversationCandidates, quizSearchText } from "../application-logic/candidate-retrieval";
import { filterClubs, discoveryPage, PAGE_SIZE } from "../application-logic/catalog-browsing";
import { eligibleClubs } from "../application-logic/preference-exclusions";
import { availableActivities } from "../application-logic/quiz-options";
import { parsePreferences, parseSavedIds } from "../application-logic/browser-storage";
import {
  HOME_LOCATION,
  readLocation,
  locationPath,
  safeReturnPath,
  type LocationState,
  type View,
} from "../application-logic/page-navigation";
import ClubCard, { matchLabel, type MatchKind } from "./ClubCard";
import ClubArtwork from "./ClubArtwork";
import ChoiceGroup from "./ChoiceGroup";
import campusGuides from "../organization-data/university-resources.json";

type FinderResult = { id: string; whyItFits: string; kind?: MatchKind };
type Recommendation = {
  matches: FinderResult[];
  mode: "live" | "baseline";
  message?: string;
  followUp?: string | null;
};
type ChatEntry = {
  role: "user" | "assistant";
  content: string;
  matches?: FinderResult[];
  mode?: "live" | "baseline";
  query?: string;
};
type ContextRecord = { reason: string; kind?: MatchKind };
const INITIAL: Preferences = {
  interests: [],
  goals: [],
  activities: [],
  commitments: [],
  excludedIds: [],
  written: "",
};
const STARTERS = [
  "I want to meet people who love the outdoors",
  "I like music and technology",
  "I want to meet people through volunteering",
];
function readStored(key: string, session = false): unknown {
  try {
    const raw = (session ? sessionStorage : localStorage).getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
function persist(key: string, value: unknown, session = false) {
  try {
    (session ? sessionStorage : localStorage).setItem(
      key,
      JSON.stringify(value),
    );
  } catch {
    /* In-memory use remains available. */
  }
}
function resultContext(
  value: unknown,
  clubs: Club[],
): Record<string, ContextRecord> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const result: Record<string, ContextRecord> = {};
  for (const club of clubs) {
    const item = (value as Record<string, unknown>)[club.id] as
      ContextRecord | undefined;
    if (item && typeof item.reason === "string" && item.reason.length <= 1500)
      result[club.id] = {
        reason: item.reason,
        kind: ["match", "similar", "explore"].includes(item.kind || "")
          ? item.kind
          : undefined,
      };
  }
  return result;
}

export default function BuffMatch({
  clubs,
  initialLocation = HOME_LOCATION,
}: {
  clubs: Club[];
  initialLocation?: LocationState;
}) {
  const [location, setLocation] = useState<LocationState>(initialLocation);
  const {
    view,
    query,
    category,
    interest,
    entryType,
    page,
    selected,
    step: quizStep,
  } = location;
  const [mobileOpen, setMobileOpen] = useState(false);
  const [preferences, setPreferences] = useState<Preferences>(INITIAL);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [contexts, setContexts] = useState<Record<string, ContextRecord>>({});
  const [ready, setReady] = useState(false);
  const [chat, setChat] = useState<ChatEntry[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [quizBusy, setQuizBusy] = useState(false);
  const [quizResults, setQuizResults] = useState<Recommendation | null>(null);
  const [quizReply, setQuizReply] = useState("");
  const [quizHistory, setQuizHistory] = useState<
    { role: "user" | "assistant"; content: string }[]
  >([]);
  const [notice, setNotice] = useState("");
  const [shareLink, setShareLink] = useState("");
  const mainRef = useRef<HTMLElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const chatInputRef = useRef<HTMLInputElement>(null);
  const mobileMenuRef = useRef<HTMLButtonElement>(null);
  const generation = useRef(0);
  const pending = useRef<AbortController | null>(null);
  const byId = useMemo(
    () => new Map(clubs.map((club) => [club.id, club])),
    [clubs],
  );
  const interests = useMemo(
    () => [...new Set(clubs.flatMap((c) => c.interestTags))].sort(),
    [clubs],
  );
  const goals = useMemo(
    () => [...new Set(clubs.flatMap((c) => c.goalTags))].sort(),
    [clubs],
  );
  const activities = useMemo(() => availableActivities(clubs), [clubs]);
  const categories = useMemo(
    () => ["All", ...[...new Set(clubs.map((c) => c.category))].sort()],
    [clubs],
  );
  const available = useMemo(
    () => eligibleClubs(clubs, "", preferences.excludedIds),
    [clubs, preferences.excludedIds],
  );
  const entryTypes = useMemo(
    () => [
      "All",
      ...[
        ...new Set(clubs.map((c) => c.entryType || "Student organization")),
      ].sort(),
    ],
    [clubs],
  );
  const localMatches = useMemo(
    () => recommendClubs(clubs, preferences),
    [clubs, preferences],
  );
  const chosen = selected ? byId.get(selected) : null;
  const previousView = readLocation(
    new URL(safeReturnPath(location.from), "http://localhost"),
  ).view;
  const visible = useMemo(
    () => filterClubs(available, query, category, interest, entryType),
    [available, query, category, interest, entryType],
  );
  const browsePage = discoveryPage(visible, page);
  const alternatives = useMemo(
    () =>
      visible.length < 5 &&
      (query || category !== "All" || interest !== "All" || entryType !== "All")
        ? completeRecommendations(
            available,
            visible.map((club) => ({ club, score: 0, reason: "" })),
            5,
            { text: query },
          ).filter(
            (match) => !visible.some((club) => club.id === match.club.id),
          )
        : [],
    [available, visible, query, category, interest, entryType],
  );

  useEffect(() => {
    setPreferences(
      parsePreferences(readStored("buffmatch-preferences"), clubs),
    );
    setSavedIds(parseSavedIds(readStored("buffmatch-saved"), clubs));
    setCompareIds(
      parseSavedIds(readStored("buffmatch-compare"), clubs).slice(0, 3),
    );
    setContexts(
      resultContext(readStored("buffmatch-result-context", true), clubs),
    );
    setReady(true);
    const back = () => {
      setLocation(readLocation(new URL(window.location.href)));
      setMobileOpen(false);
      setShareLink("");
    };
    window.addEventListener("popstate", back);
    return () => {
      window.removeEventListener("popstate", back);
      pending.current?.abort();
    };
  }, [clubs]);
  useEffect(() => {
    if (ready) persist("buffmatch-preferences", preferences);
  }, [preferences, ready]);
  useEffect(() => {
    if (ready) persist("buffmatch-saved", savedIds);
  }, [savedIds, ready]);
  useEffect(() => {
    if (ready) persist("buffmatch-compare", compareIds);
  }, [compareIds, ready]);
  useEffect(() => {
    if (ready) persist("buffmatch-result-context", contexts, true);
  }, [contexts, ready]);
  useEffect(() => {
    if (!ready) return;
    const id = requestAnimationFrame(() => {
      focusHeading();
      window.scrollTo({ top: 0, behavior: "instant" });
    });
    return () => cancelAnimationFrame(id);
  }, [view, quizStep, selected, ready]);

  useEffect(() => {
    if (view === "finder")
      chatEndRef.current?.scrollIntoView({ block: "nearest" });
  }, [chat, busy, view]);

  function focusHeading() {
    const target =
      mainRef.current?.querySelector<HTMLElement>("h1") ||
      mainRef.current?.querySelector<HTMLElement>("h2");
    if (target) {
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
    }
  }
  function go(next: LocationState, replace = false) {
    setLocation(next);
    setMobileOpen(false);
    setShareLink("");
    window.history[replace ? "replaceState" : "pushState"](
      null,
      "",
      locationPath(next),
    );
  }
  function navigate(to: View) {
    go({
      ...location,
      view: to,
      selected: null,
      step: to === "quiz" ? 0 : location.step,
    });
  }
  function changeFilters(patch: Partial<LocationState>) {
    go({ ...location, ...patch, page: patch.page ?? 1 }, true);
  }
  function openClub(id: string, context?: ContextRecord) {
    if (context) setContexts((old) => ({ ...old, [id]: context }));
    go({
      ...location,
      view: "detail",
      selected: id,
      from: locationPath(location),
    });
  }
  function toggleSaved(id: string) {
    const removing = savedIds.includes(id);
    setSavedIds((old) =>
      old.includes(id) ? old.filter((x) => x !== id) : [...old, id],
    );
    setNotice(
      removing ? "Club removed from Saved." : "Club saved on this browser.",
    );
    if (removing && view === "saved") requestAnimationFrame(focusHeading);
  }
  function toggleCompare(id: string) {
    if (compareIds.includes(id)) {
      setCompareIds((old) => old.filter((x) => x !== id));
      setNotice("Club removed from comparison.");
    } else if (compareIds.length < 3) {
      setCompareIds((old) => [...old, id]);
      setNotice("Club added to comparison. Choose Compare clubs to view it.");
    } else
      setNotice("Compare up to three clubs. Remove one before adding another.");
  }
  function dismiss(id: string) {
    cancelRequests();
    setPreferences((old) => ({
      ...old,
      excludedIds: [...new Set([...(old.excludedIds || []), id])],
    }));
    setNotice(
      `${byId.get(id)?.name || "Club"} hidden from suggestions. Restore it using Hidden clubs.`,
    );
    requestAnimationFrame(focusHeading);
  }
  function restore(id?: string) {
    setPreferences((old) => ({
      ...old,
      excludedIds: id ? (old.excludedIds || []).filter((x) => x !== id) : [],
    }));
    setNotice("Hidden club preferences updated.");
  }
  function togglePreference(
    key: "interests" | "goals" | "activities" | "commitments",
    value: string,
  ) {
    cancelRequests();
    setQuizResults(null);
    setQuizHistory([]);
    setContexts({});
    setPreferences((old) => ({
      ...old,
      [key]: (old[key] || []).includes(value)
        ? (old[key] || []).filter((x) => x !== value)
        : [...(old[key] || []), value],
    }));
  }
  function updateWritten(value: string) {
    cancelRequests();
    setQuizResults(null);
    setQuizHistory([]);
    setContexts({});
    setPreferences((old) => ({ ...old, written: value.slice(0, 500) }));
  }
  function cancelRequests() {
    generation.current++;
    pending.current?.abort();
    pending.current = null;
    setBusy(false);
    setQuizBusy(false);
  }
  function resetPreferences() {
    const empty = parsePreferences(null, clubs);
    setPreferences(empty);
    persist("buffmatch-preferences", empty);
    setQuizResults(null);
    setQuizReply("");
    setQuizHistory([]);
    setContexts({});
    persist("buffmatch-result-context", {}, true);
  }
  function startQuiz() {
    cancelRequests();
    resetPreferences();
    setChat([]);
    setDraft("");
    go({ ...HOME_LOCATION, view: "quiz" });
    setNotice(
      "New quiz started. Previous answers and hidden-club choices cleared. Saved clubs are kept.",
    );
  }
  function resetFinder() {
    cancelRequests();
    resetPreferences();
    setChat([]);
    setDraft("");
    setNotice(
      "New conversation started. Previous quiz answers and hidden-club choices cleared.",
    );
  }
  function remember(data: Recommendation) {
    setContexts((old) => ({
      ...old,
      ...Object.fromEntries(
        data.matches.map((item) => [
          item.id,
          { reason: item.whyItFits, kind: item.kind },
        ]),
      ),
    }));
  }
  async function requestRecommendations(
    message: string,
    history: { role: "user" | "assistant"; content: string }[],
    intent: "quiz" | "finder",
    controller: AbortController,
  ): Promise<Recommendation> {
    const response = await fetch("/api/finder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, history, preferences, intent }),
      signal: controller.signal,
    });
    if (!response.ok) throw new Error("The Finder could not connect.");
    return response.json();
  }
  async function finishQuiz(reply?: string) {
    cancelRequests();
    const id = generation.current;
    const controller = new AbortController();
    pending.current = controller;
    const message =
      reply?.trim().slice(0, 500) ||
      "Recommend clubs based on my quiz answers and optional written response.";
    const history =
      reply && quizResults?.followUp
        ? [
            ...quizHistory,
            { role: "assistant" as const, content: quizResults.followUp },
          ]
        : [];
    setQuizBusy(true);
    setQuizReply("");
    if (view !== "board") navigate("board");
    try {
      const data = await requestRecommendations(
        message,
        history,
        "quiz",
        controller,
      );
      if (id !== generation.current) return;
      setQuizResults(data);
      setQuizHistory([...history, { role: "user", content: message }]);
      remember(data);
    } catch {
      if (id === generation.current)
        setQuizResults({
          mode: "baseline",
          message:
            "The AI connection failed. Your baseline suggestions remain available.",
          matches: localMatches.map((m) => ({
            id: m.club.id,
            whyItFits: m.reason,
            kind: m.kind,
          })),
        });
    } finally {
      if (id === generation.current) {
        setQuizBusy(false);
        pending.current = null;
      }
    }
  }
  async function askFinder(text: string) {
    const message = text.trim().slice(0, 500);
    if (!message || busy) return;
    cancelRequests();
    const id = generation.current;
    const controller = new AbortController();
    pending.current = controller;
    const history = chat
      .slice(-6)
      .map(({ role, content }) => ({ role, content }));
    setDraft("");
    setBusy(true);
    setChat((old) => [...old, { role: "user", content: message }]);
    try {
      const data = await requestRecommendations(
        message,
        history,
        "finder",
        controller,
      );
      if (id !== generation.current) return;
      remember(data);
      setChat((old) => [
        ...old,
        {
          role: "assistant",
          content: [data.message, data.followUp].filter(Boolean).join(" "),
          matches: data.matches,
          mode: data.mode,
          query: [
            ...history.filter((x) => x.role === "user").map((x) => x.content),
            message,
          ].join("\n"),
        },
      ]);
    } catch {
      if (id === generation.current)
        setChat((old) => [
          ...old,
          {
            role: "assistant",
            content:
              "The connection failed. You can still browse clubs or use these baseline suggestions.",
            mode: "baseline",
            matches: completeRecommendations(
              clubs,
              conversationCandidates(
                eligibleClubs(clubs, message, preferences.excludedIds),
                message,
                "",
                5,
              ).map((club) => ({
                club,
                score: 0,
                reason: `A possible match based on the catalog: ${club.description}`,
              })),
              5,
              { text: message, excludedIds: preferences.excludedIds },
            ).map((m) => ({
              id: m.club.id,
              whyItFits: m.reason,
              kind: m.kind,
            })),
            query: message,
          },
        ]);
    } finally {
      if (id === generation.current) {
        setBusy(false);
        pending.current = null;
        requestAnimationFrame(() =>
          chatInputRef.current?.focus({ preventScroll: true }),
        );
      }
    }
  }
  function recomposed(items: FinderResult[], text = ""): Match[] {
    const direct = items
      .filter((item) => !item.kind || item.kind === "match")
      .flatMap((item) => {
        const club = byId.get(item.id);
        return club ? [{ club, score: 0, reason: item.whyItFits }] : [];
      });
    return completeRecommendations(clubs, direct, 5, {
      text: `${preferences.written || ""}\n${text}`,
      excludedIds: preferences.excludedIds,
    });
  }
  const boardMatches = quizResults
    ? recomposed(
        quizResults.matches,
        quizSearchText(
          preferences,
          ...quizHistory.filter((turn) => turn.role === "user").map((turn) => turn.content),
        ),
      )
    : localMatches;
  const chosenContext = chosen
    ? contexts[chosen.id] ||
      (rankClubs([chosen], preferences)[0] && {
        reason: rankClubs([chosen], preferences)[0].reason,
        kind: "match" as const,
      })
    : null;
  function cards(items: Match[], featured = false) {
    return items.map((match, index) => (
      <ClubCard
        key={match.club.id}
        club={match.club}
        reason={match.reason || undefined}
        kind={match.kind}
        featured={featured && index === 0}
        saved={savedIds.includes(match.club.id)}
        comparing={compareIds.includes(match.club.id)}
        onOpen={(id) =>
          openClub(
            id,
            match.reason
              ? { reason: match.reason, kind: match.kind }
              : undefined,
          )
        }
        onSave={toggleSaved}
        onDismiss={dismiss}
        onCompare={toggleCompare}
      />
    ));
  }
  function clubCards(items: Club[]) {
    return cards(items.map((club) => ({ club, score: 0, reason: "" })));
  }
  async function shareClub() {
    if (!chosen) return;
    const url = `${window.location.origin}/clubs/${chosen.id}`;
    setShareLink(url);
    try {
      await navigator.clipboard.writeText(url);
      setNotice("Club link copied.");
    } catch {
      setNotice("Copy the shareable club link shown below.");
    }
  }
  function submitFinder(event: FormEvent) {
    event.preventDefault();
    void askFinder(draft);
  }

  return (
    <div className="site-shell">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <header
        className="site-header"
        onKeyDown={(event) => {
          if (event.key === "Escape" && mobileOpen) {
            setMobileOpen(false);
            requestAnimationFrame(() => mobileMenuRef.current?.focus());
          }
        }}
      >
        <div className="header-inner">
          <button
            className="wordmark"
            type="button"
            onClick={() => navigate("home")}
            aria-label="BuffMatch home"
          >
            <span className="mark">
              b<span>✳</span>
            </span>
            buff<strong>match</strong>
            <span className="wordmark-dot">.</span>
          </button>
          <nav
            id="main-navigation"
            className={`main-nav ${mobileOpen ? "nav-open" : ""}`}
            aria-label="Main navigation"
          >
            {(
              [
                ["discover", "Discover"],
                ["finder", "AI Finder"],
                ["saved", "Saved"],
                ["interests", "My interests"],
              ] as const
            ).map(([to, label]) => (
              <button
                key={to}
                className={view === to ? "active" : ""}
                aria-current={view === to ? "page" : undefined}
                onClick={() => navigate(to)}
              >
                {label}
                {to === "saved" && (
                  <span className="nav-count">{savedIds.length}</span>
                )}
              </button>
            ))}
          </nav>
          <button className="header-cta" onClick={startQuiz}>
            Find my clubs <ArrowRight size={16} />
          </button>
          <button
            className="mobile-menu"
            ref={mobileMenuRef}
            aria-controls="main-navigation"
            onClick={() => setMobileOpen(!mobileOpen)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setMobileOpen(false);
            }}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <div className="notice" role="status" aria-live="polite">
        {notice}
      </div>
      <main id="main-content" ref={mainRef} tabIndex={-1}>
        {(compareIds.length > 0 || !!preferences.excludedIds?.length) &&
          view !== "quiz" && (
            <div className="discovery-tools">
              {compareIds.length > 0 && (
                <button
                  className="text-link"
                  onClick={() => navigate("compare")}
                >
                  Compare clubs ({compareIds.length}/3)
                </button>
              )}
              {!!preferences.excludedIds?.length && (
                <details>
                  <summary>
                    Hidden clubs ({preferences.excludedIds.length})
                  </summary>
                  <ul>
                    {preferences.excludedIds.map((id) => (
                      <li key={id}>
                        {byId.get(id)?.name}
                        <button onClick={() => restore(id)}>Restore</button>
                      </li>
                    ))}
                  </ul>
                  <button onClick={() => restore()}>
                    Restore all hidden clubs
                  </button>
                </details>
              )}
            </div>
          )}
        {view === "home" && (
          <>
            <section className="hero">
              <div className="hero-copy">
                <div className="hero-kicker">
                  <span className="pulse-dot" />A better way to find your place
                  at CU
                </div>
                <h1>
                  Find your people.
                  <br />
                  <em>Discover your thing.</em>
                </h1>
                <p className="hero-description">
                  There’s a whole campus beyond the classroom. Tell us what
                  you’re into, and discover clubs and campus opportunities that
                  feel like you.
                </p>
                <div className="hero-actions">
                  <button className="button button-primary" onClick={startQuiz}>
                    Find my clubs <ArrowRight size={19} />
                  </button>
                  <button
                    className="button button-outline"
                    onClick={() => navigate("discover")}
                  >
                    Explore clubs <Compass size={19} />
                  </button>
                </div>
                <p className="hero-note">
                  {clubs.length} source-checked listings. Your kind of
                  community.
                </p>
              </div>
              <div className="hero-stage" aria-hidden="true">
                <div className="hero-stage-caption">YOUR CAMPUS, YOUR CALL</div>
                <div className="stage-card stage-one">
                  <span className="stage-glyph">✳</span>
                  <span>follow your curiosity</span>
                </div>
                <div className="stage-card stage-two">
                  <span className="stage-glyph">↗</span>
                  <span>meet your people</span>
                </div>
                <div className="stage-card stage-three">
                  <span className="stage-glyph">◒</span>
                  <span>find your thing</span>
                </div>
              </div>
            </section>
            <section className="home-strip">
              <div>
                <span className="eyebrow">DISCOVER MORE</span>
                <h2>However you find your people, start here.</h2>
              </div>
              <div className="path-options">
                <button onClick={startQuiz}>
                  <SlidersHorizontal />
                  <span>
                    <strong>Take the quick quiz</strong>
                    <small>A few choices. A board made for you.</small>
                  </span>
                  <ArrowRight />
                </button>
                <button onClick={() => navigate("finder")}>
                  <MessageCircle />
                  <span>
                    <strong>Ask the AI Finder</strong>
                    <small>Describe your vibe in your own words.</small>
                  </span>
                  <ArrowRight />
                </button>
              </div>
            </section>
            <section className="home-preview">
              <div className="section-heading">
                <div>
                  <span className="eyebrow">A LOOK AROUND</span>
                  <h2>Your next good thing might be right here.</h2>
                </div>
                <button
                  className="text-link"
                  onClick={() => navigate("discover")}
                >
                  View all clubs <ArrowRight />
                </button>
              </div>
              {available.length ? (
                <div className="card-grid">
                  {clubCards(available.slice(0, 3))}
                </div>
              ) : (
                <p className="empty-state">
                  No clubs are currently visible. Restore hidden clubs or check
                  back when the catalog is available.
                </p>
              )}
            </section>
          </>
        )}
        {view === "quiz" && (
          <section className="quiz-wrap">
            <div className="quiz-rail">
              <span className="eyebrow">THE BUFFMATCH QUIZ</span>
              <h2>
                A little about you.
                <br />
                <em>A lot to discover.</em>
              </h2>
              <p>
                Choose what fits. You can select multiple options and skip
                optional questions.
              </p>
              <ol className="step-list">
                {[
                  "Your interests",
                  "Your goals",
                  "Your rhythm",
                  "Your words",
                ].map((label, index) => (
                  <li
                    className={`step-item ${quizStep === index ? "step-current" : ""}`}
                    aria-current={quizStep === index ? "step" : undefined}
                    key={label}
                  >
                    <span>{index + 1}</span>
                    {label}
                  </li>
                ))}
              </ol>
            </div>
            <div className="quiz-panel">
              <div className="quiz-progress" role="status">
                STEP {quizStep + 1} OF 4
              </div>
              <progress
                className="quiz-native-progress"
                aria-label="Quiz progress"
                value={quizStep + 1}
                max={4}
              />
              <div className="quiz-body">
                <h1>
                  {
                    [
                      "What are you into?",
                      "What would you like to get out of it?",
                      "What sounds fun to do?",
                      "Anything else we should know?",
                    ][quizStep]
                  }
                </h1>
                {quizStep === 0 && (
                  <ChoiceGroup
                    label="Interests"
                    options={interests}
                    selected={preferences.interests}
                    searchable
                    onToggle={(value) => togglePreference("interests", value)}
                  />
                )}
                {quizStep === 1 && (
                  <ChoiceGroup
                    label="Goals"
                    options={goals}
                    selected={preferences.goals}
                    onToggle={(value) => togglePreference("goals", value)}
                  />
                )}
                {quizStep === 2 && (
                  <>
                    <ChoiceGroup
                      label="Activities"
                      options={activities}
                      selected={preferences.activities || []}
                      searchable
                      onToggle={(value) =>
                        togglePreference("activities", value)
                      }
                    />
                    <p className="data-caveat">
                      How much time would you ideally spend participating? Low
                      means occasional or lighter involvement, medium means
                      regular involvement, high means frequent involvement, and
                      flexible means any level works.
                    </p>
                    <ChoiceGroup
                      label="Preferred time commitment"
                      options={["low", "medium", "high", "flexible"]}
                      optionLabels={{
                        low: "Low — occasional or lighter involvement",
                        medium: "Medium — regular involvement",
                        high: "High — frequent involvement",
                        flexible: "Flexible — any level works",
                      }}
                      selected={preferences.commitments || []}
                      onToggle={(value) =>
                        togglePreference("commitments", value)
                      }
                    />
                    <p className="data-caveat">
                      These are preferences, not verified schedules. When a club
                      has not published commitment details, BuffMatch does not
                      treat that missing information as a match or mismatch.
                    </p>
                  </>
                )}
                {quizStep === 3 && (
                  <>
                    <p>
                      Optional. Describe your ideal campus experience. Live AI
                      uses your answer; a baseline fallback remains available.
                    </p>
                    <label className="textarea-label" htmlFor="written">
                      Your campus vibe
                    </label>
                    <textarea
                      id="written"
                      maxLength={500}
                      value={preferences.written || ""}
                      onChange={(e) => updateWritten(e.target.value)}
                    />
                    <small className="selection-count">
                      {preferences.written?.length || 0} / 500 characters
                    </small>
                  </>
                )}
              </div>
              <div className="quiz-controls">
                <button
                  className="button button-subtle"
                  onClick={() =>
                    quizStep
                      ? go({ ...location, step: quizStep - 1 })
                      : navigate("home")
                  }
                >
                  <ArrowLeft />
                  Back
                </button>
                <button
                  className="button button-primary"
                  onClick={() =>
                    quizStep < 3
                      ? go({ ...location, step: quizStep + 1 })
                      : void finishQuiz()
                  }
                >
                  {quizStep === 3 ? "See my matches" : "Continue"}
                  <ArrowRight />
                </button>
              </div>
            </div>
          </section>
        )}
        {view === "board" && (
          <section className="page-container" aria-busy={quizBusy}>
            <div className="board-intro">
              <div>
                <span className="eyebrow">YOUR VIBE BOARD</span>
                <h1>
                  A good place to <em>begin.</em>
                </h1>
                <p role="status">
                  {quizBusy
                    ? "Refining your suggestions…"
                    : quizResults?.mode === "live"
                      ? "AI selected these suggestions. Alternatives are labeled."
                      : "Baseline suggestions based on your choices. Alternatives are labeled."}
                </p>
              </div>
              <button className="button button-outline" onClick={startQuiz}>
                <RotateCcw />
                Retake quiz
              </button>
            </div>
            {quizResults?.message && (
              <p className="data-caveat">{quizResults.message}</p>
            )}
            {quizResults?.followUp && (
              <form
                className="clarification-box"
                onSubmit={(e) => {
                  e.preventDefault();
                  void finishQuiz(quizReply);
                }}
              >
                <h2>Let’s narrow it down</h2>
                <p>{quizResults.followUp}</p>
                <label htmlFor="quiz-reply">Your reply</label>
                <input
                  id="quiz-reply"
                  maxLength={500}
                  value={quizReply}
                  onChange={(e) => setQuizReply(e.target.value)}
                />
                <button
                  className="button button-primary"
                  disabled={quizBusy || !quizReply.trim()}
                >
                  Refine suggestions
                </button>
              </form>
            )}
            {boardMatches.length ? (
              <div className="board-grid">{cards(boardMatches)}</div>
            ) : (
              <div className="empty-state">
                <h2>No eligible clubs right now</h2>
                <p>
                  Restore hidden clubs, change your exclusions, or browse the
                  directory.
                </p>
                <button
                  className="button button-primary"
                  onClick={() => navigate("discover")}
                >
                  Explore clubs
                </button>
              </div>
            )}
            <div className="board-next">
              <Sparkles />
              <div>
                <strong>Want to get more specific?</strong>
                <p>Describe your interests to the Finder.</p>
              </div>
              <button className="text-link" onClick={() => navigate("finder")}>
                Open AI Finder <ArrowRight />
              </button>
            </div>
          </section>
        )}
        {view === "discover" && (
          <section className="page-container">
            <div className="page-heading">
              <span className="eyebrow">CLUBS & CAMPUS OPPORTUNITIES</span>
              <h1>
                Find something <em>worth joining.</em>
              </h1>
              <p>
                Explore student organizations, sport clubs, Greek life, programs
                and campus resources. Listing types are shown on every card.
                Check the official source for current availability and
                eligibility.
              </p>
            </div>
            <div className="browse-toolbar">
              <label className="search-field">
                <Search />
                <span className="sr-only">Search clubs</span>
                <input
                  value={query}
                  maxLength={200}
                  onChange={(e) => changeFilters({ query: e.target.value })}
                  placeholder="Search clubs, programs or interests…"
                />
              </label>
              <label className="category-field">
                <span className="sr-only">Category</span>
                <select
                  aria-label="Category"
                  value={category}
                  onChange={(e) => changeFilters({ category: e.target.value })}
                >
                  {categories.map((value) => (
                    <option key={value}>{value}</option>
                  ))}
                </select>
              </label>
              <label className="category-field">
                <span className="sr-only">Interest</span>
                <select
                  aria-label="Interest"
                  value={interest}
                  onChange={(e) => changeFilters({ interest: e.target.value })}
                >
                  {["All", ...interests].map((value) => (
                    <option key={value} value={value}>
                      {value === "All" ? "All interests" : value}
                    </option>
                  ))}
                </select>
              </label>
              <label className="category-field">
                <span className="sr-only">Listing type</span>
                <select
                  aria-label="Listing type"
                  value={entryType}
                  onChange={(e) => changeFilters({ entryType: e.target.value })}
                >
                  {entryTypes.map((value) => (
                    <option key={value} value={value}>
                      {value === "All" ? "All listing types" : value}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="result-row">
              <span>
                {visible.length} matching{" "}
                {visible.length === 1 ? "listing" : "listings"} found
              </span>
              {(query ||
                category !== "All" ||
                interest !== "All" ||
                entryType !== "All") && (
                <button
                  onClick={() =>
                    changeFilters({
                      query: "",
                      category: "All",
                      interest: "All",
                      entryType: "All",
                    })
                  }
                >
                  Reset filters <X size={14} />
                </button>
              )}
            </div>
            {visible.length ? (
              <>
                <div className="card-grid">{clubCards(browsePage.records)}</div>
                {browsePage.pages > 1 && (
                  <nav className="browse-pagination" aria-label="Listing pages">
                    <button
                      className="button button-outline"
                      disabled={browsePage.page === 1}
                      onClick={() => {
                        changeFilters({ page: browsePage.page - 1 });
                        requestAnimationFrame(focusHeading);
                      }}
                    >
                      Previous
                    </button>
                    <span role="status">
                      Page {browsePage.page} of {browsePage.pages} ·{" "}
                      {(browsePage.page - 1) * PAGE_SIZE + 1}–
                      {Math.min(browsePage.page * PAGE_SIZE, visible.length)} of{" "}
                      {visible.length}
                    </span>
                    <button
                      className="button button-outline"
                      disabled={browsePage.page === browsePage.pages}
                      onClick={() => {
                        changeFilters({ page: browsePage.page + 1 });
                        requestAnimationFrame(focusHeading);
                      }}
                    >
                      Next
                    </button>
                  </nav>
                )}
              </>
            ) : (
              <div className="empty-state">
                <h2>No matching listings</h2>
                <p>Try a different search or reset your filters.</p>
                <button
                  className="button button-outline"
                  onClick={() =>
                    changeFilters({
                      query: "",
                      category: "All",
                      interest: "All",
                      entryType: "All",
                    })
                  }
                >
                  Show all clubs
                </button>
              </div>
            )}
            {alternatives.length > 0 && (
              <section className="browse-alternatives">
                <h2>More opportunities to explore</h2>
                <p>
                  These may fall outside your filters. They respect hidden clubs
                  and explicit exclusions.
                </p>
                <div className="card-grid">{cards(alternatives)}</div>
              </section>
            )}
            <details className="official-guides">
              <summary>
                Official campus guides and directories ({campusGuides.length})
              </summary>
              <p>
                Explore the university sources behind these listings. Program
                schedules and eligibility can change.
              </p>
              <ul>
                {campusGuides.map((guide) => (
                  <li key={guide.url}>
                    <a
                      href={guide.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {guide.label} <ExternalLink size={14} />
                    </a>
                  </li>
                ))}
              </ul>
            </details>
          </section>
        )}
        {view === "finder" && (
          <section className="finder-layout">
            <aside className="finder-sidebar">
              <span className="eyebrow">YOUR CURIOUS COMPANION</span>
              <h1>
                Ask about <em>anything.</em>
              </h1>
              <p>
                Describe what you’re looking for, even if you don’t know the
                club’s name.
              </p>
              <div className="finder-hint">
                <Sparkles />
                <span>
                  Suggestions use the catalog. Unknown schedules, fees and
                  member counts stay unknown.
                </span>
              </div>
              <button className="text-link" onClick={resetFinder}>
                Start a new conversation <RotateCcw />
              </button>
            </aside>
            <div className="chat-panel">
              <div className="chat-header">
                <Sparkles />
                <span>
                  <strong>BuffMatch AI Finder</strong>
                  <small>Real clubs. Thoughtful suggestions.</small>
                </span>
              </div>
              <div
                className="chat-messages"
                role="log"
                aria-live="polite"
                aria-busy={busy}
              >
                {!chat.length && (
                  <div className="chat-welcome">
                    <h2>What are you looking for?</h2>
                    <p>Start with an interest or a goal.</p>
                    <div className="starter-list">
                      {STARTERS.map((prompt) => (
                        <button
                          key={prompt}
                          onClick={() => void askFinder(prompt)}
                        >
                          {prompt}
                          <ArrowRight />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {chat.map((entry, index) => (
                  <div key={index} className={`chat-bubble ${entry.role}`}>
                    <div className="bubble-label">
                      {entry.role === "user"
                        ? "YOU"
                        : entry.mode === "baseline"
                          ? "BUFFMATCH · BASELINE FALLBACK"
                          : "BUFFMATCH · AI FINDER"}
                    </div>
                    <p>{entry.content}</p>
                    {entry.matches &&
                      recomposed(entry.matches, entry.query).map((match) => (
                        <div className="chat-result" key={match.club.id}>
                          <button
                            className="chat-match"
                            onClick={() =>
                              openClub(match.club.id, {
                                reason: match.reason,
                                kind: match.kind,
                              })
                            }
                          >
                            <span>
                              <strong>{match.club.name}</strong>
                              <small className="chat-match-kind">
                                {matchLabel(match.kind)}
                              </small>
                              <small>{match.reason}</small>
                            </span>
                            <ArrowRight />
                          </button>
                          <button
                            className="chat-dismiss"
                            onClick={() => dismiss(match.club.id)}
                            aria-label={`Not interested in ${match.club.name}`}
                          >
                            Not interested
                          </button>
                        </div>
                      ))}
                  </div>
                ))}
                {busy && <p role="status">Looking through the club catalog…</p>}
                <div ref={chatEndRef} />
              </div>
              <form className="chat-compose" onSubmit={submitFinder}>
                <label className="sr-only" htmlFor="chat-input">
                  Ask the AI Finder
                </label>
                <input
                  id="chat-input"
                  ref={chatInputRef}
                  maxLength={500}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  disabled={busy}
                  placeholder="Tell us what you’re looking for…"
                />
                <button
                  aria-label="Send message"
                  disabled={busy || !draft.trim()}
                >
                  <Send />
                </button>
              </form>
              <p className="chat-disclaimer">
                AI suggestions can be imperfect. Check official listings for
                current details.
              </p>
            </div>
          </section>
        )}
        {view === "saved" && (
          <section className="page-container">
            <div className="page-heading">
              <span className="eyebrow">YOUR SHORTLIST</span>
              <h1>
                Keep the good <em>ones close.</em>
              </h1>
              <p>
                Saved clubs stay on this browser. Select up to three to compare.
              </p>
            </div>
            {savedIds.length ? (
              <div className="card-grid">
                {clubCards(clubs.filter((c) => savedIds.includes(c.id)))}
              </div>
            ) : (
              <div className="empty-state">
                <h2>Nothing saved yet</h2>
                <button
                  className="button button-primary"
                  onClick={() => navigate("discover")}
                >
                  Explore clubs
                </button>
              </div>
            )}
          </section>
        )}
        {view === "interests" && (
          <section className="page-container interests-page">
            <div className="page-heading">
              <span className="eyebrow">YOUR PROFILE, YOUR WAY</span>
              <h1>
                What makes you <em>you?</em>
              </h1>
              <p>
                Edit your existing choices, or retake the quiz to start fresh.
              </p>
            </div>
            <div className="preferences-panel">
              <ChoiceGroup
                label="Interests"
                options={interests}
                selected={preferences.interests}
                searchable
                onToggle={(v) => togglePreference("interests", v)}
              />
              <ChoiceGroup
                label="Goals"
                options={goals}
                selected={preferences.goals}
                onToggle={(v) => togglePreference("goals", v)}
              />
              <ChoiceGroup
                label="Activities"
                options={activities}
                selected={preferences.activities || []}
                searchable
                onToggle={(v) => togglePreference("activities", v)}
              />
              <ChoiceGroup
                label="Time preferences"
                options={["low", "medium", "high", "flexible"]}
                selected={preferences.commitments || []}
                onToggle={(v) => togglePreference("commitments", v)}
              />
              <p className="data-caveat">
                Unknown commitment information never establishes or rules out a
                fit.
              </p>
              <label className="textarea-label" htmlFor="edit-written">
                Your campus vibe
              </label>
              <textarea
                id="edit-written"
                maxLength={500}
                value={preferences.written || ""}
                onChange={(e) => updateWritten(e.target.value)}
              />
              <p className="selection-count">
                {preferences.written?.length || 0} / 500 characters
              </p>
              <button
                className="button button-primary"
                onClick={() => void finishQuiz()}
              >
                Refresh recommendations <ArrowRight />
              </button>
              <button className="button button-subtle" onClick={startQuiz}>
                Retake full quiz
              </button>
            </div>
          </section>
        )}
        {view === "detail" && chosen && (
          <section className="page-container detail-page">
            <button
              className="back-link"
              onClick={() =>
                go(
                  readLocation(
                    new URL(
                      safeReturnPath(location.from),
                      window.location.origin,
                    ),
                  ),
                )
              }
            >
              <ArrowLeft />
              Back to{" "}
              {previousView === "board"
                ? "your board"
                : previousView === "finder"
                  ? "AI Finder"
                  : previousView === "saved"
                    ? "saved clubs"
                    : previousView === "compare"
                      ? "comparison"
                      : "discovery"}
            </button>
            <div className="detail-layout">
              <div>
                <div className="detail-art">
                  <ClubArtwork club={chosen} />
                </div>
                <p className="source-note">
                  <Check />
                  Directory listing checked {chosen.lastVerifiedAt}
                </p>
              </div>
              <div className="detail-copy">
                <span className="eyebrow">
                  {chosen.entryType || "Student organization"} ·{" "}
                  {chosen.category}
                </span>
                <h1>{chosen.name}</h1>
                <p className="detail-description">
                  {chosen.detailedDescription || chosen.description}
                </p>
                {chosen.highlights?.length && (
                  <ul className="detail-highlights">
                    {chosen.highlights.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
                <section className="detail-match">
                  <h2>Why this opportunity?</h2>
                  {chosenContext ? (
                    <>
                      <span
                        className={`match-kind match-kind-${chosenContext.kind || "match"}`}
                      >
                        {matchLabel(chosenContext.kind)}
                      </span>
                      <p className="match-reason">{chosenContext.reason}</p>
                    </>
                  ) : (
                    <p>
                      You opened this club from the catalog. Choose interests or
                      ask the Finder for a personalized reason.
                    </p>
                  )}
                  {preferences.excludedIds?.includes(chosen.id) && (
                    <p>
                      This club is hidden from your suggestions.{" "}
                      <button onClick={() => restore(chosen.id)}>
                        Restore it
                      </button>
                    </p>
                  )}
                </section>
                <div className="detail-actions">
                  <a
                    className="button button-primary"
                    href={chosen.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Official listing <ExternalLink />
                  </a>
                  <button
                    className="button button-outline"
                    onClick={() => toggleSaved(chosen.id)}
                    aria-pressed={savedIds.includes(chosen.id)}
                  >
                    <Heart />
                    {savedIds.includes(chosen.id) ? "Saved" : "Save club"}
                  </button>
                  <button
                    className="button button-outline"
                    onClick={() => toggleCompare(chosen.id)}
                    aria-pressed={compareIds.includes(chosen.id)}
                  >
                    {compareIds.includes(chosen.id)
                      ? "Remove from compare"
                      : "Compare"}
                  </button>
                  <button
                    className="button button-outline"
                    onClick={() => void shareClub()}
                  >
                    Copy club link
                  </button>
                </div>
                {shareLink && (
                  <label className="share-link">
                    Shareable club link
                    <input
                      readOnly
                      value={shareLink}
                      onFocus={(e) => e.target.select()}
                    />
                  </label>
                )}
                <dl className="detail-facts">
                  <dt>Interests</dt>
                  <dd>{chosen.interestTags.join(" · ")}</dd>
                  <dt>Listing type</dt>
                  <dd>{chosen.entryType || "Student organization"}</dd>
                  {chosen.audience && (
                    <>
                      <dt>Audience or eligibility note</dt>
                      <dd>{chosen.audience}</dd>
                    </>
                  )}
                  <dt>Meeting information</dt>
                  <dd>
                    {chosen.meetingDetails ||
                      "Check the official listing for current details"}
                  </dd>
                  <dt>Who to contact</dt>
                  <dd>
                    {chosen.contactNames?.join(", ") ||
                      "See the official page for a contact"}
                    {chosen.contactEmail && (
                      <>
                        <br />
                        <a href={`mailto:${chosen.contactEmail}`}>
                          {chosen.contactEmail}
                        </a>
                      </>
                    )}
                    <br />
                    <a
                      href={chosen.contactUrl || chosen.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Open the official contact or listing page
                    </a>
                    <small className="detail-help">
                      BuffConnect and some registration services may require
                      sign-in.
                    </small>
                  </dd>
                  <dt>Member count</dt>
                  <dd>
                    {chosen.memberCount == null
                      ? "Not published in the public listing"
                      : `${chosen.memberCount} members`}
                  </dd>
                  <dt>Listing status</dt>
                  <dd>{chosen.listingStatus || "Public directory listing"}</dd>
                  <dt>How to get involved</dt>
                  <dd>
                    {chosen.joiningInfo ||
                      "Ask the official club officers about current joining details."}
                  </dd>
                </dl>
                {!!chosen.additionalSources?.length && (
                  <section className="detail-sources">
                    <h2>Official sources and related links</h2>
                    <ul>
                      {chosen.additionalSources.map((source) => (
                        <li key={source.url}>
                          <a
                            href={source.url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            {source.label} <ExternalLink size={14} />
                          </a>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
                <p className="detail-caution">
                  Directory presence does not guarantee current activity.
                  Confirm schedules and requirements with the official source.
                </p>
              </div>
            </div>
          </section>
        )}
        {view === "compare" && (
          <section className="page-container">
            <div className="page-heading">
              <span className="eyebrow">SIDE BY SIDE</span>
              <h1>
                Compare your <em>next steps.</em>
              </h1>
              <p>Select up to three clubs. Missing facts stay unknown.</p>
            </div>
            {compareIds.length ? (
              <>
                <div
                  className="comparison-scroll"
                  role="region"
                  tabIndex={0}
                  aria-label="Club comparison"
                >
                  <table className="comparison-table">
                    <caption>
                      Activities and source-backed details for your selected
                      clubs
                    </caption>
                    <thead>
                      <tr>
                        <th scope="col">Detail</th>
                        {compareIds.map((id) => {
                          const club = byId.get(id)!;
                          return (
                            <th scope="col" key={id}>
                              <button
                                className="text-link"
                                onClick={() => openClub(id)}
                              >
                                {club.name}
                              </button>
                              <button
                                className="compare-remove"
                                aria-label={`Remove ${club.name} from comparison`}
                                onClick={() => {
                                  toggleCompare(id);
                                  requestAnimationFrame(focusHeading);
                                }}
                              >
                                Remove
                              </button>
                            </th>
                          );
                        })}
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        [
                          "About",
                          (c: Club) => c.detailedDescription || c.description,
                        ],
                        [
                          "Activities",
                          (c: Club) =>
                            c.highlights?.join(" · ") ||
                            c.activityTags.join(" · "),
                        ],
                        ["Interests", (c: Club) => c.interestTags.join(" · ")],
                        [
                          "Commitment",
                          (c: Club) => c.commitmentLevel || "Not verified",
                        ],
                        [
                          "Meetings",
                          (c: Club) => c.meetingDetails || "Not verified",
                        ],
                        [
                          "Members",
                          (c: Club) =>
                            c.memberCount == null
                              ? "Not published"
                              : String(c.memberCount),
                        ],
                        [
                          "Contact",
                          (c: Club) =>
                            c.contactNames?.join(", ") ||
                            c.contactEmail ||
                            "Club officers on the official listing",
                        ],
                        [
                          "Listing status",
                          (c: Club) =>
                            c.listingStatus || "Public directory listing",
                        ],
                      ].map(([label, value]) => (
                        <tr key={label as string}>
                          <th scope="row">{label as string}</th>
                          {compareIds.map((id) => (
                            <td key={id}>
                              {(value as (c: Club) => string)(byId.get(id)!)}
                            </td>
                          ))}
                        </tr>
                      ))}
                      <tr>
                        <th scope="row">Official source</th>
                        {compareIds.map((id) => (
                          <td key={id}>
                            <a
                              href={byId.get(id)!.officialUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Open official listing
                            </a>
                          </td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>
                <button
                  className="button button-outline"
                  onClick={() => navigate("discover")}
                >
                  Choose more clubs
                </button>
              </>
            ) : (
              <div className="empty-state">
                <h2>No clubs selected</h2>
                <button
                  className="button button-primary"
                  onClick={() => navigate("discover")}
                >
                  Explore clubs
                </button>
              </div>
            )}
          </section>
        )}
      </main>
      <footer className="site-footer">
        <div>
          <button
            className="wordmark footer-mark"
            onClick={() => navigate("home")}
          >
            buff<strong>match</strong>.
          </button>
          <p>Find your people. Discover your thing.</p>
        </div>
        <div>
          <span>Made for curious CU Boulder students.</span>
          <span>Student-created project · Not affiliated with CU Boulder</span>
        </div>
      </footer>
    </div>
  );
}
