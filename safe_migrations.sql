-- Safe version: skips anything that already exists

-- Orders columns (run first)
ALTER TABLE orders ADD COLUMN IF NOT EXISTS items JSONB DEFAULT '[]';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS subtotal DECIMAL(10,2) DEFAULT 0;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS total DECIMAL(10,2) DEFAULT 0;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS discount DECIMAL(10,2) DEFAULT 0;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS coupon_code TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipping_address JSONB;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS notes TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'pending';
ALTER TABLE orders ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT NOW();

-- Products columns
ALTER TABLE products ADD COLUMN IF NOT EXISTS compare_price DECIMAL(10,2);
ALTER TABLE products ADD COLUMN IF NOT EXISTS images TEXT[] DEFAULT '{}';
ALTER TABLE products ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'Electronics';
ALTER TABLE products ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT '{}';
ALTER TABLE products ADD COLUMN IF NOT EXISTS stock INTEGER DEFAULT 10;
ALTER TABLE products ADD COLUMN IF NOT EXISTS rating_avg DECIMAL(3,2) DEFAULT 0;
ALTER TABLE products ADD COLUMN IF NOT EXISTS rating_count INTEGER DEFAULT 0;
ALTER TABLE products ADD COLUMN IF NOT EXISTS featured BOOLEAN DEFAULT false;
ALTER TABLE products ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT NOW();

-- Tables (safe create)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  full_name TEXT,
  avatar_url TEXT,
  bio TEXT,
  location TEXT,
  phone TEXT,
  is_seller BOOLEAN DEFAULT false,
  seller_rating DECIMAL(3,2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS reviews (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id),
  user_name TEXT,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  title TEXT,
  comment TEXT,
  helpful_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS wishlist (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, product_id)
);

CREATE TABLE IF NOT EXISTS coupons (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  description TEXT,
  discount_type TEXT NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
  discount_value DECIMAL(10,2) NOT NULL,
  min_order DECIMAL(10,2) DEFAULT 0,
  max_uses INTEGER,
  used_count INTEGER DEFAULT 0,
  seller_id UUID REFERENCES auth.users(id),
  active BOOLEAN DEFAULT true,
  expires_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  icon TEXT,
  description TEXT,
  parent_id UUID REFERENCES categories(id),
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cart_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  quantity INTEGER DEFAULT 1,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, product_id)
);

-- RLS (safe enable)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE wishlist ENABLE ROW LEVEL SECURITY;
ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;

-- Drop and recreate policies safely
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public read profiles' AND tablename = 'profiles') THEN
    DROP POLICY "Public read profiles" ON profiles;
  END IF;
END $$;
CREATE POLICY "Public read profiles" ON profiles FOR SELECT USING (true);

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'User upsert profile' AND tablename = 'profiles') THEN
    DROP POLICY "User upsert profile" ON profiles;
  END IF;
END $$;
CREATE POLICY "User upsert profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'User update profile' AND tablename = 'profiles') THEN
    DROP POLICY "User update profile" ON profiles;
  END IF;
END $$;
CREATE POLICY "User update profile" ON profiles FOR UPDATE USING (auth.uid() = id);

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public read reviews' AND tablename = 'reviews') THEN
    DROP POLICY "Public read reviews" ON reviews;
  END IF;
END $$;
CREATE POLICY "Public read reviews" ON reviews FOR SELECT USING (true);

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Auth insert reviews' AND tablename = 'reviews') THEN
    DROP POLICY "Auth insert reviews" ON reviews;
  END IF;
END $$;
CREATE POLICY "Auth insert reviews" ON reviews FOR INSERT WITH CHECK (auth.uid() = user_id);

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'User update reviews' AND tablename = 'reviews') THEN
    DROP POLICY "User update reviews" ON reviews;
  END IF;
END $$;
CREATE POLICY "User update reviews" ON reviews FOR UPDATE USING (auth.uid() = user_id);

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'User delete reviews' AND tablename = 'reviews') THEN
    DROP POLICY "User delete reviews" ON reviews;
  END IF;
END $$;
CREATE POLICY "User delete reviews" ON reviews FOR DELETE USING (auth.uid() = user_id);

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'User read wishlist' AND tablename = 'wishlist') THEN
    DROP POLICY "User read wishlist" ON wishlist;
  END IF;
END $$;
CREATE POLICY "User read wishlist" ON wishlist FOR SELECT USING (auth.uid() = user_id);

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'User insert wishlist' AND tablename = 'wishlist') THEN
    DROP POLICY "User insert wishlist" ON wishlist;
  END IF;
END $$;
CREATE POLICY "User insert wishlist" ON wishlist FOR INSERT WITH CHECK (auth.uid() = user_id);

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'User delete wishlist' AND tablename = 'wishlist') THEN
    DROP POLICY "User delete wishlist" ON wishlist;
  END IF;
END $$;
CREATE POLICY "User delete wishlist" ON wishlist FOR DELETE USING (auth.uid() = user_id);

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public read coupons' AND tablename = 'coupons') THEN
    DROP POLICY "Public read coupons" ON coupons;
  END IF;
END $$;
CREATE POLICY "Public read coupons" ON coupons FOR SELECT USING (active = true);

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Seller insert coupons' AND tablename = 'coupons') THEN
    DROP POLICY "Seller insert coupons" ON coupons;
  END IF;
END $$;
CREATE POLICY "Seller insert coupons" ON coupons FOR INSERT WITH CHECK (auth.uid() = seller_id);

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Seller update coupons' AND tablename = 'coupons') THEN
    DROP POLICY "Seller update coupons" ON coupons;
  END IF;
END $$;
CREATE POLICY "Seller update coupons" ON coupons FOR UPDATE USING (auth.uid() = seller_id);

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Public read categories' AND tablename = 'categories') THEN
    DROP POLICY "Public read categories" ON categories;
  END IF;
END $$;
CREATE POLICY "Public read categories" ON categories FOR SELECT USING (true);

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'User read cart' AND tablename = 'cart_items') THEN
    DROP POLICY "User read cart" ON cart_items;
  END IF;
END $$;
CREATE POLICY "User read cart" ON cart_items FOR SELECT USING (auth.uid() = user_id);

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'User insert cart' AND tablename = 'cart_items') THEN
    DROP POLICY "User insert cart" ON cart_items;
  END IF;
END $$;
CREATE POLICY "User insert cart" ON cart_items FOR INSERT WITH CHECK (auth.uid() = user_id);

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'User update cart' AND tablename = 'cart_items') THEN
    DROP POLICY "User update cart" ON cart_items;
  END IF;
END $$;
CREATE POLICY "User update cart" ON cart_items FOR UPDATE USING (auth.uid() = user_id);

DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'User delete cart' AND tablename = 'cart_items') THEN
    DROP POLICY "User delete cart" ON cart_items;
  END IF;
END $$;
CREATE POLICY "User delete cart" ON cart_items FOR DELETE USING (auth.uid() = user_id);

-- Seed categories
INSERT INTO categories (name, slug, icon, sort_order) VALUES
('Electronics', 'electronics', 'Laptop', 1),
('Audio', 'audio', 'Headphones', 2),
('Fashion', 'fashion', 'Shirt', 3),
('Home & Kitchen', 'home-kitchen', 'Home', 4),
('Sports & Outdoors', 'sports-outdoors', 'Dumbbell', 5),
('Books', 'books', 'BookOpen', 6),
('Beauty', 'beauty', 'Sparkles', 7),
('Toys & Games', 'toys-games', 'Gamepad2', 8),
('Automotive', 'automotive', 'Car', 9),
('Pet Supplies', 'pet-supplies', 'PawPrint', 10)
ON CONFLICT (name) DO NOTHING;

-- Seed coupons
INSERT INTO coupons (code, description, discount_type, discount_value, min_order, max_uses) VALUES
('WELCOME10', '10% off your first order', 'percentage', 10, 0, 1000),
('SAVE20', '$20 off orders over $100', 'fixed', 20, 100, 500),
('FLASH25', '25% off flash sale', 'percentage', 25, 50, 200)
ON CONFLICT (code) DO NOTHING;

-- Categorize existing products
UPDATE products SET category = 'Audio' WHERE name ILIKE '%headphone%' OR name ILIKE '%speaker%' OR name ILIKE '%sound%';
UPDATE products SET category = 'Fashion' WHERE name ILIKE '%watch%' OR name ILIKE '%hoodie%';
UPDATE products SET category = 'Electronics' WHERE name ILIKE '%keyboard%' OR name ILIKE '%charging%' OR name ILIKE '%tracker%';
UPDATE products SET category = 'Home & Kitchen' WHERE name ILIKE '%coffee%' OR name ILIKE '%candle%';
UPDATE products SET category = 'Sports & Outdoors' WHERE name ILIKE '%tent%' OR name ILIKE '%water bottle%';
UPDATE products SET category = 'Beauty' WHERE name ILIKE '%camera bag%';
