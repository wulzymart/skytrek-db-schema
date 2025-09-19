import {
    pgSchema,
    uuid,
    text,
    timestamp,
    boolean,
    jsonb,
    integer,
    unique,
    index,
    primaryKey,
  } from "drizzle-orm/pg-core";
  import { relations } from "drizzle-orm";
import { auditLogs } from "./audit";
  
  const authSchema = pgSchema("auth");
  const pgTable = authSchema.table;
  // Users table
  export const users = pgTable(
    "users",
    {
      id: uuid("id").primaryKey().defaultRandom(),
      email: text("email").notNull().unique(),
      firstName: text("first_name").notNull(),
      lastName: text("last_name").notNull(),
      phone: text("phone"),
      passwordHash: text("password_hash"),
      avatar: text("avatar"),
      isEmailVerified: boolean("is_email_verified").default(false),
      isPhoneVerified: boolean("is_phone_verified").default(false),
      isBanned: boolean("is_banned").default(false),
      banReason: text("ban_reason"),
      bannedAt: timestamp("banned_at", { withTimezone: true }),
      bannedBy: uuid("banned_by"),
      twoFactorEnabled: boolean("two_factor_enabled").default(false),
      twoFactorSecret: text("two_factor_secret"),
      backupCodes: text("backup_codes").array(), // ensure encryption
      lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
      loginAttempts: integer("login_attempts").default(0),
      lockedUntil: timestamp("locked_until", { withTimezone: true }),
      metadata: jsonb("metadata"),
      createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
      updatedAt: timestamp("updated_at", { withTimezone: true })
        .defaultNow()
        .$onUpdate(() => new Date()),
    },
    (table) => [
      index("email_idx").on(table.email),
      index("phone_idx").on(table.phone),
      index("banned_idx").on(table.isBanned),
    ]
  );
  
  // Roles table
  export const roles = pgTable("roles", {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull().unique(),
    displayName: text("display_name").notNull(),
    description: text("description"),
    isDefault: boolean("is_default").default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
  });
  
  // Permissions table
  export const permissions = pgTable(
    "permissions",
    {
      id: uuid("id").primaryKey().defaultRandom(),
      name: text("name").notNull().unique(),
      displayName: text("display_name").notNull(),
      description: text("description"),
      resource: text("resource").notNull(),
      action: text("action").notNull(),
      createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
    },
    (table) => [
      index("permissions_resource_action_idx").on(table.resource, table.action),
      unique("unique_resource_action").on(table.resource, table.action),
    ]
  );
  
  // User roles junction table
  export const userRoles = pgTable(
    "user_roles",
    {
      userId: uuid("user_id")
        .notNull()
        .references(() => users.id, { onDelete: "cascade" }),
      roleId: uuid("role_id")
        .notNull()
        .references(() => roles.id, { onDelete: "cascade" }),
      assignedAt: timestamp("assigned_at", { withTimezone: true }).defaultNow(),
      assignedBy: uuid("assigned_by").references(() => users.id),
      expiresAt: timestamp("expires_at", { withTimezone: true }),
    },
    (table) => [
      index("user_roles_user_role_idx").on(table.userId, table.roleId),
      primaryKey({ columns: [table.userId, table.roleId] }),
    ]
  );
  
  // Role permissions junction table
  export const rolePermissions = pgTable(
    "role_permissions",
    {
      roleId: uuid("role_id")
        .notNull()
        .references(() => roles.id, { onDelete: "cascade" }),
      permissionId: uuid("permission_id")
        .notNull()
        .references(() => permissions.id, { onDelete: "cascade" }),
      createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
    },
    (table) => [
      index("role_permissions_role_permission_idx").on(
        table.roleId,
        table.permissionId
      ),
      unique("unique_role_permission").on(table.roleId, table.permissionId),
      primaryKey({ columns: [table.roleId, table.permissionId] }),
    ]
  );
  
  // OAuth accounts table
  export const oauthAccounts = pgTable(
    "oauth_accounts",
    {
      id: uuid("id").primaryKey().defaultRandom(),
      userId: uuid("user_id")
        .notNull()
        .references(() => users.id, { onDelete: "cascade" }),
      provider: text("provider").notNull(),
      providerUserId: text("provider_user_id").notNull(),
      providerEmail: text("provider_email"),
      accessToken: text("access_token"),
      refreshToken: text("refresh_token"),
      expiresAt: timestamp("expires_at", { withTimezone: true }),
      scope: text("scope"),
      tokenType: text("token_type"),
      metadata: jsonb("metadata"),
      createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
      updatedAt: timestamp("updated_at", { withTimezone: true })
        .defaultNow()
        .$onUpdate(() => new Date()),
    },
    (table) => [
      index("oauth_provider_user_idx").on(table.provider, table.providerUserId),
      unique("unique_provider_user").on(table.provider, table.providerUserId),
    ]
  );
  
  // Sessions table
  export const sessions = pgTable(
    "sessions",
    {
      id: uuid("id").primaryKey().defaultRandom(),
      userId: uuid("user_id")
        .notNull()
        .references(() => users.id, { onDelete: "cascade" }),
      token: text("token").notNull().unique(),
      refreshToken: text("refresh_token").unique(),
      userAgent: text("user_agent"),
      ipAddress: text("ip_address"),
      location: text("location"),
      deviceInfo: jsonb("device_info"),
      expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
      refreshExpiresAt: timestamp("refresh_expires_at", { withTimezone: true }),
      isActive: boolean("is_active").default(true),
      revokedAt: timestamp("revoked_at", { withTimezone: true }),
      revokedBy: uuid("revoked_by").references(() => users.id),
      createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
    },
    (table) => [
      index("sessions_user_idx").on(table.userId),
      index("sessions_token_idx").on(table.token),
      index("sessions_active_idx").on(table.isActive),
      index("sessions_expires_idx").on(table.expiresAt),
    ]
  );

  // Relations
  export const usersRelations = relations(users, ({ many, one }) => ({
    userRoles: many(userRoles, {
      relationName: "userToRoles",
    }),
    oauthAccounts: many(oauthAccounts),
    sessions: many(sessions, {
      relationName: "userSessions",
    }),
    auditLogs: many(auditLogs, {
      relationName: "userAuditLogs",
    }),
    bannedByUser: one(users, {
      fields: [users.bannedBy],
      references: [users.id],
      relationName: "bannedByRelation",
    }),
  }));
  
  export const rolesRelations = relations(roles, ({ many }) => ({
    userRoles: many(userRoles, {
      relationName: "roleToUsers",
    }),
    rolePermissions: many(rolePermissions),
  }));
  
  export const permissionsRelations = relations(permissions, ({ many }) => ({
    rolePermissions: many(rolePermissions),
  }));
  
  export const userRolesRelations = relations(userRoles, ({ one }) => ({
    user: one(users, {
      fields: [userRoles.userId],
      references: [users.id],
      relationName: "userToRoles",
    }),
    role: one(roles, {
      fields: [userRoles.roleId],
      references: [roles.id],
      relationName: "roleToUsers",
    }),
    assignedByUser: one(users, {
      fields: [userRoles.assignedBy],
      references: [users.id],
      relationName: "assignedByRelation",
    }),
  }));
  
  export const rolePermissionsRelations = relations(
    rolePermissions,
    ({ one }) => ({
      role: one(roles, {
        fields: [rolePermissions.roleId],
        references: [roles.id],
      }),
      permission: one(permissions, {
        fields: [rolePermissions.permissionId],
        references: [permissions.id],
      }),
    })
  );
  
  export const oauthAccountsRelations = relations(oauthAccounts, ({ one }) => ({
    user: one(users, {
      fields: [oauthAccounts.userId],
      references: [users.id],
    }),
  }));
  
  export const sessionsRelations = relations(sessions, ({ one }) => ({
    user: one(users, {
      fields: [sessions.userId],
      references: [users.id],
      relationName: "userSessions",
    }),
    revokedByUser: one(users, {
      fields: [sessions.revokedBy],
      references: [users.id],
      relationName: "revokedByRelation",
    }),
  }));
  
  
  // Types
  export type User = typeof users.$inferSelect;
  export type NewUser = typeof users.$inferInsert;
  export type Role = typeof roles.$inferSelect;
  export type NewRole = typeof roles.$inferInsert;
  export type Permission = typeof permissions.$inferSelect;
  export type NewPermission = typeof permissions.$inferInsert;
  export type UserRole = typeof userRoles.$inferSelect;
  export type NewUserRole = typeof userRoles.$inferInsert;
  export type RolePermission = typeof rolePermissions.$inferSelect;
  export type NewRolePermission = typeof rolePermissions.$inferInsert;
  export type OAuthAccount = typeof oauthAccounts.$inferSelect;
  export type NewOAuthAccount = typeof oauthAccounts.$inferInsert;
  export type Session = typeof sessions.$inferSelect;
  export type NewSession = typeof sessions.$inferInsert;

  