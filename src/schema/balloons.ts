import { pgTable, uuid, text, integer, timestamp } from "drizzle-orm/pg-core";
import { balloonStateEnum } from "./enums";
import { locations } from "./locations";

export const balloons = pgTable("balloons", {
  id: uuid("id").primaryKey().defaultRandom(),
  registrationNumber: text("registration_number").notNull().unique(),
  capacity: integer("capacity").notNull(),
  state: balloonStateEnum("state").notNull().default("available"),
  locationId: uuid("location_id")
    .notNull()
    .references(() => locations.id),
  maxWeight: integer("max_weight").notNull().default(1),
  createdAt: timestamp("created_at", {
    withTimezone: true,
    mode: "date",
  }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export type Balloon = typeof balloons.$inferSelect;
export type NewBalloon = typeof balloons.$inferInsert;
