import {
  pgTable,
  uuid,
  timestamp,
  text,
  decimal,
  boolean,
} from "drizzle-orm/pg-core";
import { users } from "./auth";
import { relations } from "drizzle-orm";
import { bankPayments } from "./buyer-payments";
import { tickets } from "./tickets";
import { vouchers } from "./vouchers";

export const customerProfiles = pgTable("customer_profiles", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  address: text("address").notNull(),
  ridePoints: decimal("ride_points", {
    mode: "string",
    precision: 12,
    scale: 2,
  })
    .notNull()
    .default("0.00"),
  walletId: uuid("wallet_id"),
  markedForDeletion: boolean("marked_for_deletion").notNull().default(false),
  createdAt: timestamp("created_at", {
    withTimezone: true,
    mode: "date",
  }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const customerProfileRelation = relations(
  customerProfiles,
  ({ one, many }) => ({
    user: one(users, {
      fields: [customerProfiles.userId],
      references: [users.id],
    }),
    bankPayments: many(bankPayments),
    tickets: many(tickets),
    vouchers: many(vouchers),
  })
);

export type CustomerProfile = typeof customerProfiles.$inferSelect;
export type NewCustomerProfile = typeof customerProfiles.$inferInsert;

