-- ============================================
-- PraiseEkhator Marketplace — Full Schema
-- Run in Supabase SQL Editor
-- ============================================

-- PRODUCTS (update existing)
CREATE TABLE IF NOT EXISTS products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  compare_price DECIMAL(10,2),
  image_url TEXT,
  images TEXT[] DEFAULT '{}',
  category TEXT DEFAULT 'Uncategorized',
  tags TEXT[] DEFAULT '{}',
  stock INTEGER DEFAULT 0,
  rating_avg DECIMAL(3,2) DEFAULT 0,
  rating_count INTEGER DEFAULT 0,
  seller_id UUID REFERENCES auth.users(id),
  seller_name TEXT,
  featured BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- PROFILES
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

-- ORDERS
CREATE TABLE IF NOT EXISTS orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id),
  seller_id UUID,
  items JSONB NOT NULL DEFAULT '[]',
  subtotal DECIMAL(10,2) DEFAULT 0,
  discount DECIMAL(10,2) DEFAULT 0,
  total DECIMAL(10,2) DEFAULT 0,
  coupon_code TEXT,
  status TEXT DEFAULT 'pending',
  shipping_address JSONB,
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- REVIEWS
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

-- WISHLIST
CREATE TABLE IF NOT EXISTS wishlist (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, product_id)
);

-- COUPONS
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

-- CATEGORIES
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

-- CART (server-side)
CREATE TABLE IF NOT EXISTS cart_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  quantity INTEGER DEFAULT 1,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, product_id)
);

-- ============================================
-- INDEXES
-- ============================================
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_seller ON products(seller_id);
CREATE INDEX IF NOT EXISTS idx_products_price ON products(price);
CREATE INDEX IF NOT EXISTS idx_products_rating ON products(rating_avg);
CREATE INDEX IF NOT EXISTS idx_reviews_product ON reviews(product_id);
CREATE INDEX IF NOT EXISTS idx_reviews_user ON reviews(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_seller ON orders(seller_id);
CREATE INDEX IF NOT EXISTS idx_wishlist_user ON wishlist(user_id);
CREATE INDEX IF NOT EXISTS idx_coupons_code ON coupons(code);

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE wishlist ENABLE ROW LEVEL SECURITY;
ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;

-- Products: public read, seller write
CREATE POLICY "Public read products" ON products FOR SELECT USING (true);
CREATE POLICY "Auth insert products" ON products FOR INSERT WITH CHECK (auth.uid() = seller_id);
CREATE POLICY "Seller update products" ON products FOR UPDATE USING (auth.uid() = seller_id);
CREATE POLICY "Seller delete products" ON products FOR DELETE USING (auth.uid() = seller_id);

-- Profiles: public read, owner write
CREATE POLICY "Public read profiles" ON profiles FOR SELECT USING (true);
CREATE POLICY "User upsert profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "User update profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Orders: user reads own, seller reads own
CREATE POLICY "User read orders" ON orders FOR SELECT USING (auth.uid() = user_id OR auth.uid() = seller_id);
CREATE POLICY "User insert orders" ON orders FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Seller update orders" ON orders FOR UPDATE USING (auth.uid() = seller_id);

-- Reviews: public read, auth write own
CREATE POLICY "Public read reviews" ON reviews FOR SELECT USING (true);
CREATE POLICY "Auth insert reviews" ON reviews FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "User update reviews" ON reviews FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "User delete reviews" ON reviews FOR DELETE USING (auth.uid() = user_id);

-- Wishlist: user owns own
CREATE POLICY "User read wishlist" ON wishlist FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "User insert wishlist" ON wishlist FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "User delete wishlist" ON wishlist FOR DELETE USING (auth.uid() = user_id);

-- Coupons: public read active, seller manage own
CREATE POLICY "Public read coupons" ON coupons FOR SELECT USING (active = true);
CREATE POLICY "Seller insert coupons" ON coupons FOR INSERT WITH CHECK (auth.uid() = seller_id);
CREATE POLICY "Seller update coupons" ON coupons FOR UPDATE USING (auth.uid() = seller_id);

-- Categories: public read, admin write
CREATE POLICY "Public read categories" ON categories FOR SELECT USING (true);

-- Cart: user owns own
CREATE POLICY "User read cart" ON cart_items FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "User insert cart" ON cart_items FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "User update cart" ON cart_items FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "User delete cart" ON cart_items FOR DELETE USING (auth.uid() = user_id);

-- ============================================
-- SEED CATEGORIES
-- ============================================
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

-- ============================================
-- SEED COUPONS
-- ============================================
INSERT INTO coupons (code, description, discount_type, discount_value, min_order, max_uses) VALUES
('WELCOME10', '10% off your first order', 'percentage', 10, 0, 1000),
('SAVE20', '$20 off orders over $100', 'fixed', 20, 100, 500),
('FLASH25', '25% off flash sale', 'percentage', 25, 50, 200)
ON CONFLICT (code) DO NOTHING;
