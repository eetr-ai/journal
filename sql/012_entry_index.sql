-- Whether an entry can be found by what it says.
--
-- Re-applied wholesale like the files before it; every statement here stays
-- idempotent.
--
-- `indexed_version` is the version of the entry its chunks were made from, and
-- null until there are any. Anything but the entry's own version means search
-- is behind: never indexed, or still answering from words since replaced. It is
-- a version rather than a flag so that a write is enough to make it wrong, and
-- a run that dies halfway leaves the truth behind it.
--
-- `index_failed_at` is when indexing was last tried and did not work. Neither
-- is sealed: they say nothing about what was written.

DO $$
BEGIN
  -- Only the run that adds the column may fill it in. Entries that have vectors
  -- are taken to be current, because nothing recorded otherwise.
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = current_schema()
      AND table_name = 'journal_entry' AND column_name = 'indexed_version'
  ) THEN
    ALTER TABLE journal_entry ADD COLUMN indexed_version bigint;

    UPDATE journal_entry e SET indexed_version = e.version
    WHERE EXISTS (
      SELECT 1 FROM journal_entry_chunk c
      WHERE c.entry_id = e.id AND c.embedding IS NOT NULL
    );
  END IF;
END
$$;

ALTER TABLE journal_entry ADD COLUMN IF NOT EXISTS index_failed_at timestamptz;

CREATE INDEX IF NOT EXISTS journal_entry_unindexed
  ON journal_entry (oidc_subject) WHERE indexed_version IS DISTINCT FROM version;

-- The entries worth indexing now. One that just failed waits a minute, so that
-- an outage is not hammered and an entry that can never be indexed does not
-- hold up the others.
CREATE OR REPLACE VIEW journal_entry_to_index AS
  SELECT id, oidc_subject, version, title, content, created_at, index_failed_at
  FROM journal_entry
  WHERE indexed_version IS DISTINCT FROM version
    AND (index_failed_at IS NULL OR index_failed_at < now() - interval '1 minute');
