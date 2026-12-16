/*
# Fashion store schema: brands, products, orders, order_items

1. New Tables
- `brands` — fashion brand collaborators shown in the "Our Brands" section.
  - `id` (uuid, primary key), `name` (text), `tagline` (text), `sort_order` (integer), `created_at`
- `products` — items for sale.
  - `id` (uuid, primary key), `name`, `brand` (text), `category` (text: e.g. Men, Women, Accessories),
    `description`, `price` (numeric), `image_url` (text), `sizes` (text array), `in_stock` (boolean), `created_at`
- `orders` — one row per checkout, owned by the signed-in user.
  - `id` (uuid, primary key), `user_id` (uuid, NOT NULL, DEFAULT auth.uid() — owner),
    `total_amount` (numeric), `status` (text, default 'placed'), `payment_status` (text, default 'pending'),
    `shipping_name`, `shipping_phone`, `shipping_email`, `shipping_address` (text), `created_at`
- `order_items` — products within an order, scoped to the parent order's owner.
  - `id` (uuid), `order_id` (fk -> orders, ON DELETE CASCADE), `product_id` (fk -> products),
    `product_name`, `size`, `unit_price`, `quantity`

2. Security
- RLS enabled on all four tables.
- Catalog (brands, products) is intentionally public read: SELECT policies TO anon, authenticated USING (true).
- Orders and order_items are owner-scoped TO authenticated with auth.uid() = user_id (orders) or
  membership through the parent order (order_items). No anon access on order data.
- Grants: SELECT on brands/products for anon+authenticated; authenticated get INSERT + SELECT on orders
  and order_items. service_role gets full CRUD for server-side order management (uuid PKs need no sequence grant).

3. Notes
- order_items has no user_id column; ownership is enforced through order_id -> orders.user_id.
- No transaction control statements used; migration is idempotent via IF NOT EXISTS / DROP POLICY IF EXISTS.
*/

CREATE TABLE IF NOT EXISTS brands (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  tagline text,
  sort_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  brand text,
  category text NOT NULL,
  description text,
  price numeric(10,2) NOT NULL,
  image_url text,
  sizes text[],
  in_stock boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  total_amount numeric(10,2) NOT NULL,
  status text NOT NULL DEFAULT 'placed',
  payment_status text NOT NULL DEFAULT 'pending',
  shipping_name text,
  shipping_phone text,
  shipping_email text,
  shipping_address text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id uuid REFERENCES products(id),
  product_name text NOT NULL,
  size text,
  unit_price numeric(10,2) NOT NULL,
  quantity integer NOT NULL DEFAULT 1
);

ALTER TABLE brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON brands TO anon, authenticated;
GRANT SELECT ON products TO anon, authenticated;
GRANT INSERT, SELECT ON orders TO authenticated;
GRANT INSERT, SELECT ON order_items TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON orders TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON order_items TO service_role;

DROP POLICY IF EXISTS "Public can read brands" ON brands;
CREATE POLICY "Public can read brands" ON brands FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public can read products" ON products;
CREATE POLICY "Public can read products" ON products FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Users can view own orders" ON orders;
CREATE POLICY "Users can view own orders" ON orders FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create own orders" ON orders;
CREATE POLICY "Users can create own orders" ON orders FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can view own order items" ON order_items;
CREATE POLICY "Users can view own order items" ON order_items FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM orders WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid()));

DROP POLICY IF EXISTS "Users can create own order items" ON order_items;
CREATE POLICY "Users can create own order items" ON order_items FOR INSERT TO authenticated
WITH CHECK (EXISTS (SELECT 1 FROM orders WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid()));