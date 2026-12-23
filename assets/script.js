/* The Corvi page: crow data, cards, filter, dark toggle, and the
   "Which crow?" game. Behaviour only - components and appearance come
   from assets/vendor/forma.js (window.Forma), loaded before this file. */
/* Page composition. Runs once the DOM is ready. */
function startCorvi() {
(function () {
  var F = window.Forma, React = F.React, h = F.h;
  var KEY = "the-corvi.appearance";
  var DATA = {
  "hero": {
    "name": "Corvus",
    "role": "Coordinates the flock.",
    "call": "Understanding the goal, choosing the right crow, and checking the result.",
    "not": "Doing every specialist job alone.",
    "icon": "assets/icons/corvus.svg"
  },
  "groups": [
    {
      "id": "developers",
      "title": "Developers",
      "crows": [
        {
          "name": "Ferrus",
          "role": "Builds web spaces and apps.",
          "call": "A new space or app, built end to end.",
          "not": "Design-system work, general research, or images.",
          "icon": "assets/icons/ferrus.svg"
        },
        {
          "name": "Nidus",
          "role": "Keeps the home space tidy and current.",
          "call": "Organising and tending the shared home page.",
          "not": "Building other spaces.",
          "icon": "assets/icons/nidus.svg"
        },
        {
          "name": "Norma",
          "role": "Design-system developer and lead tester.",
          "call": "Polished interfaces, design, review and testing.",
          "not": "Default builds or generating images.",
          "icon": "assets/icons/norma.svg"
        },
        {
          "name": "Pictor",
          "role": "Creates images in a clean, cute-professional style.",
          "call": "Icons and image assets, briefed and reviewed by Norma.",
          "not": "Real photos or writing.",
          "icon": "assets/icons/pictor.svg"
        }
      ]
    },
    {
      "id": "companions",
      "title": "Companions",
      "crows": [
        {
          "name": "Quill",
          "role": "Names things, in Latin.",
          "call": "A name for anything new.",
          "not": "Writing or research.",
          "icon": "assets/icons/quill.svg"
        },
        {
          "name": "Festa",
          "role": "Entertainment picks, with a spoiler guard.",
          "call": "Shows, anime, music and games.",
          "not": "Sports facts.",
          "icon": "assets/icons/festa.svg"
        },
        {
          "name": "Scriba",
          "role": "Words and research.",
          "call": "Documents, copy, summaries, fact-gathering and sports facts.",
          "not": "Naming or coaching.",
          "icon": "assets/icons/scriba.svg"
        },
        {
          "name": "Melo",
          "role": "Improvement and learning.",
          "call": "Habits, lessons and making the team better.",
          "not": "Changing roles.",
          "icon": "assets/icons/melo.svg"
        },
        {
          "name": "Legio",
          "role": "General advisor who handles the team.",
          "call": "Who should take a task, drafting or reviewing a new agent.",
          "not": "Doing a specialist's job.",
          "icon": "assets/icons/legio.svg"
        }
      ]
    }
  ]
};

  function CrowCard(props) {
    var c = props.crow;
    return h("article", { className: "panel crow-card" + (props.hero ? " hero" : "") },
      h("div", { className: "crow-head" },
        h("span", { className: "icon-wrap" },
          h("img", { className: "crow-icon", src: c.icon, alt: "", "aria-hidden": "true" })),
        h("span", { className: "card-text" },
          h("span", { className: "name-row" },
            h("span", { className: "name" }, c.name),
            props.badge ? h(F.Badge, null, props.badge) : null),
          h("span", { className: "role" }, c.role))),
      h(F.Accordion, { items: [
        { title: "Call for", content: c.call },
        { title: "Not for", content: c.not }
      ] }));
  }


  /* "Which crow?" — match each job to the crow you'd call. */
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i];
      a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function Game() {
    var all = DATA.groups.reduce(function (acc, g) { return acc.concat(g.crows); }, []);
    var phaseState = React.useState("idle"); /* idle | playing | done */
    var phase = phaseState[0], setPhase = phaseState[1];
    var deckState = React.useState([]);
    var deck = deckState[0], setDeck = deckState[1];
    var roundState = React.useState(0);
    var round = roundState[0], setRound = roundState[1];
    var pickedState = React.useState(null);
    var picked = pickedState[0], setPicked = pickedState[1];
    var scoreState = React.useState(0);
    var score = scoreState[0], setScore = scoreState[1];
    var streakState = React.useState(0);
    var streak = streakState[0], setStreak = streakState[1];
    var bestState = React.useState(0);
    var best = bestState[0], setBest = bestState[1];

    function start() {
      setDeck(shuffle(all).map(function (crow) {
        var others = shuffle(all.filter(function (c) { return c.name !== crow.name; })).slice(0, 3);
        return { crow: crow, options: shuffle(others.concat([crow])) };
      }));
      setRound(0); setPicked(null); setScore(0); setStreak(0); setBest(0);
      setPhase("playing");
    }

    function pick(c) {
      if (picked) return;
      setPicked(c.name);
      if (c.name === deck[round].crow.name) {
        setScore(score + 1);
        setStreak(streak + 1);
        if (streak + 1 > best) setBest(streak + 1);
      } else {
        setStreak(0);
      }
    }

    function next() {
      if (round + 1 >= deck.length) { setPhase("done"); }
      else { setRound(round + 1); setPicked(null); }
    }

    var body;
    if (phase === "idle") {
      body = h("div", { className: "game-body" },
        h("p", { className: "game-text" },
          "Nine crows, nine jobs. Read the clue and tap the crow you would call."),
        h(F.Button, { onClick: start }, "Start the game"));
    } else if (phase === "done") {
      var msg = score === deck.length ? "A perfect flock. Every crow found."
        : score >= 7 ? "Sharp eyes. The flock is nearly yours."
        : score >= 4 ? "Getting there. The cards above hold the answers."
        : "The crows are still strangers. One more round?";
      body = h("div", { className: "game-body" },
        h("p", { className: "game-score" }, score + " / " + deck.length),
        h("p", { className: "game-text" }, msg),
        h("p", { className: "game-text game-muted" }, "Best streak: " + best),
        h(F.Button, { onClick: start }, "Play again"));
    } else {
      var turn = deck[round];
      var right = picked === turn.crow.name;
      body = h("div", { className: "game-body" },
        h("div", { className: "game-meta" },
          h(F.Badge, null, (round + 1) + " / " + deck.length),
          h("span", { className: "game-muted" },
            "Score " + score + (streak > 1 ? " \u00b7 streak " + streak : ""))),
        h("p", { className: "game-clue" }, "\u201c" + turn.crow.call + "\u201d"),
        h("p", { className: "game-text game-muted" }, "Who do you call?"),
        h("div", { className: "game-grid" },
          turn.options.map(function (c) {
            var cls = "game-option";
            if (picked && c.name === turn.crow.name) cls += " is-right";
            else if (picked === c.name) cls += " is-wrong";
            return h("button", {
              key: c.name, type: "button", className: cls,
              disabled: !!picked,
              "aria-label": c.name,
              onClick: function () { pick(c); }
            },
              h("img", { className: "game-icon", src: c.icon, alt: "", "aria-hidden": "true" }),
              h("span", { className: "game-name" }, c.name));
          })),
        h("div", { className: "game-feedback", "aria-live": "polite" },
          picked ? h("p", { className: "game-text" },
            right ? "Right \u2014 " + turn.crow.name + ". " + turn.crow.role
                  : "Not quite \u2014 that was " + turn.crow.name + ". " + turn.crow.role)
            : null,
          picked ? h(F.Button, { onClick: next },
            round + 1 >= deck.length ? "See your score" : "Next crow") : null));
    }

    return h("section", { className: "group game", "aria-labelledby": "h-game" },
      h("div", { className: "group-head" },
        h("h2", { id: "h-game" }, "Which crow?")),
      h("article", { className: "panel game-panel" }, body));
  }

  function App() {
    var appearanceState = React.useState(function () { return F.load(KEY); });
    var appearance = appearanceState[0], setAppearance = appearanceState[1];
    var filterState = React.useState("all");
    var filter = filterState[0], setFilter = filterState[1];
    var tickState = React.useState(0), setTick = tickState[1];
    var mq = window.matchMedia("(prefers-color-scheme: dark)");
    var dark = appearance.mode === "dark" ||
      (appearance.mode === "system" && mq.matches);

    React.useEffect(function () { F.apply(appearance); }, [appearance]);
    React.useEffect(function () {
      function onChange() {
        if (appearance.mode === "system") {
          F.apply(appearance);
          setTick(function (n) { return n + 1; });
        }
      }
      mq.addEventListener("change", onChange);
      return function () { mq.removeEventListener("change", onChange); };
    }, [appearance]);

    function setDark(on) {
      var next = Object.assign({}, appearance, { mode: on ? "dark" : "light" });
      setAppearance(next);
      try { localStorage.setItem(KEY, F.pack(next)); } catch (e) {}
    }

    return h("main", null,
      h("header", { className: "page-head" },
        h("h1", null, "The Corvi"),
        h("div", { className: "theme-control" },
          h(F.Icon, { name: dark ? "lucide:moon" : "lucide:sun", size: 18 }),
          h("span", null, "Dark"),
          h(F.Toggle, { label: "Dark mode", value: dark, onChange: setDark }))),
      h("p", { className: "intro" }, "Corvus and nine crows, each with a job."),
      h(CrowCard, { crow: DATA.hero, hero: true, badge: "Coordinator" }),
      h(F.Segments, {
        label: "Filter the Corvi",
        values: ["all", "developers", "companions"],
        value: filter,
        onChange: setFilter
      }),
      DATA.groups.map(function (g) {
        return h("section", {
          key: g.id, className: "group",
          hidden: filter !== "all" && filter !== g.id,
          "aria-labelledby": "h-" + g.id
        },
          h("div", { className: "group-head" },
            h("h2", { id: "h-" + g.id }, g.title),
            h(F.Badge, null, String(g.crows.length))),
          h("div", { className: "cards" },
            g.crows.map(function (c) { return h(CrowCard, { key: c.name, crow: c }); })));
      }),
      h(Game));
  }

  F.createRoot(document.getElementById("root")).render(h(App));
})();
}
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startCorvi);
} else { startCorvi(); }
