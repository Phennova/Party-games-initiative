import { useEffect, useState } from "react";
import { useAdminDashboard } from "../useAdminDashboard";
import { ADMIN_TABS, countLabel, formatRating, groupMembers, memberResponsibilities, ownerLine, playFigure, ratingPercent } from "./admin";
import { formatAppTitle, initialsFor } from "./launcher";
import { PageHeader, RecessFrame } from "./RecessShell";
import { resolveInitialTheme } from "./shell-skin";

/**
 * Recess owner dashboard (roadmap PR-34). Presentation only: the data, its authorization, and
 * the planning mutations come from useAdminDashboard, which the previous dashboard also uses.
 *
 * The dashboard is still its own `/admin` document, so the rail leaves it with a full
 * navigation (`onNavigate`) instead of the in-app view switch the other pages use.
 */

const formatWhen = (value) => new Date(value).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

function Figure({ label, value, detail, empty }) {
  return (
    <article className="rx-figure">
      <span className="rx-figure__label">{label}</span>
      <strong className={`rx-figure__value${empty ? " rx-figure__value--empty" : ""}`}>{value}</strong>
      <span className="rx-figure__detail">{detail}</span>
    </article>
  );
}

function StatsPanel({ stats }) {
  const mostPlayed = playFigure(stats.mostPlayed, "No plays yet");
  const leastPlayed = playFigure(stats.leastPlayed, "No apps yet");
  const hasAverage = stats.averageRating !== null && stats.averageRating !== undefined;
  return (
    <section className="rx-stack" aria-label="Admin statistics">
      <div className="rx-figures">
        <Figure label="Most played" {...mostPlayed} />
        <Figure label="Least played" {...leastPlayed} />
        <Figure label="Average rating" value={formatRating(stats.averageRating)} detail="Across all app ratings" empty={!hasAverage} />
      </div>
      <div className="rx-block rx-block--surface">
        <h2 className="rx-block__title">Ratings by app</h2>
        <ul className="rx-ratings">
          {(stats.ratings || []).map((app) => (
            <li key={app.id} className="rx-rating">
              <span className="rx-rating__name">{formatAppTitle(app.title)}</span>
              <span className="rx-meter" aria-hidden="true">
                <span className="rx-meter__fill" style={{ width: `${ratingPercent(app.average)}%` }} />
              </span>
              {app.count > 0 ? (
                <span className="rx-rating__score">
                  <strong>{formatRating(app.average)}</strong>
                  <small>{countLabel(app.count, "rating")}</small>
                </span>
              ) : (
                <span className="rx-rating__score rx-rating__score--empty">{formatRating(null)}</span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function FeedbackPanel({ feedback }) {
  return (
    <section className="rx-section" aria-label="Feedback inbox">
      <div className="rx-section__head">
        <h2 className="rx-section__title">Feedback inbox</h2>
        <p className="rx-section__note">Messages submitted from the Requests page.</p>
      </div>
      {feedback.length === 0 ? (
        <p className="rx-empty">No feedback has been submitted yet.</p>
      ) : (
        <ul className="rx-rows">
          {feedback.map((entry) => (
            <li key={entry.id} className="rx-message">
              <div className="rx-message__head">
                <strong className="rx-message__from">{entry.submittedBy.name || entry.submittedBy.email}</strong>
                <span className="rx-message__meta">{entry.submittedBy.email}</span>
                <time className="rx-message__meta rx-message__when" dateTime={entry.createdAt}>
                  {formatWhen(entry.createdAt)}
                </time>
              </div>
              <p className="rx-message__text">{entry.message}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function PlanningPanel({ planning, onSaveNote, onAddTodo, onToggleTodo }) {
  const [mode, setMode] = useState("note");
  const [draft, setDraft] = useState("");
  const [message, setMessage] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setMessage("");
    try {
      if (mode === "note") await onSaveNote(draft);
      else await onAddTodo(draft);
      setDraft("");
    } catch (error) {
      setMessage(error.message || "Unable to save planning item.");
    }
  };

  return (
    <section className="rx-stack" aria-label="Planning">
      <form className="rx-block rx-block--surface rx-form" onSubmit={submit}>
        <div className="rx-form__foot">
          <div>
            <h2 className="rx-block__title">Planning</h2>
            <p className="rx-form__hint">Private notes and a to-do list. Only you can see them.</p>
          </div>
          <div className="rx-tabs rx-tabs--field" role="group" aria-label="Planning type">
            <button type="button" className="rx-tab" aria-pressed={mode === "note"} onClick={() => setMode("note")}>
              Note card
            </button>
            <button type="button" className="rx-tab" aria-pressed={mode === "todo"} onClick={() => setMode("todo")}>
              To-do list
            </button>
          </div>
        </div>
        <label className="rx-label" htmlFor="admin-planning-draft">
          {mode === "note" ? "New note" : "New to-do"}
        </label>
        <textarea
          id="admin-planning-draft"
          className="rx-textarea rx-textarea--short"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={mode === "note" ? "Write a planning note" : "Add a to-do"}
          required
          maxLength={2000}
        />
        <div className="rx-form__foot rx-form__foot--end">
          <button type="submit" className="rx-btn rx-btn--primary" disabled={!draft.trim()}>
            {mode === "note" ? "Save note" : "Add to-do"}
          </button>
        </div>
        {message ? (
          <p className="rx-note rx-note--error" role="alert">
            {message}
          </p>
        ) : null}
      </form>
      <div className="rx-grid rx-grid--wide">
        <section className="rx-section" aria-labelledby="rx-owner-notes">
          <h2 id="rx-owner-notes" className="rx-section__title">
            Note cards
          </h2>
          {planning.notes.length === 0 ? (
            <p className="rx-empty">No notes yet.</p>
          ) : (
            <ul className="rx-rows">
              {planning.notes.map((note) => (
                <li key={note.id} className="rx-sticky">
                  <p className="rx-sticky__text">{note.text}</p>
                  <time className="rx-sticky__when" dateTime={note.createdAt}>
                    {formatWhen(note.createdAt)}
                  </time>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="rx-section" aria-labelledby="rx-owner-todos">
          <h2 id="rx-owner-todos" className="rx-section__title">
            To-do list
          </h2>
          {planning.todos.length === 0 ? (
            <p className="rx-empty">No to-dos yet.</p>
          ) : (
            <ul className="rx-rows rx-rows--tight">
              {planning.todos.map((todo) => (
                <li key={todo.id}>
                  <label className="rx-todo">
                    <input type="checkbox" checked={todo.completed} onChange={() => onToggleTodo(todo.id, !todo.completed)} />
                    <span>{todo.text}</span>
                  </label>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </section>
  );
}

function MembersPanel({ members }) {
  return (
    <section className="rx-stack" aria-label="Members">
      {groupMembers(members).map((group) => (
        <section key={group.id} className="rx-section" aria-labelledby={`rx-owner-${group.id}`}>
          <div className="rx-section__head rx-section__head--center">
            <h2 id={`rx-owner-${group.id}`} className="rx-section__title">
              {group.title}
            </h2>
            <span className="rx-count" aria-label={countLabel(group.members.length, "member")}>
              {group.members.length}
            </span>
          </div>
          {group.members.length === 0 ? (
            <p className="rx-empty">None yet.</p>
          ) : (
            <ul className="rx-rows rx-rows--tight">
              {group.members.map((member) => (
                <li key={member.id} className="rx-row rx-row--compact">
                  <span className="rx-badge rx-badge--small" aria-hidden="true">
                    {initialsFor(member.name || member.email)}
                  </span>
                  <div className="rx-row__copy">
                    <strong className="rx-row__name">{member.name || member.email}</strong>
                    <span className="rx-row__text">{member.email}</span>
                    <p className="rx-row__meta">{memberResponsibilities(member)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </section>
  );
}

function PermissionsPanel({ permissions }) {
  return (
    <section className="rx-section" aria-label="Club and class permissions">
      <div className="rx-section__head">
        <h2 className="rx-section__title">Classes and clubs</h2>
        <p className="rx-section__note">Who owns each space. Read-only for now.</p>
      </div>
      <ul className="rx-rows rx-rows--tight">
        {permissions.map((space) => (
          <li key={space.id} className="rx-row rx-row--compact">
            <span className="rx-badge rx-badge--small" aria-hidden="true">
              {initialsFor(space.title)}
            </span>
            <div className="rx-row__copy">
              <strong className="rx-row__name">{space.title}</strong>
              <span className="rx-row__text">{ownerLine(space)}</span>
            </div>
            <span className="rx-chip">{space.type}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function RecessAdmin({ user, canOpenAdmin, onNavigate }) {
  const [theme, setTheme] = useState(() => resolveInitialTheme(window.localStorage.getItem("forge.theme"), "recess"));
  const [tab, setTab] = useState("stats");
  const { dashboard, error, saveNote, addTodo, toggleTodo } = useAdminDashboard();

  // ForgeShell owns the theme on every other page; it is not mounted on this route.
  useEffect(() => {
    document.documentElement.setAttribute("data-forge-theme", theme);
    window.localStorage.setItem("forge.theme", theme);
  }, [theme]);

  const chrome = {
    activeView: "admin",
    onSelectView: onNavigate,
    theme,
    onToggleTheme: () => setTheme((current) => (current === "dark" ? "light" : "dark")),
    canOpenAdmin,
    onOpenAdmin: () => {},
    user,
  };

  let body;
  if (error) {
    body = (
      <p className="rx-block rx-block--surface rx-note rx-note--error" role="alert">
        {error}
      </p>
    );
  } else if (!dashboard) {
    body = <p className="rx-empty">Loading your owner dashboard…</p>;
  } else if (tab === "stats") {
    body = <StatsPanel stats={dashboard.stats} />;
  } else if (tab === "feedback") {
    body = <FeedbackPanel feedback={dashboard.feedback} />;
  } else if (tab === "planning") {
    body = <PlanningPanel planning={dashboard.planning} onSaveNote={saveNote} onAddTodo={addTodo} onToggleTodo={toggleTodo} />;
  } else if (tab === "members") {
    body = <MembersPanel members={dashboard.members} />;
  } else {
    body = <PermissionsPanel permissions={dashboard.permissions} />;
  }

  return (
    <RecessFrame chrome={chrome}>
      <div className="rx-page rx-owner">
        <PageHeader title="Owner dashboard" lede="How the Forge is being used, what people are asking for, and who runs what.">
          {dashboard && !error ? (
            <nav className="rx-tabs rx-tabs--scroll" aria-label="Owner dashboard sections">
              {ADMIN_TABS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="rx-tab"
                  aria-current={tab === item.id ? "page" : undefined}
                  onClick={(event) => {
                    setTab(item.id);
                    // At narrow widths the tab row scrolls; keep the chosen tab fully visible.
                    event.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" });
                  }}
                >
                  {item.label}
                </button>
              ))}
            </nav>
          ) : null}
        </PageHeader>
        {body}
      </div>
    </RecessFrame>
  );
}
