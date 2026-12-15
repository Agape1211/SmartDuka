ALTER TABLE sales
  ADD COLUMN IF NOT EXISTS subtotal NUMERIC(12,2),
  ADD COLUMN IF NOT EXISTS discount_amount NUMERIC(12,2) NOT NULL DEFAULT 0;

UPDATE sales
SET subtotal = COALESCE(subtotal, total + discount_amount)
WHERE subtotal IS NULL;

ALTER TABLE sales
  ALTER COLUMN subtotal SET NOT NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'sales_discount_amount_check'
  ) THEN
    ALTER TABLE sales
      ADD CONSTRAINT sales_discount_amount_check CHECK (discount_amount >= 0);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'sales_discount_not_greater_than_subtotal'
  ) THEN
    ALTER TABLE sales
      ADD CONSTRAINT sales_discount_not_greater_than_subtotal CHECK (discount_amount <= subtotal);
  END IF;
END $$;
