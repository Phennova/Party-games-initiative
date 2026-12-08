/**
 * Presentation helpers for the Recess owner dashboard. Pure, so the wording and grouping rules
 * can be unit tested without rendering the page. The dashboard payload itself is unchanged.
 */

import { formatAppTitle } from "./launcher.js";

export const ADMIN_TABS = Object.freeze([
  { id: "stats", label: "Stats" },
  { id: "feedback", label: "Feedback" },
  { id: "planning", label: "Planning" },
  { id: "members", label: "Members" },
  { id: "permissions", label: "Permissions" },
]);

const isRating = (value) => typeof value === "number" && Number.isFinite(value);

export function formatRating(value) {
  return isRating(value) ? `${value.toFixed(1)} / 5` : "No ratings yet";
}

/** Width of the rating meter, as a whole percentage of five stars. */
export function ratingPercent(value) {
  if (!isRating(value)) return 0;
  return Math.round(Math.min(Math.max(value, 0), 5) * 20);
}

export function countLabel(count, singular, plural = `${singular}s`) {
  const total = Number(count) || 0;
  return `${total} ${total === 1 ? singular : plural}`;
}

/** The Most played and Least played tiles: a title in title case, or the given empty text. */
export function playFigure(entry, emptyText) {
  if (!entry?.title) return { value: emptyText, detail: "", empty: true };
  return { value: formatAppTitle(entry.title), detail: countLabel(entry.count, "play"), empty: false };
}

/** Members in the three role groups the dashboard shows, in display order. Empty groups stay. */
export function groupMembers(members = []) {
  return [
    { id: "admins", title: "Administrators", members: members.filter((member) => member.role === "admin") },
    { id: "teachers", title: "Teachers", members: members.filter((member) => member.role === "teacher") },
    { id: "students", title: "Students", members: members.filter((member) => member.role !== "admin" && member.role !== "teacher") },
  ];
}

export function memberResponsibilities(member) {
  // Hosted apps carry registry titles in capitals; club and class names are already written out.
  const spaces = [...(member?.hostedApps || []).map(formatAppTitle), ...(member?.communitySpaces || [])];
  return spaces.length ? `In charge of: ${spaces.join(", ")}` : "Not in charge of a game, class, or club.";
}

export function ownerLine(space) {
  if (!space?.ownerName && !space?.ownerEmail) return "Unassigned";
  return [space.ownerName || "Unassigned", space.ownerEmail].filter(Boolean).join(" · ");
}
