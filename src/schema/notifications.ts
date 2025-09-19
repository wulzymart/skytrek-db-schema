import { pgSchema, text, timestamp, integer, jsonb, index } from "drizzle-orm/pg-core";
import { notificationTypeEnum, notificationStatusEnum } from "./enums";

const notificationsSchema = pgSchema("notifications");
const pgTable = notificationsSchema.table;

export const notifications = pgTable(
  "notifications",
  {
    id: text("id").primaryKey(),
    type: notificationTypeEnum("type").notNull(),
    recipient: text("recipient").notNull(),
    payload: jsonb("payload").$type<Record<string, any>>().notNull(),
    metadata: jsonb("metadata").$type<Record<string, any>>().default({}).notNull(),
    status: notificationStatusEnum("status").notNull().default("queued"),
    attempts: integer("attempts").notNull().default(0),
    nextAttemptAt: timestamp("next_attempt_at", { mode: "date" }),
    providerResponse: jsonb("provider_response").$type<Record<string, any> | null>().default(null),
    scheduledAt: timestamp("scheduled_at", { mode: "date" }),
    createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { mode: "date" }).defaultNow().notNull(),
    idempotencyKey: text("idempotency_key")
  },
  (t) => [
    index("notifications_type_idx").on(t.type),
    index("notifications_status_idx").on(t.status),
    index("notifications_scheduled_idx").on(t.scheduledAt),
    index("notifications_next_attempt_idx").on(t.nextAttemptAt),
    index("notifications_idemp_idx").on(t.idempotencyKey)
]
);

export const notificationAttempts = pgTable(
  "notification_attempts",
  {
    id: text("id").primaryKey(),
    notificationId: text("notification_id").notNull(),
    attemptNo: integer("attempt_no").notNull(),
    status: notificationStatusEnum("status").notNull(),
    response: jsonb("response").$type<Record<string, any> | null>().default(null),
    createdAt: timestamp("created_at", { mode: "date" }).defaultNow().notNull()
  },
  (t) => [
    index("notification_attempts_nid_idx").on(t.notificationId)
  ]
);

export type NotificationStatus = typeof notificationStatusEnum.enumValues[number];
export type NotificationType = typeof notificationTypeEnum.enumValues[number];
