/**
 * Presentation helpers for the Recess launchers and profile. These are pure so the grouping and
 * wording rules can be unit tested without rendering the shell.
 */

/** Registry titles are stored in capitals ("TO-DO BOARD"); Recess shows them in title case. */
export function formatAppTitle(title) {
  return String(title || "")
    .toLowerCase()
    .replace(/(^|[\s-])([a-z])/g, (_match, lead, letter) => `${lead}${letter.toUpperCase()}`);
}

/**
 * Splits Arcade apps by how they are played. Hosted multiplayer games are the ones any member
 * may host (`access: public-host`); everything else is a study game played on your own.
 * Groups with no apps are omitted so the launcher never shows an empty heading.
 */
export function groupArcadeApps(apps = []) {
  const together = apps.filter((app) => app.access === "public-host");
  const solo = apps.filter((app) => app.access !== "public-host");
  return [
    {
      id: "together",
      title: "Play together",
      note: "Live games you host or join with friends.",
      tone: "cobalt",
      actionLabel: "Host or join",
      apps: together,
    },
    {
      id: "solo",
      title: "Study with a deck",
      note: "Solo games. Pick or upload a deck inside each one.",
      tone: "yellow",
      actionLabel: "Start",
      apps: solo,
    },
  ].filter((group) => group.apps.length > 0);
}

function firstDefined(...values) {
  return values.find((value) => value !== undefined && value !== null && value !== "");
}

/**
 * Activity tiles for the profile. Only values the server actually reported are returned: the
 * legacy profile fell back to sample numbers ("31", "23", "5 days"), which showed invented
 * activity to every user.
 */
export function profileActivity(stats = {}) {
  const tiles = [];
  const recent = stats.recentGame?.title;
  const mostPlayed = stats.mostPlayedGame;

  tiles.push({
    id: "recent",
    label: "Last played",
    value: recent ? formatAppTitle(recent) : "No games yet",
    empty: !recent,
  });

  if (mostPlayed?.title) {
    const count = Number(mostPlayed.count) || 0;
    tiles.push({
      id: "most-played",
      label: count > 0 ? `Most played · ${count} ${count === 1 ? "play" : "plays"}` : "Most played",
      value: formatAppTitle(mostPlayed.title),
      empty: false,
    });
  }

  const counters = [
    ["games-played", "Games played", firstDefined(stats.gamesPlayed, stats.games_played)],
    ["tasks-done", "Tasks done", firstDefined(stats.tasksDone, stats.tasks_done)],
    ["study-streak", "Study streak", firstDefined(stats.studyStreak, stats.study_streak)],
  ];
  for (const [id, label, value] of counters) {
    if (value !== undefined) tiles.push({ id, label, value: String(value), empty: false });
  }

  return tiles;
}

/** Two-letter badge for a club or class row, e.g. "Debate Society" -> "DS". */
export function initialsFor(name) {
  const words = String(name || "").split(/[\s-]+/).filter(Boolean);
  if (words.length === 0) return "";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}
