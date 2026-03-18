-- ═══════════════════════════════
-- PROPERTIES (4 hotel properties)
-- ═══════════════════════════════
CREATE TABLE IF NOT EXISTS properties (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  address text,
  phone text,
  email text,
  logo_url text,
  cover_image_url text,
  description text,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Insert 4 default properties
INSERT INTO properties (name, slug, address, phone, email) VALUES
  ('Simrose Beach Resort', 'simrose-beach', 'Candolim Beach, Goa 403515', '+91 832 000 0001', 'beach@simrose.in'),
  ('Simrose Jungle Villa', 'simrose-jungle', 'Assagao, North Goa 403507', '+91 832 000 0002', 'jungle@simrose.in'),
  ('Simrose Heritage', 'simrose-heritage', 'Fontainhas, Panaji, Goa 403001', '+91 832 000 0003', 'heritage@simrose.in'),
  ('Simrose Riverside', 'simrose-riverside', 'Divar Island, Goa 403403', '+91 832 000 0004', 'riverside@simrose.in')
ON CONFLICT (slug) DO NOTHING;

-- ═══════════════════════════════
-- STAFF ROLES & ACCESS CONTROL
-- ═══════════════════════════════
CREATE TABLE IF NOT EXISTS staff (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  property_id uuid REFERENCES properties(id),
  name text NOT NULL,
  email text,
  phone text,
  role text NOT NULL CHECK (role IN (
    'super_admin',     -- sees ALL properties, can edit everything
    'admin',           -- sees ALL properties, limited edit
    'revenue_manager', -- sees revenue/reports for assigned property
    'property_manager',-- manages their property fully
    'receptionist',    -- front desk for their property only
    'restaurant_manager' -- restaurant operations for their property
  )),
  is_active boolean DEFAULT true,
  avatar_url text,
  last_login timestamptz,
  created_at timestamptz DEFAULT now()
);

-- ═══════════════════════════════
-- ROOMS PER PROPERTY
-- ═══════════════════════════════
CREATE TABLE IF NOT EXISTS rooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid REFERENCES properties(id) ON DELETE CASCADE,
  room_number text NOT NULL,
  room_type text NOT NULL CHECK (room_type IN ('Standard','Deluxe','Suite','Presidential','Villa')),
  floor integer DEFAULT 1,
  max_occupancy integer DEFAULT 2,
  base_price numeric NOT NULL,
  description text,
  amenities text[] DEFAULT '{}',
  photos text[] DEFAULT '{}',
  is_available boolean DEFAULT true,
  is_maintenance boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  UNIQUE(property_id, room_number)
);

-- ═══════════════════════════════
-- BOOKINGS (all channels)
-- ═══════════════════════════════
CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid REFERENCES properties(id),
  room_id uuid REFERENCES rooms(id),
  guest_id uuid REFERENCES auth.users(id),
  
  -- Guest info (for walk-ins who don't have accounts)
  guest_name text NOT NULL,
  guest_email text,
  guest_phone text NOT NULL,
  guest_id_type text,    -- passport, aadhaar, driving_license
  guest_id_number text,
  nationality text DEFAULT 'Indian',
  adults integer DEFAULT 1,
  children integer DEFAULT 0,
  
  -- Booking details
  booking_source text NOT NULL DEFAULT 'website' CHECK (booking_source IN (
    'website',     -- booked via simrose.in
    'ota',         -- Booking.com, MakeMyTrip, Airbnb etc
    'phone',       -- called reception
    'walkin',      -- walked in directly
    'staff'        -- booked by receptionist/manager
  )),
  ota_name text,         -- if source=ota: "Booking.com", "MakeMyTrip" etc
  ota_booking_id text,   -- external booking reference
  
  check_in date NOT NULL,
  check_out date NOT NULL,
  actual_check_in timestamptz,
  actual_check_out timestamptz,
  
  -- Pricing
  room_rate numeric NOT NULL,
  total_nights integer GENERATED ALWAYS AS (check_out - check_in) STORED,
  room_total numeric GENERATED ALWAYS AS (room_rate * (check_out - check_in)) STORED,
  discount_amount numeric DEFAULT 0,
  tax_amount numeric DEFAULT 0,
  food_charges numeric DEFAULT 0,
  other_charges numeric DEFAULT 0,
  grand_total numeric,
  paid_amount numeric DEFAULT 0,
  pending_amount numeric GENERATED ALWAYS AS (
    COALESCE(grand_total, 0) - COALESCE(paid_amount, 0)
  ) STORED,
  
  -- Status
  status text DEFAULT 'confirmed' CHECK (status IN (
    'enquiry','confirmed','checked_in','checked_out','cancelled','no_show'
  )),
  payment_status text DEFAULT 'pending' CHECK (payment_status IN (
    'pending','partial','paid','refunded'
  )),
  payment_mode text CHECK (payment_mode IN (
    'cash','card','upi','bank_transfer','ota_collected','pay_at_checkout'
  )),
  
  -- Staff who created this booking
  created_by uuid REFERENCES staff(id),
  special_requests text,
  internal_notes text,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- ═══════════════════════════════
-- MENU CATEGORIES PER PROPERTY
-- ═══════════════════════════════
CREATE TABLE IF NOT EXISTS menu_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid REFERENCES properties(id),
  name text NOT NULL,
  emoji text DEFAULT '🍽️',
  description text,
  sort_order integer DEFAULT 0,
  is_available boolean DEFAULT true,
  available_from time,  -- e.g. breakfast only 07:00-11:00
  available_until time,
  created_at timestamptz DEFAULT now()
);

-- ═══════════════════════════════
-- MENU ITEMS PER PROPERTY
-- ═══════════════════════════════
CREATE TABLE IF NOT EXISTS menu_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid REFERENCES properties(id),
  category_id uuid REFERENCES menu_categories(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  base_price numeric NOT NULL,
  gst_rate numeric DEFAULT 0.05,
  gst_amount numeric GENERATED ALWAYS AS (base_price * gst_rate) STORED,
  total_price numeric GENERATED ALWAYS AS (base_price + (base_price * gst_rate)) STORED,
  is_veg boolean DEFAULT true,
  is_alcoholic boolean DEFAULT false,
  is_available boolean DEFAULT true,
  tags text[] DEFAULT '{}',
  photo_url text,
  sort_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- ═══════════════════════════════
-- FOOD ORDERS
-- ═══════════════════════════════
CREATE TABLE IF NOT EXISTS food_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid REFERENCES properties(id),
  booking_id uuid REFERENCES bookings(id),
  guest_id uuid REFERENCES auth.users(id),
  
  guest_name text,
  items jsonb NOT NULL DEFAULT '[]',
  -- items format: [{id, name, qty, base_price, gst_rate, gst_amount, total_price, isVeg}]
  
  delivery_location text DEFAULT 'restaurant' CHECK (delivery_location IN (
    'room','restaurant','pool','beach','spa','other'
  )),
  room_number text,
  table_number text,
  location_detail text,
  special_instructions text,
  
  subtotal numeric NOT NULL DEFAULT 0,
  gst_total numeric NOT NULL DEFAULT 0,
  grand_total numeric NOT NULL DEFAULT 0,
  
  payment_mode text DEFAULT 'pay_now' CHECK (payment_mode IN (
    'pay_now','add_to_bill','cash','card','upi'
  )),
  payment_status text DEFAULT 'pending' CHECK (payment_status IN (
    'pending','paid','added_to_bill','cancelled'
  )),
  
  status text DEFAULT 'pending' CHECK (status IN (
    'pending','confirmed','preparing','ready','delivered','cancelled'
  )),
  
  created_by uuid REFERENCES staff(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- ═══════════════════════════════
-- REVENUE TRACKING
-- ═══════════════════════════════
CREATE TABLE IF NOT EXISTS revenue_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid REFERENCES properties(id),
  entry_type text CHECK (entry_type IN (
    'room_booking','food_order','spa','activities','other'
  )),
  reference_id uuid,
  amount numeric NOT NULL,
  payment_mode text,
  payment_status text DEFAULT 'pending',
  guest_name text,
  description text,
  entry_date date DEFAULT CURRENT_DATE,
  created_at timestamptz DEFAULT now()
);

-- ═══════════════════════════════
-- RLS POLICIES
-- ═══════════════════════════════
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff ENABLE ROW LEVEL SECURITY;
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE food_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE revenue_entries ENABLE ROW LEVEL SECURITY;

-- Public can read properties
CREATE POLICY "Public read properties" ON properties FOR SELECT USING (true);

-- Staff can only see their property's data
CREATE POLICY "Staff see own property bookings" ON bookings
  FOR ALL USING (
    property_id IN (
      SELECT property_id FROM staff 
      WHERE user_id = auth.uid() AND is_active = true
    )
    OR EXISTS (
      SELECT 1 FROM staff 
      WHERE user_id = auth.uid() 
      AND role IN ('super_admin','admin') 
      AND is_active = true
    )
  );

-- Same pattern for other tables
CREATE POLICY "Staff see own property rooms" ON rooms FOR ALL USING (
  property_id IN (SELECT property_id FROM staff WHERE user_id = auth.uid() AND is_active = true)
  OR EXISTS (SELECT 1 FROM staff WHERE user_id = auth.uid() AND role IN ('super_admin','admin') AND is_active = true)
);

CREATE POLICY "Staff see own property food orders" ON food_orders FOR ALL USING (
  property_id IN (SELECT property_id FROM staff WHERE user_id = auth.uid() AND is_active = true)
  OR EXISTS (SELECT 1 FROM staff WHERE user_id = auth.uid() AND role IN ('super_admin','admin') AND is_active = true)
);

CREATE POLICY "Public read menu" ON menu_categories FOR SELECT USING (is_available = true);
CREATE POLICY "Public read menu items" ON menu_items FOR SELECT USING (is_available = true);
