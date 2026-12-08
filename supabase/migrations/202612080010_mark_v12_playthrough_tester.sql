-- Classify the live V12 Chapter 1 verification player as test data.
update public.players set is_test_player = true where id = 'b690276e-d4ae-4c68-960f-1486d35b0d1d'::uuid;

