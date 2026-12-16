-- The storefront and admin use a server-side PostgreSQL connection.
-- Keep these tables out of Supabase's browser-facing Data API roles.
DO $$
DECLARE
  app_table text;
  api_role text;
BEGIN
  FOREACH app_table IN ARRAY ARRAY[
    'CatalogueCategory', 'StorefrontContent', 'Product', 'ProductPhoto',
    'ProductVariant', 'VariantInventory', 'AdminAccount', 'AdminSession',
    'AdminSetup', 'Enquiry', 'AdminAuditEvent', '_prisma_migrations'
  ] LOOP
    IF to_regclass(format('public.%I', app_table)) IS NULL THEN
      CONTINUE;
    END IF;

    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', app_table);
    EXECUTE format('REVOKE ALL PRIVILEGES ON TABLE public.%I FROM PUBLIC', app_table);

    FOR api_role IN
      SELECT rolname FROM pg_roles WHERE rolname IN ('anon', 'authenticated')
    LOOP
      EXECUTE format('REVOKE ALL PRIVILEGES ON TABLE public.%I FROM %I', app_table, api_role);
    END LOOP;
  END LOOP;
END
$$;
