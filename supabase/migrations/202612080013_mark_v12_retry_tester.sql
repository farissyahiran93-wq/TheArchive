-- Classify the retried V12 Chapter 1 verification player as test data.
update public.players set is_test_player = true where id = 'bb1fc764-4f31-47d8-af10-2abfe72d7da9'::uuid;

