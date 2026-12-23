/**
 * @fileoverview Page behaviour for The Corvi: crow cards, group filter,
 * dark-mode toggle, and the "Which crow?" game.
 *
 * Pairs with index.html, which provides the #root element this file fills
 * and loads assets/vendor/forma.js first (components and appearance, as
 * window.Forma). All words and crow data come from assets/data/crows.json,
 * fetched at runtime, so content edits never touch this file. To change
 * what the page says, edit the JSON; to change how it behaves, edit here.
 * Hand-written: safe to edit. Const by default; let only when reassigned.
 */
const Forma = window.Forma;
const React = Forma.React;
const h = Forma.h;
const APPEARANCE_KEY = "the-corvi.appearance";
const DATA_URL = "assets/data/crows.json";

// ---------------------------------------------------------------------------
// Crow cards
// ---------------------------------------------------------------------------

/**
 * Renders one crow as a card with expandable "Call for" / "Not for" detail.
 * @param {Object} props - Component props.
 * @param {Object} props.crow - Crow entry from crows.json (name, role,
 *   call, not, icon); see the field table in README.md.
 * @param {boolean} [props.hero=false] - Larger styling for the coordinator.
 * @param {string} [props.badge] - Optional badge text beside the name.
 * @returns {Object} React element for the card.
 */
const CrowCard = ({ crow, hero = false, badge }) =>
  h(
    "article",
    { className: "panel crow-card" + (hero ? " hero" : "") },
    h(
      "div",
      { className: "crow-head" },
      h(
        "span",
        { className: "icon-wrap" },
        h("img", {
          className: "crow-icon",
          src: crow.icon,
          alt: "",
          "aria-hidden": "true",
        }),
      ),
      h(
        "span",
        { className: "card-text" },
        h(
          "span",
          { className: "name-row" },
          h("span", { className: "name" }, crow.name),
          badge ? h(Forma.Badge, null, badge) : null,
        ),
        h("span", { className: "role" }, crow.role),
      ),
    ),
    h(Forma.Accordion, {
      items: [
        { title: "Call for", content: crow.call },
        { title: "Not for", content: crow.not },
      ],
    }),
  );

// ---------------------------------------------------------------------------
// "Which crow?" game
// ---------------------------------------------------------------------------

/**
 * Shuffles a copy of a list (Fisher-Yates); the source is never mutated,
 * so the crow order on the page stays stable while the game randomises.
 * @param {Array} items - List to shuffle.
 * @returns {Array} New list with the same items in random order.
 */
const shuffle = (items) => {
  const shuffled = items.slice();
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    const held = shuffled[index];
    shuffled[index] = shuffled[swapIndex];
    shuffled[swapIndex] = held;
  }
  return shuffled;
};

/**
 * The guessing game: each round shows one crow's "call for" clue and four
 * crow options; picking reveals the answer and updates score and streak.
 * All game words come from data.game in crows.json.
 * @param {Object} props - Component props.
 * @param {Object} props.data - Whole parsed crows.json document.
 * @returns {Object} React element for the game section.
 */
const Game = ({ data }) => {
  const copy = data.game;
  const allCrows = data.groups.flatMap((group) => group.crows);
  const [phase, setPhase] = React.useState("idle"); /* idle | playing | done */
  const [deck, setDeck] = React.useState([]);
  const [round, setRound] = React.useState(0);
  const [picked, setPicked] = React.useState(null);
  const [score, setScore] = React.useState(0);
  const [streak, setStreak] = React.useState(0);
  const [bestStreak, setBestStreak] = React.useState(0);

  const start = () => {
    setDeck(
      shuffle(allCrows).map((crow) => {
        const others = shuffle(
          allCrows.filter((other) => other.name !== crow.name),
        ).slice(0, 3);
        return { crow, options: shuffle([...others, crow]) };
      }),
    );
    setRound(0);
    setPicked(null);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setPhase("playing");
  };

  const pick = (crow) => {
    if (picked) return;
    setPicked(crow.name);
    if (crow.name === deck[round].crow.name) {
      const nextStreak = streak + 1;
      setScore(score + 1);
      setStreak(nextStreak);
      if (nextStreak > bestStreak) setBestStreak(nextStreak);
    } else {
      setStreak(0);
    }
  };

  const next = () => {
    if (round + 1 >= deck.length) {
      setPhase("done");
    } else {
      setRound(round + 1);
      setPicked(null);
    }
  };

  const resultMessage = () => {
    const match = copy.messages.find(
      (message) =>
        (message.minRatio !== undefined &&
          score >= deck.length * message.minRatio) ||
        (message.minScore !== undefined && score >= message.minScore),
    );
    return match ? match.text : "";
  };

  const renderBody = () => {
    if (phase === "idle") {
      return h(
        "div",
        { className: "game-body" },
        h("p", { className: "game-text" }, copy.intro),
        h(Forma.Button, { onClick: start }, copy.startLabel),
      );
    }

    if (phase === "done") {
      return h(
        "div",
        { className: "game-body" },
        h("p", { className: "game-score" }, `${score} / ${deck.length}`),
        h("p", { className: "game-text" }, resultMessage()),
        h(
          "p",
          { className: "game-text game-muted" },
          `${copy.bestStreakLabel}: ${bestStreak}`,
        ),
        h(Forma.Button, { onClick: start }, copy.playAgainLabel),
      );
    }

    const turn = deck[round];
    const isRight = picked === turn.crow.name;
    return h(
      "div",
      { className: "game-body" },
      h(
        "div",
        { className: "game-meta" },
        h(Forma.Badge, null, `${round + 1} / ${deck.length}`),
        h(
          "span",
          { className: "game-muted" },
          `${copy.scoreWord} ${score}` +
            (streak > 1 ? ` · ${copy.streakWord} ${streak}` : ""),
        ),
      ),
      h("p", { className: "game-clue" }, `“${turn.crow.call}”`),
      h("p", { className: "game-text game-muted" }, copy.prompt),
      h(
        "div",
        { className: "game-grid" },
        turn.options.map((crow) => {
          let className = "game-option";
          if (picked && crow.name === turn.crow.name) className += " is-right";
          else if (picked === crow.name) className += " is-wrong";
          return h(
            "button",
            {
              key: crow.name,
              type: "button",
              className,
              disabled: Boolean(picked),
              "aria-label": crow.name,
              onClick: () => pick(crow),
            },
            h("img", {
              className: "game-icon",
              src: crow.icon,
              alt: "",
              "aria-hidden": "true",
            }),
            h("span", { className: "game-name" }, crow.name),
          );
        }),
      ),
      h(
        "div",
        { className: "game-feedback", "aria-live": "polite" },
        picked
          ? h(
              "p",
              { className: "game-text" },
              (isRight ? copy.rightPrefix : copy.wrongPrefix) +
                `${turn.crow.name}. ${turn.crow.role}`,
            )
          : null,
        picked
          ? h(
              Forma.Button,
              { onClick: next },
              round + 1 >= deck.length ? copy.scoreLabel : copy.nextLabel,
            )
          : null,
      ),
    );
  };

  return h(
    "section",
    { className: "group game", "aria-labelledby": "h-game" },
    h(
      "div",
      { className: "group-head" },
      h("h2", { id: "h-game" }, copy.title),
    ),
    h("article", { className: "panel game-panel" }, renderBody()),
  );
};

// ---------------------------------------------------------------------------
// Page assembly: header, theme toggle, filter, groups, game
// ---------------------------------------------------------------------------

/**
 * The whole page once data has loaded. Owns two pieces of state: the
 * appearance (light/dark/system, persisted to localStorage) and which
 * group filter is selected.
 * @param {Object} props - Component props.
 * @param {Object} props.data - Whole parsed crows.json document.
 * @returns {Object} React element for the page.
 */
const App = ({ data }) => {
  const [appearance, setAppearance] = React.useState(() =>
    Forma.load(APPEARANCE_KEY),
  );
  const [filter, setFilter] = React.useState(data.site.allFilter.id);
  const [, setTick] = React.useState(0);
  const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
  const isDark =
    appearance.mode === "dark" ||
    (appearance.mode === "system" && mediaQuery.matches);

  React.useEffect(() => {
    Forma.apply(appearance);
  }, [appearance]);

  React.useEffect(() => {
    const onChange = () => {
      if (appearance.mode === "system") {
        Forma.apply(appearance);
        setTick((count) => count + 1);
      }
    };
    mediaQuery.addEventListener("change", onChange);
    return () => mediaQuery.removeEventListener("change", onChange);
  }, [appearance, mediaQuery]);

  const setDark = (on) => {
    const nextAppearance = { ...appearance, mode: on ? "dark" : "light" };
    setAppearance(nextAppearance);
    try {
      localStorage.setItem(APPEARANCE_KEY, Forma.pack(nextAppearance));
    } catch {
      /* Storage can be unavailable; the toggle still works for this visit. */
    }
  };

  const filterValues = [
    data.site.allFilter.id,
    ...data.groups.map((group) => group.id),
  ];

  return h(
    "main",
    null,
    h(
      "header",
      { className: "page-head" },
      h("h1", null, data.site.title),
      h(
        "div",
        { className: "theme-control" },
        h(Forma.Icon, {
          name: isDark ? "lucide:moon" : "lucide:sun",
          size: 18,
        }),
        h("span", null, "Dark"),
        h(Forma.Toggle, {
          label: "Dark mode",
          value: isDark,
          onChange: setDark,
        }),
      ),
    ),
    h("p", { className: "intro" }, data.site.intro),
    h(CrowCard, {
      crow: data.hero,
      hero: true,
      badge: data.site.coordinatorBadge,
    }),
    h(Forma.Segments, {
      label: data.site.filterLabel,
      values: filterValues,
      value: filter,
      onChange: setFilter,
    }),
    data.groups.map((group) =>
      h(
        "section",
        {
          key: group.id,
          className: "group",
          hidden: filter !== data.site.allFilter.id && filter !== group.id,
          "aria-labelledby": `h-${group.id}`,
        },
        h(
          "div",
          { className: "group-head" },
          h("h2", { id: `h-${group.id}` }, group.title),
          h(Forma.Badge, null, String(group.crows.length)),
        ),
        h(
          "div",
          { className: "cards" },
          group.crows.map((crow) => h(CrowCard, { key: crow.name, crow })),
        ),
      ),
    ),
    h(Game, { data }),
  );
};

/**
 * Full-page message used while data loads and if loading fails, so the
 * visitor never sees a blank page.
 * @param {Object} props - Component props.
 * @param {string} props.title - Heading text.
 * @param {string} props.message - Explanation under the heading.
 * @param {string} [props.actionLabel] - Button label; omit for no button.
 * @param {Function} [props.onAction] - Called when the button is clicked.
 * @returns {Object} React element for the status page.
 */
const StatusPage = ({ title, message, actionLabel, onAction }) =>
  h(
    "main",
    null,
    h("header", { className: "page-head" }, h("h1", null, title)),
    h("p", { className: "intro", role: "status" }, message),
    actionLabel
      ? h(
          "p",
          { className: "status-action" },
          h(Forma.Button, { onClick: onAction }, actionLabel),
        )
      : null,
  );

// ---------------------------------------------------------------------------
// Startup: fetch the JSON data, then render
// ---------------------------------------------------------------------------

/* The React root is created lazily on first use because this script runs
   from <head>, before the #root element exists in the DOM. */
let root = null;
const getRoot = () => {
  if (!root) root = Forma.createRoot(document.getElementById("root"));
  return root;
};

/**
 * Fetches crows.json and renders the page, showing a loading message
 * first and a retry button if the fetch fails. Fetching JSON needs the
 * page served over HTTP(S), as on GitHub Pages; opening index.html as a
 * file will land on the retry message. Safe to call again to retry.
 * @returns {Promise<void>} Resolves once loading or the error is shown.
 */
const loadData = async () => {
  getRoot().render(
    h(StatusPage, {
      title: "The Corvi",
      message: "Gathering the flock…",
    }),
  );
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok)
      throw new Error(`Data request failed: ${response.status}`);
    const data = await response.json();
    getRoot().render(h(App, { data }));
  } catch {
    getRoot().render(
      h(StatusPage, {
        title: "The Corvi",
        message:
          "The flock could not be gathered. Check your connection and try again.",
        actionLabel: "Try again",
        onAction: loadData,
      }),
    );
  }
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", loadData);
} else {
  loadData();
}
