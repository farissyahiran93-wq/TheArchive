-- Classify the V12 existing-save verification player as test data.
update public.players set is_test_player = true where id = '2e8ef02b-4bd7-4cab-b5ef-54e788aedf27'::uuid;

