-- Classify the V12 auth-rate-limit verification player as test data.
update public.players set is_test_player = true where id = '995b993b-1c7d-46ec-849b-25c95f8cf0f2'::uuid;

