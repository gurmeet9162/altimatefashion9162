/*
# Tighten table grants to least privilege

1. Changes
- Revoke broad INSERT/UPDATE/DELETE grants that platform defaults applied on brands, products,
  orders and order_items from anon and authenticated.
- Catalog tables (brands, products): anon + authenticated keep SELECT only — visitors browse,
  nobody edits the catalog from the app.
- orders / order_items: authenticated keep SELECT + INSERT only (place and view own orders).
  No UPDATE or DELETE for end users, so placed orders cannot be altered or removed from the client.
- service_role keeps full CRUD for server-side order management.

2. Security
- No policy changes; RLS policies from the previous migration remain in force.
- These GRANT statements restate exactly the privileges the app uses, nothing more.
*/

REVOKE INSERT, UPDATE, DELETE ON brands FROM anon, authenticated;
REVOKE INSERT, UPDATE, DELETE ON products FROM anon, authenticated;
REVOKE UPDATE, DELETE ON orders FROM anon, authenticated;
REVOKE UPDATE, DELETE ON order_items FROM anon, authenticated;

GRANT SELECT ON brands TO anon, authenticated;
GRANT SELECT ON products TO anon, authenticated;
GRANT SELECT, INSERT ON orders TO authenticated;
GRANT SELECT, INSERT ON order_items TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON orders TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON order_items TO service_role;