-- Classify the two V12 remote verification players as internal test data.
update public.players set is_test_player = true where id in ('5199c197-4512-493b-8b97-7ff3bb759c6a'::uuid, '61203db1-00d3-479c-89e8-bbe749f3f8b8'::uuid);

