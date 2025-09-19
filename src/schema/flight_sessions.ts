import {
  date,
  time,
  pgTable,
  uuid,
  index,
  timestamp,
  integer,
  text,
  unique,
} from "drizzle-orm/pg-core";
import { locations } from "./locations";
import { relations } from "drizzle-orm";
import { timeEnum, sessionStatusEnum, rideStatusEnum } from "./enums";
import { balloons } from "./balloons";
import { bookings } from "./bookings";

export const flightSessions = pgTable(
  "flight_sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sessionTime: timeEnum("session_time").notNull(),
    date: date("date", { mode: "date" }).notNull(),
    locationId: uuid("location_id")
      .notNull()
      .references(() => locations.id, { onDelete: "cascade" }),
    status: sessionStatusEnum("status").notNull().default("active"),
    createdAt: timestamp("created_at", {
      withTimezone: true,
      mode: "date",
    }).defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("idx_flight_sessions_locationId").on(table.locationId),
    index("idx_flight_sessions_date").on(table.date),
  ]
);

export const rides = pgTable(
  "rides",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    rideNumber: text("ride_number").notNull(),
    startTime: timestamp("start_time"),
    endTime: timestamp("end_time"),
    status: rideStatusEnum("status").notNull().default("booking"),
    flightSessionId: uuid("flight_session_id")
      .notNull()
      .references(() => flightSessions.id, { onDelete: "cascade" }),
    balloonId: uuid("balloon_id").references(() => balloons.id, {
      onDelete: "restrict",
    }),
    capacity: integer("capacity").notNull(),
    availableSeats: integer("available_seats").notNull(),
    confirmedSeats: integer("confirmedSeats").notNull().default(0),
    rideThreshold: integer("ride_threshold").notNull().default(1),
    createdAt: timestamp("created_at", {
      withTimezone: true,
      mode: "date",
    }).defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("idx_rides_flightSessionId").on(table.flightSessionId),
    index("idx_rides_balloonId").on(table.balloonId),
    index("idx_rides_ride_number").on(table.rideNumber),
    index("idx_rides_status").on(table.status),
    unique("idx_rides_ride_number_flightSession_id").on(table.rideNumber, table.flightSessionId),
  ]
);

export const ridesRelation = relations(rides, ({ one, many }) => ({
  flightSession: one(flightSessions, {
    fields: [rides.flightSessionId],
    references: [flightSessions.id],
  }),
  bookings: many(bookings),
  balloon: one(balloons, {
    fields: [rides.balloonId],
    references: [balloons.id],
  }),
}));

export const flightSessionsRelation = relations(
  flightSessions,
  ({ many, one }) => ({
    rides: many(rides),
    location: one(locations, {
      fields: [flightSessions.locationId],
      references: [locations.id],
    }),
  })
);

export type FlightSession = typeof flightSessions.$inferSelect;
export type SessionTimeType = FlightSession["sessionTime"];
export type SessionStatusType = FlightSession["status"];
export type NewFlightSession = typeof flightSessions.$inferInsert;
export type Ride = typeof rides.$inferSelect;
export type NewRide = typeof rides.$inferInsert;
export type RideStatusType = Ride["status"];
