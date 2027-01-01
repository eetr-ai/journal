-- Fixture rows for the flow suites. Applied by `task test` before dolphin runs,
-- against the same database sql/ built.
--
-- Idempotent, and confined to subjects prefixed `dolphin-`, so it never collides
-- with a real profile in a developer's local database.

INSERT INTO user_profile (oidc_subject, email, name, config)
VALUES
  ('dolphin-seeded',       'seeded@example.com',  'Seeded Profile', '{"theme": "dark", "language": "es"}'::jsonb),
  ('dolphin-vault-read',   'vault-r@example.com', 'Vault Read',     '{}'::jsonb),
  ('dolphin-vault-write',  'vault-w@example.com', 'Vault Write',    '{}'::jsonb),
  ('dolphin-vault-keys',   'vault-k@example.com', 'Vault Keys',     '{}'::jsonb),
  ('dolphin-vault-absent', 'vault-a@example.com', 'Vault Absent',   '{}'::jsonb)
ON CONFLICT (oidc_subject) DO UPDATE SET
  email = EXCLUDED.email,
  name = EXCLUDED.name,
  config = EXCLUDED.config;

-- Facts: `dolphin-facts` is written by its suite, and `dolphin-facts-kept`
-- holds a seal the profile PUT must leave standing — a real one under the
-- suites' throwaway key, {"birthday": "1970-01-01"}, so it opens. Reset every run.
INSERT INTO user_profile (oidc_subject, email, name, config, facts)
VALUES
  ('dolphin-facts',      'facts@example.com',      'Facts',      '{}'::jsonb, ''),
  ('dolphin-facts-kept', 'facts-kept@example.com', 'Facts Kept', '{}'::jsonb,
   'enc1:lEaaBtS+f+iP5zDk3Q81Pj7iNQkbqbG4zKRb8p0Ffxny9tqN5ZxdehyK8zPkhrBxiA5YHtU=')
ON CONFLICT (oidc_subject) DO UPDATE SET
  email = EXCLUDED.email,
  name = EXCLUDED.name,
  config = EXCLUDED.config,
  facts = EXCLUDED.facts;

-- Vaults to read back. The values are not real key material; nothing in this
-- table ever is anything but opaque bytes to the server.
--
-- `dolphin-vault-read` is only ever read, and `dolphin-vault-keys` is only ever
-- written: the suites run concurrently, so one suite's writes must never be in
-- another's reads.
INSERT INTO user_vault (
  oidc_subject, kdf, kdf_salt, kdf_memory_kib, kdf_iterations, kdf_parallelism,
  verifier, wrapped_key
)
VALUES
  ('dolphin-vault-read', 'argon2id', 'c2VlZGVkLXNhbHQ=', 65536, 3, 1, 'c2VlZGVkLXZlcmlmaWVy', 'c2VlZGVkLXdyYXA='),
  ('dolphin-vault-keys', 'argon2id', 'a2V5cy1zYWx0', 65536, 3, 1, 'a2V5cy12ZXJpZmllcg==', 'a2V5cy13cmFw')
ON CONFLICT (oidc_subject) DO UPDATE SET
  kdf_salt = EXCLUDED.kdf_salt,
  verifier = EXCLUDED.verifier,
  wrapped_key = EXCLUDED.wrapped_key;

-- The fixture is the whole truth about these subjects, not an addition to it: a
-- case that enrols a passkey would otherwise leave it behind for the next run,
-- and a suite that counts them would fail on the second run and pass on the
-- first.
DELETE FROM user_vault_passkey
WHERE oidc_subject LIKE 'dolphin-%' AND credential_id <> 'dolphin-credential';

INSERT INTO user_vault_passkey (oidc_subject, credential_id, prf_salt, wrapped_key, label)
VALUES
  ('dolphin-vault-read', 'dolphin-credential', 'cHJmLXNhbHQ=', 'cGFzc2tleS13cmFw', 'Seeded Laptop'),
  ('dolphin-vault-keys', 'dolphin-credential', 'cHJmLXNhbHQ=', 'cGFzc2tleS13cmFw', 'Seeded Laptop')
ON CONFLICT (oidc_subject, credential_id) DO UPDATE SET
  prf_salt = EXCLUDED.prf_salt,
  wrapped_key = EXCLUDED.wrapped_key,
  label = EXCLUDED.label;

-- Conversations, for the read-side suites. The agent writes these through the
-- platform sidecar; the flows only read them back, so a fixture is enough.
--
-- Like the passkeys above, the fixture is the whole truth about these subjects:
-- a case that deletes a conversation would otherwise leave the next run with
-- nothing to delete.
DELETE FROM agent_thread WHERE oidc_subject LIKE 'dolphin-%';

INSERT INTO agent_thread (agent_id, thread_key, oidc_subject, title, turn_count, last_activity_at)
VALUES
  ('journal', 'dolphin-chat-read',   'dolphin-chats', 'The release slipped again', 2, now()),
  ('journal', 'dolphin-chat-older',  'dolphin-chats', 'Reading list for the winter', 0, now() - interval '1 day'),
  ('journal', 'dolphin-chat-delete', 'dolphin-chats-delete', 'One to forget', 1, now()),
  ('journal', 'dolphin-chat-other',  'dolphin-chats-other', 'Somebody else entirely', 1, now());

INSERT INTO agent_turn (agent_id, thread_key, seq, role, content)
VALUES
  ('journal', 'dolphin-chat-read',   1, 'user',      'It slipped again.'),
  ('journal', 'dolphin-chat-read',   2, 'assistant', 'That is the second time this month.'),
  ('journal', 'dolphin-chat-delete', 1, 'user',      'Forget this one.'),
  ('journal', 'dolphin-chat-other',  1, 'user',      'Not yours to read.');

-- Journal entries, for the entries suites. Written by the agent's tools in
-- life; a fixture is enough for everything that only reads them.
--
-- The titles and contents are really sealed, under the throwaway key the suites
-- pass as `dataKey` — so a case that reads one back is exercising the opening
-- and not a string that happens to look like ciphertext. That key is fixture
-- material and decrypts nothing else: ZG9scGhpbi1lbnRyaWVzLWZpeHR1cmUta2V5LTMyYiE=
--
-- Dates are absolute rather than relative to now(), and the suites pass the same
-- absolute day as `today`, so "a year ago" means the same thing on every run.
--
-- The fixture is the whole truth about these subjects: the write cases upsert,
-- and a row left behind would make the second run of a suite differ from the
-- first.
INSERT INTO user_profile (oidc_subject, email, name, config)
VALUES
  ('dolphin-entries',       'entries@example.com',   'Entries Read',  '{}'::jsonb),
  ('dolphin-entries-write', 'entries-w@example.com', 'Entries Write', '{}'::jsonb),
  ('dolphin-entries-other', 'entries-o@example.com', 'Entries Other', '{}'::jsonb),
  ('dolphin-entries-delete', 'entries-d@example.com', 'Entries Delete', '{}'::jsonb),
  ('dolphin-entries-create', 'entries-n@example.com', 'Entries Create', '{}'::jsonb),
  ('dolphin-archive',       'archive@example.com',   'Archive',       '{}'::jsonb),
  ('dolphin-kept',          'kept@example.com',      'Kept',          '{}'::jsonb),
  ('dolphin-kept-none',     'kept-n@example.com',    'Kept None',     '{}'::jsonb)
ON CONFLICT (oidc_subject) DO UPDATE SET
  email = EXCLUDED.email,
  name = EXCLUDED.name;

DELETE FROM journal_entry WHERE oidc_subject LIKE 'dolphin-%';

INSERT INTO journal_entry (id, oidc_subject, thread_key, entry_date, title, content)
VALUES
  (UUID 'aaaaaaaa-0000-4000-8000-000000000001', 'dolphin-entries', 'dolphin-entry-a', DATE '2026-09-15',
   'enc1:z5hBzLJnKYan2OdNqQisetEsG8NyiUyIVhlj0mVWKWGfNEU09jCUYfO5maXhp6Mt',
   'enc1:yBNj2Eq7hcwv69yW+Ftq/xrJGrOqYzq+5t9Njg+WJJs++amK6JQxFCORMCPbpHlhOpVzzXETuJfB8gvIiHc='),
  (UUID 'aaaaaaaa-0000-4000-8000-000000000002', 'dolphin-entries', 'dolphin-entry-b', DATE '2026-09-14',
   'enc1:vhpAVIEeWQNQq9kApZttZ6955aeK5npErRdCDTc2dlZTLAfTtEyuQDpeT1S0dw==',
   'enc1:gvO7DE5ihpEA2JSqHk/isNTzWQTQwwmsjbOi0h2mZDv9k1ioO1Yz5hyK8pfo8T6yZfU0yjarWDpmwKXCTCb5RNrEaKbLeFez'),
  (UUID 'aaaaaaaa-0000-4000-8000-000000000003', 'dolphin-entries', 'dolphin-entry-c', DATE '2026-09-10',
   'enc1:dWtTkFFX/gqp4Hr9zPWIwzssI+h9WeWMAYiDdla9kHCsVFVZ9sh40HEjH8JTJS0Tl5k=',
   'enc1:m3zfrRqu6iZimhP5ymutmG57boMfxXlSbMzn/iGjXlUx654GBYwy4O/7DopBE+1Lg8w9pg=='),
  (UUID 'aaaaaaaa-0000-4000-8000-000000000004', 'dolphin-entries', 'dolphin-entry-d', DATE '2025-09-12',
   'enc1:cjuSjEvmOzaADWLZYVS6dGR+7+LUVnaAm2HAVLnkId/TOi4j5zewEwrbAg==',
   'enc1:TsiNJBtDCkbkHL9ubcmz6haVAccjhHtNnLOx/qiM7CTYg2i5ExqHkSiJfkUw3VBE7bA2lTsw/G1cdw=='),
  (UUID 'aaaaaaaa-0000-4000-8000-000000000005', 'dolphin-entries', 'dolphin-entry-e', DATE '2026-03-20',
   'enc1:RzDGM+n8Z9lK6ycdq671+TN/dCD5svDo/NBFejo2osahdhCacdiQ0XJljw==',
   'enc1:1b3wGG7Y95sGRoagJjejXbw0Ka2ub5IvbVZMVFOguGlEmNqR97xoGWEzzskfNNXb5xaCmhMFT2DgU70CnSazaIs+cw=='),
  (UUID 'cccccccc-0000-4000-8000-000000000001', 'dolphin-entries-write', 'dolphin-write-once', DATE '2026-09-15',
   'enc1:AHFQqW1YtRXJVZr6z6Hv7WbxBcPPuje57RGd/82w1yYzcXPslF5FSFEE',
   'enc1:FG6N152Xxxow4lIe7AWooA0Akbvwr1zt79QH93E/8pBby7u+NsYrcNro/4rUpVflTg=='),
  -- Three chunks already, so the suite's one embedded write has a tail to trim.
  (UUID 'cccccccc-0000-4000-8000-000000000003', 'dolphin-entries-write', 'dolphin-write-embedded', DATE '2026-09-15',
   'enc1:O5/5ZaL3W736KRS0ZHGo9eHxjJtagXqu7V5wreWVfCYK+0oDN2I/z7uWNrFpB+5pycQ=',
   'enc1:xrX0xYIu8pYasJIIX9Lu2+jMljbC4QxUe6h7aN7xPdwd+ey7gS7cMVC/8AXQJA=='),
  -- Started by the reader rather than by a conversation, so thread_key is
  -- empty: the write suite addresses it the way the browser does, by id.
  (UUID 'cccccccc-0000-4000-8000-000000000002', 'dolphin-entries-write', '', DATE '2026-09-15',
   'enc1:6QATtVDq+9llXNOyUiumSSpGxYaPM+mmCV2gLtfPt1vYH3QLGJz0796NWFWZ8wogew==',
   'enc1:nttfj/CLX4oyoqtjj1b29iNa6b5Aqf2bDXu0h6kaNVY8bDM46XmWCHreH+LoBOQLrRfIBX12pedqTa70'),
  (UUID 'bbbbbbbb-0000-4000-8000-000000000001', 'dolphin-entries-other', 'dolphin-entry-x', DATE '2026-09-15',
   'enc1:t34nYLl8H7w3WVHbHcZcfldVPDUP8zVlXbEQC1CsNEWBFd3qVdzHdxkfI1jN',
   'enc1:3MNTiWhviwM9r193UiUAtDZ5eGVALs+hIasNC9leDv9lkYmd6diSCk4Fznvh5NJMxcwV'),
  -- Thrown away by its suite, and put back by the next run of this file. It
  -- carries a chunk so the delete has something to cascade to: a foreign key
  -- that stopped cascading would fail the statement rather than pass quietly.
  (UUID 'dddddddd-0000-4000-8000-000000000001', 'dolphin-entries-delete', '', DATE '2026-09-15',
   'enc1:pE/ePAhzHA/rFRGCykddcSgtm8kktxiqqSMme+l6vLFM9gSIoKEwFuDjkmKY',
   'enc1:ewCmPL+uIM1trx6uI80JuPcmosUMVBACFTl97PSLNNUld3cHAOh4g85e0egXXwA=');

-- The archive's pages: three rows on one day, two of them written in the same
-- instant, so a page boundary has to fall inside a day and break a tie on id.
INSERT INTO journal_entry (id, oidc_subject, thread_key, entry_date, title, content, created_at)
VALUES
  (UUID 'a1a1a1a1-0000-4000-8000-000000000001', 'dolphin-archive', '', DATE '2026-10-03',
   'enc1:YXJjaGl2ZS10aXRsZS0x', 'enc1:YXJjaGl2ZS1jb250ZW50LTE=', TIMESTAMPTZ '2026-10-03 10:00:00.123456+00'),
  (UUID 'a1a1a1a1-0000-4000-8000-000000000002', 'dolphin-archive', '', DATE '2026-10-02',
   'enc1:YXJjaGl2ZS10aXRsZS0y', 'enc1:YXJjaGl2ZS1jb250ZW50LTI=', TIMESTAMPTZ '2026-10-02 09:00:00+00'),
  (UUID 'a1a1a1a1-0000-4000-8000-000000000003', 'dolphin-archive', '', DATE '2026-10-02',
   'enc1:YXJjaGl2ZS10aXRsZS0z', 'enc1:YXJjaGl2ZS1jb250ZW50LTM=', TIMESTAMPTZ '2026-10-02 12:00:00.000001+00'),
  (UUID 'a1a1a1a1-0000-4000-8000-000000000004', 'dolphin-archive', '', DATE '2026-10-02',
   'enc1:YXJjaGl2ZS10aXRsZS00', 'enc1:YXJjaGl2ZS1jb250ZW50LTQ=', TIMESTAMPTZ '2026-10-02 12:00:00.000001+00'),
  (UUID 'a1a1a1a1-0000-4000-8000-000000000005', 'dolphin-archive', '', DATE '2026-09-30',
   'enc1:YXJjaGl2ZS10aXRsZS01', 'enc1:YXJjaGl2ZS1jb250ZW50LTU=', TIMESTAMPTZ '2026-09-30 08:00:00+00');

-- What a journal keeps: two cards on one day, a day with none, a constellation
-- and a card-shaped sentence that are not quotes, and an older quote. Written
-- in the clear, which the flow reads as it is; one more row is sealed under a
-- key nobody has, and has to be set aside without losing the rest.
INSERT INTO journal_entry (id, oidc_subject, thread_key, entry_date, title, content, created_at)
VALUES
  (UUID 'a2a2a2a2-0000-4000-8000-000000000001', 'dolphin-kept', '', DATE '2026-11-02', 'Walk',
   E'Walked.\n\n:::quote{by="Mary Oliver" source="The Summer Day"}\nTell me, what is it you plan to do\n:::\n\nThen home.\n\n:::lyrics{title="Here Comes the Sun" by="The Beatles"}\nLittle darling\nIt''s been a long cold lonely winter\n:::\n',
   TIMESTAMPTZ '2026-11-02 10:00:00+00'),
  (UUID 'a2a2a2a2-0000-4000-8000-000000000002', 'dolphin-kept', '', DATE '2026-10-01', 'Quiet',
   E'Nothing kept. Someone said :::quote{by="x"} in passing.\n\n:::constellation{title="Us"}\nme -- Ana (5)\n:::',
   TIMESTAMPTZ '2026-10-01 10:00:00+00'),
  (UUID 'a2a2a2a2-0000-4000-8000-000000000003', 'dolphin-kept', '', DATE '2026-09-01', 'Worry',
   E':::quote{by="Seneca"}\nWe suffer more often in imagination than in reality.\n:::',
   TIMESTAMPTZ '2026-09-01 10:00:00+00'),
  (UUID 'a2a2a2a2-0000-4000-8000-000000000005', 'dolphin-kept', '', DATE '2026-10-15', 'enc1:x',
   'enc1:bm90LXNlYWxlZC11bmRlci10aGlzLWtleQ==', TIMESTAMPTZ '2026-10-15 10:00:00+00'),
  (UUID 'a2a2a2a2-0000-4000-8000-000000000004', 'dolphin-kept-none', '', DATE '2026-09-01', 'Plain',
   'Just words today.', TIMESTAMPTZ '2026-09-01 10:00:00+00');

-- One row per versioned write case. Cases run concurrently, and a write that
-- lands moves the version, so no two cases may share a row they expect to win.
-- The seals are never opened: a write replaces them without reading them.
INSERT INTO journal_entry (id, oidc_subject, thread_key, entry_date, title, content, version)
VALUES
  (UUID 'cccccccc-0000-4000-8000-000000000004', 'dolphin-entries-write', 'dolphin-write-twice', DATE '2026-09-15', 'enc1:x', 'enc1:x', 1),
  (UUID 'cccccccc-0000-4000-8000-000000000005', 'dolphin-entries-write', 'dolphin-write-stale', DATE '2026-09-15', 'enc1:x', 'enc1:x', 3),
  (UUID 'cccccccc-0000-4000-8000-000000000006', 'dolphin-entries-write', 'dolphin-write-current', DATE '2026-09-15', 'enc1:x', 'enc1:x', 3),
  (UUID 'cccccccc-0000-4000-8000-000000000007', 'dolphin-entries-write', 'dolphin-write-unread', DATE '2026-09-15', 'enc1:x', 'enc1:x', 1),
  (UUID 'cccccccc-0000-4000-8000-000000000008', 'dolphin-entries-write', '', DATE '2026-09-15', 'enc1:x', 'enc1:x', 2);

-- Saved by hand, from the browser. `dolphin-entries-save` owns these, one row
-- per case that expects to land.
INSERT INTO user_profile (oidc_subject, email, name, config)
VALUES ('dolphin-entries-save', 'entries-s@example.com', 'Entries Save', '{}'::jsonb)
ON CONFLICT (oidc_subject) DO UPDATE SET email = EXCLUDED.email, name = EXCLUDED.name;

INSERT INTO journal_entry (id, oidc_subject, thread_key, entry_date, title, content, version)
VALUES
  (UUID 'c5c5c5c5-0000-4000-8000-000000000001', 'dolphin-entries-save', '', DATE '2026-09-15', 'enc1:x', 'enc1:x', 2),
  (UUID 'c5c5c5c5-0000-4000-8000-000000000002', 'dolphin-entries-save', '', DATE '2026-09-15', 'enc1:x', 'enc1:x', 2);

-- Already wearing an icon, for the cases that keep it and the ones that take it
-- away. Never opened: a save that keeps it hands back the same seal.
INSERT INTO journal_entry (id, oidc_subject, thread_key, entry_date, title, content, icon, version)
VALUES
  (UUID 'c5c5c5c5-0000-4000-8000-000000000003', 'dolphin-entries-save', '', DATE '2026-09-15', 'enc1:x', 'enc1:x', 'enc1:kept', 2),
  (UUID 'c5c5c5c5-0000-4000-8000-000000000004', 'dolphin-entries-save', '', DATE '2026-09-15', 'enc1:x', 'enc1:x', 'enc1:kept', 2);

-- Chunks, for the suites that rank by meaning.
--
-- `dolphin-entries-chunks` owns this fixture and nothing else writes there, so
-- the ranking below is the same on every run.
--
-- The vectors are built rather than written out. A 1024-dimension literal is a
-- wall nobody reads, and what these cases turn on is the angle between two of
-- them: everything here is either exactly on an axis or at a stated angle to
-- one, so the distances are arithmetic instead of accident.
CREATE OR REPLACE FUNCTION dolphin_vector(weights jsonb) RETURNS vector
LANGUAGE sql IMMUTABLE AS $$
  SELECT ('[' || string_agg(COALESCE(weights ->> i::text, '0'), ',' ORDER BY i) || ']')::vector
  FROM generate_series(0, 1023) AS i;
$$;

INSERT INTO user_profile (oidc_subject, email, name, config)
VALUES ('dolphin-entries-chunks', 'entries-c@example.com', 'Entries Chunks', '{}'::jsonb)
ON CONFLICT (oidc_subject) DO UPDATE SET email = EXCLUDED.email, name = EXCLUDED.name;

-- Chunks cascade, so the entries going takes them with it.
DELETE FROM journal_entry WHERE oidc_subject = 'dolphin-entries-chunks';

INSERT INTO journal_entry (id, oidc_subject, thread_key, entry_date, title, content)
VALUES
  -- A day with three parts to it. Only the middle one is what the question is
  -- about, which is the whole point: averaged with the other two it would lose
  -- to the quiet day below.
  (UUID 'aaaaaaaa-0000-4000-8000-000000000011', 'dolphin-entries-chunks', '', DATE '2026-01-07',
   'enc1:Zk6HUOZzSqfGKgPBuDA/ROURG34P7O7/y1Go7OvEp7uha094EXPTcCbykFvtu3M=',
   'enc1:rIaXip7T+0Q3t5lwCPDjbJP5IU9ZYtKa0gD8/dPWvylw+ZL7pG2Q+0U3cDX56IPLowWvQOEZ9lSsf4aAjkRABwJmuiq9Y31ihrNcJREh2bGdR+gc25Prh/15NMZh2kSb0RUYBiOT4wwIuXxDEeupRBZfXpwSvUXL8wNdJ9Yjbary78PMsCGAFI/QpVrjS1xiPv5wQ+8='),
  -- One part, middling-close to the question. It beats the day above on any
  -- rule that reads all of an entry's chunks at once, and loses on the one that
  -- takes its best.
  (UUID 'aaaaaaaa-0000-4000-8000-000000000012', 'dolphin-entries-chunks', '', DATE '2026-01-06',
   'enc1:VsTmMrgQ/hm2XBEFXBwy3MEQGR58jEz42WJBtw63SiYTg5BBnLGjag==',
   'enc1:kIBo07ZT5GB+L+rrMYSk3VeKTYGpqe2FjV5/fYQOinExXvtAJR5aYtUs');

-- The question these are ranked against is the first axis. So: chunk 1 of the
-- three-part day sits exactly on it (distance 0), its neighbours sit at right
-- angles to it (distance 1), and the quiet day sits at sixty degrees — √3 is
-- what puts it there — for a distance of one half.
INSERT INTO journal_entry_chunk (entry_id, ordinal, content, embedding, embedded_at)
VALUES
  (UUID 'aaaaaaaa-0000-4000-8000-000000000011', 0,
   'enc1:yHKlCUhLkE1skb7nchmTlsZglE5E6DXgGod5rCo6DhpYHaSfvt7/XsBqARu2lP0WJveIFE8PVT5kprA=',
   dolphin_vector('{"5": 1}'), now()),
  (UUID 'aaaaaaaa-0000-4000-8000-000000000011', 1,
   'enc1:syMlA/iicjzTGFroKuBwDkLqtCxXgf678r3mjAvI2NR+rv1E3buAFi5Ygsto2dLEawUhpj4J6ebHrmVCsGMXhTmw00srsN4W',
   dolphin_vector('{"0": 1}'), now()),
  (UUID 'aaaaaaaa-0000-4000-8000-000000000011', 2,
   'enc1:UGtsLxa3JSY8CD//tFagDqmEy6xNgmzjT+BYKi2Mj3780w5ATCPPS9Spta07ev1ynHv2iAXMPWdWrPTroICpF2f0DYEIAQ==',
   dolphin_vector('{"6": 1}'), now()),
  (UUID 'aaaaaaaa-0000-4000-8000-000000000012', 0,
   'enc1:TWypegYrKhJglW3vNeC9VbhVrFaYsioHyCefkEe132mAeftBOjneTyi+',
   dolphin_vector('{"0": 1, "1": 1.7320508}'), now()),
  -- The tail the write suite trims back to one.
  (UUID 'cccccccc-0000-4000-8000-000000000003', 0,
   'enc1:tqg4ceI2l2tAsEzOJwcyWx7Br6+CpEa3ZduhaYZ1plo=', dolphin_vector('{"2": 1}'), now()),
  (UUID 'cccccccc-0000-4000-8000-000000000003', 1,
   'enc1:cfNwgcp0ly8m3SFy8UDbQnw+yXoVr3G1bSAw2z+393A=', dolphin_vector('{"3": 1}'), now()),
  (UUID 'cccccccc-0000-4000-8000-000000000003', 2,
   'enc1:Rke+goCimSRn+f0YcCuSJ+Xphkmk7UyxX7QXChlnYKyYZw==', dolphin_vector('{"4": 1}'), now()),
  (UUID 'dddddddd-0000-4000-8000-000000000001', 0,
   'enc1:bp041nJFeKIBMdm8Sw+u7SYBDdeiTp4m2nFq2L3BU4BbxL+s82O1LD+Gs6GW4ho=',
   dolphin_vector('{"9": 1}'), now()),
  -- Somebody else's, sitting exactly on the question the search suite asks, so
  -- a search that stopped scoping by subject would put it first rather than
  -- miss it quietly.
  (UUID 'bbbbbbbb-0000-4000-8000-000000000001', 0,
   'enc1:Qidwd777Viml7Hl+A5dhb6rODBpQpqWtcaURfXMp6nwhQbWCGH4C/hk5rGRiTOws7CEg',
   dolphin_vector('{"0": 1}'), now());

-- Pictures, for the image suites. `dolphin-images` owns this fixture; the keep
-- cases append to the first two entries and the list cases read only the third,
-- so the suites can run concurrently. The entries going takes the pictures with
-- them, which is what keeps a second run the same as the first.
--
-- The stored values only need to look sealed: nothing here opens them.
INSERT INTO user_profile (oidc_subject, email, name, config)
VALUES ('dolphin-images', 'images@example.com', 'Images', '{}'::jsonb)
ON CONFLICT (oidc_subject) DO NOTHING;

DELETE FROM journal_entry WHERE oidc_subject = 'dolphin-images';

INSERT INTO journal_entry (id, oidc_subject, thread_key, entry_date, title, content)
VALUES
  (UUID 'f1f1f1f1-0000-4000-8000-000000000001', 'dolphin-images', 'dolphin-images-thread', DATE '2026-09-15', 'enc1:x', 'enc1:x'),
  (UUID 'f1f1f1f1-0000-4000-8000-000000000002', 'dolphin-images', '', DATE '2026-09-14', 'enc1:x', 'enc1:x'),
  (UUID 'f1f1f1f1-0000-4000-8000-000000000003', 'dolphin-images', '', DATE '2026-09-13', 'enc1:x', 'enc1:x');

INSERT INTO journal_entry_image (id, entry_id, oidc_subject, ordinal, mime_type, caption, data)
VALUES
  (UUID 'f2f2f2f2-0000-4000-8000-000000000002', UUID 'f1f1f1f1-0000-4000-8000-000000000003', 'dolphin-images', 1, 'image/jpeg', 'enc1:second', 'enc1:second'),
  (UUID 'f2f2f2f2-0000-4000-8000-000000000001', UUID 'f1f1f1f1-0000-4000-8000-000000000003', 'dolphin-images', 0, 'image/png', 'enc1:first', 'enc1:first'),
  -- For the delete suite only: one to throw away, and one somebody else tries to.
  (UUID 'f2f2f2f2-0000-4000-8000-000000000003', UUID 'f1f1f1f1-0000-4000-8000-000000000002', 'dolphin-images', 100, 'image/png', 'enc1:gone', 'enc1:gone'),
  (UUID 'f2f2f2f2-0000-4000-8000-000000000004', UUID 'f1f1f1f1-0000-4000-8000-000000000002', 'dolphin-images', 101, 'image/png', 'enc1:stays', 'enc1:stays');

-- Entries to change a passage at a time. `dolphin-edit` owns this fixture,
-- and each case changes an entry of its own, so the cases can run concurrently.
-- Sealed under the same fixture key as the other entries.
INSERT INTO user_profile (oidc_subject, email, name, config)
VALUES ('dolphin-edit', 'edit@example.com', 'Edit', '{}'::jsonb)
ON CONFLICT (oidc_subject) DO NOTHING;

DELETE FROM journal_entry WHERE oidc_subject = 'dolphin-edit';

INSERT INTO journal_entry (id, oidc_subject, thread_key, entry_date, title, content)
VALUES
  (UUID 'e7e7e7e7-0000-4000-8000-000000000001', 'dolphin-edit', 'dolphin-edit-named', DATE '2026-09-15',
   'enc1:Yw404mBt53r6Ub8Yiqb4pP8VQiC3ZLDBFTeq7YBA7jT4nUZY6t8=',
   'enc1:PAbWaQl1BLl7RPa/tsz5urFEOCzZYX+x3/JbZTSHO66dF/PiHcoDbnVvJTVx8G4xmH5dlsHQEDNwi47CU1j88LmNPs4f/cXi/qPyPOCMIiIZ3xGESoux6s7OvQJqdREdABbCbROql2Oy7/LBNNfy2obH8o7zd96aJYTYesDFy0NJ8o7oSLh6JBDv2HlHJtYKIrubo2C8Ca+WoOP9z//NFsIKezc='),
  (UUID 'e7e7e7e7-0000-4000-8000-000000000002', 'dolphin-edit', 'dolphin-edit-open', DATE '2026-09-15',
   'enc1:KwFgrz+sOJVNsiaPqxmy5+ifYc4wfFK+3CZZOrY35YdXjRSclbU=',
   'enc1:rG2m44OWJJfd4+vzlk/lYyxpPaW+5Bk/YXja9NProL9yGld3E7o2hvZ/WZnrS6GOZJVxFTmwpd7k5A+HnAFWoY9jVi3FFC9pKVVA1393Rr3R9yd3M9L2NVivqX0CdfZozXQ7DgBcjHxyYs7Yddsji6Q44PbJgU+cV3nd2nttt19cbh7+m+9DJRtTcW2qlftdSlq8MO5FL/0AgtsR+60Q6cS3OX4='),
  (UUID 'e7e7e7e7-0000-4000-8000-000000000003', 'dolphin-edit', 'dolphin-edit-thread', DATE '2026-09-15',
   'enc1:lTTF0nbB3+2etl0zQpzX/VFKTolQiPbvgEZYjY6hq4iGVXyPVpQ=',
   'enc1:bhvw9l8Xswar9lLeOyf2x79nSPl+I9gB08HuYMrhAVXMeTGz6L/lDAL1HjYYbl2x3cBBtxr8IRC1n9Ey6rbTE3LKG5NNeta9giOYwxzb5d2WJVlmPY08p7fg7Er4L6TNxHQ0/d/6a24D4IfsGsQdlSatAJcW/Jhwtdj/yeR1SWIAuISGA9OxiuOwYn4vWZBfVTeHWC3aOZxanQ3u4i4x3VCTBSo='),
  (UUID 'e7e7e7e7-0000-4000-8000-000000000004', 'dolphin-edit', 'dolphin-edit-title', DATE '2026-09-15',
   'enc1:YgFv6W7THBmyJQaEK2ctRsdFVYjuq8rm4YhJ3NDRV/sQ39RX944=',
   'enc1:SZM7VActyxaeZm11YygDarYrGhQXDtIpZVBxzoLbzSU5VI3xLXZnCGxA3sXcDo4pgKbzUySXgW3047Hzj/hZWrZcheoBoDLjeL8uveimJgUSx/62fDqyJJlKKJsrRFqZ+iSh9jew9FeKCjUrrA2+i0NZQCtZTwLq7amrhJHQ2aoKLcdyKs860ZduAtg1lqX7dUr1CnEASR0OgTOH4FKysyjIujM='),
  (UUID 'e7e7e7e7-0000-4000-8000-000000000005', 'dolphin-edit', 'dolphin-edit-refused', DATE '2026-09-15',
   'enc1:1qRkQUjDocKCen1FNlSKKTfZ62Q77/raLL8AFDKLPTyuxBawHzM=',
   'enc1:qOffOSjtgd7Oy6X5Y5+oxWCrP52jMxyNZ9SM3vpiFDMBC5gr2qYIuMMc82BaearF5gf0wHClSkRAYAfM+Zx55ZySzbY4jF9EsA4+tFSv+pz6QSyqWVY/gy+DhdHySbJ7pZwJpgU5XuBXnmxK3kpcQ/UFwpg9lsPx192aCuAr8qEEiPp8/rzVt6IfX73xFNFzwJQiMvVjB5dkeidE62lnO+jXzgc=');

-- People, for the people suites. Sealed under the same fixture key as the
-- entries, except carla's empty birthday and notes, which are left unmarked:
-- a value written before there was a key reads as itself.
--
-- `dolphin-people` is only ever read. `dolphin-people-write` and
-- `dolphin-people-delete` are only ever written, a row per case, because the
-- cases run concurrently. `dolphin-people-other` is somebody else's circle,
-- there to be reached for and missed.
--
-- The birthdays are placed around the day the suites pass as `today`,
-- 2026-10-25: one on it, one ahead, one just gone, one early next year, and
-- one that is not a date at all.
--
-- Proximity is set for Ana (5), Bruno (3) and Diego (1), sealed as empty for
-- Elena and Fede, and unmarked for carla and the other circle, so a known one,
-- a sealed unknown and a row from before the column all come back.
INSERT INTO user_profile (oidc_subject, email, name, config)
VALUES
  ('dolphin-people',        'people@example.com',   'People Read',   '{}'::jsonb),
  ('dolphin-people-write',  'people-w@example.com', 'People Write',  '{}'::jsonb),
  ('dolphin-people-delete', 'people-d@example.com', 'People Delete', '{}'::jsonb),
  ('dolphin-people-other',  'people-o@example.com', 'People Other',  '{}'::jsonb)
ON CONFLICT (oidc_subject) DO UPDATE SET email = EXCLUDED.email, name = EXCLUDED.name;

-- Facts cascade, so the people going takes them with them; anyone a create
-- case added on the last run goes too.
DELETE FROM person WHERE oidc_subject LIKE 'dolphin-%';

INSERT INTO person (id, oidc_subject, name, relation, birthday, notes, proximity, created_at)
VALUES
  (UUID 'eeeeeeee-0000-4000-8000-000000000001', 'dolphin-people',
   'enc1:mgh/V147W1Gf3GJMjv6p8q/rRrOOskjUuey4hj36ErnM9f8DKSE=',
   'enc1:xAI6Nhhhn95p3ONrdjys1wUNRC5GPQi4Xy2D7ZmBtEzJwhHGQQ==',
   'enc1:bzCSn0uCOsbdoeAcxZ1YOwyJ8w6KRrw8s4ApdLMs6ZaTCpX+YrI=',
   'enc1:E5wONLXq8WT5ZAiBeV/fVjEMjlL1Y7nP9++cf8Qd3Cv0L1BSKzJ7IKQ9FXty',
   'enc1:I93eVeOyB4TTzBTLSAYYfhSzGqGgiAdhFeAtSNc=',
   TIMESTAMPTZ '2026-01-01 10:00:00Z'),
  (UUID 'eeeeeeee-0000-4000-8000-000000000002', 'dolphin-people',
   'enc1:IMS24ItM9YGcJSvLccl3zEKV1KAEz6BpsfPCc793RK9m',
   'enc1:kHEeX4VraQ93Gywdsde2mJ4JaL7HKYrrm1n0wO7GDR3GygvYhloTCSEXA5o=',
   'enc1:sSoZHNhig8bimPL6EYqXmyWe3V3sA4qbWtBnR+6zeiiC',
   'enc1:eIY3I1lJE9RVHy98koetldKuAx1YyuI1G5YLBA==',
   'enc1:rf2UUoUKzqR651L3NxvqTyo6HV00Do6fkr/+1YM=',
   TIMESTAMPTZ '2026-01-02 10:00:00Z'),
  (UUID 'eeeeeeee-0000-4000-8000-000000000003', 'dolphin-people',
   'enc1:IN6CRfQlEjhmcfyTDEbEmTJP0UpMvaiNZ8MCK3ZBlAK4',
   'enc1:5AJ/bnVNZrZuwjwXmrYeTRWSYAwc/jhD7RhO0z0Ews9zrGxV034pRA==',
   '', '', '',
   TIMESTAMPTZ '2026-01-03 10:00:00Z'),
  (UUID 'eeeeeeee-0000-4000-8000-000000000004', 'dolphin-people',
   'enc1:vCjZvp0jn/RyVN2rTH6UZEoHPWMgdPB2s4wTTUeGkf75',
   'enc1:TJwG9N1lU/Tq2u/qp1FIYbO0+Ge2CYLAcFuX53ie5doFpKBC2v7bKfnlLPKviCU+J9w=',
   'enc1:MYl+5wOh8JXrAimvWd+dJivAesiTuN97ec4a78VIyox1',
   'enc1:eIY3I1lJE9RVHy98koetldKuAx1YyuI1G5YLBA==',
   'enc1:zxR8UdAkg5eH6ANwM/kSdd7IpTEtdIclYMJZlno=',
   TIMESTAMPTZ '2026-01-04 10:00:00Z'),
  (UUID 'eeeeeeee-0000-4000-8000-000000000005', 'dolphin-people',
   'enc1:2E9C481QhK1ttI1EyaEvqiB3V5PD6g0upT0k/WLI5sr1',
   'enc1:7tpuIYzpwdwlJvZ8D7T3cLx0fRhmCN5JprB67Z/mu8FgWRg=',
   'enc1:6XYjBTXeA3rZC3VZhTPDKFqFyQ3LuFR6jQP4LhPWL65I',
   'enc1:eIY3I1lJE9RVHy98koetldKuAx1YyuI1G5YLBA==',
   'enc1:qQjZUvsCUdpsk5F0U26vhVD8AJa9fafEO6enQA==',
   TIMESTAMPTZ '2026-01-05 10:00:00Z'),
  (UUID 'eeeeeeee-0000-4000-8000-000000000006', 'dolphin-people',
   'enc1:TxMiD5d7JRNaBkTvfJaBSKoRpLrv80kbCFP6s68BZPU=',
   'enc1:x/XompkeRBw8lGCg3MgMfrqewSZ5DNSIW30H9tABE16ERsiZ',
   'enc1:NG1KE1t2urKanUcur/ZpjXlW1DFRjIcG0uu5/kngTDfHz6yHbtj1VGG7pmawcA==',
   'enc1:eIY3I1lJE9RVHy98koetldKuAx1YyuI1G5YLBA==',
   'enc1:qQjZUvsCUdpsk5F0U26vhVD8AJa9fafEO6enQA==',
   TIMESTAMPTZ '2026-01-06 10:00:00Z'),
  (UUID 'ffffffff-0000-4000-8000-000000000001', 'dolphin-people-other',
   'enc1:c9qDjQrJwut20YWIWOXK6HV3ZHaNn9PblGoubyQDUTSrLWvGHA==',
   'enc1:NJMSi7WMSQxblaAKAFDapnXyrbTnxbfGwDT5tgxOr4qyMpJx0tSu6CEURQHgoYJFgA==',
   'enc1:N2KghOZ6nPbMpzKWjYQMAk9zjXP3pC4kfv6Zx5MZNQ7o',
   'enc1:eIY3I1lJE9RVHy98koetldKuAx1YyuI1G5YLBA==',
   '',
   TIMESTAMPTZ '2026-01-01 10:00:00Z');

-- Diego is known by a nickname, unmarked so it reads as itself: what the find
-- suite looks him up by.
UPDATE person SET nickname = 'Dieguito' WHERE id = UUID 'eeeeeeee-0000-4000-8000-000000000004';

-- Dates beyond a birthday: carla, who has no birthday, is remembered on the
-- day she died, unmarked so it reads as itself; Ana has a wedding anniversary
-- with no year, sealed. What the upcoming suite counts with.
UPDATE person SET dates = '[{"type":"death","date":"2020-10-24","label":""}]'
WHERE id = UUID 'eeeeeeee-0000-4000-8000-000000000003';
UPDATE person SET dates = 'enc1:gDRTl5I+crdu/0vNNaqbAgHKGZeM7nhHLuDHYWp7wx8//ZcE53OMsGS6PUrt25VjO+XQ0qFhG8cvwlwzQjPxmgDxGzRCL5rD55zAxN6qHUS3A4/IrMOw7A=='
WHERE id = UUID 'eeeeeeee-0000-4000-8000-000000000001';

-- The same person five times over, one per write case, kept at proximity 4.
INSERT INTO person (id, oidc_subject, name, relation, birthday, notes, proximity)
SELECT id, 'dolphin-people-write',
       'enc1:Wn421woUqCykO46ZX/m/MGbxqK88UnSxRYpu2H3tUomlGel6RAiCzg==',
       'enc1:tp3Fgc9F9qma/LqV/S5HJNDUqTi7VE/KqVXBZLmh/tYgSg83V8wE',
       'enc1:fbbGl2idm3LMSVBieYqR76Xt+4frOAg2DuBpwsOKBLRT',
       'enc1:XgbknBXlwK08GROAjjRuC//0pj+IfY7irlL5OjL3vADZ+qdoJRwsaNJxMw==',
       'enc1:pCCQiCJbryGbaqnEUP1t7l2cxJnlByCQB0e/8yk='
FROM unnest(ARRAY[
  UUID 'eeeeeeee-0000-4000-8000-000000000011',
  UUID 'eeeeeeee-0000-4000-8000-000000000012',
  UUID 'eeeeeeee-0000-4000-8000-000000000013',
  UUID 'eeeeeeee-0000-4000-8000-000000000014',
  UUID 'eeeeeeee-0000-4000-8000-000000000015'
]) AS id;

INSERT INTO person (id, oidc_subject, name)
VALUES
  (UUID 'eeeeeeee-0000-4000-8000-000000000021', 'dolphin-people-delete',
   'enc1:ESGaNd0quVNqmjkSRoAPI04X76wonKXKVvXk3g+KobqC7tXaE2z8gmToIQ=='),
  (UUID 'eeeeeeee-0000-4000-8000-000000000022', 'dolphin-people-delete',
   'enc1:ESGaNd0quVNqmjkSRoAPI04X76wonKXKVvXk3g+KobqC7tXaE2z8gmToIQ==');

INSERT INTO person_fact (id, person_id, oidc_subject, fact, created_at)
VALUES
  (UUID 'fa000000-0000-4000-8000-000000000001', UUID 'eeeeeeee-0000-4000-8000-000000000001', 'dolphin-people',
   'enc1:RwZtZzDlQw/QBdsSgyl7tvFARgD+P84s/HC3MXk5s7zUBifgR2xDGc1H0ruH',
   TIMESTAMPTZ '2026-02-01 10:00:00Z'),
  (UUID 'fa000000-0000-4000-8000-000000000002', UUID 'eeeeeeee-0000-4000-8000-000000000001', 'dolphin-people',
   'enc1:VejTdPOAdq2ORDOO/rZuhOsawMffkOnktE5c268U7hZW+yEAHsSN+lBZ/bQeL20J3nIMcDJT8LvZgpz8kQ==',
   TIMESTAMPTZ '2026-02-02 10:00:00Z'),
  (UUID 'fa000000-0000-4000-8000-0000000000f1', UUID 'ffffffff-0000-4000-8000-000000000001', 'dolphin-people-other',
   'enc1:8yti5ea5/A/gGbqbFE57focTJ/oT+oQtRqDjKWfs4DOO7jZztTgjp8aJdJE=',
   TIMESTAMPTZ '2026-02-01 10:00:00Z'),
  -- Gone with the person the delete suite forgets, which is what says the
  -- foreign key still cascades.
  (UUID 'fa000000-0000-4000-8000-0000000000e1', UUID 'eeeeeeee-0000-4000-8000-000000000021', 'dolphin-people-delete',
   'enc1:zc9usdgC7nNVKoHLucfzyeRB/85LLXGaDReEVsKbVXY+kZuRH2qDzuWy0ns=',
   TIMESTAMPTZ '2026-02-01 10:00:00Z'),
  (UUID 'fa000000-0000-4000-8000-0000000000e2', UUID 'eeeeeeee-0000-4000-8000-000000000022', 'dolphin-people-delete',
   'enc1:zc9usdgC7nNVKoHLucfzyeRB/85LLXGaDReEVsKbVXY+kZuRH2qDzuWy0ns=',
   TIMESTAMPTZ '2026-02-01 10:00:00Z'),
  (UUID 'fa000000-0000-4000-8000-0000000000e3', UUID 'eeeeeeee-0000-4000-8000-000000000022', 'dolphin-people-delete',
   'enc1:zc9usdgC7nNVKoHLucfzyeRB/85LLXGaDReEVsKbVXY+kZuRH2qDzuWy0ns=',
   TIMESTAMPTZ '2026-02-02 10:00:00Z'),
  -- Named under the wrong person by its suite, and expected to survive it.
  (UUID 'fa000000-0000-4000-8000-0000000000e4', UUID 'eeeeeeee-0000-4000-8000-000000000022', 'dolphin-people-delete',
   'enc1:zc9usdgC7nNVKoHLucfzyeRB/85LLXGaDReEVsKbVXY+kZuRH2qDzuWy0ns=',
   TIMESTAMPTZ '2026-02-03 10:00:00Z');

-- People for the suites that find, forget and merge. Unmarked, so every value
-- reads as itself and a case can be read without the key.
--
-- `dolphin-people-search` is only ever read, and its corpus order — by name,
-- then who-line, notes, facts — is what people_related_test.yaml's vectors
-- line up with. `dolphin-people-namesake` is written by the create cases;
-- `-forget` and `-merge` give each confirming case a row of its own.
INSERT INTO user_profile (oidc_subject, email, name, config)
VALUES
  ('dolphin-people-search',   'people-s@example.com', 'People Search',   '{}'::jsonb),
  ('dolphin-people-namesake', 'people-n@example.com', 'People Namesake', '{}'::jsonb),
  ('dolphin-people-forget',   'people-f@example.com', 'People Forget',   '{}'::jsonb),
  ('dolphin-people-merge',    'people-m@example.com', 'People Merge',    '{}'::jsonb)
ON CONFLICT (oidc_subject) DO UPDATE SET email = EXCLUDED.email, name = EXCLUDED.name;

INSERT INTO person (id, oidc_subject, name, nickname, relation, notes)
VALUES
  (UUID 'eeeeeeee-0000-4000-8000-000000000301', 'dolphin-people-search', 'Marta',  '', 'my friend',  ''),
  (UUID 'eeeeeeee-0000-4000-8000-000000000302', 'dolphin-people-search', 'Mónica', '', 'my boss',    'Runs the Tuesday meeting.'),
  (UUID 'eeeeeeee-0000-4000-8000-000000000303', 'dolphin-people-search', 'Nico',   '', 'my brother', ''),

  (UUID 'eeeeeeee-0000-4000-8000-000000000401', 'dolphin-people-namesake', 'Camila Pérez', 'Cami', 'my cousin', ''),
  (UUID 'eeeeeeee-0000-4000-8000-000000000402', 'dolphin-people-namesake', 'Martín',       '',     'coworker',  ''),

  (UUID 'eeeeeeee-0000-4000-8000-000000000501', 'dolphin-people-forget', 'Olga',   '', 'my aunt',   ''),
  (UUID 'eeeeeeee-0000-4000-8000-000000000502', 'dolphin-people-forget', 'Pablo',  '', 'ex-boss',   ''),

  (UUID 'eeeeeeee-0000-4000-8000-000000000601', 'dolphin-people-merge', 'Rocío',  '', 'my friend', ''),
  (UUID 'eeeeeeee-0000-4000-8000-000000000602', 'dolphin-people-merge', 'Rocio',  'Ro', 'yoga friend', 'Met at yoga.'),
  (UUID 'eeeeeeee-0000-4000-8000-000000000603', 'dolphin-people-merge', 'Sergio', '', 'my friend', ''),
  (UUID 'eeeeeeee-0000-4000-8000-000000000604', 'dolphin-people-merge', 'Checho', '', 'climbing',  'Lives in Córdoba.'),
  (UUID 'eeeeeeee-0000-4000-8000-000000000605', 'dolphin-people-merge', 'Tomás',  '', 'neighbour', '');

UPDATE person SET birthday = '05-01' WHERE id = UUID 'eeeeeeee-0000-4000-8000-000000000604';

INSERT INTO person_fact (id, person_id, oidc_subject, fact, created_at)
VALUES
  (UUID 'fa000000-0000-4000-8000-000000000301', UUID 'eeeeeeee-0000-4000-8000-000000000301', 'dolphin-people-search',
   'Bakes sourdough every Sunday.', TIMESTAMPTZ '2026-02-01 10:00:00Z'),

  (UUID 'fa000000-0000-4000-8000-000000000501', UUID 'eeeeeeee-0000-4000-8000-000000000501', 'dolphin-people-forget',
   'Hates surprises.', TIMESTAMPTZ '2026-02-01 10:00:00Z'),
  (UUID 'fa000000-0000-4000-8000-000000000502', UUID 'eeeeeeee-0000-4000-8000-000000000501', 'dolphin-people-forget',
   'Grows tomatoes.', TIMESTAMPTZ '2026-02-02 10:00:00Z'),
  (UUID 'fa000000-0000-4000-8000-000000000503', UUID 'eeeeeeee-0000-4000-8000-000000000502', 'dolphin-people-forget',
   'Moved to Madrid.', TIMESTAMPTZ '2026-02-01 10:00:00Z'),

  (UUID 'fa000000-0000-4000-8000-000000000601', UUID 'eeeeeeee-0000-4000-8000-000000000602', 'dolphin-people-merge',
   'Teaches yoga on Thursdays.', TIMESTAMPTZ '2026-02-01 10:00:00Z'),
  (UUID 'fa000000-0000-4000-8000-000000000602', UUID 'eeeeeeee-0000-4000-8000-000000000602', 'dolphin-people-merge',
   'Has a dog called Luna.', TIMESTAMPTZ '2026-02-02 10:00:00Z'),
  (UUID 'fa000000-0000-4000-8000-000000000603', UUID 'eeeeeeee-0000-4000-8000-000000000603', 'dolphin-people-merge',
   'Fixes bikes.', TIMESTAMPTZ '2026-02-01 10:00:00Z'),
  (UUID 'fa000000-0000-4000-8000-000000000604', UUID 'eeeeeeee-0000-4000-8000-000000000604', 'dolphin-people-merge',
   'Climbs on Saturdays.', TIMESTAMPTZ '2026-02-01 10:00:00Z'),
  (UUID 'fa000000-0000-4000-8000-000000000605', UUID 'eeeeeeee-0000-4000-8000-000000000604', 'dolphin-people-merge',
   'Is afraid of heights, oddly.', TIMESTAMPTZ '2026-02-02 10:00:00Z'),
  (UUID 'fa000000-0000-4000-8000-000000000606', UUID 'eeeeeeee-0000-4000-8000-000000000605', 'dolphin-people-merge',
   'Plays the drums at night.', TIMESTAMPTZ '2026-02-01 10:00:00Z');

-- The entries above that have chunks are up to date with them.
UPDATE journal_entry e SET indexed_version = version
WHERE EXISTS (SELECT 1 FROM journal_entry_chunk c WHERE c.entry_id = e.id);

-- Entries search is behind on, one person per case because a pass changes every
-- row it finds. The words are the quiet day's from above: one paragraph.
INSERT INTO user_profile (oidc_subject, email, name, config)
VALUES
  ('dolphin-reindex-up', 'reindex-up@example.com', 'Reindex Up', '{}'::jsonb),
  ('dolphin-reindex-down', 'reindex-down@example.com', 'Reindex Down', '{}'::jsonb),
  ('dolphin-reindex-sealed', 'reindex-sealed@example.com', 'Reindex Sealed', '{}'::jsonb),
  ('dolphin-reindex-behind', 'reindex-behind@example.com', 'Reindex Behind', '{}'::jsonb)
ON CONFLICT (oidc_subject) DO UPDATE SET email = EXCLUDED.email, name = EXCLUDED.name;

DELETE FROM journal_entry WHERE oidc_subject LIKE 'dolphin-reindex-%';

INSERT INTO journal_entry
  (id, oidc_subject, thread_key, entry_date, title, content, version, indexed_version, index_failed_at)
SELECT id::uuid, 'dolphin-reindex-' || who, '', DATE '2026-02-01', 'enc1:VsTmMrgQ/hm2XBEFXBwy3MEQGR58jEz42WJBtw63SiYTg5BBnLGjag==',
       COALESCE(content, 'enc1:kIBo07ZT5GB+L+rrMYSk3VeKTYGpqe2FjV5/fYQOinExXvtAJR5aYtUs'), 2, indexed_version, now() - failed_ago::interval
FROM (VALUES
  -- Never indexed; indexed from words since replaced; failed an hour ago; no
  -- words at all; just failed; and up to date. The first four are due. The one
  -- that just failed is dated ahead, so that it stays so however long a run is.
  ('e1d0e1d0-0000-4000-8000-000000000001', 'up', NULL, NULL::bigint, NULL),
  ('e1d0e1d0-0000-4000-8000-000000000002', 'up', NULL, 1, NULL),
  ('e1d0e1d0-0000-4000-8000-000000000003', 'up', NULL, NULL, '1 hour'),
  ('e1d0e1d0-0000-4000-8000-000000000004', 'up', '', NULL, NULL),
  ('e1d0e1d0-0000-4000-8000-000000000005', 'up', NULL, NULL, '-1 day'),
  ('e1d0e1d0-0000-4000-8000-000000000006', 'up', NULL, 2, NULL),
  ('e1d0e1d0-0000-4000-8000-000000000011', 'down', NULL, NULL, NULL),
  ('e1d0e1d0-0000-4000-8000-000000000012', 'down', NULL, 1, NULL),
  ('e1d0e1d0-0000-4000-8000-000000000021', 'sealed', 'enc1:x', NULL, NULL),
  ('e1d0e1d0-0000-4000-8000-000000000022', 'sealed', NULL, NULL, NULL),
  ('e1d0e1d0-0000-4000-8000-000000000031', 'behind', NULL, NULL, NULL)
) AS due (id, who, content, indexed_version, failed_ago);
