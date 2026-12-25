/**
 * Host seams. Standalone, every default is today's behaviour (browser localStorage, files under /media, chapters always
 * continue). A host such as The Archive replaces them before mounting the app: per-account storage synced to the cloud,
 * media files fetched with access checks, and a purchase check before the next chapter.
 */
let storage: Storage | null = null;
let resolve: (path: string) => string = (path) => path;
let chapterGate: (next: number) => Promise<boolean> = async () => true;

export const currentStorage = (): Storage => storage ?? localStorage;
export function setStorage(next: Storage | null) { storage = next; }

/** Turns a shipped media path (`media/...`) into the URL the browser loads. */
export const mediaUrl = (path: string): string => resolve(path);
export function setMediaResolver(next: ((path: string) => string) | null) { resolve = next ?? ((path) => path); }

/** Asked before Continue on an end-of-chapter card; `false` keeps the player on the card. */
export const canStartChapter = (next: number): Promise<boolean> => chapterGate(next);
export function setChapterGate(next: ((next: number) => Promise<boolean>) | null) { chapterGate = next ?? (async () => true); }
