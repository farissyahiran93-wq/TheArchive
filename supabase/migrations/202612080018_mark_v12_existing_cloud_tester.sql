-- Classify the existing-save cloud verification player as test data.
update public.players set is_test_player = true where id = 'c6d133c8-49c1-4e1c-a906-2b50e771ebab'::uuid;

