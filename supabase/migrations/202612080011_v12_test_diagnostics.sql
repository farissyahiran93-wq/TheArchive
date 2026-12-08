-- Report aggregate diagnostic state for the internal V12 live-test player; no story text.
do $$
declare details json;
begin
 select json_build_object('test_player',p.is_test_player,'playthroughs',count(distinct t.id),
 'saves',count(distinct s.id),'max_server_revision',max(s.revision),
 'local_revision',max((s.save_data->>'saveRevision')::bigint),
 'chapter10_phase',max(s.save_data->'masterScene10'->>'phase'),
 'events',count(distinct e.id)) into details
 from public.players p left join public.playthroughs t on t.player_id=p.id
 left join public.game_saves s on s.playthrough_id=t.id
 left join public.analytics_events e on e.playthrough_id=t.id
 where p.id='b690276e-d4ae-4c68-960f-1486d35b0d1d'::uuid group by p.id;
 raise notice 'V12 test aggregate: %', details;
end $$;
