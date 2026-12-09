-- Internal Chapter 2 security verification identities.
update public.players set is_test_player=true where id in ('46446dd0-e6f4-4d3f-9918-8b5d9b4f745f'::uuid,'b2c84e58-3d2e-40f2-b821-940adf06e2d4'::uuid);
insert into public.player_entitlements(player_id,kind,chapter_id) values ('b2c84e58-3d2e-40f2-b821-940adf06e2d4'::uuid,'TESTER',2);
