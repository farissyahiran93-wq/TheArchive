-- Verify only aggregate facts for the internal live Chapter 1 test player.
do $$
declare summary json;
begin
 select json_build_object('test_player',p.is_test_player,'name_matches',p.display_name='Alex',
 'chapter_1_complete',count(e.id) filter(where e.event_type='chapter_completed' and e.chapter_id=1),
 'trace_started',count(e.id) filter(where e.event_type='trace_started'),
 'trace_completed',count(e.id) filter(where e.event_type='trace_completed'),
 'scene10_phase',max(s.save_data->'masterScene10'->>'phase')) into summary
 from public.players p left join public.playthroughs t on t.player_id=p.id
 left join public.game_saves s on s.playthrough_id=t.id left join public.analytics_events e on e.playthrough_id=t.id
 where p.id='cf414f0b-f89d-46b3-ad4d-cf39fb9dbc3a'::uuid group by p.id;
 raise notice 'V12 chapter verification: %',summary;
end $$;
