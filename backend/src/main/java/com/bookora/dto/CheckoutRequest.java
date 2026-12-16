package com.bookora.dto;

import java.math.BigDecimal;

/**
 * The address is only needed when the order contains printed books. {@code expectedTotal} is the total the customer
 * saw; when prices changed in the meantime the order is not placed.
 */
public record CheckoutRequest(Long addressId, BigDecimal expectedTotal) {
}
