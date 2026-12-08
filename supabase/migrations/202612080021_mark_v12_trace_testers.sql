-- Classify V12 TRACE-level verification players as test data.
update public.players set is_test_player = true where id in ('77c031a1-4453-4d9b-9bef-7b454ceec526'::uuid,'241419ec-97a7-4755-87f9-c8074461295a'::uuid);

