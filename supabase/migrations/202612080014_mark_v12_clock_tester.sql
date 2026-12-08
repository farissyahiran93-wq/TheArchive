-- Classify the accelerated-clock Chapter 1 verification player as test data.
update public.players set is_test_player = true where id = 'cf414f0b-f89d-46b3-ad4d-cf39fb9dbc3a'::uuid;

