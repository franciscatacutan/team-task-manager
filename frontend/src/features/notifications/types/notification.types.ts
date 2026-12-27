import type { ActivityType } from "@/common/types/activity.types";

export type NotificationType = "TEAM" | "PROJECT" | "TASK";

export type NotificationEventType = ActivityType;

export type NotificationActor = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
} | null;

export type AppNotification = {
  id: string;
  type: NotificationType;
  eventType: NotificationEventType | null;
  title: string;
  body: string;
  targetPath: string;
  teamId: string | null;
  projectId: string | null;
  taskId: string | null;
  actor: NotificationActor;
  read: boolean;
  readAt: string | null;
  createdAt: string;
};

export type UnreadNotificationCount = {
  unreadCount: number;
};

export type NotificationInboxParams = {
  page: number;
  size: number;
  unreadOnly: boolean;
  sort: string;
};

export type NotificationDestination = {
  available: boolean;
  targetPath: string | null;
};
