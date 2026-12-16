-- Nothing is shipped for an order with only e-books (no delivery address), so it is never more than paid.
UPDATE customer_order SET status = 'PAID'
WHERE shipping_address_id IS NULL AND status IN ('SHIPPED', 'DELIVERED');
