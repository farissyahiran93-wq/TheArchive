-- Classify the V12 live diagnostic player as test data.
update public.players set is_test_player = true where id = 'e9baabe5-aeb8-4370-b8e3-0ae9d6ad49e0'::uuid;

