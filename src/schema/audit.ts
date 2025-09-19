import {
    pgSchema,
    uuid,
    text,
    timestamp,
    boolean,
    jsonb,
    index,
  } from "drizzle-orm/pg-core";
  import { relations } from "drizzle-orm";
  import { users } from "./auth";

  
  const auditSchema = pgSchema("audit");
  const pgTable = auditSchema.table;
  // Audit logs table
  export const auditLogs = pgTable(
    "audit_logs",
    {
      id: uuid("id").primaryKey().defaultRandom(),
      userId: uuid("user_id").references(() => users.id, {
        onDelete: "set null",
      }),
      action: text("action").notNull(),
      resource: text("resource"),
      resourceId: uuid("resource_id"),
      details: jsonb("details"),
      ipAddress: text("ip_address"),
      userAgent: text("user_agent"),
      success: boolean("success").notNull(),
      errorMessage: text("error_message"),
      createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
    },
    (table) => [
      index("audit_logs_user_idx").on(table.userId),
      index("audit_logs_action_idx").on(table.action),
      index("audit_logs_created_at_idx").on(table.createdAt),
    ]
  );
  
  export const auditLogsRelations = relations(auditLogs, ({ one }) => ({
    user: one(users, {
      fields: [auditLogs.userId],
      references: [users.id],
      relationName: "userAuditLogs",
    }),
  }));
  
  // Types
  
  export type AuditLog = typeof auditLogs.$inferSelect;
  export type NewAuditLog = typeof auditLogs.$inferInsert;
  