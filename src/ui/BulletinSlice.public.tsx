// Legacy Bulletin investigation is excluded from the public Episode 01 edition.
export function BulletinSlice({back}:{back:()=>void}) {
 return <section aria-label="Unavailable investigation"><p>This investigation is unavailable in this edition.</p><button onClick={back}>Back</button></section>
}
