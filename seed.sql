-- Run this in Supabase SQL Editor (Dashboard > SQL Editor)

CREATE TABLE IF NOT EXISTS products (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  price DECIMAL(10,2),
  image_url TEXT,
  seller_id UUID REFERENCES auth.users(id),
  seller_name TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id),
  seller_id UUID,
  items JSONB,
  total DECIMAL(10,2),
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT NOW()
);

ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read products" ON products FOR SELECT USING (true);
CREATE POLICY "Authenticated insert products" ON products FOR INSERT WITH CHECK (auth.uid() = seller_id);
CREATE POLICY "Seller update own products" ON products FOR UPDATE USING (auth.uid() = seller_id);
CREATE POLICY "Seller delete own products" ON products FOR DELETE USING (auth.uid() = seller_id);

CREATE POLICY "Users read own orders" ON orders FOR SELECT USING (auth.uid() = user_id OR auth.uid() = seller_id);
CREATE POLICY "Users insert own orders" ON orders FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Seller update orders" ON orders FOR UPDATE USING (auth.uid() = seller_id);

-- Seed products (run after table creation)
INSERT INTO products (name, description, price, image_url, seller_name) VALUES
('Wireless Noise-Canceling Headphones', 'Premium sound quality with active noise cancellation. 30-hour battery life, comfortable over-ear design with memory foam cushions.', 149.99, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop', 'AudioTech'),
('Minimalist Leather Watch', 'Swiss movement, sapphire crystal glass, genuine Italian leather strap. Water resistant to 50m. Timeless elegance.', 299.99, 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=400&h=400&fit=crop', 'LuxeTime'),
('Organic Cotton Hoodie', 'Sustainably sourced 100% organic cotton. Relaxed fit, pre-shrunk, available in 8 earth-tone colors.', 79.99, 'https://images.unsplash.com/photo-1556821840-3a63f7722684?w=400&h=400&fit=crop', 'EcoWear'),
('Smart Fitness Tracker', 'Heart rate monitoring, sleep tracking, built-in GPS, 7-day battery life. Waterproof to 100m.', 199.99, 'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=400&h=400&fit=crop', 'FitGear'),
('Ceramic Pour-Over Coffee Set', 'Handcrafted ceramic dripper with double-wall thermal carafe. Brews up to 4 perfect cups.', 64.99, 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400&h=400&fit=crop', 'BrewCraft'),
('Ultralight Backpacking Tent', '2-person, 3-season tent at only 2.5 lbs. Easy setup, fully waterproof with ventilation system.', 249.99, 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=400&h=400&fit=crop', 'TrailMaster'),
('Mechanical Keyboard', 'Hot-swappable switches, per-key RGB backlighting, aircraft-grade aluminum frame with PBT keycaps.', 129.99, 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=400&h=400&fit=crop', 'KeyForge'),
('Portable Bluetooth Speaker', '360-degree immersive sound, 24-hour playtime, IP67 waterproof. Pair two for stereo sound.', 89.99, 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400&h=400&fit=crop', 'SoundWave'),
('Handmade Soy Candle Set', 'Set of 3: Lavender, Vanilla Bean, Cedarwood. 40-hour burn time each, natural cotton wicks.', 42.99, 'https://images.unsplash.com/photo-1602028915047-37269d1a73f7?w=400&h=400&fit=crop', 'GlowStudio'),
('Professional Camera Bag', 'Water-resistant canvas with padded dividers. Quick-access side pocket fits mirrorless + 3 lenses.', 119.99, 'https://jsq-1-21365602.kv-rc.com/qimg/6e9620f77a4e4f8e9a3b6b0f8e4d2c1a?w=400&h=400&fit=crop', 'GearShield'),
('Stainless Steel Water Bottle', 'Triple-wall vacuum insulated. Cold 24hrs, hot 12hrs. BPA-free, 750ml capacity.', 34.99, 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400&h=400&fit=crop', 'HydroLife'),
('Wireless Charging Pad', 'Fast 15W Qi-compatible charging, ultra-slim design with anti-slip surface and LED indicator.', 29.99, 'https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=400&h=400&fit=crop', 'ChargeTech');
