import type { Notification, NotificationActor, NotificationsPage } from "./api.js";
import { COLORS, toJson } from "./formatPresentation.js";
import { formatTweet } from "./formatThread.js";

function actorLabel(actor: NotificationActor): string {
  return `${COLORS.bold}${actor.name || actor.username}${COLORS.reset} ${COLORS.gray}@${actor.username}${COLORS.reset}`;
}

function formatActors(actors: NotificationActor[]): string {
  if (actors.length === 0) return "";
  const first = actorLabel(actors[0]);

  if (actors.length === 1) return first;
  if (actors.length === 2) return `${first} and ${actorLabel(actors[1])}`;
  return `${first} and ${actors.length - 1} others`;
}

function formatNotification(notification: Notification): string {
  const { kind, actors, tweet, message } = notification;

  let icon = "";
  let actionText = "";
  switch (kind) {
    case "like":
      icon = `${COLORS.yellow}❤️${COLORS.reset}`;
      actionText = "liked your tweet";
      break;
    case "retweet":
    case "repost":
      icon = `${COLORS.green}🔁${COLORS.reset}`;
      actionText = "reposted your tweet";
      break;
    case "follow":
      icon = `${COLORS.blue}👤${COLORS.reset}`;
      actionText = "followed you";
      break;
    case "reply":
      icon = `${COLORS.cyan}💬${COLORS.reset}`;
      actionText = "replied to your tweet";
      break;
    case "mention":
      icon = `${COLORS.cyan}🔔${COLORS.reset}`;
      actionText = "mentioned you";
      break;
    case "quote":
      icon = `${COLORS.cyan}📝${COLORS.reset}`;
      actionText = "quoted your tweet";
      break;
    default:
      icon = "ℹ️";
      break;
  }

  const actorStr = formatActors(actors);
  const messageStr = message ? `"${message}"` : actionText;

  const unreadMark = notification.unread ? `${COLORS.blue}●${COLORS.reset} ` : "";
  const header = `${unreadMark}${icon} ${actorStr} ${messageStr}`;
  const tweetStr = tweet ? formatTweet(tweet, "  ") : null;

  return [header, tweetStr].filter(Boolean).join("\n");
}


export function formatNotificationsPretty(page: NotificationsPage): string {
  const lines = page.notifications.map(formatNotification);
  return lines.join(`\n\n${COLORS.dim}---${COLORS.reset}\n\n`);
}

export function formatNotificationsJson(page: NotificationsPage, options?: { color?: boolean }): string {
  const simplifiedNotifications = page.notifications.map((n) => ({
    id: n.id,
    kind: n.kind,
    unread: n.unread,
    actors: n.actors,
    tweet: n.tweet,
    tweetId: n.tweetId,
    message: n.message,
  }));
  return toJson(simplifiedNotifications, options);
}
