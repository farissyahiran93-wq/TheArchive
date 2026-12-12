// Legacy GCRO source is deliberately unavailable in the public Episode 01 build.
// Existing historical saves are preserved by the save boundary; no evidence is issued here.
export const gcroMaster = ''
export const gcroIssueDigest = ''
export const gcroIssueBytes = 0
export async function checkGcroBytes(): Promise<boolean> { return false }
export function gcroPages(): string[] { return [] }
