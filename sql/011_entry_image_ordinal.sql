-- The next free place among an entry's pictures, from zero.
--
-- Re-applied wholesale like the files before it; every statement here stays
-- idempotent.
--
-- Holds the entry's row until the caller's transaction ends, so concurrent adds
-- to one entry take their places in turn. The lock and the read are separate
-- statements, and the function VOLATILE, because each then gets its own
-- snapshot: in one statement the read would miss what the wait was for.
-- It does not check whose entry it is; the caller scopes by subject.

CREATE OR REPLACE FUNCTION next_entry_image_ordinal(entry uuid) RETURNS int
LANGUAGE sql VOLATILE AS $$
  SELECT 1 FROM journal_entry WHERE id = entry FOR NO KEY UPDATE;
  SELECT COALESCE(max(ordinal) + 1, 0) FROM journal_entry_image WHERE entry_id = entry;
$$;
