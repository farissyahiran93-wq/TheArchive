export type StoryDate = { start: string; timeZone: string }

const calendar = (year: number, month: number, day: number) =>
  [String(year).padStart(4, '0'), String(month).padStart(2, '0'), String(day).padStart(2, '0')].join('-')

export function captureStoryDate(now = new Date()): StoryDate {
  return {
    start: calendar(now.getFullYear(), now.getMonth() + 1, now.getDate()),
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  }
}

export function legacyStoryDate(startedAt: number): StoryDate {
  return { start: new Date(startedAt).toISOString().slice(0, 10), timeZone: 'UTC' }
}

export function storyDay(date: StoryDate, offset: number) {
  const utc = new Date(date.start + 'T00:00:00Z')
  utc.setUTCDate(utc.getUTCDate() + offset)
  return utc.toISOString().slice(0, 10)
}

export function formatStoryDay(day: string) {
  return new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(day + 'T00:00:00Z'))
}
