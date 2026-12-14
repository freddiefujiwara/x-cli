import type { UserStats } from "./api.js";
import { COLORS, formatDate, formatNumber, metric, toJson } from "./formatPresentation.js";

/** Snapshot-shaped JSON, matching the x section of tweet-gas sns_snapshot. */
export function formatStatsJson(stats: UserStats, options?: { color?: boolean }): string {
  const doc = {
    ok: true,
    collected_at: stats.collected_at,
    x: {
      username: stats.username,
      followers: stats.followers,
      following: stats.following,
      recent_posts: stats.recent_posts,
    },
  };
  return toJson(doc, options);
}

export function formatStatsPretty(stats: UserStats): string {
  const lines: string[] = [];

  const followers = stats.followers != null ? formatNumber(stats.followers) : "unknown";
  const following = stats.following != null ? formatNumber(stats.following) : "unknown";
  lines.push(
    `${COLORS.bold}@${stats.username ?? "?"}${COLORS.reset} ${COLORS.dim}— ${followers} followers · ${following} following${COLORS.reset}`
  );

  for (const post of stats.recent_posts) {
    const when = post.posted_at ? formatDate(post.posted_at) : "";
    const metrics = [
      metric(post.replies, COLORS.cyan, "replies"),
      metric(post.reposts, COLORS.green, "reposts"),
      metric(post.likes, COLORS.yellow, "likes"),
      post.views != null ? `${COLORS.gray}${formatNumber(post.views)} views${COLORS.reset}` : null,
    ]
      .filter(Boolean)
      .join("  ");

    lines.push("");
    lines.push(`${COLORS.dim}${when}${COLORS.reset}  ${post.text.split("\n")[0]}`);
    if (metrics) lines.push(`  ${metrics}`);
  }

  return lines.join("\n");
}
