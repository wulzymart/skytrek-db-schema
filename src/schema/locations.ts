import { relations } from "drizzle-orm";
import {
  pgTable,
  boolean,
  text,
  uuid,
  index,
  timestamp,
} from "drizzle-orm/pg-core";
import { flightSessions } from "./flight_sessions";
import { balloons } from "./balloons";
import { staffProfiles } from "./staff_profiles";

export const states = pgTable(
  "states",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
  },
  (table) => [index("idx_states_name").on(table.name)]
);

export const cities = pgTable(
  "cities",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    stateId: uuid("state_id")
      .notNull()
      .references(() => states.id, { onDelete: "cascade" }),
  },
  (table) => [
    index("idx_cities_name").on(table.name),
    index("idx_cities_stateId").on(table.stateId),
  ]
);

export const locations = pgTable(
  "locations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    description: text("description"),
    latitude: text("latitude"),
    longitude: text("longitude"),
    address: text("address").notNull(),
    isOperational: boolean("is_operational").notNull().default(true),
    cityId: uuid("city_id")
      .notNull()
      .references(() => cities.id, { onDelete: "cascade" }),
    stateId: uuid("state_id")
      .notNull()
      .references(() => states.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", {
      withTimezone: true,
      mode: "date",
    }).defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("idx_locations_name").on(table.name),
    index("idx_locations_stateId").on(table.stateId),
    index("idx_locations_cityId").on(table.cityId),
  ]
);
export const citiesRelation = relations(cities, ({ many, one }) => ({
  locations: many(locations),
  state: one(states, {
    fields: [cities.stateId],
    references: [states.id],
  }),
}));
export const statesRelation = relations(states, ({ many }) => ({
  cities: many(cities),
  locations: many(locations),
}));

export const locationsRelation = relations(locations, ({ one, many }) => ({
  staff: many(staffProfiles),
  city: one(cities, {
    fields: [locations.cityId],
    references: [cities.id],
  }),
  state: one(states, {
    fields: [locations.stateId],
    references: [states.id],
  }),
  flightSessions: many(flightSessions),
  balloons: many(balloons),
}));

export type Location = typeof locations.$inferSelect;
export type NewLocation = typeof locations.$inferInsert;
export type City = typeof cities.$inferSelect;
export type NewCity = typeof cities.$inferInsert;
export type State = typeof states.$inferSelect;
export type NewState = typeof states.$inferInsert;
