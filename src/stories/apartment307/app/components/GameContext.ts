import { createContext, useContext } from 'react';
import type { GameState } from '../engine/runtime';
/** The current game state, for display components that must respect what the player knows (avatars, names). */
export const GameStateContext = createContext<GameState | null>(null);
export const useGameState = () => useContext(GameStateContext);
