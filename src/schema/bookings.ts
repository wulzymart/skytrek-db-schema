import {
  pgTable,
  uuid,
  text,
  integer,
  index,
  decimal,
  timestamp,
  unique,
} from "drizzle-orm/pg-core";
import {
  redeemableItemTypeEnum,
  paymentStatusEnum,
  bookingTypeEnum,
  bookingPricingTypeEnum,
  bookingClassEnum,
  canceledByEnum,
  cancelationCompesationMethodEnum,
  refundMethodEnum,
  refundStatusEnum,
  bookingStatusEnum,
} from "./enums";
import { rides } from "./flight_sessions";
import { customerProfiles } from "./customer_profiles";
import { relations } from "drizzle-orm";
import { buyerPayments } from "./buyer-payments";
import { tickets } from "./tickets";
import { voucherApplications, vouchers } from "./vouchers";

export const bookingClasses = pgTable(
  "booking_classes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull().unique(),
    description: text("description").notNull(),
    code: text("code").unique().notNull(),
    type: bookingTypeEnum("type").notNull().default("single"),
    classType: bookingClassEnum("class_type").notNull().default("shared"),
    pricingType: bookingPricingTypeEnum("pricing_type").notNull(),
    basePrice: decimal("base_price").notNull(),
  },
  (table) => [
    index("idx_booking_classes_name").on(table.name),
    index("idx_booking_classes_code").on(table.code),
  ]
);

export const bookings = pgTable(
  "bookings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    number: text("number").notNull(),
    classId: uuid("class_id")
      .notNull()
      .references(() => bookingClasses.id, { onDelete: "restrict" }),
    profileId: uuid("profile_id").references(() => customerProfiles.id, {
      onDelete: "set null",
    }),
    type: redeemableItemTypeEnum("type").notNull().default("regular"),
    status: bookingStatusEnum("status").notNull().default("pending"),
    contactFirstName: text("contact_first_name").notNull(),
    contactLastName: text("contact_last_name").notNull(),
    contactEmail: text("contact_email").notNull(),
    contactPhone: text("contact_phone").notNull(),
    passengerCount: integer('passenger_count').notNull(),
    rideId: uuid("ride_id").references(() => rides.id, {
      onDelete: "restrict",
    }),
    bookingDate: timestamp("booking_date").notNull(),
    price: decimal("price", {
      mode: "string",
      precision: 10,
      scale: 2,
    }).notNull(),
    discount: decimal("discount", {
      mode: "string",
      precision: 10,
      scale: 2,
    }).default("0"),
    voucherSubstraction: decimal("voucher_substraction", {
      mode: "string",
      precision: 10,
      scale: 2,
    }).default("0"),
    total: decimal("total", {
      mode: "string",
      precision: 10,
      scale: 2,
    }).notNull(),
    paymentStatus: paymentStatusEnum("payment_status")
      .notNull()
      .default("pending"),
    createdAt: timestamp("created_at", {
      withTimezone: true,
      mode: "date",
    }).defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    unique("idx_booking_number_last_name").on(
      table.number,
      table.contactLastName
    ),
  ]
);
export const bookingCancelations = pgTable("booking_cancelations", {
  id: uuid("id").primaryKey().defaultRandom(),
  bookingId: uuid("booking_id")
    .notNull()
    .references(() => bookings.id, { onDelete: "restrict" }),
  canceledBy: canceledByEnum("canceled_by").notNull(),
  reason: text("reason").notNull(),
  compensationMethod: cancelationCompesationMethodEnum(
    "compensation_method"
  ).notNull(),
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
export const bookingRefunds = pgTable("booking_refunds", {
  id: uuid("id").primaryKey().defaultRandom(),
  bookingId: uuid("booking_id")
    .notNull()
    .references(() => bookings.id, { onDelete: "restrict" }),
  amountRefunded: decimal("amount_refunded", { mode: "string" }),
  reason: text("reason").notNull(),
  refundMethod: refundMethodEnum("refund_method").notNull(),
  status: refundStatusEnum("status").notNull().default("pending"),
  bookingCancelationId: uuid("booking_cancelation_id")
    .references(() => bookingCancelations.id, { onDelete: "restrict" })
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
export const bookingRelation = relations(bookings, ({ one, many }) => ({
  tickets: many(tickets),
  registeredBuyer: one(customerProfiles, {
    fields: [bookings.profileId],
    references: [customerProfiles.id],
  }),
  class: one(bookingClasses, {
    fields: [bookings.classId],
    references: [bookingClasses.id],
  }),
  voucherApplications: many(voucherApplications),
  paymentInfo: one(buyerPayments, {
    fields: [bookings.id],
    references: [buyerPayments.bookingId],
  }),
  cancelation: one(bookingCancelations, {
    fields: [bookings.id],
    references: [bookingCancelations.bookingId],
  }),
  refund: one(bookingRefunds, {
    fields: [bookings.id],
    references: [bookingRefunds.bookingId],
  }),
  ride: one(rides, {
    fields: [bookings.rideId],
    references: [rides.id],
  }),
}));
export type bookingClasses = typeof bookingClasses.$inferSelect;
export type NewbookingClasses = typeof bookingClasses.$inferInsert;
export type bookingCancelations = typeof bookingCancelations.$inferSelect;
export type NewbookingCancelations = typeof bookingCancelations.$inferInsert;
export type bookingRefunds = typeof bookingRefunds.$inferSelect;
export type NewbookingRefunds = typeof bookingRefunds.$inferInsert;
export type bookings = typeof bookings.$inferSelect;
export type Newbookings = typeof bookings.$inferInsert;
