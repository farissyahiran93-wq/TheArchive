-- Internal Chapter 2 security verification identities.
update public.players set is_test_player=true where id in ('189dfe25-0b7d-45d1-9206-a858eba28349'::uuid,'519c1bd6-91a5-4bc4-bec4-9f119f85dcf8'::uuid);
insert into public.player_entitlements(player_id,kind,chapter_id) values ('519c1bd6-91a5-4bc4-bec4-9f119f85dcf8'::uuid,'TESTER',2);
