-- The days that matter about someone beyond their birthday: a wedding
-- anniversary, the day two people got together, the day someone died.
--
-- Re-applied wholesale like the files before it; every statement here stays
-- idempotent.
--
-- One sealed value per person rather than a row per date: once opened it is a
-- JSON array of {"type", "date", "label"}, so the stored row does not even say
-- how many dates are kept. `type` is one of anniversary, romantic, met, death
-- or other; `date` is YYYY-MM-DD, or MM-DD when the year is not known; `label`
-- is the person's own words for it, and names what an `other` date is.
-- Empty is none, which is what every row written before there were dates
-- reads as. The column is text, not jsonb, because ciphertext is not JSON.

ALTER TABLE person ADD COLUMN IF NOT EXISTS dates text NOT NULL DEFAULT '';
