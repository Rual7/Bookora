-- A reader may review the same book more than once; every review still waits for an administrator's approval.
ALTER TABLE review DROP CONSTRAINT uq_review_user_book;
CREATE INDEX idx_review_user ON review (user_id);
