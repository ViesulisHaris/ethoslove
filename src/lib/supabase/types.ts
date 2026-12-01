/**
 * Database types. Hand-maintained to mirror supabase/migrations.
 * Regenerate once a project is linked:  npm run db:types
 */
import type { MembershipPlan, MembershipProvider, MembershipStatus } from "@/lib/membership/types";

export type WentAs = "first" | "date" | "anniversary" | "birthday" | "friends";
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type GiftStatus = "draft" | "scheduled" | "live" | "archived";
export type PurchaseStatus = "pending" | "paid" | "refunded";
export type PurchaseStore = "stripe" | "app_store" | "etsy";
export type StoreEnvironment = "production" | "sandbox";
export type AssetType = "photo" | "audio" | "video";
export type ReminderOccasion = "birthday" | "anniversary" | "valentines" | "other";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          name: string | null;
          locale: "en" | "es";
          referral_code: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          name?: string | null;
          locale?: "en" | "es";
          referral_code?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          email?: string;
          name?: string | null;
          locale?: "en" | "es";
          updated_at?: string;
        };
        Relationships: [];
      };
      gifts: {
        Row: {
          id: string;
          short_id: string;
          user_id: string;
          template_slug: string;
          data: Json;
          status: GiftStatus;
          is_premium: boolean;
          watermark: boolean;
          password_hash: string | null;
          unlock_at: string | null;
          timezone: string | null;
          locale: "en" | "es";
          created_at: string;
          updated_at: string;
          published_at: string | null;
          storage_pruned_at: string | null;
        };
        Insert: {
          id?: string;
          short_id: string;
          user_id: string;
          template_slug: string;
          data?: Json;
          status?: GiftStatus;
          is_premium?: boolean;
          watermark?: boolean;
          password_hash?: string | null;
          unlock_at?: string | null;
          timezone?: string | null;
          locale?: "en" | "es";
          created_at?: string;
          updated_at?: string;
          published_at?: string | null;
          storage_pruned_at?: string | null;
        };
        Update: {
          template_slug?: string;
          data?: Json;
          status?: GiftStatus;
          is_premium?: boolean;
          watermark?: boolean;
          password_hash?: string | null;
          unlock_at?: string | null;
          timezone?: string | null;
          locale?: "en" | "es";
          updated_at?: string;
          published_at?: string | null;
          storage_pruned_at?: string | null;
        };
        Relationships: [];
      };
      gift_assets: {
        Row: {
          id: string;
          gift_id: string;
          type: AssetType;
          path: string;
          order: number;
          meta: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          gift_id: string;
          type: AssetType;
          path: string;
          order?: number;
          meta?: Json;
          created_at?: string;
        };
        Update: {
          type?: AssetType;
          path?: string;
          order?: number;
          meta?: Json;
        };
        Relationships: [];
      };
      gift_views: {
        Row: {
          id: string;
          gift_id: string;
          viewer_hash: string;
          opened_at: string;
          watch_pct: number;
          device: string | null;
        };
        Insert: {
          id?: string;
          gift_id: string;
          viewer_hash: string;
          opened_at?: string;
          watch_pct?: number;
          device?: string | null;
        };
        Update: { watch_pct?: number };
        Relationships: [];
      };
      reactions: {
        Row: {
          id: string;
          gift_id: string;
          emoji: string;
          text: string | null;
          audio_path: string | null;
          created_at: string;
          /** The recipient ticked "Ethos may show this reaction on its site, without your name" (0017). */
          share_consent: boolean;
          share_consent_at: string | null;
          /** The sender said no to showing it. */
          sender_withheld_at: string | null;
          /** The owner approved it for the site. */
          approved_at: string | null;
          /** The language of the gift it was written on, kept with the yes: pages show their own language's. */
          locale: string | null;
        };
        Insert: {
          id?: string;
          gift_id: string;
          emoji: string;
          text?: string | null;
          audio_path?: string | null;
          created_at?: string;
        };
        /** Only whether it may be shown changes; what was said never does. */
        Update: {
          share_consent?: boolean;
          share_consent_at?: string | null;
          sender_withheld_at?: string | null;
          approved_at?: string | null;
          locale?: string | null;
        };
        Relationships: [];
      };
      place_reviews: {
        Row: {
          id: string;
          place_id: string;
          user_id: string;
          stars: number;
          cost: number | null;
          went_as: WentAs | null;
          body: string | null;
          place_name: string | null;
          lat: number | null;
          lng: number | null;
          locale: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          place_id: string;
          user_id: string;
          stars: number;
          cost?: number | null;
          went_as?: WentAs | null;
          body?: string | null;
          place_name?: string | null;
          lat?: number | null;
          lng?: number | null;
          locale?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          stars?: number;
          cost?: number | null;
          went_as?: WentAs | null;
          body?: string | null;
          place_name?: string | null;
          lat?: number | null;
          lng?: number | null;
          locale?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      /** "Was this a good date?": two counters a place or an idea, no person (0026). Service role only. */
      date_votes: {
        Row: { target: string; yes: number; no: number; updated_at: string };
        Insert: { target: string; yes?: number; no?: number; updated_at?: string };
        Update: { target?: string; yes?: number; no?: number; updated_at?: string };
        Relationships: [];
      };
      /** The date letter's list: one row per address (0027). The server's alone. */
      date_letter: {
        Row: { id: string; email: string; locale: "en" | "es"; wording: string; source_path: string; asked_at: string; confirm_sent_at: string | null; confirmed_at: string | null; last_week: number | null; held_on: string | null; stopped_at: string | null };
        Insert: { id?: string; email: string; locale?: "en" | "es"; wording: string; source_path: string; asked_at?: string; confirm_sent_at?: string | null; confirmed_at?: string | null; last_week?: number | null; held_on?: string | null; stopped_at?: string | null };
        Update: { locale?: "en" | "es"; wording?: string; source_path?: string; asked_at?: string; confirm_sent_at?: string | null; confirmed_at?: string | null; last_week?: number | null; held_on?: string | null; stopped_at?: string | null };
        Relationships: [];
      };
      /** Accounts asked for a review on Trustpilot: one row each, ever, and the claim (0028). The server's alone. */
      review_invites: {
        Row: { user_id: string; gift_id: string | null; invited_at: string };
        Insert: { user_id: string; gift_id?: string | null; invited_at?: string };
        Update: { gift_id?: string | null; invited_at?: string };
        Relationships: [];
      };
      waitlist: {
        Row: { email: string; product: string; locale: string | null; created_at: string };
        Insert: { email: string; product?: string; locale?: string | null; created_at?: string };
        Update: never;
        Relationships: [];
      };
      purchases: {
        Row: {
          id: string;
          /** Null once the buyer deleted their account: the sale is kept for the accounts (0011). */
          user_id: string | null;
          stripe_session_id: string | null;
          stripe_payment_intent_id: string | null;
          product: string;
          template_slugs: string[];
          amount: number;
          currency: string;
          status: PurchaseStatus;
          created_at: string;
          creator_code: string | null;
          ref: string | null;
          discount_amount: number | null;
          kind: string | null;
          /** The withdrawal sentence the buyer ticked at checkout, and when (0012). Null without the tickbox. */
          terms_consent: string | null;
          terms_consent_at: string | null;
          /** Where it was bought (0013, 0018): null (Stripe, before 0013), 'stripe', 'app_store' or 'etsy'. */
          store: PurchaseStore | null;
          /** The App Store's product and transaction ids and environment (0013); null for Stripe. */
          store_product_id: string | null;
          store_transaction_id: string | null;
          store_environment: StoreEnvironment | null;
          /** A subscription's paid invoice this row records (0014): one row per invoice. */
          stripe_invoice_id: string | null;
          /** The membership (couple_passes row) this payment is for (0014). */
          membership_id: string | null;
        };
        Insert: {
          id?: string;
          user_id: string | null;
          stripe_session_id?: string | null;
          stripe_payment_intent_id?: string | null;
          product: string;
          template_slugs?: string[];
          amount: number;
          currency?: string;
          status?: PurchaseStatus;
          created_at?: string;
          creator_code?: string | null;
          ref?: string | null;
          discount_amount?: number | null;
          kind?: string | null;
          terms_consent?: string | null;
          terms_consent_at?: string | null;
          store?: PurchaseStore | null;
          store_product_id?: string | null;
          store_transaction_id?: string | null;
          store_environment?: StoreEnvironment | null;
          stripe_invoice_id?: string | null;
          membership_id?: string | null;
        };
        Update: {
          stripe_session_id?: string | null;
          stripe_payment_intent_id?: string | null;
          status?: PurchaseStatus;
          amount?: number;
          currency?: string;
          creator_code?: string | null;
          ref?: string | null;
          discount_amount?: number | null;
          kind?: string | null;
          terms_consent?: string | null;
          terms_consent_at?: string | null;
          /** An App Store template credit, spent on one template (lib/commerce/app-store.ts applyCredit). */
          template_slugs?: string[];
          stripe_invoice_id?: string | null;
          membership_id?: string | null;
        };
        Relationships: [];
      };
      template_unlocks: {
        Row: {
          id: string;
          user_id: string;
          template_slug: string;
          purchase_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          template_slug: string;
          purchase_id?: string | null;
          created_at?: string;
        };
        Update: { purchase_id?: string | null };
        Relationships: [];
      };
      /** Gifts ready from "two more gifts" (0024): one row each, used on publish (lib/commerce/gift-credits.ts). */
      gift_credits: {
        Row: {
          id: string;
          user_id: string;
          purchase_id: string;
          n: number;
          spent_slug: string | null;
          spent_at: string | null;
          revoked_at: string | null;
          revoked_for: "refund" | "dispute" | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          purchase_id: string;
          n: number;
          spent_slug?: string | null;
          spent_at?: string | null;
          revoked_at?: string | null;
          revoked_for?: "refund" | "dispute" | null;
          created_at?: string;
        };
        Update: { spent_slug?: string | null; spent_at?: string | null; revoked_at?: string | null; revoked_for?: "refund" | "dispute" | null };
        Relationships: [];
      };
      /** The membership table (0009 as the pass, 0014 for subscriptions): see docs/MEMBERSHIP.md 1.2. */
      couple_passes: {
        Row: {
          id: string;
          purchase_id: string;
          owner_user_id: string;
          partner_user_id: string | null;
          invite_code: string;
          starts_at: string;
          ends_at: string;
          renewal_reminded_at: string | null;
          created_at: string;
          provider: MembershipProvider;
          plan: MembershipPlan;
          status: MembershipStatus;
          stripe_customer_id: string | null;
          stripe_subscription_id: string | null;
          store_original_transaction_id: string | null;
          current_period_end: string | null;
          cancel_at_period_end: boolean;
          pending_plan: MembershipPlan | null;
          provider_event_at: string | null;
          renewal_reminded_for: string | null;
          payment_failed_invoice: string | null;
          ended_notified_at: string | null;
        };
        Insert: {
          id?: string;
          purchase_id: string;
          owner_user_id: string;
          partner_user_id?: string | null;
          invite_code: string;
          starts_at?: string;
          ends_at: string;
          renewal_reminded_at?: string | null;
          created_at?: string;
          provider?: MembershipProvider;
          plan?: MembershipPlan;
          status?: MembershipStatus;
          stripe_customer_id?: string | null;
          stripe_subscription_id?: string | null;
          store_original_transaction_id?: string | null;
          current_period_end?: string | null;
          cancel_at_period_end?: boolean;
          pending_plan?: MembershipPlan | null;
          provider_event_at?: string | null;
          renewal_reminded_for?: string | null;
          payment_failed_invoice?: string | null;
          ended_notified_at?: string | null;
        };
        Update: {
          partner_user_id?: string | null;
          invite_code?: string;
          starts_at?: string;
          ends_at?: string;
          renewal_reminded_at?: string | null;
          provider?: MembershipProvider;
          plan?: MembershipPlan;
          status?: MembershipStatus;
          stripe_customer_id?: string | null;
          stripe_subscription_id?: string | null;
          store_original_transaction_id?: string | null;
          current_period_end?: string | null;
          cancel_at_period_end?: boolean;
          pending_plan?: MembershipPlan | null;
          provider_event_at?: string | null;
          renewal_reminded_for?: string | null;
          payment_failed_invoice?: string | null;
          ended_notified_at?: string | null;
        };
        Relationships: [];
      };
      /** Saved dates and trips (0015). Owner and partner read through RLS; every write is the service role's. */
      saved_dates: {
        Row: {
          id: string;
          owner_user_id: string;
          kind: "date" | "trip";
          title: string;
          city: string | null;
          day: string | null;
          data: Json;
          stops_count: number;
          remind: boolean;
          reminded_for: string | null;
          version: number;
          last_edited_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_user_id: string;
          kind: "date" | "trip";
          title?: string;
          city?: string | null;
          day?: string | null;
          data: Json;
          stops_count?: number;
          remind?: boolean;
          reminded_for?: string | null;
          version?: number;
          last_edited_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          kind?: "date" | "trip";
          title?: string;
          city?: string | null;
          day?: string | null;
          data?: Json;
          stops_count?: number;
          remind?: boolean;
          reminded_for?: string | null;
          version?: number;
          last_edited_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      gift_cards: {
        Row: {
          id: string;
          code: string;
          purchase_id: string | null;
          buyer_user_id: string | null;
          recipient_name: string | null;
          note: string | null;
          redeemed_by: string | null;
          redeemed_at: string | null;
          expires_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          code: string;
          purchase_id?: string | null;
          buyer_user_id?: string | null;
          recipient_name?: string | null;
          note?: string | null;
          redeemed_by?: string | null;
          redeemed_at?: string | null;
          expires_at?: string | null;
          created_at?: string;
        };
        Update: {
          redeemed_by?: string | null;
          redeemed_at?: string | null;
          expires_at?: string | null;
        };
        Relationships: [];
      };
      creators: {
        Row: {
          code: string;
          name: string;
          contact: string | null;
          commission_pct: number;
          discount_pct: number;
          active: boolean;
          created_at: string;
        };
        Insert: {
          code: string;
          name: string;
          contact?: string | null;
          commission_pct?: number;
          discount_pct?: number;
          active?: boolean;
          created_at?: string;
        };
        Update: {
          name?: string;
          contact?: string | null;
          commission_pct?: number;
          discount_pct?: number;
          active?: boolean;
        };
        Relationships: [];
      };
      reminders: {
        Row: {
          id: string;
          user_id: string;
          recipient_name: string;
          occasion: ReminderOccasion;
          month: number;
          day: number;
          locale: "en" | "es";
          template_slug: string | null;
          last_sent_year: number | null;
          /** 0025: which of the year's three e-mails went last (0 none, 1 to 3). Missing before 0025. */
          last_stage: number;
          /** 0025: the currency the page was in when it was saved. Missing before 0025. */
          currency: "usd" | "eur" | "gbp" | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          recipient_name: string;
          occasion: ReminderOccasion;
          month: number;
          day: number;
          locale?: "en" | "es";
          template_slug?: string | null;
          last_sent_year?: number | null;
          last_stage?: number;
          currency?: "usd" | "eur" | "gbp" | null;
          created_at?: string;
        };
        Update: {
          recipient_name?: string;
          occasion?: ReminderOccasion;
          month?: number;
          day?: number;
          locale?: "en" | "es";
          template_slug?: string | null;
          last_sent_year?: number | null;
          last_stage?: number;
          currency?: "usd" | "eur" | "gbp" | null;
        };
        Relationships: [];
      };
      /** Monthly anniversaries (0016): one per account, written by the server, read by its owner. */
      monthsaries: {
        Row: {
          id: string;
          user_id: string;
          partner_name: string;
          /** YYYY-MM-DD: the day they got together. */
          since: string;
          /** Generated from `since`. */
          since_day: number;
          locale: "en" | "es";
          checkin_for: string | null;
          confirmed_for: string | null;
          reminded_for: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          partner_name: string;
          since: string;
          locale?: "en" | "es";
          checkin_for?: string | null;
          confirmed_for?: string | null;
          reminded_for?: string | null;
          created_at?: string;
        };
        Update: {
          partner_name?: string;
          since?: string;
          locale?: "en" | "es";
          checkin_for?: string | null;
          confirmed_for?: string | null;
          reminded_for?: string | null;
        };
        Relationships: [];
      };
      /** A group card's link and what its page says (0023, src/lib/group). Service role only. */
      gift_groups: {
        Row: {
          id: string;
          gift_id: string;
          user_id: string;
          template_slug: string;
          locale: "en" | "es";
          from_name: string;
          for_name: string;
          prompt: string | null;
          /** SHA-256 of the link's token; the token itself is never stored. */
          token_sha256: string;
          token_version: number;
          report_ref: string;
          max_entries: number;
          note_max: number;
          takes_photos: boolean;
          created_at: string;
          closes_at: string;
          closed_at: string | null;
          sent_at: string | null;
          nudged_at: string | null;
        };
        Insert: {
          id?: string;
          gift_id: string;
          user_id: string;
          template_slug: string;
          locale?: "en" | "es";
          from_name: string;
          for_name: string;
          prompt?: string | null;
          token_sha256: string;
          token_version?: number;
          report_ref: string;
          max_entries?: number;
          note_max?: number;
          takes_photos?: boolean;
          created_at?: string;
          closes_at?: string;
          closed_at?: string | null;
          sent_at?: string | null;
          nudged_at?: string | null;
        };
        Update: {
          from_name?: string;
          for_name?: string;
          prompt?: string | null;
          token_sha256?: string;
          token_version?: number;
          closes_at?: string;
          closed_at?: string | null;
          sent_at?: string | null;
          nudged_at?: string | null;
        };
        Relationships: [];
      };
      /** What one person added at a group card's link, for its sender to approve (0023). Service role only. */
      gift_contributions: {
        Row: {
          id: string;
          group_id: string;
          status: "pending" | "approved" | "rejected" | "removed" | "withdrawn";
          name: string | null;
          note: string | null;
          photo_path: string | null;
          photo_width: number | null;
          photo_height: number | null;
          /** What the gift's own data calls it, once approved. */
          item_key: string | null;
          /** Whether it was approved with its photo; null until approved. */
          with_photo: boolean | null;
          email: string | null;
          email_sha256: string | null;
          email_consent: string | null;
          email_consent_at: string | null;
          confirm_sent_at: string | null;
          email_confirmed_at: string | null;
          emailed_at: string | null;
          /** The notice they accepted, word for word. */
          agreed: string;
          withdraw_sha256: string | null;
          report_ref: string;
          created_at: string;
          decided_at: string | null;
          scrubbed_at: string | null;
        };
        Insert: {
          id?: string;
          group_id: string;
          status?: "pending" | "approved" | "rejected" | "removed" | "withdrawn";
          name?: string | null;
          note?: string | null;
          photo_path?: string | null;
          photo_width?: number | null;
          photo_height?: number | null;
          item_key?: string | null;
          with_photo?: boolean | null;
          email?: string | null;
          email_sha256?: string | null;
          email_consent?: string | null;
          email_consent_at?: string | null;
          confirm_sent_at?: string | null;
          email_confirmed_at?: string | null;
          emailed_at?: string | null;
          agreed: string;
          withdraw_sha256?: string | null;
          report_ref: string;
          created_at?: string;
          decided_at?: string | null;
          scrubbed_at?: string | null;
        };
        Update: {
          status?: "pending" | "approved" | "rejected" | "removed" | "withdrawn";
          name?: string | null;
          note?: string | null;
          photo_path?: string | null;
          photo_width?: number | null;
          photo_height?: number | null;
          item_key?: string | null;
          with_photo?: boolean | null;
          email?: string | null;
          email_sha256?: string | null;
          email_consent?: string | null;
          email_consent_at?: string | null;
          confirm_sent_at?: string | null;
          email_confirmed_at?: string | null;
          emailed_at?: string | null;
          withdraw_sha256?: string | null;
          decided_at?: string | null;
          scrubbed_at?: string | null;
        };
        Relationships: [];
      };
      /** Recipients who asked to be emailed a gift's link (0017). Service role only. */
      gift_keeps: {
        Row: {
          id: string;
          gift_id: string;
          email: string;
          email_sha256: string;
          locale: "en" | "es";
          /** The sentence they agreed to, word for word. */
          consent: string;
          /** Reminders asked for, waiting for the confirmation. */
          requested: Json;
          created_at: string;
          confirm_sent_at: string | null;
          confirmed_at: string | null;
        };
        Insert: {
          id?: string;
          gift_id: string;
          email: string;
          email_sha256: string;
          locale?: "en" | "es";
          consent: string;
          requested?: Json;
          created_at?: string;
          confirm_sent_at?: string | null;
          confirmed_at?: string | null;
        };
        Update: {
          locale?: "en" | "es";
          consent?: string;
          requested?: Json;
          confirm_sent_at?: string | null;
          confirmed_at?: string | null;
        };
        Relationships: [];
      };
      /** The days a confirmed keeper is reminded of (0017). Service role only. */
      keep_reminders: {
        Row: {
          id: string;
          keep_id: string;
          name: string;
          occasion: "birthday" | "anniversary" | "valentines" | "other";
          month: number;
          day: number;
          last_sent_year: number | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          keep_id: string;
          name: string;
          occasion: "birthday" | "anniversary" | "valentines" | "other";
          month: number;
          day: number;
          last_sent_year?: number | null;
          created_at?: string;
        };
        Update: { last_sent_year?: number | null };
        Relationships: [];
      };
      email_optouts: {
        Row: { email_sha256: string; created_at: string };
        Insert: { email_sha256: string; created_at?: string };
        Update: never;
        Relationships: [];
      };
      /** One free reply per paid premium gift answered (0012). Service role only. */
      free_replies: {
        /** reply_gift_id goes null when the reply is deleted: the gift it answered stays answered. */
        Row: { original_gift_id: string; reply_gift_id: string | null; created_at: string };
        Insert: { original_gift_id: string; reply_gift_id: string; created_at?: string };
        Update: never;
        Relationships: [];
      };
      /** The shop's Etsy sign-in (0018): one row, renewed as it expires (lib/etsy/api.ts). Service role only. */
      etsy_connection: {
        Row: { id: number; shop_id: number; access_token: string; refresh_token: string; expires_at: string; updated_at: string };
        Insert: { id?: number; shop_id: number; access_token: string; refresh_token: string; expires_at: string; updated_at?: string };
        Update: { shop_id?: number; access_token?: string; refresh_token?: string; expires_at?: string; updated_at?: string };
        Relationships: [];
      };
      /** Where each checkout's buyer first came from, by purchase id (0019, lib/attribution). Service role only. */
      checkout_sources: {
        Row: {
          purchase_id: string;
          created_at: string;
          landing: string | null;
          referrer: string | null;
          utm_source: string | null;
          utm_medium: string | null;
          utm_campaign: string | null;
          click: string | null;
          ref: string | null;
          channel: string;
          source: string;
          remembered: boolean;
          first_seen_at: string | null;
        };
        Insert: {
          purchase_id: string;
          created_at?: string;
          landing?: string | null;
          referrer?: string | null;
          utm_source?: string | null;
          utm_medium?: string | null;
          utm_campaign?: string | null;
          click?: string | null;
          ref?: string | null;
          channel: string;
          source: string;
          remembered?: boolean;
          first_seen_at?: string | null;
        };
        Update: never;
        Relationships: [];
      };
      /** The help chat's conversations, kept 30 days (0020). Service role only. */
      support_chats: {
        Row: {
          id: string;
          created_at: string;
          updated_at: string;
          locale: string;
          currency: string;
          page: string | null;
          model: string;
          api_messages: Json;
          transcript: Json;
          visitor_turns: number;
          input_tokens: number;
          output_tokens: number;
          cache_read_tokens: number;
          cache_write_tokens: number;
          cost_micros: number;
          handoff_at: string | null;
          handoff_email: string | null;
        };
        Insert: {
          id: string;
          created_at?: string;
          updated_at?: string;
          locale: string;
          currency: string;
          page?: string | null;
          model: string;
          api_messages?: Json;
          transcript?: Json;
          visitor_turns?: number;
          input_tokens?: number;
          output_tokens?: number;
          cache_read_tokens?: number;
          cache_write_tokens?: number;
          cost_micros?: number;
          handoff_at?: string | null;
          handoff_email?: string | null;
        };
        Update: {
          updated_at?: string;
          model?: string;
          api_messages?: Json;
          transcript?: Json;
          visitor_turns?: number;
          input_tokens?: number;
          output_tokens?: number;
          cache_read_tokens?: number;
          cache_write_tokens?: number;
          cost_micros?: number;
          handoff_at?: string | null;
          handoff_email?: string | null;
        };
        Relationships: [];
      };
      /** The help chat's windowed counters: per-visitor limits and the day's spend (0020). Service role only. */
      support_counters: {
        Row: { key: string; window_start: string; window_secs: number; total: number };
        Insert: { key: string; window_start?: string; window_secs: number; total?: number };
        Update: never;
        Relationships: [];
      };
      /** Who asked for our offer emails, with the sentence they ticked (0021, api/offer/emails). Service role only. */
      offer_emails: {
        Row: { user_id: string; created_at: string; wording: string; source: string; locale: string };
        Insert: { user_id: string; created_at?: string; wording: string; source: string; locale?: string };
        Update: { wording?: string; source?: string; locale?: string; created_at?: string };
        Relationships: [];
      };
      /** The monthly idea email's one row per account (0022). The server writes; the owner reads their own. */
      monthly_ideas: {
        Row: {
          user_id: string;
          /** YYYY-MM-DD: the day the account last sent a gift (UTC). */
          since: string;
          /** Generated from `since`. */
          since_day: number;
          template_slug: string | null;
          locale: "en" | "es";
          basis: "notice" | "box" | "terms";
          wording: string;
          handled_for: string | null;
          last_sent_on: string | null;
          price_sent_at: string | null;
          price_used_at: string | null;
          off_at: string | null;
          created_at: string;
        };
        Insert: { user_id: string; since: string; template_slug?: string | null; locale?: "en" | "es"; basis: "notice" | "box" | "terms"; wording: string; handled_for?: string | null; last_sent_on?: string | null; price_sent_at?: string | null; price_used_at?: string | null; off_at?: string | null; created_at?: string };
        Update: { since?: string; template_slug?: string | null; locale?: "en" | "es"; basis?: "notice" | "box" | "terms"; wording?: string; handled_for?: string | null; last_sent_on?: string | null; price_sent_at?: string | null; price_used_at?: string | null; off_at?: string | null };
        Relationships: [];
      };
      /** A gift card's name and note between checkout and fulfilment, never sent to Stripe (0012). Service role only. */
      gift_card_details: {
        Row: { purchase_id: string; recipient_name: string | null; note: string | null; created_at: string };
        Insert: { purchase_id: string; recipient_name?: string | null; note?: string | null; created_at?: string };
        Update: never;
        Relationships: [];
      };
      referrals: {
        Row: {
          id: string;
          referrer_user_id: string;
          referred_user_id: string | null;
          gift_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          referrer_user_id: string;
          referred_user_id?: string | null;
          gift_id?: string | null;
          created_at?: string;
        };
        Update: never;
        Relationships: [];
      };
    };
    Views: {
      gift_stats: {
        Row: {
          gift_id: string;
          opens: number;
          unique_viewers: number;
          avg_watch_pct: number;
          reactions: number;
          last_opened_at: string | null;
        };
        Relationships: [];
      };
    };
    Functions: {
      place_rating_summary: { Args: { ids: string[] }; Returns: { place_id: string; stars: number; reviews: number; cost: number | null }[] };
      has_template_unlock: { Args: { p_user: string; p_slug: string }; Returns: boolean };
      /** Adds one tap's yes/no changes to the date_votes counters, never under zero (0026). Service role only. */
      date_votes_apply: { Args: { p_targets: string[]; p_yes: number[]; p_no: number[] }; Returns: undefined };
      /** Uses one gift ready on a template the account doesn't hold (0024): the gift's id, or null. Service role only. */
      spend_gift_credit: { Args: { p_user: string; p_slug: string }; Returns: string | null };
      gift_storage_refs: { Args: Record<string, never>; Returns: { path: string }[] };
      storage_orphans: { Args: { p_limit?: number }; Returns: { name: string; bytes: number }[] };
      purge_stale_drafts: { Args: { p_days?: number }; Returns: number };
      /** Deletes checkout_sources rows of checkouts never paid once older than p_days (0019). Service role only. */
      forget_unpaid_checkout_sources: { Args: { p_days?: number }; Returns: number };
      /** Adds to a help-chat counter in its current window and returns the total (0020). Service role only. */
      support_count: { Args: { p_key: string; p_add: number; p_window_seconds: number }; Returns: number };
      /** Deletes help chats untouched for p_days and expired counters (0020). Service role only. */
      forget_support_chats: { Args: { p_days?: number }; Returns: number };
      /** Files in the contributions bucket that no contribution points at, over a day old (0023). Service role only. */
      group_photo_orphans: { Args: { p_limit?: number }; Returns: { name: string }[] };
      /** Gifts opened and opens counted, for the numbers on the site (0017). Service role only. */
      proof_numbers: { Args: Record<string, never>; Returns: Json };
      get_public_gift: { Args: { p_short_id: string; p_password?: string | null }; Returns: Json };
      set_gift_password: { Args: { p_gift_id: string; p_password: string | null }; Returns: undefined };
      record_gift_view: {
        Args: { p_short_id: string; p_viewer_hash: string; p_device?: string | null };
        Returns: Json;
      };
      update_gift_view_progress: { Args: { p_view_id: string; p_pct: number }; Returns: undefined };
      add_reaction: {
        Args: { p_short_id: string; p_emoji: string; p_text?: string | null; p_audio_path?: string | null };
        Returns: string;
      };
      /** The other person in the user's running membership (0015); a signed-in caller can only ask about themselves. */
      couple_partner: { Args: { p_user: string }; Returns: string | null };
      /** Whether the user holds a running membership, as owner or partner (0015). Same guard. */
      is_member: { Args: { p_user: string }; Returns: boolean };
      /** The reminder cron's saved dates for a day (0015): members' rows only, oldest first, at most 500. Service role only. */
      saved_dates_due: {
        Args: { p_day: string; p_limit: number };
        Returns: { id: string; owner_user_id: string; kind: "date" | "trip"; title: string; city: string | null; day: string | null; data: Json; stops_count: number; remind: boolean; reminded_for: string | null; version: number; last_edited_by: string | null; created_at: string; updated_at: string }[];
      };
    };
    Enums: {
      gift_status: GiftStatus;
      purchase_status: PurchaseStatus;
    };
    CompositeTypes: Record<string, never>;
  };
}

export type Tables<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Row"];
export type Inserts<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Insert"];
export type Updates<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Update"];
