import type { GameSave } from '../game/types'

export const episodeTitles = ['', 'The First Trace', 'The Other Copy', 'The Hidden Record', 'The Buried Truth', 'The Final Connection']

// Routing hint only. No save data is sent to the authorization endpoint.
export function episodeOf(raw: unknown) {
  const save = raw as Partial<GameSave> | undefined
  if (save?.chapter5) return 5
  if (save?.chapter4) return 4
  if (save?.chapter3) return 3
  if (save?.chapter2Warning || save?.chapter2Discussion || save?.chapter2Recovery || save?.chapter2Finale) return 2
  return 1
}

export function showAccess(episode:number) {
  window.dispatchEvent(new CustomEvent('chapter-access',{detail:episode}))
}
