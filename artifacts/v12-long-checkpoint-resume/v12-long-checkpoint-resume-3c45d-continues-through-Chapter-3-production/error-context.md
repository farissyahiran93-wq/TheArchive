# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: v12-long-checkpoint-resume.spec.ts >> authentic V10 checkpoint continues through Chapter 3
- Location: tests\e2e\v12-long-checkpoint-resume.spec.ts:9:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('.opening-v4-composer .scene01-options .opening-choice').first()
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" locator('.opening-v4-composer .scene01-options .opening-choice').first() with timeout 5000ms
  - waiting for locator('.opening-v4-composer .scene01-options .opening-choice').first()

```

```yaml
- text: 11:01 PM
- region "Same Old Chaos group conversation":
  - button "Back to inbox"
  - text: SC
  - strong: Same Old Chaos
  - text: 7 members · You, Daniel, Sophie, Maya, Noah, Ana, Eli
  - button "View Same Old Chaos group info"
  - text: Wednesday, October 21 · 08:00 PM Sophie added Alex to Same Old Chaos.
  - strong: Noah
  - text: Wait. Did we just get a new member?
  - strong: Ana
  - text: Apparently we did.
  - strong: Noah
  - text: Wow. I didn't even know we were accepting applications.
  - strong: Sophie
  - text: Noah 😭
  - strong: Maya
  - text: Hi there. Sorry, we're not usually this confusing.
  - strong: Ana
  - text: Speak for yourself.
  - strong: Eli
  - text: Hey. Welcome.
  - strong: Lucas
  - text: Sophie? Who's this?
  - strong: Sophie
  - text: Someone I've been talking to about Daniel. I thought it would be better if we could all talk together.
  - strong: Noah
  - text: Well, in that case... Welcome to Same Old Chaos. The name is unfortunately very accurate. Hey everyone. Nice to meet you.
  - strong: Noah
  - text: See? Already more polite than half the people here.
  - strong: Ana
  - text: Don't encourage him.
  - strong: Sophie
  - text: Maybe we should actually introduce ourselves properly.
  - strong: Noah
  - text: Fine. I'm Noah. The reasonable one.
  - strong: Ana
  - text: He's not. I'm Ana, by the way.
  - strong: Eli
  - text: Eli. Nice to meet you.
  - strong: Maya
  - text: I'm Maya. Daniel's fiancée.
  - strong: Lucas
  - text: Lucas. Daniel and I have been friends for years.
  - strong: Noah
  - text: And Sophie is the person responsible for adding you to this mess.
  - strong: Sophie
  - text: Very helpful introduction, thanks.
  - strong: Lucas
  - text: Okay, introductions aside. What exactly does this have to do with Daniel?
  - strong: Sophie
  - text: I found their number in Daniel's contacts. I reached out because I wanted to know if they knew him.
  - strong: Lucas
  - text: And?
  - strong: Sophie
  - text: They don't seem to know him.
  - strong: Lucas
  - text: So why are we bringing someone into the group when we don't know what the connection is?
  - strong: Maya
  - text: Lucas. Let them explain. I don't know what my connection is, but I'm willing to help if I can.
  - strong: Sophie
  - text: And I really appreciate that.
  - strong: Lucas
  - text: I understand. I'm just not sure what we're expecting to find.
  - strong: Eli
  - text: We don't need to have all the answers right now.
  - strong: Ana
  - text: Exactly. We're just talking.
  - strong: Sophie
  - text: Nobody's expecting you to solve everything. I just thought it might help if everyone knew what was going on.
  - strong: Noah
  - text: Which would be a refreshing change for this group.
  - strong: Maya
  - text: Noah.
  - strong: Noah
  - text: Sorry. Bad timing.
  - strong: Ana
  - text: Maya, have you managed to get some rest today?
  - strong: Maya
  - text: A little.
  - strong: Sophie
  - text: You said that yesterday too.
  - strong: Maya
  - text: I know.
  - strong: Noah
  - text: Did you at least eat something?
  - strong: Maya
  - text: Yes, Noah.
  - strong: Noah
  - text: Something that wasn't coffee?
  - strong: Maya
  - text: Coffee doesn't count as food, Noah.
  - strong: Noah
  - text: That's exactly what I'm saying.
  - strong: Maya
  - text: I'm okay. It's just... Every time my phone lights up, I think it might be Daniel. And then it isn't. I'm really sorry, Maya. That must be exhausting.
  - strong: Maya
  - text: It is. Thank you.
  - strong: Lucas
  - text: If you need anything, call me. Any time.
  - strong: Maya
  - text: I know. Thank you, Lucas.
  - strong: Sophie
  - text: We're going to keep looking.
  - strong: Eli
  - text: And we need to make sure we're looking after each other while we do.
  - strong: Noah
  - text: For once, I completely agree with Eli.
  - strong: Ana
  - text: Someone screenshot that.
  - strong: Noah
  - text: You know what's weird? Daniel would normally have about fourteen unread messages in here by now.
  - strong: Ana
  - text: And somehow he'd reply to the least important one.
  - strong: Sophie
  - text: Every single time.
  - strong: Maya
  - text: He'd send me something completely random and disappear for two hours.
  - strong: Lucas
  - text: Usually because he forgot he was holding his phone.
  - strong: Noah
  - text: Remember when he insisted he could organise an entire weekend trip himself?
  - strong: Ana
  - text: And forgot to sort out somewhere for us to stay?
  - strong: Maya
  - text: He called it an adventure.
  - strong: Lucas
  - text: I called it a terrible plan.
  - strong: Sophie
  - text: You still went along with it.
  - strong: Lucas
  - text: Somebody had to make sure we survived his planning.
  - strong: Noah
  - text: Honestly, that was one of our best weekends. Was Daniel always like that?
  - strong: Sophie
  - text: Pretty much. He could make the simplest thing unnecessarily complicated.
  - strong: Maya
  - text: But somehow, you never really minded.
  - strong: Noah
  - text: Wait. I think I've still got an old photo of us somewhere. Found it.
  - 'button "Open Noah''s photo: The seven original members of Same Old Chaos"':
    - img "The seven original members of Same Old Chaos"
  - text: Look at us.
  - strong: Ana
  - text: Oh no.
  - strong: Sophie
  - text: Why do you still have that?
  - strong: Noah
  - text: Historical preservation.
  - strong: Lucas
  - text: Delete it.
  - strong: Noah
  - text: Never.
  - strong: Maya
  - text: I remember that day.
  - strong: Eli
  - text: It's been a while since we were all together like that.
  - strong: Sophie
  - text: Daniel looks so happy. That's a lovely photo.
  - strong: Maya
  - text: It really is. I'm glad we still have it. It feels strange looking at it now. We were all together, and everything felt normal.
  - strong: Sophie
  - text: I miss him.
  - strong: Lucas
  - text: Me too.
  - strong: Noah
  - text: We all do.
  - strong: Ana
  - text: When was the last time we were actually all together?
  - strong: Noah
  - text: Not recently. Daniel kept cancelling things.
  - strong: Maya
  - text: He said he had a lot going on.
  - strong: Sophie
  - text: He barely called me towards the end. I thought he was just busy.
  - strong: Eli
  - text: He seemed like he had a lot on his mind.
  - strong: Maya
  - text: I asked him about it a few times. He always said everything was fine.
  - strong: Lucas
  - text: That's what he did. He'd say he was fine even when he clearly wasn't. Did any of you notice something unusual before he disappeared?
  - strong: Ana
  - text: Nothing that made sense at the time.
  - strong: Maya
  - text: Looking back, there are things I wish I'd paid more attention to.
  - strong: Noah
  - text: I kept telling myself he'd eventually turn up and apologise for disappearing from the group again.
  - strong: Ana
  - text: None of us thought it would become this.
  - strong: Lucas
  - text: We should've noticed sooner.
  - strong: Maya
  - text: Don't do that.
  - strong: Lucas
  - text: Do what?
  - strong: Maya
  - text: Blame yourself.
  - strong: Lucas
  - text: I'm not.
  - strong: Maya
  - text: Lucas...
  - strong: Lucas
  - text: I'm fine.
  - strong: Sophie
  - text: I've been thinking about going through some of Daniel's old messages. Maybe there's something we've overlooked.
  - strong: Maya
  - text: I've already looked through some of mine. I keep reading the same conversations.
  - strong: Ana
  - text: It might help if we each write down what we remember. Nothing complicated. Just things that stood out.
  - strong: Eli
  - text: That would be more useful than trying to remember everything at once.
  - strong: Lucas
  - text: We've already been talking about this for days.
  - strong: Sophie
  - text: And we still haven't found him.
  - strong: Lucas
  - text: I know that, Sophie. Maybe start with what each of you actually remembers.
  - strong: Ana
  - text: Exactly. We can work with that.
  - strong: Eli
  - text: As long as we don't mistake assumptions for facts.
  - strong: Noah
  - text: Maybe we should take it one thing at a time.
  - strong: Ana
  - text: Agreed. No need to overwhelm everyone.
  - strong: Sophie
  - text: If anyone remembers something, just tell us. Even if it doesn't seem important.
  - strong: Lucas
  - text: There is a difference between remembering something and sharing every private conversation Daniel ever had.
  - strong: Sophie
  - text: That's not what I meant.
  - strong: Lucas
  - text: I just think we need to be careful about what we share.
  - strong: Sophie
  - text: Of course.
  - strong: Lucas
  - text: Daniel trusted us with things. That doesn't mean everything he ever told us belongs in this group.
  - strong: Ana
  - text: Nobody's saying it does.
  - strong: Lucas
  - text: We have someone new here. Someone we've only just met. I'm not saying there's anything wrong with that. But shouldn't we at least talk about it first?
  - strong: Sophie
  - text: I'm trying to find my brother.
  - strong: Lucas
  - text: And I'm trying to make sure we don't make things worse.
  - strong: Maya
  - text: Can we please not argue about this? I understand your concerns. I'm not asking anyone to share anything private.
  - strong: Lucas
  - text: Thank you. That's all I'm trying to say.
  - strong: Sophie
  - text: I'm not going to share everything about Daniel with everyone. I know where the boundaries are.
  - strong: Lucas
  - text: Then why didn't you talk to us before adding someone?
  - strong: Sophie
  - text: I told you I was going to contact them.
  - strong: Lucas
  - text: Contacting someone and bringing them into our group are two different things.
  - strong: Noah
  - text: Okay. I think we're getting a bit off track here.
  - strong: Maya
  - text: Please.
  - strong: Sophie
  - text: What was I supposed to do, Lucas? Just wait?
  - strong: Lucas
  - text: No. That's not what I'm saying.
  - strong: Sophie
  - text: Because that's what it feels like. Every time I try something, someone tells me I shouldn't.
  - strong: Lucas
  - text: And every time I tell you to be careful, you act like I don't care about finding him.
  - strong: Sophie
  - text: I never said that.
  - strong: Lucas
  - text: You don't have to.
  - strong: Maya
  - text: Stop. Both of you.
  - strong: Ana
  - text: We're all exhausted.
  - strong: Eli
  - text: We need to stop turning this into an argument about who's doing enough. You're all trying to help Daniel. Nobody here is the enemy.
  - strong: Ana
  - text: Exactly.
  - strong: Lucas
  - text: I know that. I really do. I'm sorry. I shouldn't have let this turn into an argument. It's just been a long few days. Every time I open this group, we're talking about something else that might have happened to Daniel. And nobody actually knows anything. I can't keep doing this right now.
  - strong: Sophie
  - text: Lucas...
  - strong: Lucas
  - text: I'm not angry at you. I just need some space. If anything important happens, message me privately.
  - strong: Maya
  - text: Lucas, please don't go.
  - strong: Lucas
  - text: I'll still be here, Maya. You can call me whenever you need to. I just can't do the group chat right now. Lucas Grey left the group.
  - strong: Noah
  - text: Well... That didn't go the way I expected.
  - strong: Ana
  - text: He's been carrying a lot lately.
  - strong: Maya
  - text: He and Daniel have always been close. I think this has been harder on him than he's letting on.
  - strong: Sophie
  - text: I shouldn't have argued with him.
  - strong: Eli
  - text: Neither of you were trying to hurt each other.
  - strong: Ana
  - text: Give him some time. I'll check on him later.
  - strong: Noah
  - text: Yeah. Let's not make tonight any worse than it already is. You don't need to apologise. I understand everyone is worried.
  - strong: Sophie
  - text: Thank you. I really appreciate that.
  - strong: Maya
  - text: It's been a difficult few days for all of us. I'm sorry this was your first conversation with us.
  - strong: Noah
  - text: We're usually a lot more fun. Believe it or not.
  - strong: Ana
  - text: Don't worry. You'll get used to us.
  - strong: Sophie
  - text: Thanks for hearing everyone out.
  - strong: Eli
  - text: We'll talk again when things have settled down a little.
  - strong: Maya
  - text: Take care, everyone.
  - strong: Noah
  - text: Important announcement.
  - strong: Ana
  - text: Oh no.
  - strong: Noah
  - text: I have officially lost the ability to make decent coffee.
  - 'button "Open Noah''s photo: Spilled homemade coffee on a kitchen counter"':
    - img "Spilled homemade coffee on a kitchen counter"
  - strong: Maya
  - text: That implies you had the ability before.
  - strong: Noah
  - text: Unnecessary.
  - strong: Eli
  - text: Accurate, though.
  - strong: Maya
  - text: You guys. I'd still drink it.
  - strong: Noah
  - text: Finally. Someone with taste.
  - strong: Maya
  - text: It's nice seeing everyone talk again.
  - strong: Sophie
  - text: Can I ask you guys something? I found a separate card. The card said, “DO NOT CONTACT THE STARRED NUMBER.” It was Alex’s number. I've been wondering the same thing.
  - strong: Maya
  - text: I don't think any of us have a good explanation. Are we actually sure Daniel put the number there? No. That's still unknown.
  - strong: Eli
  - text: Exactly. Finding an entry doesn't tell you who created it.
  - strong: Ana
  - text: Could it have been a normal contact Daniel forgot about? Possibly.
  - strong: Ana
  - text: Then we shouldn't rule that out yet.
  - strong: Maya
  - text: Does anyone remember Daniel mentioning someone we hadn't met?
  - strong: Noah
  - text: He mentioned people from work sometimes.
  - strong: Eli
  - text: He didn't always explain who he was talking about. Could it have been work-related?
  - strong: Eli
  - text: Possibly. But that's a broad guess.
  - strong: Maya
  - text: He wasn't exactly telling us everything. Maybe he had his reasons.
  - strong: Maya
  - text: He usually did.
  - strong: Noah
  - text: I feel like we're going to drive ourselves crazy doing this. At least we're trying.
  - strong: Noah
  - text: Yeah. Better than staring at my phone all day.
  - strong: Sophie
  - text: I just don't want anyone treating [PLAYER_NAME] like they've done something wrong. Thanks, Sophie.
  - strong: Sophie
  - text: Of course.
  - strong: Maya
  - text: I might check in with Lucas later. He knew Daniel well. Do you think he remembers anything useful?
  - strong: Maya
  - text: I don’t know yet.
  - strong: Noah
  - text: Right. Before we all start imagining the worst again. Anyone planning to eat today? That depends. Are you cooking?
  - strong: Noah
  - text: Absolutely not. I've already demonstrated my abilities.
- navigation "Phone navigation":
  - button "Go home"
```

# Test source

```ts
  1   | import { playV11Mission } from './v11-recovery-playthrough'
  2   | import { playMission } from './chapter1-trace-v9'
  3   | import { readPrimarySave } from './scene01-helper'
  4   | import { expect, test, type Page } from '@playwright/test'
  5   | 
  6   | export async function playChapter2(page:Page,branch:0|2=2,{fromScene14=false,interrupt=false,v9=false,automatic=false,v11=false,capture=undefined as undefined | (()=>Promise<void>)}={}){
  7   | 
  8   |   const button=(name:string|RegExp)=>page.getByRole('button',{name,exact:typeof name==='string'})
  9   |   const reveal=async(target:ReturnType<typeof button>)=>{
  10  |     for(let i=0;i<36;i++){
  11  |       if(await target.isVisible()&&await target.isEnabled())return
  12  |       await page.clock.fastForward(15_000)
  13  |     }
> 14  |     await expect(target).toBeVisible()
      |                          ^ Error: expect(locator).toBeVisible() failed
  15  |   }
  16  |   const dismiss=async()=>{
  17  |     const control=button('Dismiss notification')
  18  |     for(let i=0;i<8&&await control.isVisible();i++)await control.click()
  19  |   }
  20  |   const app=async(name:string)=>{
  21  |     if(await button('Go home').isVisible())await button('Go home').click()
  22  |     await dismiss()
  23  |     await button(name).first().click()
  24  |   }
  25  |   const traceHome=async()=>{
  26  |     await app('Open TRACE')
  27  |     const back=page.getByRole('button',{name:/^(BACK TO TRACE|RETURN TO TIMELINE)$/})
  28  |     for(let i=0;i<4&&await back.isVisible();i++)await back.click()
  29  |   }
  30  |   const chat=async(name:string)=>{
  31  |     await app('Open Messages')
  32  |     const row=button(automatic&&name==='Open Unknown conversation'?'Open Cipher conversation':name)
  33  |     await reveal(row)
  34  |     await dismiss()
  35  |     await row.click()
  36  |   }
  37  |   const reload=async()=>{
  38  |     await page.waitForFunction(()=>!sessionStorage.getItem('the-archive-reboot:pending-save:v1'))
  39  |     await page.reload()
  40  |     const unlock=button('Unlock phone')
  41  |     const continueGame=button(/^CONTINUE GAME/)
  42  |     await expect(unlock.or(continueGame)).toBeVisible()
  43  |     if(await continueGame.isVisible())await continueGame.click()
  44  |     if(await unlock.isVisible())await unlock.click()
  45  |   }
  46  |   let sent=0
  47  |   const reply=async(count:number)=>{
  48  |     for(let i=0;i<count;i++){
  49  |       const choice=page.locator('.opening-v4-composer .scene01-options .opening-choice').nth(branch)
  50  |       await reveal(choice)
  51  |       await choice.click()
  52  |       await button('Send').click()
  53  |       sent++
  54  |       await page.clock.fastForward(15_000)
  55  |     }
  56  |   }
  57  |   const shareDiscrepancy=async()=>{
  58  |     const disclosure=page.locator('details').filter({has:page.getByText('Share evidence',{exact:true})})
  59  |     await reveal(disclosure.locator('summary'))
  60  |     await disclosure.locator('summary').click()
  61  |     await disclosure.getByRole('checkbox',{name:/starred entry appears/}).check()
  62  |     await button('Send selected evidence').click()
  63  |   }
  64  |   await chat('Open Same Old Chaos group conversation')
  65  |   await expect(page.getByLabel('Group participants')).not.toContainText('Lucas')
  66  |   await reply(2)
  67  |   if(branch===0)await shareDiscrepancy()
  68  |   await reply(3)
  69  |   await chat('Open Unknown conversation')
  70  |   if(interrupt){
  71  |     await reply(1)
  72  |     await reload()
  73  |     await chat('Open Unknown conversation')
  74  |     await reply(4)
  75  |   }else await reply(5)
  76  |   await traceHome()
  77  |   if(!v9){
  78  |   await reveal(button('Open revision reference'))
  79  |   await button('Open revision reference').click()
  80  |   }
  81  |   if(v11)await button('OPEN RECOVERED ARCHIVE').click()
  82  |   const ending=page.getByRole('dialog',{name:'Chapter 2 complete'})
  83  |   if(v9)await reveal(ending)
  84  |   await expect(ending).toBeVisible()
  85  |   if(v9){
  86  |     await page.screenshot({path:test.info().outputPath('chapter2-completion.png')})
  87  |     await ending.getByRole('button',{name:'Return to phone'}).click()
  88  |     try { await expect(ending).not.toBeVisible({timeout:30_000}) }
  89  |     catch (error) {
  90  |       console.log('Ending save diagnostic:',await page.evaluate(() => ({journalError:(window as Window & {journalWriteError?:string}).journalWriteError ?? 'none observed', pending:sessionStorage.getItem('the-archive-reboot:pending-save:v1') !== null})))
  91  |       throw error
  92  |     }
  93  |     await expect(page.getByRole('button',{name:'Open TRACE',exact:true})).toBeVisible()
  94  |     await reload()
  95  |     const save=await readPrimarySave(page)
  96  |     expect(save.traceCampaign?.completed).toBe(v11?4:8)
  97  |     expect(save.deliveredEvents).toContain('TA-CH03-ELIGIBLE')
  98  |     expect(save.unlockedEpisodes).toContain('chapter3')
  99  |     expect(save.chapter2Finale?.revision).toBe(true)
  100 |   }
  101 |   expect(sent).toBe(10)
  102 | }
  103 | 
  104 | 
  105 | 
```