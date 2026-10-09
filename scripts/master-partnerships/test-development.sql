-- DEVELOPMENT ONLY. All test rows are rolled back; no real accounts are used.
BEGIN;
DO $$
DECLARE
  a INTEGER; b INTEGER; invitation INTEGER;
BEGIN
  INSERT INTO master_partnership_members(country_code,issuer_host,source_account_id,display_name)
    VALUES ('hu','constraint-test.invalid','constraint-a','Constraint test A') RETURNING id INTO a;
  INSERT INTO master_partnership_members(country_code,issuer_host,source_account_id,display_name)
    VALUES ('de','constraint-test.invalid','constraint-b','Constraint test B') RETURNING id INTO b;

  INSERT INTO master_partnerships(inviter_id,invitee_id,invite_contact)
    VALUES (a,b,'test-invite@example.invalid') RETURNING id INTO invitation;
  IF NOT EXISTS (
    SELECT 1 FROM master_partnerships p
      JOIN master_partnership_members x ON x.id=p.inviter_id
      JOIN master_partnership_members y ON y.id=p.invitee_id
    WHERE p.id=invitation AND x.country_code='hu' AND y.country_code='de'
      AND p.status='pending'
  ) THEN RAISE EXCEPTION 'Cross-country invitation/default failed'; END IF;

  BEGIN
    INSERT INTO master_partnerships(inviter_id,invitee_id,invite_contact) VALUES(a,a,'self@example.invalid');
    RAISE EXCEPTION 'Self invitation accepted';
  EXCEPTION WHEN check_violation THEN NULL; END;
  BEGIN
    INSERT INTO master_partnerships(inviter_id,invitee_id,invite_contact)
      VALUES(b,a,'reverse@example.invalid');
    RAISE EXCEPTION 'Reverse active pair accepted';
  EXCEPTION WHEN unique_violation THEN NULL; END;
  BEGIN
    INSERT INTO master_partnerships(inviter_id,invite_contact)
      VALUES(a,' TEST-INVITE@EXAMPLE.INVALID ');
    RAISE EXCEPTION 'Duplicate normalized contact accepted';
  EXCEPTION WHEN unique_violation THEN NULL; END;
  BEGIN
    INSERT INTO master_partnerships(inviter_id,invite_contact,status,accepted_at)
      VALUES(a,'raw@example.invalid','accepted',NOW());
    RAISE EXCEPTION 'Accepted unresolved recipient';
  EXCEPTION WHEN check_violation THEN NULL; END;
  BEGIN
    UPDATE master_partnerships SET status='accepted' WHERE id=invitation;
    RAISE EXCEPTION 'Accepted without timestamp';
  EXCEPTION WHEN check_violation THEN NULL; END;
  BEGIN
    INSERT INTO master_partnerships(inviter_id,invitee_id,invite_contact)
      VALUES(a,-1,'missing@example.invalid');
    RAISE EXCEPTION 'Missing master foreign key accepted';
  EXCEPTION WHEN foreign_key_violation THEN NULL; END;

  UPDATE master_partnerships SET status='accepted', accepted_at=NOW() WHERE id=invitation;
  IF NOT EXISTS(SELECT 1 FROM master_partnerships WHERE id=invitation AND status='accepted')
    THEN RAISE EXCEPTION 'Valid acceptance failed'; END IF;
  DELETE FROM master_partnerships WHERE id=invitation AND (inviter_id=b OR invitee_id=b);
  IF EXISTS(SELECT 1 FROM master_partnerships WHERE id=invitation)
    THEN RAISE EXCEPTION 'Participant dissolution failed'; END IF;

  INSERT INTO master_partnerships(inviter_id,invite_contact)
    VALUES(a,'unresolved@example.invalid') RETURNING id INTO invitation;
  UPDATE master_partnerships SET status='declined' WHERE id=invitation;
  IF NOT EXISTS(SELECT 1 FROM master_partnerships WHERE id=invitation AND status='declined' AND invitee_id IS NULL)
    THEN RAISE EXCEPTION 'Unresolved/declined storage failed'; END IF;
  RAISE NOTICE 'PASS: cross-country, default, self-invite, reversed pair, normalized duplicate, unresolved acceptance, acceptance timestamp, FK, acceptance, dissolution, nullable recipient';
END $$;
ROLLBACK;
