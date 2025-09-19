import { relations } from "drizzle-orm";
import {
  pgTable,
  uuid,
  text,
  decimal,
  timestamp,
  index,
  date,
} from "drizzle-orm/pg-core";
import { bookings } from "./bookings";
import { buyerPayments } from "./buyer-payments";
import {
  voucherStatusEnum,
  redeemableItemTypeEnum,
  voucherUseEnum,
} from "./enums";
import { customerProfiles } from "./customer_profiles";

export const vouchers = pgTable(
  "vouchers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    profileId: uuid("profile_id").references(() => customerProfiles.id, {
      onDelete: "set null",
    }),
    contactFirstName: text("contact_first_name").notNull(),
    contactLastName: text("contact_last_name").notNull(),
    contactEmail: text("contact_email").notNull(),
    contactPhone: text("contact_phone").notNull(),
    code: text("code").notNull().unique(),
    amount: decimal("amount", { mode: "number" }).notNull(),
    balance: decimal("balance", { mode: "number" }).notNull(),
    status: voucherStatusEnum("status").notNull().default("valid"),
    type: redeemableItemTypeEnum("type").notNull().default("regular"),
    useType: voucherUseEnum("use_type").notNull().default("multiple"),
    createdAt: timestamp("created_at", {
      withTimezone: true,
      mode: "date",
    }).defaultNow(),
    expirationDate: date("expiration_date").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("idx_vouchers_code").on(table.code),
    index("idx_vouchers_status").on(table.status),
    index("idx_vouchers_expirationDate").on(table.expirationDate),
    index("idx_vouchers_contactFirstName").on(table.contactFirstName),
    index("idx_vouchers_contactLastName").on(table.contactLastName),
    index("idx_vouchers_contactEmail").on(table.contactEmail),
    index("idx_vouchers_contactPhone").on(table.contactPhone),
    index("idx_vouchers_profileId").on(table.profileId),
  ]
);

export const voucherApplications = pgTable("voucher_application", {
  id: uuid("id").primaryKey().defaultRandom(),
  voucherId: uuid("voucher_id")
    .notNull()
    .references(() => vouchers.id, { onDelete: "restrict" }),
  bookingId: uuid("booking_id")
    .notNull()
    .references(() => bookings.id, { onDelete: "restrict" }),
  amountUsed: decimal("amount_used", { mode: "number" }).notNull(),
  createdAt: timestamp("created_at", {
    withTimezone: true,
    mode: "date",
  }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" })
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const voucherApplicationsRelation = relations(
  voucherApplications,
  ({ one }) => ({
    voucher: one(vouchers, {
      fields: [voucherApplications.voucherId],
      references: [vouchers.id],
    }),
    booking: one(bookings, {
      fields: [voucherApplications.bookingId],
      references: [bookings.id],
    }),
  })
);

export const vouchersRelation = relations(vouchers, ({ one, many }) => ({
  registeredBuyer: one(customerProfiles, {
    fields: [vouchers.profileId],
    references: [customerProfiles.id],
  }),
  applications: many(voucherApplications),
  paymentInfo: one(buyerPayments, {
    fields: [vouchers.id],
    references: [buyerPayments.voucherId],
  }),
}));

export type Voucher = typeof vouchers.$inferSelect;
export type NewVoucher = typeof vouchers.$inferInsert;
export type VoucherApplication = typeof voucherApplications.$inferSelect;
export type NewVoucherApplication = typeof voucherApplications.$inferInsert;
