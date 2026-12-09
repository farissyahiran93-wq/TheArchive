-- Internal Chapter 2 security verification identities.
update public.players set is_test_player=true where id in ('96bfc0fc-20cf-44ed-9347-0556e0df92ec'::uuid,'61be564f-2e14-4544-bf6c-4150eca8c40f'::uuid);
insert into public.player_entitlements(player_id,kind,chapter_id) values ('61be564f-2e14-4544-bf6c-4150eca8c40f'::uuid,'TESTER',2);
