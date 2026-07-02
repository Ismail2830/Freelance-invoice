-- Defense-in-depth: once an Invoice has a legal invoiceNumber assigned,
-- that number can never be changed at the database level, regardless of
-- what application code attempts. This protects the DGI-required gapless,
-- non-reusable sequential numbering even against future bugs that bypass
-- the service layer.

CREATE OR REPLACE FUNCTION prevent_invoice_number_mutation()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD."invoiceNumber" IS NOT NULL AND NEW."invoiceNumber" IS DISTINCT FROM OLD."invoiceNumber" THEN
    RAISE EXCEPTION 'invoiceNumber is immutable once assigned (invoice %)', OLD.id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_prevent_invoice_number_mutation
BEFORE UPDATE ON "Invoice"
FOR EACH ROW
EXECUTE FUNCTION prevent_invoice_number_mutation();
