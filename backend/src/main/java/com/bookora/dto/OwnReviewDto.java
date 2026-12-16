package com.bookora.dto;

/** Whether the signed-in visitor has already reviewed a book, so the page does not offer the form again. */
public record OwnReviewDto(boolean reviewed) {
}
