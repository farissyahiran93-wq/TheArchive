// Historical investigation Scene 10 is not part of the public campaign build.
// Existing historical saves are rejected before normalization and left untouched.
import type { Scene01Node } from './scene01'
export const scene10Nodes: Record<string, Scene01Node> = {}
export const scene10Investigation = {
  authoringId:'', planningId:'', sourceSha256:'', choices:{}, entrances:{}, pages:{}, queries:[], sources:{},
} as const
