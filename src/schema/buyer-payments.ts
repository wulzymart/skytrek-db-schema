import { relations, sql } from "drizzle-orm";
import {
  pgTable,
  uuid,
  index,
  timestamp,
  decimal,
  check,
  text,
  jsonb,
} from "drizzle-orm/pg-core";
import { tickets } from "./tickets";
import { vouchers } from "./vouchers";
import { customerProfiles } from "./customer_profiles";
import {
  bankPaymentPurposeEnum,
  bankPaymentStatusEnum,
  paymentMethodEnum,
  paymentPurposeEnum,
} from "./enums";
import { bookings } from "./bookings";

export const bankPayments = pgTable("bank_payments", {
  id: uuid("id").primaryKey().defaultRandom(),
  profileId: uuid("profile_id").references(() => customerProfiles.id, {
    onDelete: "set null",
  }),
  payerInfo: jsonb("payer_info").notNull().$type<{
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  }>(),
  purpose: bankPaymentPurposeEnum("purpose").notNull(),
  amount: decimal("amount", {
    mode: "string",
    precision: 12,
    scale: 2,
  }).notNull(),
  reference: text("reference").notNull(),
  status: bankPaymentStatusEnum("status").notNull().default("pending"),
  createdAt: timestamp("created_at", {
    withTimezone: true,
    mode: "date",
  }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const buyerPayments = pgTable(
  "buyer_payments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    bookingId: uuid("booking_id").references(() => tickets.id, {
      onDelete: "restrict",
    }),
    voucherId: uuid("voucher_id").references(() => vouchers.id, {
      onDelete: "restrict",
    }),
    amount: decimal("amount", { mode: "number" }).notNull(),
    paymentMethod: paymentMethodEnum("payment_method").notNull(),
    paymentPurpose: paymentPurposeEnum("payment_purpose").notNull(),

    bankPaymentId: uuid("bank_payment_id").references(() => bankPayments.id, {
      onDelete: "restrict",
    }),
    createdAt: timestamp("created_at", {
      withTimezone: true,
      mode: "date",
    }).defaultNow(),
  },
  (table) => [
    index("idx_payments_bookingId").on(table.bookingId),
    index("idx_payments_voucherId").on(table.voucherId),
    check(
      "confirm_ticket_or_voucher",
      sql`
          (
            (payment_purpose = 'booking' AND booking_id IS NOT NULL AND voucher_id IS NULL)
            OR
            (payment_purpose = 'voucher' AND voucher_id IS NOT NULL AND booking_id IS NULL)
          )
        `
    ),
  ]
);

export const bankPaymentsRelation = relations(bankPayments, ({ one }) => ({
  buyerPayment: one(buyerPayments, {
    fields: [bankPayments.id],
    references: [buyerPayments.bankPaymentId],
  }),
  profile: one(customerProfiles, {
    fields: [bankPayments.profileId],
    references: [customerProfiles.id],
  }),
}));

export const buyerPaymentsRelation = relations(buyerPayments, ({ one }) => ({
  ticket: one(bookings, {
    fields: [buyerPayments.bookingId],
    references: [bookings.id],
  }),
  voucher: one(vouchers, {
    fields: [buyerPayments.voucherId],
    references: [vouchers.id],
  }),
  bankPayment: one(bankPayments, {
    fields: [buyerPayments.bankPaymentId],
    references: [bankPayments.id],
  }),
}));

export type BuyerPayment = typeof buyerPayments.$inferSelect;
export type NewBuyerPayment = typeof buyerPayments.$inferInsert;
export type BankPayment = typeof bankPayments.$inferSelect;
export type NewBankPayment = typeof bankPayments.$inferInsert;
