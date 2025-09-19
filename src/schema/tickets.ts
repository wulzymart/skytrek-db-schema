import { relations } from "drizzle-orm";
import {
  pgTable,
  uuid,
  text,
  index,
  timestamp,
  integer,
  decimal,
} from "drizzle-orm/pg-core";
import {
  ticketStatusEnum,
  ticketGenderEnum,
  refundMethodEnum,
  refundStatusEnum,
  cancelationCompesationMethodEnum,
  canceledByEnum,
} from "./enums";
import { bookings } from "./bookings";
import { vouchers } from "./vouchers";

export const tickets = pgTable(
  "tickets",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    bookingId: uuid("booking_id")
      .notNull()
      .references(() => bookings.id, { onDelete: "restrict" }),
    ticketNumber: text("ticket_number").notNull().unique(),
    status: ticketStatusEnum("status").notNull().default("unused"),
    passengerFirstName: text("passenger_first_name").notNull(),
    passengerLastName: text("passenger_last_name").notNull(),
    passengerAge: integer("passenger_age"),
    passengerGender: ticketGenderEnum("passenger_gender"),
    createdAt: timestamp("created_at", {
      withTimezone: true,
      mode: "date",
    }).defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("idx_tickets_status").on(table.status),
    index("idx_tickets_ticketNumber").on(table.ticketNumber),
    index("idx_tickets_passengerFirstName").on(table.passengerFirstName),
    index("idx_tickets_passengerLastName").on(table.passengerLastName),
  ]
);
export const ticketCancelations = pgTable("ticket_cancelations", {
  id: uuid("id").primaryKey().defaultRandom(),
  ticketId: uuid("ticket_id")
    .notNull()
    .references(() => tickets.id, { onDelete: "restrict" }),
  canceledBy: canceledByEnum("canceled_by").notNull().default("buyer"),
  reason: text("reason").notNull(),
  compensationMethod: cancelationCompesationMethodEnum("compensation_method")
    .notNull()
    .default("voucher"),
  compensationAmount: decimal("compensation_amount", {
    mode: "string",
    precision: 10,
    scale: 2,
  }),
  compensationVoucherId: uuid("compensation_voucher_id").references(
    () => vouchers.id,
    { onDelete: "restrict" }
  ),
  compensationBookingId: uuid("compensation_booking_id").references(
    () => bookings.id,
    { onDelete: "restrict" }
  ),
  createdAt: timestamp("created_at", {
    withTimezone: true,
    mode: "date",
  }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
    .defaultNow()
    .$onUpdate(() => new Date()),
});
export const ticketRefunds = pgTable("ticket_refunds", {
  id: uuid("id").primaryKey().defaultRandom(),
  ticketId: uuid("ticket_id")
    .notNull()
    .references(() => tickets.id, { onDelete: "restrict" }),
  amountRefunded: decimal("amount_refunded", { mode: "string" }),
  reason: text("reason").notNull(),
  refundMethod: refundMethodEnum("refund_method").notNull(),
  status: refundStatusEnum("status").notNull().default("pending"),
  ticketCancelationId: uuid("ticket_cancelation_id")
    .references(() => ticketCancelations.id, { onDelete: "restrict" })
    .notNull(),
  reversalPaymentRef: text("reversal_payment_ref"),
  createdAt: timestamp("created_at", {
    withTimezone: true,
    mode: "date",
  }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const ticketsRelation = relations(tickets, ({ one }) => ({
  cancelation: one(ticketCancelations, {
    fields: [tickets.id],
    references: [ticketCancelations.ticketId],
  }),
}));
export const ticketCancelationsRelation = relations(
  ticketCancelations,
  ({ one }) => ({
    ticket: one(tickets, {
      fields: [ticketCancelations.ticketId],
      references: [tickets.id],
    }),
    compensationVoucher: one(vouchers, {
      fields: [ticketCancelations.compensationVoucherId],
      references: [vouchers.id],
    }),
    compensationBooking: one(bookings, {
      fields: [ticketCancelations.compensationBookingId],
      references: [bookings.id],
    }),
    refund: one(ticketRefunds, {
      fields: [ticketCancelations.id],
      references: [ticketRefunds.ticketCancelationId],
    }),
  })
);

export const ticketRefundsRelation = relations(ticketRefunds, ({ one }) => ({
  ticketCancelation: one(ticketCancelations, {
    fields: [ticketRefunds.ticketCancelationId],
    references: [ticketCancelations.id],
  }),
  ticket: one(tickets, {
    fields: [ticketRefunds.ticketId],
    references: [tickets.id],
  }),
}));

export type Ticket = typeof tickets.$inferSelect;
export type NewTicket = typeof tickets.$inferInsert;
export type TicketCancelation = typeof ticketCancelations.$inferSelect;
export type NewTicketCancelation = typeof ticketCancelations.$inferInsert;
export type TicketRefund = typeof ticketRefunds.$inferSelect;
export type NewTicketRefund = typeof ticketRefunds.$inferInsert;
