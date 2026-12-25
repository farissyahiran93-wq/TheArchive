import type { CharacterId } from '../../engine/types';

export interface Character { id: CharacterId; name: string; short: string; color: string; age?: number; role: string }

export const CHARACTERS: Record<CharacterId, Character> = {
  me:       { id: 'me', name: 'You', short: 'You', color: '#5b8def', role: 'New tenant, Apartment 307' },
  mia:      { id: 'mia', name: 'Mia Bennett', short: 'Mia', color: '#e7a3c4', age: 27, role: 'Property Manager, Ashbourne Residence' },
  ryan:     { id: 'ryan', name: 'Ryan Brooks', short: 'Ryan', color: '#d9a66b', age: 28, role: 'Owner, Groundfloor Coffee' },
  chloe:    { id: 'chloe', name: 'Chloe Morgan', short: 'Chloe', color: '#b9a3e3', age: 27, role: 'Photographer, Apartment 305' },
  ethan:    { id: 'ethan', name: 'Ethan Cole', short: 'Ethan', color: '#7fb8c8', age: 29, role: 'Doctor, Apartment 309' },
  isabel:   { id: 'isabel', name: 'Isabel Reed', short: 'Isabel', color: '#8fc9a3', age: 28, role: 'Investigative journalist' },
  nathan:   { id: 'nathan', name: 'Nathan Walker', short: 'Nathan', color: '#a7b4c2', age: 30, role: "Businessman; his family owns Ashbourne" },
  olivia:   { id: 'olivia', name: 'Olivia Bennett', short: 'Olivia', color: '#f0c674', age: 30, role: "Lawyer; Mia's older sister" },
  shaw:     { id: 'shaw', name: 'Det. Adrian Shaw', short: 'Shaw', color: '#c9c27f', age: 48, role: 'Cold case investigator' },
  margaret: { id: 'margaret', name: 'Margaret Doyle', short: 'Margaret', color: '#d39b9b', age: 74, role: 'Long-time tenant, Apartment 301' },
  emily:    { id: 'emily', name: 'Emily Hart', short: 'Emily', color: '#f2d0a4', age: 24, role: 'Photography student; tenant of 307; died seven years ago aged 24' },
  richard:  { id: 'richard', name: 'Richard Walker', short: 'Richard', color: '#b7a58c', age: 68, role: "Former owner of Ashbourne; lives in the penthouse; Nathan's father" },
  system:   { id: 'system', name: 'System', short: '', color: '#6b7280', role: 'System' },
};

export interface ConversationDef { id: string; title: string; kind: 'private' | 'group' | 'document'; members: CharacterId[]; avatar: CharacterId; subtitle?: string }

/** Every NPC enters the player's life through their own reason — no group chat at the start. */
export const CONVERSATIONS: Record<string, ConversationDef> = {
  mia:    { id: 'mia', title: 'Mia Bennett', kind: 'private', members: ['mia'], avatar: 'mia', subtitle: 'Ashbourne Residence management' },
  chloe:  { id: 'chloe', title: 'Chloe (305)', kind: 'private', members: ['chloe'], avatar: 'chloe' },
  ryan:   { id: 'ryan', title: 'Groundfloor Coffee — Ryan', kind: 'private', members: ['ryan'], avatar: 'ryan' },
  ethan:  { id: 'ethan', title: 'Ethan (309)', kind: 'private', members: ['ethan'], avatar: 'ethan' },
  nathan: { id: 'nathan', title: 'Nathan Walker', kind: 'private', members: ['nathan'], avatar: 'nathan' },
  margaret: { id: 'margaret', title: 'Margaret (301)', kind: 'private', members: ['margaret'], avatar: 'margaret' },
  richard: { id: 'richard', title: 'Richard Walker', kind: 'private', members: ['richard'], avatar: 'richard', subtitle: 'Penthouse' },
  letter: { id: 'letter', title: 'Unsent letter', kind: 'document', members: ['emily'], avatar: 'emily', subtitle: 'Found in the box from storage' },
  // Chapter 2
  olivia: { id: 'olivia', title: 'Olivia Bennett', kind: 'private', members: ['olivia'], avatar: 'olivia' },
  isabel: { id: 'isabel', title: 'Isabel Reed', kind: 'private', members: ['isabel'], avatar: 'isabel' },
  bennetts: { id: 'bennetts', title: 'Mia & Olivia', kind: 'group', members: ['mia', 'olivia'], avatar: 'olivia' },
  floor3: { id: 'floor3', title: 'Third Floor 🌿', kind: 'group', members: ['chloe', 'ethan', 'margaret'], avatar: 'chloe' },
  // Chapter 3
  casefile: { id: 'casefile', title: 'Emily — notes', kind: 'group', members: ['olivia', 'isabel'], avatar: 'isabel' },
  roof: { id: 'roof', title: 'Roof dinner 🍅', kind: 'group', members: ['mia', 'ryan', 'chloe', 'ethan', 'margaret', 'richard'], avatar: 'mia' },
  shaw: { id: 'shaw', title: 'DS Adrian Shaw', kind: 'private', members: ['shaw'], avatar: 'shaw', subtitle: 'Cold case unit' },
  // Chapter 4
  darkroom: { id: 'darkroom', title: 'Darkroom 🎞️', kind: 'group', members: ['chloe', 'olivia'], avatar: 'chloe', subtitle: 'Chloe · Olivia · you' },
  // Chapter 5
  foremily: { id: 'foremily', title: 'For Emily 🌹', kind: 'group', members: ['chloe', 'mia', 'ethan', 'margaret', 'ryan', 'isabel', 'olivia'], avatar: 'emily', subtitle: 'Third floor & friends' },
  lock: { id: 'lock', title: 'Ashbourne SmartLock', kind: 'private', members: ['system'], avatar: 'system', subtitle: 'Apartment 307 · front door' },
};
