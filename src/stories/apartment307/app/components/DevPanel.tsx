import { SCENES } from '../narrative';
import type { useGame } from '../state/useGame';
/** Developer-only: shown only in `vite dev` with ?dev in the URL. Never bundled into the production UI path. */
export function DevPanel({ game }: { game: ReturnType<typeof useGame> }) {
  return (
    <div className="dev">
      <b>DEV</b> scene {SCENES[game.state.sceneIdx]?.def.id ?? 'end'} pc {game.state.pc} tpc [{game.state.tpc.join(',')}] {game.state.day} · wait {game.wait.type}
      <select onChange={(e) => game.devJump(Number(e.target.value))} value={game.state.sceneIdx}>
        {SCENES.map((s, i) => <option key={s.def.id} value={i}>{s.def.id} {s.def.title}</option>)}
      </select>
      <div className="small">{game.state.identity.name} ({game.state.identity.gender ?? '—'}) bonds {JSON.stringify(game.state.bonds)}</div>
      <div className="small">flags {game.state.flags.join(', ')}</div>
    </div>
  );
}
