export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.2"
  }
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      apple_registrations: {
        Row: {
          created_at: string
          device_id: string
          pass_id: string
          push_token: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device_id: string
          pass_id: string
          push_token: string
        }
        Update: {
          created_at?: string
          device_id?: string
          pass_id?: string
          push_token?: string
        }
        Relationships: [
          {
            foreignKeyName: "apple_registrations_pass_id_fkey"
            columns: ["pass_id"]
            isOneToOne: false
            referencedRelation: "passes"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_log: {
        Row: {
          action: string
          actor: string
          business_id: string | null
          created_at: string
          detail: string | null
          id: number
        }
        ComputedFields: never
        Insert: {
          action: string
          actor: string
          business_id?: string | null
          created_at?: string
          detail?: string | null
          id?: never
        }
        Update: {
          action?: string
          actor?: string
          business_id?: string | null
          created_at?: string
          detail?: string | null
          id?: never
        }
        Relationships: [
          {
            foreignKeyName: "audit_log_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      automations: {
        Row: {
          body: string
          business_id: string
          days: number
          enabled: boolean
          enabled_at: string | null
          kind: string
        }
        ComputedFields: never
        Insert: {
          body: string
          business_id: string
          days?: number
          enabled?: boolean
          enabled_at?: string | null
          kind: string
        }
        Update: {
          body?: string
          business_id?: string
          days?: number
          enabled?: boolean
          enabled_at?: string | null
          kind?: string
        }
        Relationships: [
          {
            foreignKeyName: "automations_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      branches: {
        Row: {
          active: boolean
          address: string | null
          business_id: string
          created_at: string
          id: string
          latitude: number | null
          longitude: number | null
          name: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          address?: string | null
          business_id: string
          created_at?: string
          id?: string
          latitude?: number | null
          longitude?: number | null
          name: string
        }
        Update: {
          active?: boolean
          address?: string | null
          business_id?: string
          created_at?: string
          id?: string
          latitude?: number | null
          longitude?: number | null
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "branches_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      business_members: {
        Row: {
          business_id: string
          can_edit: boolean
          can_reports: boolean
          created_at: string
          email: string
          name: string
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          can_edit?: boolean
          can_reports?: boolean
          created_at?: string
          email: string
          name: string
          role: string
          user_id: string
        }
        Update: {
          business_id?: string
          can_edit?: boolean
          can_reports?: boolean
          created_at?: string
          email?: string
          name?: string
          role?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "business_members_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      businesses: {
        Row: {
          about: string | null
          approved_at: string | null
          area: string | null
          category: string
          created_at: string
          id: string
          instagram: string | null
          listed: boolean
          logo_path: string | null
          name: string
          phone: string | null
          signup_note: string | null
          slug: string
          status: string
          timezone: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          about?: string | null
          approved_at?: string | null
          area?: string | null
          category?: string
          created_at?: string
          id?: string
          instagram?: string | null
          listed?: boolean
          logo_path?: string | null
          name: string
          phone?: string | null
          signup_note?: string | null
          slug: string
          status?: string
          timezone?: string
          website?: string | null
        }
        Update: {
          about?: string | null
          approved_at?: string | null
          area?: string | null
          category?: string
          created_at?: string
          id?: string
          instagram?: string | null
          listed?: boolean
          logo_path?: string | null
          name?: string
          phone?: string | null
          signup_note?: string | null
          slug?: string
          status?: string
          timezone?: string
          website?: string | null
        }
        Relationships: []
      }
      cards: {
        Row: {
          birthday_reward: string | null
          business_id: string
          created_at: string
          description: string | null
          goal: number | null
          icon: string
          id: string
          levels: NonNullable<Json>
          name: string
          reward: string | null
          reward_days: number | null
          rupees_per_point: number | null
          start_stamps: number
          status: string
          terms: string | null
          tone: string
          type: string
          updated_at: string
          use_limit: number | null
          valid_until: string | null
        }
        ComputedFields: never
        Insert: {
          birthday_reward?: string | null
          business_id: string
          created_at?: string
          description?: string | null
          goal?: number | null
          icon?: string
          id?: string
          levels?: NonNullable<Json>
          name: string
          reward?: string | null
          reward_days?: number | null
          rupees_per_point?: number | null
          start_stamps?: number
          status?: string
          terms?: string | null
          tone?: string
          type: string
          updated_at?: string
          use_limit?: number | null
          valid_until?: string | null
        }
        Update: {
          birthday_reward?: string | null
          business_id?: string
          created_at?: string
          description?: string | null
          goal?: number | null
          icon?: string
          id?: string
          levels?: NonNullable<Json>
          name?: string
          reward?: string | null
          reward_days?: number | null
          rupees_per_point?: number | null
          start_stamps?: number
          status?: string
          terms?: string | null
          tone?: string
          type?: string
          updated_at?: string
          use_limit?: number | null
          valid_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cards_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_secrets: {
        Row: {
          customer_id: string
          failed: number
          locked_until: string | null
          pin_hash: string
        }
        ComputedFields: never
        Insert: {
          customer_id: string
          failed?: number
          locked_until?: string | null
          pin_hash: string
        }
        Update: {
          customer_id?: string
          failed?: number
          locked_until?: string | null
          pin_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "customer_secrets_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: true
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      customer_sessions: {
        Row: {
          created_at: string
          customer_id: string
          expires_at: string
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_id: string
          expires_at: string
          token_hash: string
        }
        Update: {
          created_at?: string
          customer_id?: string
          expires_at?: string
          token_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "customer_sessions_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      customers: {
        Row: {
          birthday: string | null
          created_at: string
          id: string
          name: string
          phone: string | null
        }
        ComputedFields: never
        Insert: {
          birthday?: string | null
          created_at?: string
          id?: string
          name: string
          phone?: string | null
        }
        Update: {
          birthday?: string | null
          created_at?: string
          id?: string
          name?: string
          phone?: string | null
        }
        Relationships: []
      }
      invoices: {
        Row: {
          billing: string
          branches: number
          business_id: string
          created_at: string
          id: string
          number: number
          paid_at: string | null
          plan: string
          plan_amount: number
          reference: string | null
          setup_amount: number
          status: string
          submitted_at: string | null
        }
        ComputedFields: never
        Insert: {
          billing: string
          branches: number
          business_id: string
          created_at?: string
          id?: string
          number?: number
          paid_at?: string | null
          plan: string
          plan_amount: number
          reference?: string | null
          setup_amount?: number
          status?: string
          submitted_at?: string | null
        }
        Update: {
          billing?: string
          branches?: number
          business_id?: string
          created_at?: string
          id?: string
          number?: number
          paid_at?: string | null
          plan?: string
          plan_amount?: number
          reference?: string | null
          setup_amount?: number
          status?: string
          submitted_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "invoices_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      memberships: {
        Row: {
          branch_id: string | null
          business_id: string
          consent_at: string | null
          customer_id: string
          id: string
          joined_at: string
          last_visit_at: string | null
          note: string | null
          offers_consent: boolean
          tags: string[]
          visits: number
        }
        ComputedFields: never
        Insert: {
          branch_id?: string | null
          business_id: string
          consent_at?: string | null
          customer_id: string
          id?: string
          joined_at?: string
          last_visit_at?: string | null
          note?: string | null
          offers_consent?: boolean
          tags?: string[]
          visits?: number
        }
        Update: {
          branch_id?: string | null
          business_id?: string
          consent_at?: string | null
          customer_id?: string
          id?: string
          joined_at?: string
          last_visit_at?: string | null
          note?: string | null
          offers_consent?: boolean
          tags?: string[]
          visits?: number
        }
        Relationships: [
          {
            foreignKeyName: "memberships_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "memberships_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "memberships_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      message_recipients: {
        Row: {
          body: string
          business_id: string
          created_at: string
          dedupe_key: string | null
          id: string
          membership_id: string
          message_id: string
          push_status: string
          pushed_at: string | null
          seen_at: string | null
        }
        ComputedFields: never
        Insert: {
          body: string
          business_id: string
          created_at?: string
          dedupe_key?: string | null
          id?: string
          membership_id: string
          message_id: string
          push_status?: string
          pushed_at?: string | null
          seen_at?: string | null
        }
        Update: {
          body?: string
          business_id?: string
          created_at?: string
          dedupe_key?: string | null
          id?: string
          membership_id?: string
          message_id?: string
          push_status?: string
          pushed_at?: string | null
          seen_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "message_recipients_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "message_recipients_membership_id_fkey"
            columns: ["membership_id"]
            isOneToOne: false
            referencedRelation: "member_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "message_recipients_membership_id_fkey"
            columns: ["membership_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "message_recipients_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          audience: NonNullable<Json>
          body: string
          business_id: string
          created_at: string
          created_by: string | null
          id: string
          kind: string
          local_day: string | null
          recipients: number
          scheduled_at: string
          sent_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          audience?: NonNullable<Json>
          body: string
          business_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          kind?: string
          local_day?: string | null
          recipients?: number
          scheduled_at?: string
          sent_at?: string | null
          status?: string
        }
        Update: {
          audience?: NonNullable<Json>
          body?: string
          business_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          kind?: string
          local_day?: string | null
          recipients?: number
          scheduled_at?: string
          sent_at?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      passes: {
        Row: {
          apple_auth: string
          business_id: string
          card_id: string
          code: string
          created_at: string
          customer_id: string
          google_saved: boolean
          id: string
          membership_id: string
          points: number
          scan_token: string
          stamps: number
          token: string
          updated_at: string
          uses: number
        }
        ComputedFields: never
        Insert: {
          apple_auth?: string
          business_id: string
          card_id: string
          code: string
          created_at?: string
          customer_id: string
          google_saved?: boolean
          id?: string
          membership_id: string
          points?: number
          scan_token?: string
          stamps?: number
          token?: string
          updated_at?: string
          uses?: number
        }
        Update: {
          apple_auth?: string
          business_id?: string
          card_id?: string
          code?: string
          created_at?: string
          customer_id?: string
          google_saved?: boolean
          id?: string
          membership_id?: string
          points?: number
          scan_token?: string
          stamps?: number
          token?: string
          updated_at?: string
          uses?: number
        }
        Relationships: [
          {
            foreignKeyName: "passes_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "passes_card_id_fkey"
            columns: ["card_id"]
            isOneToOne: false
            referencedRelation: "cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "passes_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "passes_membership_id_fkey"
            columns: ["membership_id"]
            isOneToOne: false
            referencedRelation: "member_list"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "passes_membership_id_fkey"
            columns: ["membership_id"]
            isOneToOne: false
            referencedRelation: "memberships"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_admins: {
        Row: {
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          user_id?: string
        }
        Relationships: []
      }
      platform_settings: {
        Row: {
          cron_secret: string | null
          cron_url: string | null
          id: boolean
          payment_instructions: string
          support_email: string | null
          support_phone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cron_secret?: string | null
          cron_url?: string | null
          id?: boolean
          payment_instructions?: string
          support_email?: string | null
          support_phone?: string | null
          updated_at?: string
        }
        Update: {
          cron_secret?: string | null
          cron_url?: string | null
          id?: boolean
          payment_instructions?: string
          support_email?: string | null
          support_phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          customer_id: string
          endpoint: string
          p256dh: string
        }
        ComputedFields: never
        Insert: {
          auth: string
          created_at?: string
          customer_id: string
          endpoint: string
          p256dh: string
        }
        Update: {
          auth?: string
          created_at?: string
          customer_id?: string
          endpoint?: string
          p256dh?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_subscriptions_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
      qr_codes: {
        Row: {
          branch_id: string | null
          business_id: string
          card_id: string
          code: string
          created_at: string
          id: string
          label: string
          last_scan_at: string | null
          scans: number
        }
        ComputedFields: never
        Insert: {
          branch_id?: string | null
          business_id: string
          card_id: string
          code?: string
          created_at?: string
          id?: string
          label: string
          last_scan_at?: string | null
          scans?: number
        }
        Update: {
          branch_id?: string | null
          business_id?: string
          card_id?: string
          code?: string
          created_at?: string
          id?: string
          label?: string
          last_scan_at?: string | null
          scans?: number
        }
        Relationships: [
          {
            foreignKeyName: "qr_codes_branch_id_business_id_fkey"
            columns: ["branch_id", "business_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id", "business_id"]
          },
          {
            foreignKeyName: "qr_codes_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "qr_codes_card_id_business_id_fkey"
            columns: ["card_id", "business_id"]
            isOneToOne: false
            referencedRelation: "cards"
            referencedColumns: ["id", "business_id"]
          },
        ]
      }
      rate_limits: {
        Row: {
          hits: number
          key: string
          resets_at: string
        }
        ComputedFields: never
        Insert: {
          hits: number
          key: string
          resets_at: string
        }
        Update: {
          hits?: number
          key?: string
          resets_at?: string
        }
        Relationships: []
      }
      rewards: {
        Row: {
          business_id: string
          card_id: string
          customer_id: string
          earned_at: string
          expires_at: string | null
          id: string
          pass_id: string
          points_cost: number
          redeemed_at: string | null
          source: string
          status: string
          title: string
        }
        ComputedFields: never
        Insert: {
          business_id: string
          card_id: string
          customer_id: string
          earned_at?: string
          expires_at?: string | null
          id?: string
          pass_id: string
          points_cost?: number
          redeemed_at?: string | null
          source: string
          status?: string
          title: string
        }
        Update: {
          business_id?: string
          card_id?: string
          customer_id?: string
          earned_at?: string
          expires_at?: string | null
          id?: string
          pass_id?: string
          points_cost?: number
          redeemed_at?: string | null
          source?: string
          status?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "rewards_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rewards_card_id_fkey"
            columns: ["card_id"]
            isOneToOne: false
            referencedRelation: "cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rewards_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rewards_pass_id_fkey"
            columns: ["pass_id"]
            isOneToOne: false
            referencedRelation: "passes"
            referencedColumns: ["id"]
          },
        ]
      }
      staff: {
        Row: {
          active: boolean
          business_id: string
          can_redeem: boolean
          can_stamp: boolean
          created_at: string
          id: string
          job: string | null
          name: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          business_id: string
          can_redeem?: boolean
          can_stamp?: boolean
          created_at?: string
          id?: string
          job?: string | null
          name: string
        }
        Update: {
          active?: boolean
          business_id?: string
          can_redeem?: boolean
          can_stamp?: boolean
          created_at?: string
          id?: string
          job?: string | null
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_secrets: {
        Row: {
          failed: number
          locked_until: string | null
          pin_hash: string
          staff_id: string
        }
        ComputedFields: never
        Insert: {
          failed?: number
          locked_until?: string | null
          pin_hash: string
          staff_id: string
        }
        Update: {
          failed?: number
          locked_until?: string | null
          pin_hash?: string
          staff_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_secrets_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: true
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          billing: string
          business_id: string
          period_ends_at: string | null
          plan: string
          setup_paid: boolean
          trial_ends_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          billing?: string
          business_id: string
          period_ends_at?: string | null
          plan?: string
          setup_paid?: boolean
          trial_ends_at?: string | null
          updated_at?: string
        }
        Update: {
          billing?: string
          business_id?: string
          period_ends_at?: string | null
          plan?: string
          setup_paid?: boolean
          trial_ends_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: true
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      till_devices: {
        Row: {
          branch_id: string | null
          business_id: string
          created_at: string
          id: string
          last_seen_at: string | null
          name: string
          revoked_at: string | null
          staff_id: string | null
          staff_until: string | null
        }
        ComputedFields: never
        Insert: {
          branch_id?: string | null
          business_id: string
          created_at?: string
          id?: string
          last_seen_at?: string | null
          name: string
          revoked_at?: string | null
          staff_id?: string | null
          staff_until?: string | null
        }
        Update: {
          branch_id?: string | null
          business_id?: string
          created_at?: string
          id?: string
          last_seen_at?: string | null
          name?: string
          revoked_at?: string | null
          staff_id?: string | null
          staff_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "till_devices_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "till_devices_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "till_devices_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
        ]
      }
      till_secrets: {
        Row: {
          device_id: string
          token_hash: string
        }
        ComputedFields: never
        Insert: {
          device_id: string
          token_hash: string
        }
        Update: {
          device_id?: string
          token_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "till_secrets_device_id_fkey"
            columns: ["device_id"]
            isOneToOne: true
            referencedRelation: "till_devices"
            referencedColumns: ["id"]
          },
        ]
      }
      transactions: {
        Row: {
          amount: number | null
          branch_id: string | null
          business_id: string
          card_id: string
          created_at: string
          customer_id: string
          id: string
          kind: string
          local_day: string
          note: string | null
          pass_id: string
          points_delta: number
          reward_id: string | null
          staff_id: string | null
          stamps_delta: number
          undone_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          branch_id?: string | null
          business_id: string
          card_id: string
          created_at?: string
          customer_id: string
          id?: string
          kind: string
          local_day: string
          note?: string | null
          pass_id: string
          points_delta?: number
          reward_id?: string | null
          staff_id?: string | null
          stamps_delta?: number
          undone_at?: string | null
          user_id?: string | null
        }
        Update: {
          amount?: number | null
          branch_id?: string | null
          business_id?: string
          card_id?: string
          created_at?: string
          customer_id?: string
          id?: string
          kind?: string
          local_day?: string
          note?: string | null
          pass_id?: string
          points_delta?: number
          reward_id?: string | null
          staff_id?: string | null
          stamps_delta?: number
          undone_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "transactions_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_card_id_fkey"
            columns: ["card_id"]
            isOneToOne: false
            referencedRelation: "cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_pass_id_fkey"
            columns: ["pass_id"]
            isOneToOne: false
            referencedRelation: "passes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_reward_id_fkey"
            columns: ["reward_id"]
            isOneToOne: false
            referencedRelation: "rewards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transactions_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      member_list: {
        Row: {
          birthday: string | null
          branch_id: string | null
          business_id: string | null
          customer_id: string | null
          id: string | null
          joined_at: string | null
          last_visit_at: string | null
          name: string | null
          note: string | null
          offers_consent: boolean | null
          phone: string | null
          rewards_ready: number | null
          segment: string | null
          tags: string[] | null
          visits: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "memberships_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "memberships_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "memberships_customer_id_fkey"
            columns: ["customer_id"]
            isOneToOne: false
            referencedRelation: "customers"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      add_points: {
        Args: {
          p_amount: number
          p_branch: string
          p_pass: string
          p_staff: string
          p_user: string
        }
        Returns: Json
      }
      add_stamp: {
        Args: {
          p_branch: string
          p_pass: string
          p_staff: string
          p_user: string
        }
        Returns: Json
      }
      approve_business: {
        Args: { p_actor: string; p_business: string }
        Returns: undefined
      }
      audience_count: {
        Args: { p_audience: Json; p_business: string }
        Returns: number
      }
      business_access: { Args: { p_business: string }; Returns: string }
      check_customer_pin: {
        Args: { p_phone: string; p_pin: string }
        Returns: string
      }
      count_scan: { Args: { p_code: string }; Returns: undefined }
      create_customer: {
        Args: {
          p_birthday: string
          p_name: string
          p_phone: string
          p_pin: string
        }
        Returns: string
      }
      give_reward: {
        Args: { p_pass: string; p_title: string }
        Returns: undefined
      }
      hit_rate_limit: {
        Args: { p_key: string; p_max: number; p_seconds: number }
        Returns: boolean
      }
      join_card: {
        Args: {
          p_branch: string
          p_card: string
          p_consent: boolean
          p_customer: string
        }
        Returns: string
      }
      mark_invoice_paid: {
        Args: { p_actor: string; p_invoice: string }
        Returns: undefined
      }
      redeem_points: {
        Args: {
          p_branch: string
          p_pass: string
          p_points: number
          p_staff: string
          p_user: string
        }
        Returns: Json
      }
      redeem_reward: {
        Args: {
          p_branch: string
          p_reward: string
          p_staff: string
          p_user: string
        }
        Returns: Json
      }
      register_business: {
        Args: {
          p_billing: string
          p_category: string
          p_contact: string
          p_email: string
          p_name: string
          p_note: string
          p_phone: string
          p_plan: string
          p_slug: string
          p_user: string
        }
        Returns: string
      }
      remove_member: { Args: { p_membership: string }; Returns: undefined }
      report: {
        Args: {
          p_branch?: string
          p_business: string
          p_from: string
          p_to: string
        }
        Returns: Json
      }
      run_scheduled: { Args: Record<PropertyKey, never>; Returns: Json }
      save_staff: {
        Args: {
          p_business: string
          p_job: string
          p_name: string
          p_pin: string
          p_redeem: boolean
          p_staff: string
          p_stamp: boolean
        }
        Returns: string
      }
      send_message: {
        Args: {
          p_at: string
          p_audience: Json
          p_body: string
          p_business: string
          p_user: string
        }
        Returns: Json
      }
      set_customer_pin: {
        Args: { p_customer: string; p_pin: string }
        Returns: undefined
      }
      till_sign_in: {
        Args: { p_device: string; p_pin: string; p_staff: string }
        Returns: boolean
      }
      undo_last: {
        Args: { p_pass: string; p_transaction: string }
        Returns: undefined
      }
      use_coupon: {
        Args: {
          p_branch: string
          p_pass: string
          p_staff: string
          p_user: string
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {},
  },
} as const
