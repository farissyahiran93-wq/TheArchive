-- Classify the V12 refresh and isolation verification players as test data.
update public.players set is_test_player = true where id in ('9084a23e-3fd8-4280-930e-f8a75a397401'::uuid,'b82339e8-f263-49ba-b9ad-41298c669a1e'::uuid);

