CREATE TYPE "public"."balloon_state" AS ENUM('available', 'damaged', 'out_of_service');--> statement-breakpoint
CREATE TYPE "public"."bank_payment_purpose" AS ENUM('service', 'wallet top up');--> statement-breakpoint
CREATE TYPE "public"."bank_payment_status" AS ENUM('pending', 'completed', 'failed');--> statement-breakpoint
CREATE TYPE "public"."booking_class_type" AS ENUM('shared', 'exclusive');--> statement-breakpoint
CREATE TYPE "public"."booking_pricing_type" AS ENUM('fixed', 'per_person');--> statement-breakpoint
CREATE TYPE "public"."booking_status" AS ENUM('pending', 'confirmed', 'utilized', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."booking_type" AS ENUM('single', 'group');--> statement-breakpoint
CREATE TYPE "public"."buyer_type" AS ENUM('guest', 'registered');--> statement-breakpoint
CREATE TYPE "public"."cancelation_compensation_method" AS ENUM('refund', 'voucher', 'reschedule');--> statement-breakpoint
CREATE TYPE "public"."canceled_by" AS ENUM('buyer', 'admin');--> statement-breakpoint
CREATE TYPE "public"."notification_status" AS ENUM('queued', 'processing', 'delivered', 'failed', 'bounced');--> statement-breakpoint
CREATE TYPE "public"."notification_type" AS ENUM('sms', 'email');--> statement-breakpoint
CREATE TYPE "public"."payment_method" AS ENUM('bank', 'wallet');--> statement-breakpoint
CREATE TYPE "public"."payment_purpose" AS ENUM('booking', 'voucher');--> statement-breakpoint
CREATE TYPE "public"."payment_status" AS ENUM('pending', 'paid');--> statement-breakpoint
CREATE TYPE "public"."redeemable_item_type" AS ENUM('promo', 'regular', 'compensatory');--> statement-breakpoint
CREATE TYPE "public"."refund_method" AS ENUM('bank', 'wallet');--> statement-breakpoint
CREATE TYPE "public"."refund_status" AS ENUM('pending', 'completed');--> statement-breakpoint
CREATE TYPE "public"."ride_status" AS ENUM('booking', 'confirmed', 'in_progress', 'completed', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."session_status" AS ENUM('active', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."ticket_gender" AS ENUM('male', 'female', 'other');--> statement-breakpoint
CREATE TYPE "public"."ticket_status" AS ENUM('unused', 'used', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."timing" AS ENUM('morning', 'evening');--> statement-breakpoint
CREATE TYPE "public"."voucher_status" AS ENUM('valid', 'cancelled', 'expired');--> statement-breakpoint
CREATE TYPE "public"."voucher_use" AS ENUM('single', 'multiple');--> statement-breakpoint
CREATE TABLE "audit"."audit_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid,
	"action" text NOT NULL,
	"resource" text,
	"resource_id" uuid,
	"details" jsonb,
	"ip_address" text,
	"user_agent" text,
	"success" boolean NOT NULL,
	"error_message" text,
	"created_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "auth"."audit_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid,
	"action" text NOT NULL,
	"resource" text,
	"resource_id" uuid,
	"details" jsonb,
	"ip_address" text,
	"user_agent" text,
	"success" boolean NOT NULL,
	"error_message" text,
	"created_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "auth"."oauth_accounts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"provider" text NOT NULL,
	"provider_user_id" text NOT NULL,
	"provider_email" text,
	"access_token" text,
	"refresh_token" text,
	"expires_at" timestamp with time zone,
	"scope" text,
	"token_type" text,
	"metadata" jsonb,
	"created_at" timestamp with time zone DEFAULT now(),
	"updated_at" timestamp with time zone DEFAULT now(),
	CONSTRAINT "unique_provider_user" UNIQUE("provider","provider_user_id")
);
--> statement-breakpoint
CREATE TABLE "auth"."permissions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"display_name" text NOT NULL,
	"description" text,
	"resource" text NOT NULL,
	"action" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now(),
	CONSTRAINT "permissions_name_unique" UNIQUE("name"),
	CONSTRAINT "unique_resource_action" UNIQUE("resource","action")
);
--> statement-breakpoint
CREATE TABLE "auth"."role_permissions" (
	"role_id" uuid NOT NULL,
	"permission_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now(),
	CONSTRAINT "role_permissions_role_id_permission_id_pk" PRIMARY KEY("role_id","permission_id"),
	CONSTRAINT "unique_role_permission" UNIQUE("role_id","permission_id")
);
--> statement-breakpoint
CREATE TABLE "auth"."roles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"display_name" text NOT NULL,
	"description" text,
	"is_default" boolean DEFAULT false,
	"created_at" timestamp with time zone DEFAULT now(),
	"updated_at" timestamp with time zone DEFAULT now(),
	CONSTRAINT "roles_name_unique" UNIQUE("name")
);
--> statement-breakpoint
CREATE TABLE "auth"."sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"token" text NOT NULL,
	"refresh_token" text,
	"user_agent" text,
	"ip_address" text,
	"location" text,
	"device_info" jsonb,
	"expires_at" timestamp with time zone NOT NULL,
	"refresh_expires_at" timestamp with time zone,
	"is_active" boolean DEFAULT true,
	"revoked_at" timestamp with time zone,
	"revoked_by" uuid,
	"created_at" timestamp with time zone DEFAULT now(),
	CONSTRAINT "sessions_token_unique" UNIQUE("token"),
	CONSTRAINT "sessions_refresh_token_unique" UNIQUE("refresh_token")
);
--> statement-breakpoint
CREATE TABLE "auth"."user_roles" (
	"user_id" uuid NOT NULL,
	"role_id" uuid NOT NULL,
	"assigned_at" timestamp with time zone DEFAULT now(),
	"assigned_by" uuid,
	"expires_at" timestamp with time zone,
	CONSTRAINT "user_roles_user_id_role_id_pk" PRIMARY KEY("user_id","role_id")
);
--> statement-breakpoint
CREATE TABLE "auth"."users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"first_name" text NOT NULL,
	"last_name" text NOT NULL,
	"phone" text,
	"password_hash" text,
	"avatar" text,
	"is_email_verified" boolean DEFAULT false,
	"is_phone_verified" boolean DEFAULT false,
	"is_banned" boolean DEFAULT false,
	"ban_reason" text,
	"banned_at" timestamp with time zone,
	"banned_by" uuid,
	"two_factor_enabled" boolean DEFAULT false,
	"two_factor_secret" text,
	"backup_codes" text[],
	"last_login_at" timestamp with time zone,
	"login_attempts" integer DEFAULT 0,
	"locked_until" timestamp with time zone,
	"metadata" jsonb,
	"created_at" timestamp with time zone DEFAULT now(),
	"updated_at" timestamp with time zone DEFAULT now(),
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "balloons" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"registration_number" text NOT NULL,
	"capacity" integer NOT NULL,
	"state" "balloon_state" DEFAULT 'available' NOT NULL,
	"location_id" uuid NOT NULL,
	"max_weight" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now(),
	"updated_at" timestamp with time zone DEFAULT now(),
	CONSTRAINT "balloons_registration_number_unique" UNIQUE("registration_number")
);
--> statement-breakpoint
CREATE TABLE "booking_cancelations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"booking_id" uuid NOT NULL,
	"canceled_by" "canceled_by" NOT NULL,
	"reason" text NOT NULL,
	"compensation_method" "cancelation_compensation_method" NOT NULL,
	"compensation_amount" numeric(10, 2),
	"compensation_voucher_id" uuid,
	"compensation_booking_id" uuid,
	"created_at" timestamp with time zone DEFAULT now(),
	"updated_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "booking_classes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"description" text NOT NULL,
	"code" text NOT NULL,
	"type" "booking_type" DEFAULT 'single' NOT NULL,
	"class_type" "booking_class_type" DEFAULT 'shared' NOT NULL,
	"pricing_type" "booking_pricing_type" NOT NULL,
	"base_price" numeric NOT NULL,
	CONSTRAINT "booking_classes_name_unique" UNIQUE("name"),
	CONSTRAINT "booking_classes_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "booking_refunds" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"booking_id" uuid NOT NULL,
	"amount_refunded" numeric,
	"reason" text NOT NULL,
	"refund_method" "refund_method" NOT NULL,
	"status" "refund_status" DEFAULT 'pending' NOT NULL,
	"booking_cancelation_id" uuid NOT NULL,
	"reversal_payment_ref" text,
	"created_at" timestamp with time zone DEFAULT now(),
	"updated_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "bookings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"number" text NOT NULL,
	"class_id" uuid NOT NULL,
	"profile_id" uuid,
	"type" "redeemable_item_type" DEFAULT 'regular' NOT NULL,
	"status" "booking_status" DEFAULT 'pending' NOT NULL,
	"contact_first_name" text NOT NULL,
	"contact_last_name" text NOT NULL,
	"contact_email" text NOT NULL,
	"contact_phone" text NOT NULL,
	"passenger_count" integer NOT NULL,
	"ride_id" uuid,
	"booking_date" timestamp NOT NULL,
	"price" numeric(10, 2) NOT NULL,
	"discount" numeric(10, 2) DEFAULT '0',
	"voucher_substraction" numeric(10, 2) DEFAULT '0',
	"total" numeric(10, 2) NOT NULL,
	"payment_status" "payment_status" DEFAULT 'pending' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now(),
	"updated_at" timestamp with time zone DEFAULT now(),
	CONSTRAINT "idx_booking_number_last_name" UNIQUE("number","contact_last_name")
);
--> statement-breakpoint
CREATE TABLE "bank_payments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"profile_id" uuid,
	"payer_info" jsonb NOT NULL,
	"purpose" "bank_payment_purpose" NOT NULL,
	"amount" numeric(12, 2) NOT NULL,
	"reference" text NOT NULL,
	"status" "bank_payment_status" DEFAULT 'pending' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now(),
	"updated_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "buyer_payments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"booking_id" uuid,
	"voucher_id" uuid,
	"amount" numeric NOT NULL,
	"payment_method" "payment_method" NOT NULL,
	"payment_purpose" "payment_purpose" NOT NULL,
	"bank_payment_id" uuid,
	"created_at" timestamp with time zone DEFAULT now(),
	CONSTRAINT "confirm_ticket_or_voucher" CHECK (
          (
            (payment_purpose = 'booking' AND booking_id IS NOT NULL AND voucher_id IS NULL)
            OR
            (payment_purpose = 'voucher' AND voucher_id IS NOT NULL AND booking_id IS NULL)
          )
        )
);
--> statement-breakpoint
CREATE TABLE "customer_profiles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"location_id" uuid,
	"address" text NOT NULL,
	"marked_for_deletion" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now(),
	"updated_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "flight_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"session_time" "timing" NOT NULL,
	"date" date NOT NULL,
	"location_id" uuid NOT NULL,
	"status" "session_status" DEFAULT 'active' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now(),
	"updated_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "rides" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"ride_number" text NOT NULL,
	"start_time" timestamp,
	"end_time" timestamp,
	"status" "ride_status" DEFAULT 'booking' NOT NULL,
	"flight_session_id" uuid NOT NULL,
	"balloon_id" uuid,
	"capacity" integer NOT NULL,
	"available_seats" integer NOT NULL,
	"confirmedSeats" integer DEFAULT 0 NOT NULL,
	"ride_threshold" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now(),
	"updated_at" timestamp with time zone DEFAULT now(),
	CONSTRAINT "idx_rides_ride_number_flightSession_id" UNIQUE("ride_number","flight_session_id")
);
--> statement-breakpoint
CREATE TABLE "cities" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"state_id" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "locations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"latitude" text,
	"longitude" text,
	"address" text NOT NULL,
	"is_operational" boolean DEFAULT true NOT NULL,
	"city_id" uuid NOT NULL,
	"state_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now(),
	"updated_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "states" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "notifications"."notification_attempts" (
	"id" text PRIMARY KEY NOT NULL,
	"notification_id" text NOT NULL,
	"attempt_no" integer NOT NULL,
	"status" "notification_status" NOT NULL,
	"response" jsonb DEFAULT 'null'::jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "notifications"."notifications" (
	"id" text PRIMARY KEY NOT NULL,
	"type" "notification_type" NOT NULL,
	"recipient" text NOT NULL,
	"payload" jsonb NOT NULL,
	"metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"status" "notification_status" DEFAULT 'queued' NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"next_attempt_at" timestamp,
	"provider_response" jsonb DEFAULT 'null'::jsonb,
	"scheduled_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"idempotency_key" text
);
--> statement-breakpoint
CREATE TABLE "ticket_cancelations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"ticket_id" uuid NOT NULL,
	"canceled_by" "canceled_by" DEFAULT 'buyer' NOT NULL,
	"reason" text NOT NULL,
	"compensation_method" "cancelation_compensation_method" DEFAULT 'voucher' NOT NULL,
	"compensation_amount" numeric(10, 2),
	"compensation_voucher_id" uuid,
	"compensation_booking_id" uuid,
	"created_at" timestamp with time zone DEFAULT now(),
	"updated_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "ticket_refunds" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"ticket_id" uuid NOT NULL,
	"amount_refunded" numeric,
	"reason" text NOT NULL,
	"refund_method" "refund_method" NOT NULL,
	"status" "refund_status" DEFAULT 'pending' NOT NULL,
	"ticket_cancelation_id" uuid NOT NULL,
	"reversal_payment_ref" text,
	"created_at" timestamp with time zone DEFAULT now(),
	"updated_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "tickets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"booking_id" uuid NOT NULL,
	"ticket_number" text NOT NULL,
	"status" "ticket_status" DEFAULT 'unused' NOT NULL,
	"passenger_first_name" text NOT NULL,
	"passenger_last_name" text NOT NULL,
	"passenger_age" integer,
	"passenger_gender" "ticket_gender",
	"created_at" timestamp with time zone DEFAULT now(),
	"updated_at" timestamp with time zone DEFAULT now(),
	CONSTRAINT "tickets_ticket_number_unique" UNIQUE("ticket_number")
);
--> statement-breakpoint
CREATE TABLE "voucher_application" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"voucher_id" uuid NOT NULL,
	"booking_id" uuid NOT NULL,
	"amount_used" numeric NOT NULL,
	"created_at" timestamp with time zone DEFAULT now(),
	"updated_at" timestamp with time zone DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "vouchers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"profile_id" uuid,
	"contact_first_name" text NOT NULL,
	"contact_last_name" text NOT NULL,
	"contact_email" text NOT NULL,
	"contact_phone" text NOT NULL,
	"code" text NOT NULL,
	"amount" numeric NOT NULL,
	"balance" numeric NOT NULL,
	"status" "voucher_status" DEFAULT 'valid' NOT NULL,
	"type" "redeemable_item_type" DEFAULT 'regular' NOT NULL,
	"use_type" "voucher_use" DEFAULT 'multiple' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now(),
	"expiration_date" date NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now(),
	CONSTRAINT "vouchers_code_unique" UNIQUE("code")
);
--> statement-breakpoint
ALTER TABLE "audit"."audit_logs" ADD CONSTRAINT "audit_logs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "auth"."audit_logs" ADD CONSTRAINT "audit_logs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "auth"."oauth_accounts" ADD CONSTRAINT "oauth_accounts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "auth"."role_permissions" ADD CONSTRAINT "role_permissions_role_id_roles_id_fk" FOREIGN KEY ("role_id") REFERENCES "auth"."roles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "auth"."role_permissions" ADD CONSTRAINT "role_permissions_permission_id_permissions_id_fk" FOREIGN KEY ("permission_id") REFERENCES "auth"."permissions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "auth"."sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "auth"."sessions" ADD CONSTRAINT "sessions_revoked_by_users_id_fk" FOREIGN KEY ("revoked_by") REFERENCES "auth"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "auth"."user_roles" ADD CONSTRAINT "user_roles_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "auth"."user_roles" ADD CONSTRAINT "user_roles_role_id_roles_id_fk" FOREIGN KEY ("role_id") REFERENCES "auth"."roles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "auth"."user_roles" ADD CONSTRAINT "user_roles_assigned_by_users_id_fk" FOREIGN KEY ("assigned_by") REFERENCES "auth"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "balloons" ADD CONSTRAINT "balloons_location_id_locations_id_fk" FOREIGN KEY ("location_id") REFERENCES "public"."locations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "booking_cancelations" ADD CONSTRAINT "booking_cancelations_booking_id_bookings_id_fk" FOREIGN KEY ("booking_id") REFERENCES "public"."bookings"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "booking_cancelations" ADD CONSTRAINT "booking_cancelations_compensation_voucher_id_vouchers_id_fk" FOREIGN KEY ("compensation_voucher_id") REFERENCES "public"."vouchers"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "booking_cancelations" ADD CONSTRAINT "booking_cancelations_compensation_booking_id_bookings_id_fk" FOREIGN KEY ("compensation_booking_id") REFERENCES "public"."bookings"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "booking_refunds" ADD CONSTRAINT "booking_refunds_booking_id_bookings_id_fk" FOREIGN KEY ("booking_id") REFERENCES "public"."bookings"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "booking_refunds" ADD CONSTRAINT "booking_refunds_booking_cancelation_id_booking_cancelations_id_fk" FOREIGN KEY ("booking_cancelation_id") REFERENCES "public"."booking_cancelations"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_class_id_booking_classes_id_fk" FOREIGN KEY ("class_id") REFERENCES "public"."booking_classes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_profile_id_customer_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."customer_profiles"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_ride_id_rides_id_fk" FOREIGN KEY ("ride_id") REFERENCES "public"."rides"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bank_payments" ADD CONSTRAINT "bank_payments_profile_id_customer_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."customer_profiles"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "buyer_payments" ADD CONSTRAINT "buyer_payments_booking_id_tickets_id_fk" FOREIGN KEY ("booking_id") REFERENCES "public"."tickets"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "buyer_payments" ADD CONSTRAINT "buyer_payments_voucher_id_vouchers_id_fk" FOREIGN KEY ("voucher_id") REFERENCES "public"."vouchers"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "buyer_payments" ADD CONSTRAINT "buyer_payments_bank_payment_id_bank_payments_id_fk" FOREIGN KEY ("bank_payment_id") REFERENCES "public"."bank_payments"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customer_profiles" ADD CONSTRAINT "customer_profiles_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customer_profiles" ADD CONSTRAINT "customer_profiles_location_id_locations_id_fk" FOREIGN KEY ("location_id") REFERENCES "public"."locations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "flight_sessions" ADD CONSTRAINT "flight_sessions_location_id_locations_id_fk" FOREIGN KEY ("location_id") REFERENCES "public"."locations"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rides" ADD CONSTRAINT "rides_flight_session_id_flight_sessions_id_fk" FOREIGN KEY ("flight_session_id") REFERENCES "public"."flight_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rides" ADD CONSTRAINT "rides_balloon_id_balloons_id_fk" FOREIGN KEY ("balloon_id") REFERENCES "public"."balloons"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cities" ADD CONSTRAINT "cities_state_id_states_id_fk" FOREIGN KEY ("state_id") REFERENCES "public"."states"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "locations" ADD CONSTRAINT "locations_city_id_cities_id_fk" FOREIGN KEY ("city_id") REFERENCES "public"."cities"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "locations" ADD CONSTRAINT "locations_state_id_states_id_fk" FOREIGN KEY ("state_id") REFERENCES "public"."states"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ticket_cancelations" ADD CONSTRAINT "ticket_cancelations_ticket_id_tickets_id_fk" FOREIGN KEY ("ticket_id") REFERENCES "public"."tickets"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ticket_cancelations" ADD CONSTRAINT "ticket_cancelations_compensation_voucher_id_vouchers_id_fk" FOREIGN KEY ("compensation_voucher_id") REFERENCES "public"."vouchers"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ticket_cancelations" ADD CONSTRAINT "ticket_cancelations_compensation_booking_id_bookings_id_fk" FOREIGN KEY ("compensation_booking_id") REFERENCES "public"."bookings"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ticket_refunds" ADD CONSTRAINT "ticket_refunds_ticket_id_tickets_id_fk" FOREIGN KEY ("ticket_id") REFERENCES "public"."tickets"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ticket_refunds" ADD CONSTRAINT "ticket_refunds_ticket_cancelation_id_ticket_cancelations_id_fk" FOREIGN KEY ("ticket_cancelation_id") REFERENCES "public"."ticket_cancelations"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tickets" ADD CONSTRAINT "tickets_booking_id_bookings_id_fk" FOREIGN KEY ("booking_id") REFERENCES "public"."bookings"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "voucher_application" ADD CONSTRAINT "voucher_application_voucher_id_vouchers_id_fk" FOREIGN KEY ("voucher_id") REFERENCES "public"."vouchers"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "voucher_application" ADD CONSTRAINT "voucher_application_booking_id_bookings_id_fk" FOREIGN KEY ("booking_id") REFERENCES "public"."bookings"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vouchers" ADD CONSTRAINT "vouchers_profile_id_customer_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."customer_profiles"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "audit_logs_user_idx" ON "audit"."audit_logs" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "audit_logs_action_idx" ON "audit"."audit_logs" USING btree ("action");--> statement-breakpoint
CREATE INDEX "audit_logs_created_at_idx" ON "audit"."audit_logs" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "audit_logs_user_idx" ON "auth"."audit_logs" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "audit_logs_action_idx" ON "auth"."audit_logs" USING btree ("action");--> statement-breakpoint
CREATE INDEX "audit_logs_created_at_idx" ON "auth"."audit_logs" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "oauth_provider_user_idx" ON "auth"."oauth_accounts" USING btree ("provider","provider_user_id");--> statement-breakpoint
CREATE INDEX "permissions_resource_action_idx" ON "auth"."permissions" USING btree ("resource","action");--> statement-breakpoint
CREATE INDEX "role_permissions_role_permission_idx" ON "auth"."role_permissions" USING btree ("role_id","permission_id");--> statement-breakpoint
CREATE INDEX "sessions_user_idx" ON "auth"."sessions" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "sessions_token_idx" ON "auth"."sessions" USING btree ("token");--> statement-breakpoint
CREATE INDEX "sessions_active_idx" ON "auth"."sessions" USING btree ("is_active");--> statement-breakpoint
CREATE INDEX "sessions_expires_idx" ON "auth"."sessions" USING btree ("expires_at");--> statement-breakpoint
CREATE INDEX "user_roles_user_role_idx" ON "auth"."user_roles" USING btree ("user_id","role_id");--> statement-breakpoint
CREATE INDEX "email_idx" ON "auth"."users" USING btree ("email");--> statement-breakpoint
CREATE INDEX "phone_idx" ON "auth"."users" USING btree ("phone");--> statement-breakpoint
CREATE INDEX "banned_idx" ON "auth"."users" USING btree ("is_banned");--> statement-breakpoint
CREATE INDEX "idx_booking_classes_name" ON "booking_classes" USING btree ("name");--> statement-breakpoint
CREATE INDEX "idx_booking_classes_code" ON "booking_classes" USING btree ("code");--> statement-breakpoint
CREATE INDEX "idx_payments_bookingId" ON "buyer_payments" USING btree ("booking_id");--> statement-breakpoint
CREATE INDEX "idx_payments_voucherId" ON "buyer_payments" USING btree ("voucher_id");--> statement-breakpoint
CREATE INDEX "idx_flight_sessions_locationId" ON "flight_sessions" USING btree ("location_id");--> statement-breakpoint
CREATE INDEX "idx_flight_sessions_date" ON "flight_sessions" USING btree ("date");--> statement-breakpoint
CREATE INDEX "idx_rides_flightSessionId" ON "rides" USING btree ("flight_session_id");--> statement-breakpoint
CREATE INDEX "idx_rides_balloonId" ON "rides" USING btree ("balloon_id");--> statement-breakpoint
CREATE INDEX "idx_rides_ride_number" ON "rides" USING btree ("ride_number");--> statement-breakpoint
CREATE INDEX "idx_rides_status" ON "rides" USING btree ("status");--> statement-breakpoint
CREATE INDEX "idx_cities_name" ON "cities" USING btree ("name");--> statement-breakpoint
CREATE INDEX "idx_cities_stateId" ON "cities" USING btree ("state_id");--> statement-breakpoint
CREATE INDEX "idx_locations_name" ON "locations" USING btree ("name");--> statement-breakpoint
CREATE INDEX "idx_locations_stateId" ON "locations" USING btree ("state_id");--> statement-breakpoint
CREATE INDEX "idx_locations_cityId" ON "locations" USING btree ("city_id");--> statement-breakpoint
CREATE INDEX "idx_states_name" ON "states" USING btree ("name");--> statement-breakpoint
CREATE INDEX "notification_attempts_nid_idx" ON "notifications"."notification_attempts" USING btree ("notification_id");--> statement-breakpoint
CREATE INDEX "notifications_type_idx" ON "notifications"."notifications" USING btree ("type");--> statement-breakpoint
CREATE INDEX "notifications_status_idx" ON "notifications"."notifications" USING btree ("status");--> statement-breakpoint
CREATE INDEX "notifications_scheduled_idx" ON "notifications"."notifications" USING btree ("scheduled_at");--> statement-breakpoint
CREATE INDEX "notifications_next_attempt_idx" ON "notifications"."notifications" USING btree ("next_attempt_at");--> statement-breakpoint
CREATE INDEX "notifications_idemp_idx" ON "notifications"."notifications" USING btree ("idempotency_key");--> statement-breakpoint
CREATE INDEX "idx_tickets_status" ON "tickets" USING btree ("status");--> statement-breakpoint
CREATE INDEX "idx_tickets_ticketNumber" ON "tickets" USING btree ("ticket_number");--> statement-breakpoint
CREATE INDEX "idx_tickets_passengerFirstName" ON "tickets" USING btree ("passenger_first_name");--> statement-breakpoint
CREATE INDEX "idx_tickets_passengerLastName" ON "tickets" USING btree ("passenger_last_name");--> statement-breakpoint
CREATE INDEX "idx_vouchers_code" ON "vouchers" USING btree ("code");--> statement-breakpoint
CREATE INDEX "idx_vouchers_status" ON "vouchers" USING btree ("status");--> statement-breakpoint
CREATE INDEX "idx_vouchers_expirationDate" ON "vouchers" USING btree ("expiration_date");--> statement-breakpoint
CREATE INDEX "idx_vouchers_contactFirstName" ON "vouchers" USING btree ("contact_first_name");--> statement-breakpoint
CREATE INDEX "idx_vouchers_contactLastName" ON "vouchers" USING btree ("contact_last_name");--> statement-breakpoint
CREATE INDEX "idx_vouchers_contactEmail" ON "vouchers" USING btree ("contact_email");--> statement-breakpoint
CREATE INDEX "idx_vouchers_contactPhone" ON "vouchers" USING btree ("contact_phone");--> statement-breakpoint
CREATE INDEX "idx_vouchers_profileId" ON "vouchers" USING btree ("profile_id");