-- Classify V12 late-event verification players as test data.
update public.players set is_test_player=true where id in ('8f963baf-2f11-4f32-8d8a-063c370d4795'::uuid,'4b199248-e407-4c6f-819e-8cf706b535bb'::uuid);

