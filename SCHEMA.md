# First Aid Fast - Database Schema

## Overview

First Aid Fast is an AI-powered first aid companion PWA that helps users manage their first aid kit inventory, get emergency guidance, and assess readiness for activities.

## Tech Stack

- **Frontend**: Next.js 16 (App Router), React, TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Supabase (Auth, Database, Storage)
- **AI**: Claude (triage/guidance), GPT-4 Vision (kit scanning)
- **PWA**: next-pwa with offline support

## Supabase Project

- **Project Ref**: `fmxymspxsacjczstcgkv`
- **URL**: `https://fmxymspxsacjczstcgkv.supabase.co`

## Database Schema

Run this SQL in the Supabase SQL Editor:
https://supabase.com/dashboard/project/fmxymspxsacjczstcgkv/sql/new

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ===========================================
-- USER PROFILES
-- ===========================================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email, full_name, avatar_url)
  VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'avatar_url');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ===========================================
-- ENUMS
-- ===========================================
CREATE TYPE item_type AS ENUM ('consumable', 'critical', 'reusable');
CREATE TYPE item_category AS ENUM ('wound_care', 'bleeding_control', 'breathing', 'immobilization', 'medications', 'tools', 'protection', 'burn_care', 'other');
CREATE TYPE alert_priority AS ENUM ('LOW', 'OUT', 'URGENT', 'EXPIRED');
CREATE TYPE severity_level AS ENUM ('low', 'moderate', 'high', 'emergency');

-- ===========================================
-- INVENTORY ITEMS
-- ===========================================
CREATE TABLE IF NOT EXISTS inventory_items (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  quantity INTEGER DEFAULT 1,
  type item_type DEFAULT 'consumable',
  category item_category DEFAULT 'other',
  alert_threshold INTEGER DEFAULT 2,
  replace_after_use BOOLEAN DEFAULT FALSE,
  expiration_date DATE,
  image_url TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE inventory_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own items" ON inventory_items FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own items" ON inventory_items FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own items" ON inventory_items FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own items" ON inventory_items FOR DELETE USING (auth.uid() = user_id);

CREATE INDEX idx_inventory_user ON inventory_items(user_id);
CREATE INDEX idx_inventory_category ON inventory_items(category);

-- ===========================================
-- INVENTORY ALERTS
-- ===========================================
CREATE TABLE IF NOT EXISTS inventory_alerts (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  item_id UUID REFERENCES inventory_items(id) ON DELETE CASCADE,
  item_name TEXT NOT NULL,
  priority alert_priority NOT NULL,
  message TEXT NOT NULL,
  resolved BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE inventory_alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own alerts" ON inventory_alerts FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own alerts" ON inventory_alerts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own alerts" ON inventory_alerts FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own alerts" ON inventory_alerts FOR DELETE USING (auth.uid() = user_id);

-- ===========================================
-- USAGE LOGS
-- ===========================================
CREATE TABLE IF NOT EXISTS usage_logs (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  item_id UUID REFERENCES inventory_items(id) ON DELETE SET NULL,
  item_name TEXT NOT NULL,
  quantity_used INTEGER NOT NULL,
  incident_id UUID,
  used_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE usage_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own logs" ON usage_logs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own logs" ON usage_logs FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ===========================================
-- INCIDENTS (Emergency sessions)
-- ===========================================
CREATE TABLE IF NOT EXISTS incidents (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  triage_result JSONB NOT NULL,
  guidance_provided JSONB,
  items_used UUID[],
  resolved BOOLEAN DEFAULT FALSE,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);

ALTER TABLE incidents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own incidents" ON incidents FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own incidents" ON incidents FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own incidents" ON incidents FOR UPDATE USING (auth.uid() = user_id);
```

## Storage Bucket

Create a storage bucket called `kit-images` for storing scanned kit photos:

1. Go to https://supabase.com/dashboard/project/fmxymspxsacjczstcgkv/storage/buckets
2. Create new bucket: `kit-images` (public)
3. Add RLS policies for user-based access

## Tables Summary

| Table | Purpose |
|-------|---------|
| `profiles` | User profile info, auto-created on signup |
| `inventory_items` | First aid kit items with quantity, type, expiration |
| `inventory_alerts` | Low stock, expired, urgent alerts |
| `usage_logs` | Track when items are used |
| `incidents` | Emergency sessions with triage results |

## Enums

- **item_type**: `consumable`, `critical`, `reusable`
- **item_category**: `wound_care`, `bleeding_control`, `breathing`, `immobilization`, `medications`, `tools`, `protection`, `burn_care`, `other`
- **alert_priority**: `LOW`, `OUT`, `URGENT`, `EXPIRED`
- **severity_level**: `low`, `moderate`, `high`, `emergency`

## Key Features

1. **Kit Scanner** - Take photo of first aid kit, AI identifies items
2. **Emergency Triage** - Describe issue, AI assesses severity
3. **Step-by-Step Guidance** - AI provides first aid instructions using your inventory
4. **Inventory Management** - Track items, quantities, expirations
5. **Readiness Score** - A-F grade based on kit completeness
6. **Mission Advisor** - Activity-specific readiness check (hiking, camping, etc.)
7. **Offline Support** - Critical guidance available without internet

## Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=https://fmxymspxsacjczstcgkv.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<public_anon_key>
ANTHROPIC_API_KEY=<for_claude_ai>
OPENAI_API_KEY=<for_gpt4_vision>
```

## Running Locally

```bash
npm install
npm run dev
# Visit http://localhost:3000
```

## Auth Methods Supported

- Email/Password
- Magic Link
- Phone OTP
- Google OAuth (requires setup in Supabase dashboard)
