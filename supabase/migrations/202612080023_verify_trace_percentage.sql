-- Classify verification players and assert the level-backed telemetry percentage.
update public.players set is_test_player=true where id in ('331c53bf-4e70-4cfa-b7f0-8d7eab900e35'::uuid,'677a9876-450d-42d1-8bbc-6923bbc4e220'::uuid);
do $$
declare progress_value integer;
begin
 select max(trace_percentage) into progress_value from public.playthroughs where player_id='331c53bf-4e70-4cfa-b7f0-8d7eab900e35'::uuid;
 if progress_value is distinct from 10 then raise exception 'V12 TRACE percentage verification failed'; end if;
 raise notice 'V12 TRACE percentage verified: %',progress_value;
end $$;
