-- ===========================================
-- FIRST AID FAST - Database Schema
-- ===========================================
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- -------------------------------------------
-- USER PROFILES
-- -------------------------------------------
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Profiles policies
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
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'avatar_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- -------------------------------------------
-- INVENTORY ITEMS
-- -------------------------------------------
CREATE TYPE item_type AS ENUM ('consumable', 'critical', 'reusable');
CREATE TYPE item_category AS ENUM (
  'wound_care',
  'bleeding_control',
  'breathing',
  'immobilization',
  'medications',
  'tools',
  'protection',
  'burn_care',
  'other'
);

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

-- Enable RLS
ALTER TABLE inventory_items ENABLE ROW LEVEL SECURITY;

-- Inventory policies
CREATE POLICY "Users can view own items" ON inventory_items
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own items" ON inventory_items
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own items" ON inventory_items
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own items" ON inventory_items
  FOR DELETE USING (auth.uid() = user_id);

-- Index for faster queries
CREATE INDEX idx_inventory_user ON inventory_items(user_id);
CREATE INDEX idx_inventory_category ON inventory_items(category);

-- -------------------------------------------
-- INVENTORY ALERTS
-- -------------------------------------------
CREATE TYPE alert_priority AS ENUM ('LOW', 'OUT', 'URGENT', 'EXPIRED');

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

-- Enable RLS
ALTER TABLE inventory_alerts ENABLE ROW LEVEL SECURITY;

-- Alert policies
CREATE POLICY "Users can view own alerts" ON inventory_alerts
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own alerts" ON inventory_alerts
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own alerts" ON inventory_alerts
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own alerts" ON inventory_alerts
  FOR DELETE USING (auth.uid() = user_id);

-- -------------------------------------------
-- USAGE LOGS
-- -------------------------------------------
CREATE TABLE IF NOT EXISTS usage_logs (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  item_id UUID REFERENCES inventory_items(id) ON DELETE SET NULL,
  item_name TEXT NOT NULL,
  quantity_used INTEGER NOT NULL,
  incident_id UUID,
  used_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE usage_logs ENABLE ROW LEVEL SECURITY;

-- Usage log policies
CREATE POLICY "Users can view own logs" ON usage_logs
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own logs" ON usage_logs
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- -------------------------------------------
-- INCIDENTS (Emergency sessions)
-- -------------------------------------------
CREATE TYPE severity_level AS ENUM ('low', 'moderate', 'high', 'emergency');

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

-- Enable RLS
ALTER TABLE incidents ENABLE ROW LEVEL SECURITY;

-- Incident policies
CREATE POLICY "Users can view own incidents" ON incidents
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own incidents" ON incidents
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own incidents" ON incidents
  FOR UPDATE USING (auth.uid() = user_id);

-- -------------------------------------------
-- HELPER FUNCTIONS
-- -------------------------------------------

-- Function to get kit readiness score
CREATE OR REPLACE FUNCTION get_readiness_score(p_user_id UUID)
RETURNS TABLE (
  overall_score INTEGER,
  stock_level INTEGER,
  critical_items INTEGER,
  expirations INTEGER,
  completeness INTEGER
) AS $$
DECLARE
  v_total_items INTEGER;
  v_low_stock INTEGER;
  v_critical_count INTEGER;
  v_critical_missing INTEGER;
  v_expired INTEGER;
  v_expiring_soon INTEGER;
  v_categories_covered INTEGER;
BEGIN
  -- Count totals
  SELECT COUNT(*) INTO v_total_items FROM inventory_items WHERE user_id = p_user_id;

  -- Low stock items
  SELECT COUNT(*) INTO v_low_stock
  FROM inventory_items
  WHERE user_id = p_user_id AND quantity <= alert_threshold;

  -- Critical items
  SELECT COUNT(*) INTO v_critical_count
  FROM inventory_items
  WHERE user_id = p_user_id AND type = 'critical';

  SELECT COUNT(*) INTO v_critical_missing
  FROM inventory_items
  WHERE user_id = p_user_id AND type = 'critical' AND quantity = 0;

  -- Expiration counts
  SELECT COUNT(*) INTO v_expired
  FROM inventory_items
  WHERE user_id = p_user_id
    AND expiration_date IS NOT NULL
    AND expiration_date < CURRENT_DATE;

  SELECT COUNT(*) INTO v_expiring_soon
  FROM inventory_items
  WHERE user_id = p_user_id
    AND expiration_date IS NOT NULL
    AND expiration_date BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '30 days';

  -- Categories covered
  SELECT COUNT(DISTINCT category) INTO v_categories_covered
  FROM inventory_items
  WHERE user_id = p_user_id AND quantity > 0;

  -- Calculate scores (out of 25 each)
  stock_level := GREATEST(0, 25 - (v_low_stock * 5));
  critical_items := CASE
    WHEN v_critical_count = 0 THEN 15
    ELSE GREATEST(0, 30 - (v_critical_missing * 15))
  END;
  expirations := GREATEST(0, 25 - (v_expired * 10) - (v_expiring_soon * 3));
  completeness := LEAST(20, v_categories_covered * 3);

  overall_score := stock_level + critical_items + expirations + completeness;

  RETURN NEXT;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- -------------------------------------------
-- STORAGE BUCKET FOR KIT IMAGES
-- -------------------------------------------
-- Run this separately in Supabase dashboard or via API:
-- INSERT INTO storage.buckets (id, name, public) VALUES ('kit-images', 'kit-images', true);

-- Storage policies (run after creating bucket):
-- CREATE POLICY "Users can upload own images" ON storage.objects
--   FOR INSERT WITH CHECK (
--     bucket_id = 'kit-images' AND
--     auth.uid()::text = (storage.foldername(name))[1]
--   );

-- CREATE POLICY "Users can view own images" ON storage.objects
--   FOR SELECT USING (
--     bucket_id = 'kit-images' AND
--     auth.uid()::text = (storage.foldername(name))[1]
--   );

-- CREATE POLICY "Public can view kit images" ON storage.objects
--   FOR SELECT USING (bucket_id = 'kit-images');
