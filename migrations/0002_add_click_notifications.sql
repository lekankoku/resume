ALTER TABLE clicks ADD COLUMN network TEXT;
ALTER TABLE clicks ADD COLUMN notified_at TEXT;
UPDATE clicks SET notified_at = CURRENT_TIMESTAMP;
