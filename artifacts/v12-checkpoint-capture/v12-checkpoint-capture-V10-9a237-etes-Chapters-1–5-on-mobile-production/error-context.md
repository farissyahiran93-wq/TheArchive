# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: v12-checkpoint-capture.spec.ts >> V10 compatibility save completes Chapters 1–5 on mobile
- Location: tests\e2e\v12-checkpoint-capture.spec.ts:34:43

# Error details

```
TimeoutError: locator.click: Timeout 15000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Send', exact: true })
    - locator resolved to <button class="opening-primary">…</button>
  - attempting click action
    - waiting for element to be visible, enabled and stable
    - element is visible, enabled and stable
    - scrolling into view if needed
    - done scrolling
    - performing click action

```

# Page snapshot

```yaml
- generic [ref=f5e2]:
  - generic [ref=f5e4]:
    - generic "Local time 11:46 PM" [ref=f5e5]: 11:46 PM
    - region "Same Old Chaos group conversation" [ref=f5e22]:
      - generic [ref=f5e23]:
        - button "Back to inbox" [ref=f5e24] [cursor=pointer]
        - generic [ref=f5e27]: SC
        - generic [ref=f5e28]:
          - strong [ref=f5e29]: Same Old Chaos
          - generic "Group participants" [ref=f5e30]: 7 members · You, Daniel, Sophie, Maya, Noah, Ana, Eli
        - button "View Same Old Chaos group info" [ref=f5e31] [cursor=pointer]
      - generic [ref=f5e32]:
        - generic [ref=f5e33]: Wednesday, October 21 · 08:00 PM
        - generic [ref=f5e34]: Sophie added Alex to Same Old Chaos.
        - generic [ref=f5e36]:
          - strong [ref=f5e37]: Noah
          - generic [ref=f5e38]: Wait.
        - generic [ref=f5e39]:
          - generic "Noah online" [ref=f5e42]
          - generic [ref=f5e43]: Did we just get a new member?
        - generic [ref=f5e45]:
          - generic "Ana online" [ref=f5e48]
          - generic [ref=f5e49]:
            - strong [ref=f5e50]: Ana
            - generic [ref=f5e51]: Apparently we did.
        - generic [ref=f5e53]:
          - strong [ref=f5e54]: Noah
          - generic [ref=f5e55]: Wow.
        - generic [ref=f5e56]:
          - generic "Noah online" [ref=f5e59]
          - generic [ref=f5e60]: I didn't even know we were accepting applications.
        - generic [ref=f5e65]:
          - strong [ref=f5e66]: Sophie
          - generic [ref=f5e67]: Noah 😭
        - generic [ref=f5e69]:
          - strong [ref=f5e70]: Maya
          - generic [ref=f5e71]: Hi there.
        - generic [ref=f5e72]:
          - generic "Maya online" [ref=f5e75]
          - generic [ref=f5e76]: Sorry, we're not usually this confusing.
        - generic [ref=f5e78]:
          - generic "Ana online" [ref=f5e81]
          - generic [ref=f5e82]:
            - strong [ref=f5e83]: Ana
            - generic [ref=f5e84]: Speak for yourself.
        - generic [ref=f5e85]:
          - generic "Eli online" [ref=f5e88]
          - generic [ref=f5e89]:
            - strong [ref=f5e90]: Eli
            - generic [ref=f5e91]: Hey. Welcome.
        - generic [ref=f5e93]:
          - strong [ref=f5e94]: Lucas
          - generic [ref=f5e95]: Sophie?
        - generic [ref=f5e96]: Who's this?
        - generic [ref=f5e102]:
          - strong [ref=f5e103]: Sophie
          - generic [ref=f5e104]: Someone I've been talking to about Daniel.
        - generic [ref=f5e105]: I thought it would be better if we could all talk together.
        - generic [ref=f5e111]:
          - strong [ref=f5e112]: Noah
          - generic [ref=f5e113]: Well, in that case...
        - generic [ref=f5e114]: Welcome to Same Old Chaos.
        - generic [ref=f5e117]:
          - generic "Noah online" [ref=f5e120]
          - generic [ref=f5e121]: The name is unfortunately very accurate.
        - generic [ref=f5e123]: Hey everyone. Nice to meet you.
        - generic [ref=f5e126]:
          - generic "Noah online" [ref=f5e129]
          - generic [ref=f5e130]:
            - strong [ref=f5e131]: Noah
            - generic [ref=f5e132]: See? Already more polite than half the people here.
        - generic [ref=f5e133]:
          - generic "Ana online" [ref=f5e136]
          - generic [ref=f5e137]:
            - strong [ref=f5e138]: Ana
            - generic [ref=f5e139]: Don't encourage him.
        - generic [ref=f5e143]:
          - strong [ref=f5e144]: Sophie
          - generic [ref=f5e145]: Maybe we should actually introduce ourselves properly.
        - generic [ref=f5e147]:
          - strong [ref=f5e148]: Noah
          - generic [ref=f5e149]: Fine.
        - generic [ref=f5e150]:
          - generic "Noah online" [ref=f5e153]
          - generic [ref=f5e154]: I'm Noah. The reasonable one.
        - generic [ref=f5e157]:
          - strong [ref=f5e158]: Ana
          - generic [ref=f5e159]: He's not.
        - generic [ref=f5e160]:
          - generic "Ana online" [ref=f5e163]
          - generic [ref=f5e164]: I'm Ana, by the way.
        - generic [ref=f5e166]:
          - generic "Eli online" [ref=f5e169]
          - generic [ref=f5e170]:
            - strong [ref=f5e171]: Eli
            - generic [ref=f5e172]: Eli. Nice to meet you.
        - generic [ref=f5e174]:
          - strong [ref=f5e175]: Maya
          - generic [ref=f5e176]: I'm Maya.
        - generic [ref=f5e177]:
          - generic "Maya online" [ref=f5e180]
          - generic [ref=f5e181]: Daniel's fiancée.
        - generic [ref=f5e184]:
          - strong [ref=f5e185]: Lucas
          - generic [ref=f5e186]: Lucas.
        - generic [ref=f5e187]: Daniel and I have been friends for years.
        - generic [ref=f5e192]:
          - generic "Noah online" [ref=f5e195]
          - generic [ref=f5e196]:
            - strong [ref=f5e197]: Noah
            - generic [ref=f5e198]: And Sophie is the person responsible for adding you to this mess.
        - generic [ref=f5e202]:
          - strong [ref=f5e203]: Sophie
          - generic [ref=f5e204]: Very helpful introduction, thanks.
        - generic [ref=f5e206]:
          - strong [ref=f5e207]: Lucas
          - generic [ref=f5e208]: Okay, introductions aside.
        - generic [ref=f5e209]: What exactly does this have to do with Daniel?
        - generic [ref=f5e215]:
          - strong [ref=f5e216]: Sophie
          - generic [ref=f5e217]: I found their number in Daniel's contacts.
        - generic [ref=f5e218]: I reached out because I wanted to know if they knew him.
        - generic [ref=f5e226]:
          - strong [ref=f5e227]: Lucas
          - generic [ref=f5e228]: And?
        - generic [ref=f5e232]:
          - strong [ref=f5e233]: Sophie
          - generic [ref=f5e234]: They don't seem to know him.
        - generic [ref=f5e238]:
          - strong [ref=f5e239]: Lucas
          - generic [ref=f5e240]: So why are we bringing someone into the group when we don't know what the connection is?
        - generic [ref=f5e242]:
          - strong [ref=f5e243]: Maya
          - generic [ref=f5e244]: Lucas.
        - generic [ref=f5e245]:
          - generic "Maya online" [ref=f5e248]
          - generic [ref=f5e249]: Let them explain.
        - generic [ref=f5e251]: I don't know what my connection is, but I'm willing to help if I can.
        - generic [ref=f5e257]:
          - strong [ref=f5e258]: Sophie
          - generic [ref=f5e259]: And I really appreciate that.
        - generic [ref=f5e261]:
          - strong [ref=f5e262]: Lucas
          - generic [ref=f5e263]: I understand.
        - generic [ref=f5e264]: I'm just not sure what we're expecting to find.
        - generic [ref=f5e269]:
          - generic "Eli online" [ref=f5e272]
          - generic [ref=f5e273]:
            - strong [ref=f5e274]: Eli
            - generic [ref=f5e275]: We don't need to have all the answers right now.
        - generic [ref=f5e277]:
          - strong [ref=f5e278]: Ana
          - generic [ref=f5e279]: Exactly.
        - generic [ref=f5e280]:
          - generic "Ana online" [ref=f5e283]
          - generic [ref=f5e284]: We're just talking.
        - generic [ref=f5e287]:
          - strong [ref=f5e288]: Sophie
          - generic [ref=f5e289]: Nobody's expecting you to solve everything.
        - generic [ref=f5e290]: I just thought it might help if everyone knew what was going on.
        - generic [ref=f5e295]:
          - generic "Noah online" [ref=f5e298]
          - generic [ref=f5e299]:
            - strong [ref=f5e300]: Noah
            - generic [ref=f5e301]: Which would be a refreshing change for this group.
        - generic [ref=f5e302]:
          - generic "Maya online" [ref=f5e305]
          - generic [ref=f5e306]:
            - strong [ref=f5e307]: Maya
            - generic [ref=f5e308]: Noah.
        - generic [ref=f5e309]:
          - generic "Noah online" [ref=f5e312]
          - generic [ref=f5e313]:
            - strong [ref=f5e314]: Noah
            - generic [ref=f5e315]: Sorry. Bad timing.
        - generic [ref=f5e316]:
          - generic "Ana online" [ref=f5e319]
          - generic [ref=f5e320]:
            - strong [ref=f5e321]: Ana
            - generic [ref=f5e322]: Maya, have you managed to get some rest today?
        - generic [ref=f5e323]:
          - generic "Maya online" [ref=f5e326]
          - generic [ref=f5e327]:
            - strong [ref=f5e328]: Maya
            - generic [ref=f5e329]: A little.
        - generic [ref=f5e333]:
          - strong [ref=f5e334]: Sophie
          - generic [ref=f5e335]: You said that yesterday too.
        - generic [ref=f5e336]:
          - generic "Maya online" [ref=f5e339]
          - generic [ref=f5e340]:
            - strong [ref=f5e341]: Maya
            - generic [ref=f5e342]: I know.
        - generic [ref=f5e343]:
          - generic "Noah online" [ref=f5e346]
          - generic [ref=f5e347]:
            - strong [ref=f5e348]: Noah
            - generic [ref=f5e349]: Did you at least eat something?
        - generic [ref=f5e350]:
          - generic "Maya online" [ref=f5e353]
          - generic [ref=f5e354]:
            - strong [ref=f5e355]: Maya
            - generic [ref=f5e356]: Yes, Noah.
        - generic [ref=f5e357]:
          - generic "Noah online" [ref=f5e360]
          - generic [ref=f5e361]:
            - strong [ref=f5e362]: Noah
            - generic [ref=f5e363]: Something that wasn't coffee?
        - generic [ref=f5e364]:
          - generic "Maya online" [ref=f5e367]
          - generic [ref=f5e368]:
            - strong [ref=f5e369]: Maya
            - generic [ref=f5e370]: Coffee doesn't count as food, Noah.
        - generic [ref=f5e371]:
          - generic "Noah online" [ref=f5e374]
          - generic [ref=f5e375]:
            - strong [ref=f5e376]: Noah
            - generic [ref=f5e377]: That's exactly what I'm saying.
        - generic [ref=f5e379]:
          - strong [ref=f5e380]: Maya
          - generic [ref=f5e381]: I'm okay.
        - generic [ref=f5e382]: It's just...
        - generic [ref=f5e385]: Every time my phone lights up, I think it might be Daniel.
        - generic [ref=f5e388]:
          - generic "Maya online" [ref=f5e391]
          - generic [ref=f5e392]: And then it isn't.
        - generic [ref=f5e394]: I'm really sorry, Maya. That must be exhausting.
        - generic [ref=f5e398]:
          - strong [ref=f5e399]: Maya
          - generic [ref=f5e400]: It is.
        - generic [ref=f5e401]:
          - generic "Maya online" [ref=f5e404]
          - generic [ref=f5e405]: Thank you.
        - generic [ref=f5e408]:
          - strong [ref=f5e409]: Lucas
          - generic [ref=f5e410]: If you need anything, call me.
        - generic [ref=f5e411]: Any time.
        - generic [ref=f5e417]:
          - strong [ref=f5e418]: Maya
          - generic [ref=f5e419]: I know.
        - generic [ref=f5e420]:
          - generic "Maya online" [ref=f5e423]
          - generic [ref=f5e424]: Thank you, Lucas.
        - generic [ref=f5e429]:
          - strong [ref=f5e430]: Sophie
          - generic [ref=f5e431]: We're going to keep looking.
        - generic [ref=f5e432]:
          - generic "Eli online" [ref=f5e435]
          - generic [ref=f5e436]:
            - strong [ref=f5e437]: Eli
            - generic [ref=f5e438]: And we need to make sure we're looking after each other while we do.
        - generic [ref=f5e439]:
          - generic "Noah online" [ref=f5e442]
          - generic [ref=f5e443]:
            - strong [ref=f5e444]: Noah
            - generic [ref=f5e445]: For once, I completely agree with Eli.
        - generic [ref=f5e446]:
          - generic "Ana online" [ref=f5e449]
          - generic [ref=f5e450]:
            - strong [ref=f5e451]: Ana
            - generic [ref=f5e452]: Someone screenshot that.
        - generic [ref=f5e454]:
          - strong [ref=f5e455]: Noah
          - generic [ref=f5e456]: You know what's weird?
        - generic [ref=f5e457]:
          - generic "Noah online" [ref=f5e460]
          - generic [ref=f5e461]: Daniel would normally have about fourteen unread messages in here by now.
        - generic [ref=f5e463]:
          - generic "Ana online" [ref=f5e466]
          - generic [ref=f5e467]:
            - strong [ref=f5e468]: Ana
            - generic [ref=f5e469]: And somehow he'd reply to the least important one.
        - generic [ref=f5e473]:
          - strong [ref=f5e474]: Sophie
          - generic [ref=f5e475]: Every single time.
        - generic [ref=f5e476]:
          - generic "Maya online" [ref=f5e479]
          - generic [ref=f5e480]:
            - strong [ref=f5e481]: Maya
            - generic [ref=f5e482]: He'd send me something completely random and disappear for two hours.
        - generic [ref=f5e486]:
          - strong [ref=f5e487]: Lucas
          - generic [ref=f5e488]: Usually because he forgot he was holding his phone.
        - generic [ref=f5e489]:
          - generic "Noah online" [ref=f5e492]
          - generic [ref=f5e493]:
            - strong [ref=f5e494]: Noah
            - generic [ref=f5e495]: Remember when he insisted he could organise an entire weekend trip himself?
        - generic [ref=f5e496]:
          - generic "Ana online" [ref=f5e499]
          - generic [ref=f5e500]:
            - strong [ref=f5e501]: Ana
            - generic [ref=f5e502]: And forgot to sort out somewhere for us to stay?
        - generic [ref=f5e503]:
          - generic "Maya online" [ref=f5e506]
          - generic [ref=f5e507]:
            - strong [ref=f5e508]: Maya
            - generic [ref=f5e509]: He called it an adventure.
        - generic [ref=f5e513]:
          - strong [ref=f5e514]: Lucas
          - generic [ref=f5e515]: I called it a terrible plan.
        - generic [ref=f5e519]:
          - strong [ref=f5e520]: Sophie
          - generic [ref=f5e521]: You still went along with it.
        - generic [ref=f5e525]:
          - strong [ref=f5e526]: Lucas
          - generic [ref=f5e527]: Somebody had to make sure we survived his planning.
        - generic [ref=f5e528]:
          - generic "Noah online" [ref=f5e531]
          - generic [ref=f5e532]:
            - strong [ref=f5e533]: Noah
            - generic [ref=f5e534]: Honestly, that was one of our best weekends.
        - generic [ref=f5e535]: Was Daniel always like that?
        - generic [ref=f5e539]:
          - strong [ref=f5e540]: Sophie
          - generic [ref=f5e541]: Pretty much.
        - generic [ref=f5e542]: He could make the simplest thing unnecessarily complicated.
        - generic [ref=f5e547]:
          - generic "Maya online" [ref=f5e550]
          - generic [ref=f5e551]:
            - strong [ref=f5e552]: Maya
            - generic [ref=f5e553]: But somehow, you never really minded.
        - generic [ref=f5e555]:
          - strong [ref=f5e556]: Noah
          - generic [ref=f5e557]: Wait.
        - generic [ref=f5e558]: I think I've still got an old photo of us somewhere.
        - generic [ref=f5e561]: Found it.
        - generic:
          - generic:
            - generic:
              - 'button "Open Noah''s photo: The seven original members of Same Old Chaos"':
                - img "The seven original members of Same Old Chaos"
        - generic [ref=f5e564]:
          - generic "Noah online" [ref=f5e567]
          - generic [ref=f5e568]: Look at us.
        - generic [ref=f5e570]:
          - generic "Ana online" [ref=f5e573]
          - generic [ref=f5e574]:
            - strong [ref=f5e575]: Ana
            - generic [ref=f5e576]: Oh no.
        - generic [ref=f5e580]:
          - strong [ref=f5e581]: Sophie
          - generic [ref=f5e582]: Why do you still have that?
        - generic [ref=f5e583]:
          - generic "Noah online" [ref=f5e586]
          - generic [ref=f5e587]:
            - strong [ref=f5e588]: Noah
            - generic [ref=f5e589]: Historical preservation.
        - generic [ref=f5e593]:
          - strong [ref=f5e594]: Lucas
          - generic [ref=f5e595]: Delete it.
        - generic [ref=f5e596]:
          - generic "Noah online" [ref=f5e599]
          - generic [ref=f5e600]:
            - strong [ref=f5e601]: Noah
            - generic [ref=f5e602]: Never.
        - generic [ref=f5e603]:
          - generic "Maya online" [ref=f5e606]
          - generic [ref=f5e607]:
            - strong [ref=f5e608]: Maya
            - generic [ref=f5e609]: I remember that day.
        - generic [ref=f5e610]:
          - generic "Eli online" [ref=f5e613]
          - generic [ref=f5e614]:
            - strong [ref=f5e615]: Eli
            - generic [ref=f5e616]: It's been a while since we were all together like that.
        - generic [ref=f5e620]:
          - strong [ref=f5e621]: Sophie
          - generic [ref=f5e622]: Daniel looks so happy.
        - generic [ref=f5e623]: That's a lovely photo.
        - generic [ref=f5e627]:
          - strong [ref=f5e628]: Maya
          - generic [ref=f5e629]: It really is.
        - generic [ref=f5e630]: I'm glad we still have it.
        - generic [ref=f5e633]: It feels strange looking at it now.
        - generic [ref=f5e636]:
          - generic "Maya online" [ref=f5e639]
          - generic [ref=f5e640]: We were all together, and everything felt normal.
        - generic [ref=f5e645]:
          - strong [ref=f5e646]: Sophie
          - generic [ref=f5e647]: I miss him.
        - generic [ref=f5e651]:
          - strong [ref=f5e652]: Lucas
          - generic [ref=f5e653]: Me too.
        - generic [ref=f5e654]:
          - generic "Noah online" [ref=f5e657]
          - generic [ref=f5e658]:
            - strong [ref=f5e659]: Noah
            - generic [ref=f5e660]: We all do.
        - generic [ref=f5e661]:
          - generic "Ana online" [ref=f5e664]
          - generic [ref=f5e665]:
            - strong [ref=f5e666]: Ana
            - generic [ref=f5e667]: When was the last time we were actually all together?
        - generic [ref=f5e669]:
          - strong [ref=f5e670]: Noah
          - generic [ref=f5e671]: Not recently.
        - generic [ref=f5e672]:
          - generic "Noah online" [ref=f5e675]
          - generic [ref=f5e676]: Daniel kept cancelling things.
        - generic [ref=f5e678]:
          - generic "Maya online" [ref=f5e681]
          - generic [ref=f5e682]:
            - strong [ref=f5e683]: Maya
            - generic [ref=f5e684]: He said he had a lot going on.
        - generic [ref=f5e686]:
          - strong [ref=f5e687]: Sophie
          - generic [ref=f5e688]: He barely called me towards the end.
        - generic [ref=f5e689]: I thought he was just busy.
        - generic [ref=f5e694]:
          - generic "Eli online" [ref=f5e697]
          - generic [ref=f5e698]:
            - strong [ref=f5e699]: Eli
            - generic [ref=f5e700]: He seemed like he had a lot on his mind.
        - generic [ref=f5e702]:
          - strong [ref=f5e703]: Maya
          - generic [ref=f5e704]: I asked him about it a few times.
        - generic [ref=f5e705]:
          - generic "Maya online" [ref=f5e708]
          - generic [ref=f5e709]: He always said everything was fine.
        - generic [ref=f5e712]:
          - strong [ref=f5e713]: Lucas
          - generic [ref=f5e714]: That's what he did.
        - generic [ref=f5e715]: He'd say he was fine even when he clearly wasn't.
        - generic [ref=f5e720]: Did any of you notice something unusual before he disappeared?
        - generic [ref=f5e723]:
          - generic "Ana online" [ref=f5e726]
          - generic [ref=f5e727]:
            - strong [ref=f5e728]: Ana
            - generic [ref=f5e729]: Nothing that made sense at the time.
        - generic [ref=f5e730]:
          - generic "Maya online" [ref=f5e733]
          - generic [ref=f5e734]:
            - strong [ref=f5e735]: Maya
            - generic [ref=f5e736]: Looking back, there are things I wish I'd paid more attention to.
        - generic [ref=f5e737]:
          - generic "Noah online" [ref=f5e740]
          - generic [ref=f5e741]:
            - strong [ref=f5e742]: Noah
            - generic [ref=f5e743]: I kept telling myself he'd eventually turn up and apologise for disappearing from the group again.
        - generic [ref=f5e744]:
          - generic "Ana online" [ref=f5e747]
          - generic [ref=f5e748]:
            - strong [ref=f5e749]: Ana
            - generic [ref=f5e750]: None of us thought it would become this.
        - generic [ref=f5e754]:
          - strong [ref=f5e755]: Lucas
          - generic [ref=f5e756]: We should've noticed sooner.
        - generic [ref=f5e757]:
          - generic "Maya online" [ref=f5e760]
          - generic [ref=f5e761]:
            - strong [ref=f5e762]: Maya
            - generic [ref=f5e763]: Don't do that.
        - generic [ref=f5e767]:
          - strong [ref=f5e768]: Lucas
          - generic [ref=f5e769]: Do what?
        - generic [ref=f5e770]:
          - generic "Maya online" [ref=f5e773]
          - generic [ref=f5e774]:
            - strong [ref=f5e775]: Maya
            - generic [ref=f5e776]: Blame yourself.
        - generic [ref=f5e780]:
          - strong [ref=f5e781]: Lucas
          - generic [ref=f5e782]: I'm not.
        - generic [ref=f5e783]:
          - generic "Maya online" [ref=f5e786]
          - generic [ref=f5e787]:
            - strong [ref=f5e788]: Maya
            - generic [ref=f5e789]: Lucas...
        - generic [ref=f5e793]:
          - strong [ref=f5e794]: Lucas
          - generic [ref=f5e795]: I'm fine.
        - generic [ref=f5e797]:
          - strong [ref=f5e798]: Sophie
          - generic [ref=f5e799]: I've been thinking about going through some of Daniel's old messages.
        - generic [ref=f5e800]: Maybe there's something we've overlooked.
        - generic [ref=f5e806]:
          - strong [ref=f5e807]: Maya
          - generic [ref=f5e808]: I've already looked through some of mine.
        - generic [ref=f5e809]:
          - generic "Maya online" [ref=f5e812]
          - generic [ref=f5e813]: I keep reading the same conversations.
        - generic [ref=f5e816]:
          - strong [ref=f5e817]: Ana
          - generic [ref=f5e818]: It might help if we each write down what we remember.
        - generic [ref=f5e819]: Nothing complicated.
        - generic [ref=f5e822]:
          - generic "Ana online" [ref=f5e825]
          - generic [ref=f5e826]: Just things that stood out.
        - generic [ref=f5e828]:
          - generic "Eli online" [ref=f5e831]
          - generic [ref=f5e832]:
            - strong [ref=f5e833]: Eli
            - generic [ref=f5e834]: That would be more useful than trying to remember everything at once.
        - generic [ref=f5e838]:
          - strong [ref=f5e839]: Lucas
          - generic [ref=f5e840]: We've already been talking about this for days.
        - generic [ref=f5e844]:
          - strong [ref=f5e845]: Sophie
          - generic [ref=f5e846]: And we still haven't found him.
        - generic [ref=f5e850]:
          - strong [ref=f5e851]: Lucas
          - generic [ref=f5e852]: I know that, Sophie.
        - generic [ref=f5e853]: Maybe start with what each of you actually remembers.
        - generic [ref=f5e857]:
          - strong [ref=f5e858]: Ana
          - generic [ref=f5e859]: Exactly.
        - generic [ref=f5e860]:
          - generic "Ana online" [ref=f5e863]
          - generic [ref=f5e864]: We can work with that.
        - generic [ref=f5e866]:
          - generic "Eli online" [ref=f5e869]
          - generic [ref=f5e870]:
            - strong [ref=f5e871]: Eli
            - generic [ref=f5e872]: As long as we don't mistake assumptions for facts.
        - generic [ref=f5e873]:
          - generic "Noah online" [ref=f5e876]
          - generic [ref=f5e877]:
            - strong [ref=f5e878]: Noah
            - generic [ref=f5e879]: Maybe we should take it one thing at a time.
        - generic [ref=f5e881]:
          - strong [ref=f5e882]: Ana
          - generic [ref=f5e883]: Agreed.
        - generic [ref=f5e884]:
          - generic "Ana online" [ref=f5e887]
          - generic [ref=f5e888]: No need to overwhelm everyone.
        - generic [ref=f5e891]:
          - strong [ref=f5e892]: Sophie
          - generic [ref=f5e893]: If anyone remembers something, just tell us.
        - generic [ref=f5e894]: Even if it doesn't seem important.
        - generic [ref=f5e902]:
          - strong [ref=f5e903]: Lucas
          - generic [ref=f5e904]: There is a difference between remembering something and sharing every private conversation Daniel ever had.
        - generic [ref=f5e908]:
          - strong [ref=f5e909]: Sophie
          - generic [ref=f5e910]: That's not what I meant.
        - generic [ref=f5e914]:
          - strong [ref=f5e915]: Lucas
          - generic [ref=f5e916]: I just think we need to be careful about what we share.
        - generic [ref=f5e920]:
          - strong [ref=f5e921]: Sophie
          - generic [ref=f5e922]: Of course.
        - generic [ref=f5e924]:
          - strong [ref=f5e925]: Lucas
          - generic [ref=f5e926]: Daniel trusted us with things.
        - generic [ref=f5e927]: That doesn't mean everything he ever told us belongs in this group.
        - generic [ref=f5e932]:
          - generic "Ana online" [ref=f5e935]
          - generic [ref=f5e936]:
            - strong [ref=f5e937]: Ana
            - generic [ref=f5e938]: Nobody's saying it does.
        - generic [ref=f5e940]:
          - strong [ref=f5e941]: Lucas
          - generic [ref=f5e942]: We have someone new here.
        - generic [ref=f5e943]: Someone we've only just met.
        - generic [ref=f5e946]: I'm not saying there's anything wrong with that.
        - generic [ref=f5e949]: But shouldn't we at least talk about it first?
        - generic [ref=f5e957]:
          - strong [ref=f5e958]: Sophie
          - generic [ref=f5e959]: I'm trying to find my brother.
        - generic [ref=f5e963]:
          - strong [ref=f5e964]: Lucas
          - generic [ref=f5e965]: And I'm trying to make sure we don't make things worse.
        - generic [ref=f5e966]:
          - generic "Maya online" [ref=f5e969]
          - generic [ref=f5e970]:
            - strong [ref=f5e971]: Maya
            - generic [ref=f5e972]: Can we please not argue about this?
        - generic [ref=f5e973]: I understand your concerns. I'm not asking anyone to share anything private.
        - generic [ref=f5e977]:
          - strong [ref=f5e978]: Lucas
          - generic [ref=f5e979]: Thank you.
        - generic [ref=f5e980]: That's all I'm trying to say.
        - generic [ref=f5e986]:
          - strong [ref=f5e987]: Sophie
          - generic [ref=f5e988]: I'm not going to share everything about Daniel with everyone.
        - generic [ref=f5e989]: I know where the boundaries are.
        - generic [ref=f5e997]:
          - strong [ref=f5e998]: Lucas
          - generic [ref=f5e999]: Then why didn't you talk to us before adding someone?
        - generic [ref=f5e1003]:
          - strong [ref=f5e1004]: Sophie
          - generic [ref=f5e1005]: I told you I was going to contact them.
        - generic [ref=f5e1009]:
          - strong [ref=f5e1010]: Lucas
          - generic [ref=f5e1011]: Contacting someone and bringing them into our group are two different things.
        - generic [ref=f5e1013]:
          - strong [ref=f5e1014]: Noah
          - generic [ref=f5e1015]: Okay.
        - generic [ref=f5e1016]:
          - generic "Noah online" [ref=f5e1019]
          - generic [ref=f5e1020]: I think we're getting a bit off track here.
        - generic [ref=f5e1022]:
          - generic "Maya online" [ref=f5e1025]
          - generic [ref=f5e1026]:
            - strong [ref=f5e1027]: Maya
            - generic [ref=f5e1028]: Please.
        - generic [ref=f5e1030]:
          - strong [ref=f5e1031]: Sophie
          - generic [ref=f5e1032]: What was I supposed to do, Lucas?
        - generic [ref=f5e1033]: Just wait?
        - generic [ref=f5e1039]:
          - strong [ref=f5e1040]: Lucas
          - generic [ref=f5e1041]: No.
        - generic [ref=f5e1042]: That's not what I'm saying.
        - generic [ref=f5e1048]:
          - strong [ref=f5e1049]: Sophie
          - generic [ref=f5e1050]: Because that's what it feels like.
        - generic [ref=f5e1051]: Every time I try something, someone tells me I shouldn't.
        - generic [ref=f5e1059]:
          - strong [ref=f5e1060]: Lucas
          - generic [ref=f5e1061]: And every time I tell you to be careful, you act like I don't care about finding him.
        - generic [ref=f5e1065]:
          - strong [ref=f5e1066]: Sophie
          - generic [ref=f5e1067]: I never said that.
        - generic [ref=f5e1071]:
          - strong [ref=f5e1072]: Lucas
          - generic [ref=f5e1073]: You don't have to.
        - generic [ref=f5e1075]:
          - strong [ref=f5e1076]: Maya
          - generic [ref=f5e1077]: Stop.
        - generic [ref=f5e1078]:
          - generic "Maya online" [ref=f5e1081]
          - generic [ref=f5e1082]: Both of you.
        - generic [ref=f5e1084]:
          - generic "Ana online" [ref=f5e1087]
          - generic [ref=f5e1088]:
            - strong [ref=f5e1089]: Ana
            - generic [ref=f5e1090]: We're all exhausted.
        - generic [ref=f5e1091]:
          - generic "Eli online" [ref=f5e1094]
          - generic [ref=f5e1095]:
            - strong [ref=f5e1096]: Eli
            - generic [ref=f5e1097]: We need to stop turning this into an argument about who's doing enough.
        - generic [ref=f5e1098]: You're all trying to help Daniel. Nobody here is the enemy.
        - generic [ref=f5e1101]:
          - generic "Ana online" [ref=f5e1104]
          - generic [ref=f5e1105]:
            - strong [ref=f5e1106]: Ana
            - generic [ref=f5e1107]: Exactly.
        - generic [ref=f5e1109]:
          - strong [ref=f5e1110]: Lucas
          - generic [ref=f5e1111]: I know that.
        - generic [ref=f5e1112]: I really do.
        - generic [ref=f5e1115]: I'm sorry.
        - generic [ref=f5e1118]: I shouldn't have let this turn into an argument.
        - generic [ref=f5e1121]: It's just been a long few days.
        - generic [ref=f5e1124]: Every time I open this group, we're talking about something else that might have happened to Daniel.
        - generic [ref=f5e1127]: And nobody actually knows anything.
        - generic [ref=f5e1130]: I can't keep doing this right now.
        - generic [ref=f5e1138]:
          - strong [ref=f5e1139]: Sophie
          - generic [ref=f5e1140]: Lucas...
        - generic [ref=f5e1142]:
          - strong [ref=f5e1143]: Lucas
          - generic [ref=f5e1144]: I'm not angry at you.
        - generic [ref=f5e1145]: I just need some space.
        - generic [ref=f5e1148]: If anything important happens, message me privately.
        - generic [ref=f5e1153]:
          - generic "Maya online" [ref=f5e1156]
          - generic [ref=f5e1157]:
            - strong [ref=f5e1158]: Maya
            - generic [ref=f5e1159]: Lucas, please don't go.
        - generic [ref=f5e1161]:
          - strong [ref=f5e1162]: Lucas
          - generic [ref=f5e1163]: I'll still be here, Maya.
        - generic [ref=f5e1164]: You can call me whenever you need to.
        - generic [ref=f5e1167]: I just can't do the group chat right now.
        - generic [ref=f5e1172]: Lucas Grey left the group.
        - generic [ref=f5e1174]:
          - strong [ref=f5e1175]: Noah
          - generic [ref=f5e1176]: Well...
        - generic [ref=f5e1177]:
          - generic "Noah online" [ref=f5e1180]
          - generic [ref=f5e1181]: That didn't go the way I expected.
        - generic [ref=f5e1183]:
          - generic "Ana online" [ref=f5e1186]
          - generic [ref=f5e1187]:
            - strong [ref=f5e1188]: Ana
            - generic [ref=f5e1189]: He's been carrying a lot lately.
        - generic [ref=f5e1191]:
          - strong [ref=f5e1192]: Maya
          - generic [ref=f5e1193]: He and Daniel have always been close.
        - generic [ref=f5e1194]:
          - generic "Maya online" [ref=f5e1197]
          - generic [ref=f5e1198]: I think this has been harder on him than he's letting on.
        - generic [ref=f5e1203]:
          - strong [ref=f5e1204]: Sophie
          - generic [ref=f5e1205]: I shouldn't have argued with him.
        - generic [ref=f5e1206]:
          - generic "Eli online" [ref=f5e1209]
          - generic [ref=f5e1210]:
            - strong [ref=f5e1211]: Eli
            - generic [ref=f5e1212]: Neither of you were trying to hurt each other.
        - generic [ref=f5e1214]:
          - strong [ref=f5e1215]: Ana
          - generic [ref=f5e1216]: Give him some time.
        - generic [ref=f5e1217]:
          - generic "Ana online" [ref=f5e1220]
          - generic [ref=f5e1221]: I'll check on him later.
        - generic [ref=f5e1224]:
          - strong [ref=f5e1225]: Noah
          - generic [ref=f5e1226]: Yeah.
        - generic [ref=f5e1227]:
          - generic "Noah online" [ref=f5e1230]
          - generic [ref=f5e1231]: Let's not make tonight any worse than it already is.
        - generic [ref=f5e1233]: You don't need to apologise. I understand everyone is worried.
        - generic [ref=f5e1237]:
          - strong [ref=f5e1238]: Sophie
          - generic [ref=f5e1239]: Thank you.
        - generic [ref=f5e1240]: I really appreciate that.
        - generic [ref=f5e1246]:
          - strong [ref=f5e1247]: Maya
          - generic [ref=f5e1248]: It's been a difficult few days for all of us.
        - generic [ref=f5e1249]:
          - generic "Maya online" [ref=f5e1252]
          - generic [ref=f5e1253]: I'm sorry this was your first conversation with us.
        - generic [ref=f5e1256]:
          - strong [ref=f5e1257]: Noah
          - generic [ref=f5e1258]: We're usually a lot more fun.
        - generic [ref=f5e1259]:
          - generic "Noah online" [ref=f5e1262]
          - generic [ref=f5e1263]: Believe it or not.
        - generic [ref=f5e1266]:
          - strong [ref=f5e1267]: Ana
          - generic [ref=f5e1268]: Don't worry.
        - generic [ref=f5e1269]:
          - generic "Ana online" [ref=f5e1272]
          - generic [ref=f5e1273]: You'll get used to us.
        - generic [ref=f5e1278]:
          - strong [ref=f5e1279]: Sophie
          - generic [ref=f5e1280]: Thanks for hearing everyone out.
        - generic [ref=f5e1281]:
          - generic "Eli online" [ref=f5e1284]
          - generic [ref=f5e1285]:
            - strong [ref=f5e1286]: Eli
            - generic [ref=f5e1287]: We'll talk again when things have settled down a little.
        - generic [ref=f5e1288]:
          - generic "Maya online" [ref=f5e1291]
          - generic [ref=f5e1292]:
            - strong [ref=f5e1293]: Maya
            - generic [ref=f5e1294]: Take care, everyone.
        - generic [ref=f5e1295]:
          - generic "Noah online" [ref=f5e1298]
          - generic [ref=f5e1299]:
            - strong [ref=f5e1300]: Noah
            - generic [ref=f5e1301]: Important announcement.
        - generic [ref=f5e1302]:
          - generic "Ana online" [ref=f5e1305]
          - generic [ref=f5e1306]:
            - strong [ref=f5e1307]: Ana
            - generic [ref=f5e1308]: Oh no.
        - generic [ref=f5e1309]:
          - generic "Noah online" [ref=f5e1312]
          - generic [ref=f5e1313]:
            - strong [ref=f5e1314]: Noah
            - generic [ref=f5e1315]: I have officially lost the ability to make decent coffee.
            - generic:
              - 'button "Open Noah''s photo: Spilled homemade coffee on a kitchen counter"':
                - img "Spilled homemade coffee on a kitchen counter"
        - generic [ref=f5e1316]:
          - generic "Maya online" [ref=f5e1319]
          - generic [ref=f5e1320]:
            - strong [ref=f5e1321]: Maya
            - generic [ref=f5e1322]: That implies you had the ability before.
        - generic [ref=f5e1323]:
          - generic "Noah online" [ref=f5e1326]
          - generic [ref=f5e1327]:
            - strong [ref=f5e1328]: Noah
            - generic [ref=f5e1329]: Unnecessary.
        - generic [ref=f5e1330]:
          - generic "Eli online" [ref=f5e1333]
          - generic [ref=f5e1334]:
            - strong [ref=f5e1335]: Eli
            - generic [ref=f5e1336]: Accurate, though.
        - generic [ref=f5e1337]:
          - generic "Maya online" [ref=f5e1340]
          - generic [ref=f5e1341]:
            - strong [ref=f5e1342]: Maya
            - generic [ref=f5e1343]: You guys.
        - generic [ref=f5e1344]: I'd still drink it.
        - generic [ref=f5e1347]:
          - generic "Noah online" [ref=f5e1350]
          - generic [ref=f5e1351]:
            - strong [ref=f5e1352]: Noah
            - generic [ref=f5e1353]: Finally. Someone with taste.
        - generic [ref=f5e1354]:
          - generic "Maya online" [ref=f5e1357]
          - generic [ref=f5e1358]:
            - strong [ref=f5e1359]: Maya
            - generic [ref=f5e1360]: It's nice seeing everyone talk again.
        - generic [ref=f5e1362]:
          - strong [ref=f5e1363]: Sophie
          - generic [ref=f5e1364]: Can I ask you guys something?
        - generic [ref=f5e1365]: I found a separate card.
        - generic [ref=f5e1368]: The card said, “DO NOT CONTACT THE STARRED NUMBER.”
        - generic [ref=f5e1371]: It was Alex’s number.
        - generic [ref=f5e1376]: I've been wondering the same thing.
        - generic [ref=f5e1380]:
          - strong [ref=f5e1381]: Maya
          - generic [ref=f5e1382]: I don't think any of us have a good explanation.
        - generic [ref=f5e1383]:
          - generic "Maya online" [ref=f5e1386]
          - generic [ref=f5e1387]: Are we actually sure Daniel put the number there?
        - generic [ref=f5e1389]: No. That's still unknown.
        - generic [ref=f5e1393]:
          - strong [ref=f5e1394]: Eli
          - generic [ref=f5e1395]: Exactly.
        - generic [ref=f5e1396]:
          - generic "Eli online" [ref=f5e1399]
          - generic [ref=f5e1400]: Finding an entry doesn't tell you who created it.
        - generic [ref=f5e1402]:
          - generic "Ana online" [ref=f5e1405]
          - generic [ref=f5e1406]:
            - strong [ref=f5e1407]: Ana
            - generic [ref=f5e1408]: Could it have been a normal contact Daniel forgot about?
        - generic [ref=f5e1409]: Possibly.
        - generic [ref=f5e1412]:
          - generic "Ana online" [ref=f5e1415]
          - generic [ref=f5e1416]:
            - strong [ref=f5e1417]: Ana
            - generic [ref=f5e1418]: Then we shouldn't rule that out yet.
        - generic [ref=f5e1419]:
          - generic "Maya online" [ref=f5e1422]
          - generic [ref=f5e1423]:
            - strong [ref=f5e1424]: Maya
            - generic [ref=f5e1425]: Does anyone remember Daniel mentioning someone we hadn't met?
        - generic [ref=f5e1426]:
          - generic "Noah online" [ref=f5e1429]
          - generic [ref=f5e1430]:
            - strong [ref=f5e1431]: Noah
            - generic [ref=f5e1432]: He mentioned people from work sometimes.
        - generic [ref=f5e1433]:
          - generic "Eli online" [ref=f5e1436]
          - generic [ref=f5e1437]:
            - strong [ref=f5e1438]: Eli
            - generic [ref=f5e1439]: He didn't always explain who he was talking about.
        - generic [ref=f5e1440]: Could it have been work-related?
        - generic [ref=f5e1444]:
          - strong [ref=f5e1445]: Eli
          - generic [ref=f5e1446]: Possibly.
        - generic [ref=f5e1447]:
          - generic "Eli online" [ref=f5e1450]
          - generic [ref=f5e1451]: But that's a broad guess.
        - generic [ref=f5e1453]:
          - generic "Maya online" [ref=f5e1456]
          - generic [ref=f5e1457]:
            - strong [ref=f5e1458]: Maya
            - generic [ref=f5e1459]: He wasn't exactly telling us everything.
        - generic [ref=f5e1460]: Maybe he had his reasons.
        - generic [ref=f5e1463]:
          - generic "Maya online" [ref=f5e1466]
          - generic [ref=f5e1467]:
            - strong [ref=f5e1468]: Maya
            - generic [ref=f5e1469]: He usually did.
        - generic [ref=f5e1470]:
          - generic "Noah online" [ref=f5e1473]
          - generic [ref=f5e1474]:
            - strong [ref=f5e1475]: Noah
            - generic [ref=f5e1476]: I feel like we're going to drive ourselves crazy doing this.
        - generic [ref=f5e1477]: At least we're trying.
        - generic [ref=f5e1481]:
          - strong [ref=f5e1482]: Noah
          - generic [ref=f5e1483]: Yeah.
        - generic [ref=f5e1484]:
          - generic "Noah online" [ref=f5e1487]
          - generic [ref=f5e1488]: Better than staring at my phone all day.
        - generic [ref=f5e1493]:
          - strong [ref=f5e1494]: Sophie
          - generic [ref=f5e1495]: I just don't want anyone treating [PLAYER_NAME] like they've done something wrong.
        - generic [ref=f5e1496]: Thanks, Sophie.
        - generic [ref=f5e1502]:
          - strong [ref=f5e1503]: Sophie
          - generic [ref=f5e1504]: Of course.
        - generic [ref=f5e1505]:
          - generic "Maya online" [ref=f5e1508]
          - generic [ref=f5e1509]:
            - strong [ref=f5e1510]: Maya
            - generic [ref=f5e1511]: I might check in with Lucas later. He knew Daniel well.
        - generic [ref=f5e1512]: Do you think he remembers anything useful?
        - generic [ref=f5e1515]:
          - generic "Maya online" [ref=f5e1518]
          - generic [ref=f5e1519]:
            - strong [ref=f5e1520]: Maya
            - generic [ref=f5e1521]: I don’t know yet.
        - generic [ref=f5e1523]:
          - strong [ref=f5e1524]: Noah
          - generic [ref=f5e1525]: Right. Before we all start imagining the worst again.
        - generic [ref=f5e1526]:
          - generic "Noah online" [ref=f5e1529]
          - generic [ref=f5e1530]: Anyone planning to eat today?
        - generic [ref=f5e1532]: That depends. Are you cooking?
        - generic [ref=f5e1536]:
          - strong [ref=f5e1537]: Noah
          - generic [ref=f5e1538]: Absolutely not.
        - generic [ref=f5e1539]:
          - generic "Noah online" [ref=f5e1542]
          - generic [ref=f5e1543]: I've already demonstrated my abilities.
        - generic [ref=f5e1545]:
          - generic "Maya online" [ref=f5e1548]
          - generic [ref=f5e1549]:
            - strong [ref=f5e1550]: Maya
            - generic [ref=f5e1551]: Anything new?
        - generic [ref=f5e1552]:
          - generic "Ana online" [ref=f5e1555]
          - generic [ref=f5e1556]:
            - strong [ref=f5e1557]: Ana
            - generic [ref=f5e1558]: Not entirely.
        - generic [ref=f5e1559]:
          - generic "Noah online" [ref=f5e1562]
          - generic [ref=f5e1563]:
            - strong [ref=f5e1564]: Noah
            - generic [ref=f5e1565]: I'd like to believe we've made some progress.
        - generic [ref=f5e1566]: I found something that might be important.
        - generic [ref=f5e1569]:
          - generic "Maya online" [ref=f5e1572]
          - generic [ref=f5e1573]:
            - strong [ref=f5e1574]: Maya
            - generic [ref=f5e1575]: What is it?
        - generic [ref=f5e1576]: I'll share what I've found.
        - generic [ref=f5e1580]:
          - strong [ref=f5e1581]: Maya
          - generic [ref=f5e1582]: Okay.
        - generic [ref=f5e1583]:
          - generic "Maya online" [ref=f5e1586]
          - generic [ref=f5e1587]: Let us know when you’re ready.
        - generic [ref=f5e1592]:
          - strong [ref=f5e1593]: Sophie
          - generic [ref=f5e1594]: I keep wondering how that number came to be in the export.
        - generic [ref=f5e1595]: The player’s starred entry appears in the later export and has no match in the readable earlier region.
        - generic [ref=f5e1601]:
          - strong [ref=f5e1602]: Sophie
          - generic [ref=f5e1603]: So the number might have been put there afterwards?
        - generic [ref=f5e1604]: We're getting closer to understanding it.
        - generic [ref=f5e1610]:
          - strong [ref=f5e1611]: Sophie
          - generic [ref=f5e1612]: I hope so.
        - generic [ref=f5e1613]:
          - generic "Ana online" [ref=f5e1616]
          - generic [ref=f5e1617]:
            - strong [ref=f5e1618]: Ana
            - generic [ref=f5e1619]: I don't want us assuming everything is connected.
        - generic [ref=f5e1620]: Neither do I.
        - generic [ref=f5e1623]:
          - generic "Ana online" [ref=f5e1626]
          - generic [ref=f5e1627]:
            - strong [ref=f5e1628]: Ana
            - generic [ref=f5e1629]: Good.
        - generic [ref=f5e1630]:
          - generic "Maya online" [ref=f5e1633]
          - generic [ref=f5e1634]:
            - strong [ref=f5e1635]: Maya
            - generic [ref=f5e1636]: I think we've all had enough for today.
        - generic [ref=f5e1637]:
          - generic "Noah online" [ref=f5e1640]
          - generic [ref=f5e1641]:
            - strong [ref=f5e1642]: Noah
            - generic [ref=f5e1643]: Seconded.
      - generic [ref=f5e1644]:
        - generic [ref=f5e1645]:
          - button "Let's get some rest." [ref=f5e1646] [cursor=pointer]
          - button "I'll keep you updated if anything changes." [ref=f5e1647] [cursor=pointer]
          - button "We're not giving up." [ref=f5e1648] [cursor=pointer]
        - button "Send" [disabled] [ref=f5e1649]
    - navigation "Phone navigation" [ref=f5e1653]:
      - button "Go home" [ref=f5e1654] [cursor=pointer]
  - status [ref=f5e1656]:
    - text: Cloud sync needs attention. Progress remains saved on this device.
    - button "Dismiss cloud notice" [ref=f5e1657] [cursor=pointer]: ×
```

# Test source

```ts
  1   | import { playV11Mission } from './v11-recovery-playthrough'
  2   | import { playMission } from './chapter1-trace-v9'
  3   | import { readPrimarySave } from './scene01-helper'
  4   | import { expect, test, type Page } from '@playwright/test'
  5   | 
  6   | export async function playChapter2(page:Page,branch:0|2=2,{fromScene14=false,interrupt=false,v9=false,automatic=false,v11=false}={}){
  7   | 
  8   |   const button=(name:string|RegExp)=>page.getByRole('button',{name,exact:typeof name==='string'})
  9   |   const reveal=async(target:ReturnType<typeof button>)=>{
  10  |     for(let i=0;i<36;i++){
  11  |       if(await target.isVisible()&&await target.isEnabled())return
  12  |       await page.clock.fastForward(15_000)
  13  |     }
  14  |     await expect(target).toBeVisible()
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
> 52  |       await button('Send').click()
      |                            ^ TimeoutError: locator.click: Timeout 15000ms exceeded.
  53  |       sent++
  54  |       await page.clock.fastForward(15_000)
  55  |     }
  56  |   }
  57  |   if(!fromScene14){
  58  |     await chat('Open Sophie conversation')
  59  |     await reply(10)
  60  |     await chat('Open Same Old Chaos group conversation')
  61  |     await reply(10)
  62  |     await chat('Open Lucas private photo conversation')
  63  |     await reply(1)
  64  |   if(!v9){
  65  |     await reveal(button('Open Lucas and Daniel’s chat capture'))
  66  |     await button('Open Lucas and Daniel’s chat capture').click()
  67  |     await button('Close capture').click()
  68  |   }
  69  |     await reply(9)
  70  |   }
  71  |   await chat('Open Unknown conversation')
  72  |   await reply(1)
  73  |   if(v9){
  74  |     await reply(2)
  75  |     await reveal(page.getByText(/I compared the two copies/))
  76  |     await page.screenshot({path:test.info().outputPath('document-comparison-chat.png')})
  77  |     await reply(8)
  78  |     await traceHome()
  79  |     if(v11)await playV11Mission(page,3)
  80  |     else if(!automatic){await playMission(page,5);await playMission(page,6)}
  81  |     await page.screenshot({path:test.info().outputPath('recovery-30.png')})
  82  |   }
  83  |   if(!v9){
  84  |   await reveal(button('Open attachment'))
  85  |   await button('Open attachment').click()
  86  |   if(interrupt){
  87  |     await reload()
  88  |     await chat('Open Unknown conversation')
  89  |   }
  90  |   await button('Transfer to TRACE').click()
  91  |   await reply(2)
  92  |   await traceHome()
  93  |   for(const name of ['Contact 006','No matching player entry','Contact 008']){
  94  |     await reveal(button(name))
  95  |     await button(name).click()
  96  |     if(interrupt&&name==='Contact 006'){
  97  |       await reload()
  98  |       await traceHome()
  99  |       await expect(button(name)).toHaveAttribute('aria-pressed','true')
  100 |     }
  101 |   }
  102 |   await expect(button('Record discrepancy')).toBeEnabled()
  103 |   await button('Record discrepancy').click()
  104 |   await chat('Open Unknown conversation')
  105 |   await reply(8)
  106 |   await traceHome()
  107 |   for(const name of ['I checked','the correct one','affected entry unresolved']){
  108 |     await reveal(button(name))
  109 |     await button(name).click()
  110 |   }
  111 |   await button('Start reconstruction').click()
  112 |   if(interrupt){
  113 |     await reload()
  114 |     await traceHome()
  115 |   }
  116 |   await page.clock.fastForward(10_000)
  117 |   }
  118 |   if(v11)await expect(page.getByRole('progressbar',{name:'Archive recovery'})).toHaveAttribute('aria-valuenow','30')
  119 |   else await expect(page.getByText('Recovery: 30%')).toBeVisible()
  120 |   await chat('Open Unknown conversation')
  121 |   await reply(9)
  122 |   for(const [name,count] of [
  123 |     ['Open noah private conversation',3],['Open Maya Scene 8 conversation',4],['Open ana private conversation',3],
  124 |   ] as const){
  125 |     await chat(name)
  126 |     if(interrupt&&name==='Open noah private conversation'){
  127 |       await reply(1)
  128 |       await reload()
  129 |       await chat(name)
  130 |       await reply(count-1)
  131 |     }else await reply(count)
  132 |   }
  133 |   await chat('Open eli private conversation')
  134 |   await reply(4)
  135 |   if(!v9){
  136 |   await traceHome()
  137 |   for(const name of [/Verification complete/,/Entry modification/,/Updated export created/,/^Contact 007/]){
  138 |     await reveal(button(name))
  139 |     await button(name).click()
  140 |     if(interrupt&&String(name).includes('Verification')){
  141 |       await reload()
  142 |       await traceHome()
  143 |       await expect(button(name)).toBeDisabled()
  144 |     }
  145 |   }
  146 |   await chat('Open eli private conversation')
  147 |   }
  148 |   await reply(6)
  149 |   await chat('Open Maya Scene 8 conversation')
  150 |   await reply(1)
  151 |   await reveal(button('Send introduction request'))
  152 |   await button('Send introduction request').click()
```