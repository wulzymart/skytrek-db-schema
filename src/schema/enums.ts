import { pgEnum } from "drizzle-orm/pg-core";

export const balloonStateEnum = pgEnum("balloon_state", [
  "available",
  "damaged",
  "out_of_service",
]);
export const paymentPurposeEnum = pgEnum("payment_purpose", [
  "booking",
  "voucher",
]);

export const paymentMethodEnum = pgEnum("payment_method", ["bank", "wallet"]);
export const bookingTypeEnum = pgEnum("booking_type", ["single", "group"]);
export const bookingClassEnum = pgEnum("booking_class_type", [
  "shared",
  "exclusive",
]);
export const bookingPricingTypeEnum = pgEnum("booking_pricing_type", [
  "fixed",
  "per_person",
]);
export const bookingStatusEnum = pgEnum("booking_status", [
  "pending",
  "confirmed",
  "utilized",
  "cancelled",
]);
export const bankPaymentStatusEnum = pgEnum("bank_payment_status", [
  "pending",
  "completed",
  "failed",
]);
export const bankPaymentPurposeEnum = pgEnum("bank_payment_purpose", [
  "service",
  "wallet top up",
]);
export const timeEnum = pgEnum("timing", ["morning", "evening"]);
export const sessionStatusEnum = pgEnum("session_status", [
  "active",
  "cancelled",
]);
export const rideStatusEnum = pgEnum("ride_status", [
  "booking",
  "confirmed",
  "in_progress",
  "completed",
  "cancelled",
]);
export const buyerEnum = pgEnum("buyer_type", ["guest", "registered"]);
export const ticketStatusEnum = pgEnum("ticket_status", [
  "unused",
  "used",
  "cancelled",
]);
export const ticketGenderEnum = pgEnum("ticket_gender", [
  "male",
  "female",
  "other",
]);
export const redeemableItemTypeEnum = pgEnum("redeemable_item_type", [
  "promo",
  "regular",
  "compensatory",
]);
export const paymentStatusEnum = pgEnum("payment_status", ["pending", "paid"]);
export const voucherStatusEnum = pgEnum("voucher_status", [
  "valid",
  "cancelled",
  "expired",
]);
export const voucherUseEnum = pgEnum("voucher_use", ["single", "multiple"]);
export const refundStatusEnum = pgEnum("refund_status", [
  "pending",
  "completed",
]);
export const refundMethodEnum = pgEnum("refund_method", ["bank", "wallet"]);
export const canceledByEnum = pgEnum("canceled_by", ["buyer", "admin"]);
export const cancelationCompesationMethodEnum = pgEnum(
  "cancelation_compensation_method",
  ["refund", "voucher", "reschedule"]
);
export const notificationTypeEnum = pgEnum("notification_type", ["sms", "email"]);
export const notificationStatusEnum = pgEnum("notification_status", [
    "queued",
    "processing",
    "delivered",
    "failed",
    "bounced"
]);
