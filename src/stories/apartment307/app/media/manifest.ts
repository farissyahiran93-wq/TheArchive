/** Central media asset manifest. Replace `src` later without touching the narrative. */
export type MediaType = 'image' | 'audio' | 'video';
export type AssetStatus = 'placeholder' | 'generated' | 'final';
export interface MediaAsset {
  id: string; chapter: number; scene: number; sender: string; type: MediaType;
  purpose: string; description: string; transcript?: string; caption?: string; duration?: string;
  src?: string; status: AssetStatus;
  /** Pixel width/height of the installed image (e.g. '1122/1402'): reserves its space in the chat before it loads. */
  aspect?: string;
  /** Suggested filename under public/media/ and instructions for producing the final asset. */
  filename?: string; generation?: string;
  /** Emotional direction for artists / voice actors (Chapter 3+). */
  direction?: string;
}

/** Filled from chapter packages as chapters load (see ../../chapters.ts). */
export const MEDIA: Record<string, MediaAsset> = {};
