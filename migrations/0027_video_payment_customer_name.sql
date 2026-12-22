-- Store the checkout name so the verified Cashfree return can render the payment receipt.
ALTER TABLE payment_orders ADD COLUMN customer_name TEXT;
