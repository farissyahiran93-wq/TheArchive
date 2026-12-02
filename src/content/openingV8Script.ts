import type { GroupSpeaker } from '../game/types'

export interface V8Line {
  actor: GroupSpeaker
  text: string
  photo?: string
  attachment?: 'article'
}
export interface V8Beat {
  before: V8Line[]
  options: { text: string; reply: V8Line[] }[]
  after: V8Line[]
}

export const v8Group: V8Beat[] = [
  {
    before: [{"actor": "noah", "text": "Wait."}, {"actor": "noah", "text": "Did we just get a new member?"}, {"actor": "ana", "text": "Apparently we did."}, {"actor": "noah", "text": "Wow."}, {"actor": "noah", "text": "I didn't even know we were accepting applications."}, {"actor": "sophie", "text": "Noah 😭"}, {"actor": "maya", "text": "Hi there."}, {"actor": "maya", "text": "Sorry, we're not usually this confusing."}, {"actor": "ana", "text": "Speak for yourself."}, {"actor": "eli", "text": "Hey. Welcome."}, {"actor": "lucas", "text": "Sophie?"}, {"actor": "lucas", "text": "Who's this?"}, {"actor": "sophie", "text": "Someone I've been talking to about Daniel."}, {"actor": "sophie", "text": "I thought it would be better if we could all talk together."}, {"actor": "noah", "text": "Well, in that case..."}, {"actor": "noah", "text": "Welcome to Same Old Chaos."}, {"actor": "noah", "text": "The name is unfortunately very accurate."}],
    options: [
      { text: "Hey everyone. Nice to meet you.", reply: [{"actor": "noah", "text": "See? Already more polite than half the people here."}, {"actor": "ana", "text": "Don't encourage him."}] },
      { text: "Hi. I'm probably just as confused as you are.", reply: [{"actor": "maya", "text": "That's understandable."}, {"actor": "maya", "text": "It's a strange situation for everyone."}] },
      { text: "Should I be concerned about the group name?", reply: [{"actor": "noah", "text": "Absolutely."}, {"actor": "ana", "text": "Unfortunately, it's too late now."}] },
    ],
    after: [{"actor": "sophie", "text": "Maybe we should actually introduce ourselves properly."}, {"actor": "noah", "text": "Fine."}, {"actor": "noah", "text": "I'm Noah. The reasonable one."}, {"actor": "ana", "text": "He's not."}, {"actor": "ana", "text": "I'm Ana, by the way."}, {"actor": "eli", "text": "Eli. Nice to meet you."}, {"actor": "maya", "text": "I'm Maya."}, {"actor": "maya", "text": "Daniel's fiancée."}, {"actor": "lucas", "text": "Lucas."}, {"actor": "lucas", "text": "Daniel and I have been friends for years."}, {"actor": "noah", "text": "And Sophie is the person responsible for adding you to this mess."}, {"actor": "sophie", "text": "Very helpful introduction, thanks."}],
  },
  {
    before: [{"actor": "lucas", "text": "Okay, introductions aside."}, {"actor": "lucas", "text": "What exactly does this have to do with Daniel?"}, {"actor": "sophie", "text": "I found their number in Daniel's contacts."}, {"actor": "sophie", "text": "I reached out because I wanted to know if they knew him."}, {"actor": "lucas", "text": "And?"}, {"actor": "sophie", "text": "They don't seem to know him."}, {"actor": "lucas", "text": "So why are we bringing someone into the group when we don't know what the connection is?"}, {"actor": "maya", "text": "Lucas."}, {"actor": "maya", "text": "Let them explain."}],
    options: [
      { text: "I've never met Daniel. Sophie contacted me, and I'm trying to understand what's happening.", reply: [{"actor": "maya", "text": "Thank you for being honest."}, {"actor": "lucas", "text": "Okay."}, {"actor": "lucas", "text": "I just wanted to hear that directly."}] },
      { text: "I don't know what my connection is, but I'm willing to help if I can.", reply: [{"actor": "sophie", "text": "And I really appreciate that."}, {"actor": "lucas", "text": "I understand."}, {"actor": "lucas", "text": "I'm just not sure what we're expecting to find."}] },
      { text: "I didn't expect to be involved in any of this either.", reply: [{"actor": "ana", "text": "Fair enough."}, {"actor": "ana", "text": "It probably feels pretty strange from your side."}, {"actor": "lucas", "text": "Yeah."}, {"actor": "lucas", "text": "I suppose it does."}] },
    ],
    after: [{"actor": "eli", "text": "We don't need to have all the answers right now."}, {"actor": "ana", "text": "Exactly."}, {"actor": "ana", "text": "We're just talking."}, {"actor": "sophie", "text": "Nobody's expecting you to solve everything."}, {"actor": "sophie", "text": "I just thought it might help if everyone knew what was going on."}, {"actor": "noah", "text": "Which would be a refreshing change for this group."}, {"actor": "maya", "text": "Noah."}, {"actor": "noah", "text": "Sorry. Bad timing."}],
  },
  {
    before: [{"actor": "ana", "text": "Maya, have you managed to get some rest today?"}, {"actor": "maya", "text": "A little."}, {"actor": "sophie", "text": "You said that yesterday too."}, {"actor": "maya", "text": "I know."}, {"actor": "noah", "text": "Did you at least eat something?"}, {"actor": "maya", "text": "Yes, Noah."}, {"actor": "noah", "text": "Something that wasn't coffee?"}, {"actor": "maya", "text": "Coffee doesn't count as food, Noah."}, {"actor": "noah", "text": "That's exactly what I'm saying."}, {"actor": "maya", "text": "I'm okay."}, {"actor": "maya", "text": "It's just..."}, {"actor": "maya", "text": "Every time my phone lights up, I think it might be Daniel."}, {"actor": "maya", "text": "And then it isn't."}],
    options: [
      { text: "I'm really sorry, Maya. That must be exhausting.", reply: [{"actor": "maya", "text": "It is."}, {"actor": "maya", "text": "Thank you."}] },
      { text: "I hope you have people around you. You shouldn't have to deal with this alone.", reply: [{"actor": "ana", "text": "We're trying to make sure she doesn't."}, {"actor": "maya", "text": "They've been checking on me a lot."}] },
      { text: "I hope you hear from him soon.", reply: [{"actor": "maya", "text": "Me too."}, {"actor": "maya", "text": "More than anything."}] },
    ],
    after: [{"actor": "lucas", "text": "If you need anything, call me."}, {"actor": "lucas", "text": "Any time."}, {"actor": "maya", "text": "I know."}, {"actor": "maya", "text": "Thank you, Lucas."}, {"actor": "sophie", "text": "We're going to keep looking."}, {"actor": "eli", "text": "And we need to make sure we're looking after each other while we do."}, {"actor": "noah", "text": "For once, I completely agree with Eli."}, {"actor": "ana", "text": "Someone screenshot that."}],
  },
  {
    before: [{"actor": "noah", "text": "You know what's weird?"}, {"actor": "noah", "text": "Daniel would normally have about fourteen unread messages in here by now."}, {"actor": "ana", "text": "And somehow he'd reply to the least important one."}, {"actor": "sophie", "text": "Every single time."}, {"actor": "maya", "text": "He'd send me something completely random and disappear for two hours."}, {"actor": "lucas", "text": "Usually because he forgot he was holding his phone."}, {"actor": "noah", "text": "Remember when he insisted he could organise an entire weekend trip himself?"}, {"actor": "ana", "text": "And forgot to sort out somewhere for us to stay?"}, {"actor": "maya", "text": "He called it an adventure."}, {"actor": "lucas", "text": "I called it a terrible plan."}, {"actor": "sophie", "text": "You still went along with it."}, {"actor": "lucas", "text": "Somebody had to make sure we survived his planning."}, {"actor": "noah", "text": "Honestly, that was one of our best weekends."}],
    options: [
      { text: "Was Daniel always like that?", reply: [{"actor": "sophie", "text": "Pretty much."}, {"actor": "sophie", "text": "He could make the simplest thing unnecessarily complicated."}, {"actor": "maya", "text": "But somehow, you never really minded."}] },
      { text: "He sounds like someone who made life interesting.", reply: [{"actor": "ana", "text": "That's definitely one way to describe him."}, {"actor": "lucas", "text": "Never a boring day with Daniel around."}] },
      { text: "You all sound really close.", reply: [{"actor": "maya", "text": "We are."}, {"actor": "maya", "text": "Or at least, we have been for a long time."}, {"actor": "noah", "text": "We've survived some questionable decisions together."}] },
    ],
    after: [{"actor": "noah", "text": "Wait."}, {"actor": "noah", "text": "I think I've still got an old photo of us somewhere."}, {"actor": "noah", "text": "Found it."}],
  },
  {
    before: [{"actor": "noah", "text": "", "photo": "/media/chat/v6/same-old-chaos.webp"}, {"actor": "noah", "text": "Look at us."}, {"actor": "ana", "text": "Oh no."}, {"actor": "sophie", "text": "Why do you still have that?"}, {"actor": "noah", "text": "Historical preservation."}, {"actor": "lucas", "text": "Delete it."}, {"actor": "noah", "text": "Never."}, {"actor": "maya", "text": "I remember that day."}, {"actor": "eli", "text": "It's been a while since we were all together like that."}, {"actor": "sophie", "text": "Daniel looks so happy."}],
    options: [
      { text: "That's a lovely photo.", reply: [{"actor": "maya", "text": "It really is."}, {"actor": "maya", "text": "I'm glad we still have it."}] },
      { text: "I can see why you call yourselves Same Old Chaos.", reply: [{"actor": "noah", "text": "Finally. Someone understands us."}, {"actor": "ana", "text": "Please don't give him any more confidence."}] },
      { text: "Hopefully you'll all get to take another one together.", reply: [{"actor": "sophie", "text": "I really hope so."}, {"actor": "lucas", "text": "Yeah."}] },
    ],
    after: [{"actor": "maya", "text": "It feels strange looking at it now."}, {"actor": "maya", "text": "We were all together, and everything felt normal."}, {"actor": "sophie", "text": "I miss him."}, {"actor": "lucas", "text": "Me too."}, {"actor": "noah", "text": "We all do."}],
  },
  {
    before: [{"actor": "ana", "text": "When was the last time we were actually all together?"}, {"actor": "noah", "text": "Not recently."}, {"actor": "noah", "text": "Daniel kept cancelling things."}, {"actor": "maya", "text": "He said he had a lot going on."}, {"actor": "sophie", "text": "He barely called me towards the end."}, {"actor": "sophie", "text": "I thought he was just busy."}, {"actor": "eli", "text": "He seemed like he had a lot on his mind."}, {"actor": "maya", "text": "I asked him about it a few times."}, {"actor": "maya", "text": "He always said everything was fine."}, {"actor": "lucas", "text": "That's what he did."}, {"actor": "lucas", "text": "He'd say he was fine even when he clearly wasn't."}],
    options: [
      { text: "Did any of you notice something unusual before he disappeared?", reply: [{"actor": "ana", "text": "Nothing that made sense at the time."}, {"actor": "maya", "text": "Looking back, there are things I wish I'd paid more attention to."}] },
      { text: "It sounds like he was keeping a lot to himself.", reply: [{"actor": "sophie", "text": "That's what worries me."}, {"actor": "sophie", "text": "He didn't normally shut me out like that."}] },
      { text: "Maybe he was dealing with something he wasn't ready to talk about.", reply: [{"actor": "eli", "text": "That's possible."}, {"actor": "eli", "text": "We shouldn't assume we know why."}] },
    ],
    after: [{"actor": "noah", "text": "I kept telling myself he'd eventually turn up and apologise for disappearing from the group again."}, {"actor": "ana", "text": "None of us thought it would become this."}, {"actor": "lucas", "text": "We should've noticed sooner."}, {"actor": "maya", "text": "Don't do that."}, {"actor": "lucas", "text": "Do what?"}, {"actor": "maya", "text": "Blame yourself."}, {"actor": "lucas", "text": "I'm not."}, {"actor": "maya", "text": "Lucas..."}, {"actor": "lucas", "text": "I'm fine."}],
  },
  {
    before: [{"actor": "sophie", "text": "I've been thinking about going through some of Daniel's old messages."}, {"actor": "sophie", "text": "Maybe there's something we've overlooked."}, {"actor": "maya", "text": "I've already looked through some of mine."}, {"actor": "maya", "text": "I keep reading the same conversations."}, {"actor": "ana", "text": "It might help if we each write down what we remember."}, {"actor": "ana", "text": "Nothing complicated."}, {"actor": "ana", "text": "Just things that stood out."}, {"actor": "eli", "text": "That would be more useful than trying to remember everything at once."}, {"actor": "lucas", "text": "We've already been talking about this for days."}, {"actor": "sophie", "text": "And we still haven't found him."}, {"actor": "lucas", "text": "I know that, Sophie."}],
    options: [
      { text: "Maybe start with what each of you actually remembers.", reply: [{"actor": "ana", "text": "Exactly."}, {"actor": "ana", "text": "We can work with that."}, {"actor": "eli", "text": "As long as we don't mistake assumptions for facts."}] },
      { text: "You don't have to figure everything out tonight.", reply: [{"actor": "maya", "text": "I know."}, {"actor": "maya", "text": "It's just hard to stop thinking about it."}] },
      { text: "I can listen, but I don't want to overstep.", reply: [{"actor": "lucas", "text": "I appreciate you saying that."}, {"actor": "sophie", "text": "Nobody's asking you to."}] },
    ],
    after: [{"actor": "noah", "text": "Maybe we should take it one thing at a time."}, {"actor": "ana", "text": "Agreed."}, {"actor": "ana", "text": "No need to overwhelm everyone."}, {"actor": "sophie", "text": "If anyone remembers something, just tell us."}, {"actor": "sophie", "text": "Even if it doesn't seem important."}, {"actor": "lucas", "text": "There is a difference between remembering something and sharing every private conversation Daniel ever had."}, {"actor": "sophie", "text": "That's not what I meant."}],
  },
  {
    before: [{"actor": "lucas", "text": "I just think we need to be careful about what we share."}, {"actor": "sophie", "text": "Of course."}, {"actor": "lucas", "text": "Daniel trusted us with things."}, {"actor": "lucas", "text": "That doesn't mean everything he ever told us belongs in this group."}, {"actor": "ana", "text": "Nobody's saying it does."}, {"actor": "lucas", "text": "We have someone new here."}, {"actor": "lucas", "text": "Someone we've only just met."}, {"actor": "lucas", "text": "I'm not saying there's anything wrong with that."}, {"actor": "lucas", "text": "But shouldn't we at least talk about it first?"}, {"actor": "sophie", "text": "I'm trying to find my brother."}, {"actor": "lucas", "text": "And I'm trying to make sure we don't make things worse."}, {"actor": "maya", "text": "Can we please not argue about this?"}],
    options: [
      { text: "I understand your concerns. I'm not asking anyone to share anything private.", reply: [{"actor": "lucas", "text": "Thank you."}, {"actor": "lucas", "text": "That's all I'm trying to say."}] },
      { text: "If something could help find Daniel, I think it's worth considering.", reply: [{"actor": "lucas", "text": "Considering it, yes."}, {"actor": "lucas", "text": "But we still need to be careful."}] },
      { text: "Maybe this is something you should agree on together first.", reply: [{"actor": "ana", "text": "That's probably the fairest way to handle it."}, {"actor": "eli", "text": "I agree."}] },
    ],
    after: [{"actor": "sophie", "text": "I'm not going to share everything about Daniel with everyone."}, {"actor": "sophie", "text": "I know where the boundaries are."}, {"actor": "lucas", "text": "Then why didn't you talk to us before adding someone?"}, {"actor": "sophie", "text": "I told you I was going to contact them."}, {"actor": "lucas", "text": "Contacting someone and bringing them into our group are two different things."}, {"actor": "noah", "text": "Okay."}, {"actor": "noah", "text": "I think we're getting a bit off track here."}, {"actor": "maya", "text": "Please."}],
  },
  {
    before: [{"actor": "sophie", "text": "What was I supposed to do, Lucas?"}, {"actor": "sophie", "text": "Just wait?"}, {"actor": "lucas", "text": "No."}, {"actor": "lucas", "text": "That's not what I'm saying."}, {"actor": "sophie", "text": "Because that's what it feels like."}, {"actor": "sophie", "text": "Every time I try something, someone tells me I shouldn't."}, {"actor": "lucas", "text": "And every time I tell you to be careful, you act like I don't care about finding him."}, {"actor": "sophie", "text": "I never said that."}, {"actor": "lucas", "text": "You don't have to."}, {"actor": "maya", "text": "Stop."}, {"actor": "maya", "text": "Both of you."}, {"actor": "ana", "text": "We're all exhausted."}, {"actor": "eli", "text": "We need to stop turning this into an argument about who's doing enough."}],
    options: [
      { text: "You're all trying to help Daniel. Nobody here is the enemy.", reply: [{"actor": "ana", "text": "Exactly."}, {"actor": "lucas", "text": "I know that."}, {"actor": "lucas", "text": "I really do."}] },
      { text: "I understand why Sophie wants to keep looking for answers.", reply: [{"actor": "lucas", "text": "So do I."}, {"actor": "lucas", "text": "I've known Daniel for years."}, {"actor": "lucas", "text": "I want answers just as much as anyone else."}] },
      { text: "Maybe everyone needs a little time before continuing this conversation.", reply: [{"actor": "maya", "text": "That might be a good idea."}, {"actor": "lucas", "text": "Yeah."}, {"actor": "lucas", "text": "Probably."}] },
    ],
    after: [{"actor": "lucas", "text": "I'm sorry."}, {"actor": "lucas", "text": "I shouldn't have let this turn into an argument."}, {"actor": "lucas", "text": "It's just been a long few days."}, {"actor": "lucas", "text": "Every time I open this group, we're talking about something else that might have happened to Daniel."}, {"actor": "lucas", "text": "And nobody actually knows anything."}, {"actor": "lucas", "text": "I can't keep doing this right now."}, {"actor": "sophie", "text": "Lucas..."}, {"actor": "lucas", "text": "I'm not angry at you."}, {"actor": "lucas", "text": "I just need some space."}, {"actor": "lucas", "text": "If anything important happens, message me privately."}, {"actor": "maya", "text": "Lucas, please don't go."}, {"actor": "lucas", "text": "I'll still be here, Maya."}, {"actor": "lucas", "text": "You can call me whenever you need to."}, {"actor": "lucas", "text": "I just can't do the group chat right now."}],
  },
  {
    before: [{"actor": "noah", "text": "Well..."}, {"actor": "noah", "text": "That didn't go the way I expected."}, {"actor": "ana", "text": "He's been carrying a lot lately."}, {"actor": "maya", "text": "He and Daniel have always been close."}, {"actor": "maya", "text": "I think this has been harder on him than he's letting on."}, {"actor": "sophie", "text": "I shouldn't have argued with him."}, {"actor": "eli", "text": "Neither of you were trying to hurt each other."}, {"actor": "ana", "text": "Give him some time."}, {"actor": "ana", "text": "I'll check on him later."}, {"actor": "noah", "text": "Yeah."}, {"actor": "noah", "text": "Let's not make tonight any worse than it already is."}],
    options: [
      { text: "You don't need to apologise. I understand everyone is worried.", reply: [{"actor": "sophie", "text": "Thank you."}, {"actor": "sophie", "text": "I really appreciate that."}, {"actor": "maya", "text": "It's been a difficult few days for all of us."}] },
      { text: "I hope Lucas is going to be okay.", reply: [{"actor": "ana", "text": "I'll make sure someone checks on him."}, {"actor": "maya", "text": "He'll probably just need a bit of time."}] },
      { text: "Maybe I joined at a bad time. I can give you all some space.", reply: [{"actor": "sophie", "text": "No."}, {"actor": "sophie", "text": "You haven't done anything wrong."}, {"actor": "eli", "text": "This wasn't your fault."}] },
    ],
    after: [{"actor": "maya", "text": "I'm sorry this was your first conversation with us."}, {"actor": "noah", "text": "We're usually a lot more fun."}, {"actor": "noah", "text": "Believe it or not."}, {"actor": "ana", "text": "Don't worry."}, {"actor": "ana", "text": "You'll get used to us."}, {"actor": "sophie", "text": "Thanks for hearing everyone out."}, {"actor": "eli", "text": "We'll talk again when things have settled down a little."}, {"actor": "maya", "text": "Take care, everyone."}],
  },
]

export const v8Private: V8Beat[] = [
  {
    before: [{"actor": "sophie", "text": "Hey."}, {"actor": "sophie", "text": "I'm really sorry about what happened in there."}, {"actor": "sophie", "text": "I didn't think it would turn into an argument."}, {"actor": "sophie", "text": "Can we talk for a bit?"}],
    options: [
      { text: "Of course. Is everything okay?", reply: [{"actor": "sophie", "text": "Not really."}, {"actor": "sophie", "text": "But I think I just needed someone to talk to."}] },
      { text: "You don't need to apologise. It wasn't your fault.", reply: [{"actor": "sophie", "text": "I know you were only trying to help."}, {"actor": "sophie", "text": "I just feel bad about how everything went."}] },
      { text: "That was quite an introduction to your friends.", reply: [{"actor": "sophie", "text": "Yeah..."}, {"actor": "sophie", "text": "Definitely not how I imagined introducing you to everyone."}] },
    ],
    after: [{"actor": "sophie", "text": "I promise we're not normally like that."}, {"actor": "sophie", "text": "You should've seen the group a few weeks ago."}, {"actor": "sophie", "text": "Mostly terrible jokes and arguments about where to eat."}, {"actor": "sophie", "text": "Now it feels like every conversation ends with someone getting upset."}, {"actor": "sophie", "text": "I guess we all miss how things used to be."}, {"actor": "sophie", "text": "I really didn't want you to get caught in the middle of it."}],
  },
  {
    before: [{"actor": "sophie", "text": "Everyone keeps asking Maya how she's doing."}, {"actor": "sophie", "text": "And I'm glad they are."}, {"actor": "sophie", "text": "She needs them."}, {"actor": "sophie", "text": "But sometimes I don't really know what I'm supposed to do either."}, {"actor": "sophie", "text": "I'm Daniel's sister."}, {"actor": "sophie", "text": "I feel like I should be doing something more than just sitting here waiting."}],
    options: [
      { text: "You don't have to carry everything on your own, Sophie.", reply: [{"actor": "sophie", "text": "I wish I was better at remembering that."}] },
      { text: "You're already doing everything you can.", reply: [{"actor": "sophie", "text": "I hope so."}, {"actor": "sophie", "text": "It just never feels like enough."}] },
      { text: "Have you been able to talk to anyone about how you're feeling?", reply: [{"actor": "sophie", "text": "A little."}, {"actor": "sophie", "text": "But everyone's dealing with their own stuff right now."}, {"actor": "sophie", "text": "I don't want to make things harder for them."}] },
    ],
    after: [{"actor": "sophie", "text": "Daniel used to be the person I called whenever something went wrong."}, {"actor": "sophie", "text": "Even when it was something completely stupid."}, {"actor": "sophie", "text": "He'd complain that I was interrupting him."}, {"actor": "sophie", "text": "Then he'd spend the next hour trying to help me anyway."}, {"actor": "sophie", "text": "It's strange not having that anymore."}, {"actor": "sophie", "text": "Sometimes I still open his conversation without even thinking."}, {"actor": "sophie", "text": "I start typing something."}, {"actor": "sophie", "text": "And then I remember."}, {"actor": "sophie", "text": "Sorry."}, {"actor": "sophie", "text": "That got a little depressing."}, {"actor": "sophie", "text": "I didn't mean to unload all of that on you."}],
  },
  {
    before: [{"actor": "sophie", "text": "Actually, there's something I wanted to show you."}, {"actor": "sophie", "text": "I don't think I've sent you this yet."}, {"actor": "sophie", "text": "It's an article about Daniel."}, {"actor": "sophie", "text": "Greyhaven Bulletin · Daniel Mercer", "attachment": "article"}, {"actor": "sophie", "text": "It was strange seeing his name in the news."}, {"actor": "sophie", "text": "I knew he was missing, obviously."}, {"actor": "sophie", "text": "But seeing it written like that made everything feel different."}],
    options: [
      { text: "Has anyone contacted you since the article was published?", reply: [{"actor": "sophie", "text": "A few people."}, {"actor": "sophie", "text": "Mostly people asking if there's been any news."}, {"actor": "sophie", "text": "Nothing that's helped us find him yet."}] },
      { text: "It must have been difficult seeing that article.", reply: [{"actor": "sophie", "text": "It was."}, {"actor": "sophie", "text": "I never thought I'd see my own brother in something like this."}] },
      { text: "Thanks for sharing this with me. It helps me understand the situation better.", reply: [{"actor": "sophie", "text": "I figured you should know a little more about what's been happening."}] },
    ],
    after: [{"actor": "sophie", "text": "I should probably get something to eat."}, {"actor": "sophie", "text": "I haven't really been paying attention to the time."}, {"actor": "sophie", "text": "I'll message you again later, okay?"}, {"actor": "sophie", "text": "And thanks for listening."}],
  },
  {
    before: [{"actor": "maya", "text": "Hey, it's Maya."}, {"actor": "maya", "text": "I hope you don't mind me messaging you privately."}, {"actor": "maya", "text": "I wanted to say thanks for being patient with everyone earlier."}, {"actor": "maya", "text": "It wasn't exactly our best moment."}],
    options: [
      { text: "Don't worry about it. How are you feeling?", reply: [{"actor": "maya", "text": "A little better now that things have calmed down."}] },
      { text: "Of course. You're all going through a difficult time.", reply: [{"actor": "maya", "text": "Thank you for understanding."}] },
      { text: "I was actually wondering how you were doing.", reply: [{"actor": "maya", "text": "That's really thoughtful of you."}, {"actor": "maya", "text": "I'm doing okay tonight, I think."}] },
    ],
    after: [{"actor": "maya", "text": "I've been trying to get back into some kind of routine."}, {"actor": "maya", "text": "Nothing exciting."}, {"actor": "maya", "text": "Cleaning the apartment."}, {"actor": "maya", "text": "Doing laundry."}, {"actor": "maya", "text": "Actually making dinner for once."}, {"actor": "maya", "text": "Noah would be very proud of me."}, {"actor": "maya", "text": "", "photo": "/media/chat/v6/maya-dinner.webp"}, {"actor": "maya", "text": "Proof that I haven't been surviving entirely on coffee."}, {"actor": "maya", "text": "I may have made a little too much, though."}],
  },
  {
    before: [],
    options: [
      { text: "That looks amazing. Did you make everything yourself?", reply: [{"actor": "maya", "text": "Most of it!"}, {"actor": "maya", "text": "Cooking helps me clear my head a little."}] },
      { text: "I think Noah would be very impressed.", reply: [{"actor": "maya", "text": "Please don't tell him."}, {"actor": "maya", "text": "I'll never hear the end of it."}] },
      { text: "That's quite a lot of food for one person.", reply: [{"actor": "maya", "text": "Yeah."}, {"actor": "maya", "text": "Apparently I still haven't learned how to cook for one."}] },
    ],
    after: [{"actor": "maya", "text": "Daniel used to complain that I always made too much."}, {"actor": "maya", "text": "Then he'd come back for seconds."}, {"actor": "maya", "text": "Every single time."}, {"actor": "maya", "text": "I still buy the same groceries."}, {"actor": "maya", "text": "Make the same amount of coffee in the morning."}, {"actor": "maya", "text": "Little things like that."}, {"actor": "maya", "text": "It's strange how long habits take to disappear."}, {"actor": "maya", "text": "Anyway."}, {"actor": "maya", "text": "Enough of me being sentimental."}, {"actor": "maya", "text": "I should probably eat before it gets cold."}, {"actor": "maya", "text": "It was nice talking to you."}, {"actor": "maya", "text": "Hopefully next time we'll have something a little happier to talk about."}],
  },
  {
    before: [{"actor": "eli", "text": "Hey."}, {"actor": "eli", "text": "Eli here."}, {"actor": "eli", "text": "Figured I'd introduce myself properly without everyone talking over each other."}, {"actor": "eli", "text": "You handled yourself pretty well earlier."}, {"actor": "eli", "text": "Not everyone would stay after an introduction like that."}],
    options: [
      { text: "I understand why everyone was upset.", reply: [{"actor": "eli", "text": "That's a good way to look at it."}, {"actor": "eli", "text": "People aren't always themselves when they're worried."}] },
      { text: "I wasn't expecting things to get that personal.", reply: [{"actor": "eli", "text": "Neither was I, to be honest."}, {"actor": "eli", "text": "There's been a lot of tension lately."}] },
      { text: "I'm still trying to make sense of everything.", reply: [{"actor": "eli", "text": "That's understandable."}, {"actor": "eli", "text": "You've walked into the middle of something that's been going on for a while."}] },
    ],
    after: [{"actor": "eli", "text": "The problem is that everyone wants an explanation."}, {"actor": "eli", "text": "And right now, nobody has one."}, {"actor": "eli", "text": "When that happens, people start filling in the gaps themselves."}, {"actor": "eli", "text": "Sometimes those explanations become harder to let go of than they should be."}],
  },
  {
    before: [{"actor": "eli", "text": "I've been trying not to jump to conclusions."}, {"actor": "eli", "text": "Especially about why Daniel disappeared."}, {"actor": "eli", "text": "There's a difference between something being unusual and something actually meaning anything."}],
    options: [
      { text: "So we should focus on what we actually know?", reply: [{"actor": "eli", "text": "Exactly."}, {"actor": "eli", "text": "It's easy to get distracted by what might have happened."}] },
      { text: "But surely there must be something everyone has overlooked.", reply: [{"actor": "eli", "text": "Possibly."}, {"actor": "eli", "text": "We just shouldn't decide what it is before we have a reason to."}] },
      { text: "How are you dealing with all of this?", reply: [{"actor": "eli", "text": "Keeping myself busy, mostly."}, {"actor": "eli", "text": "It's easier when there's something to focus on."}] },
    ],
    after: [{"actor": "eli", "text": "Anyway, don't feel like you have to find an answer for everyone tonight."}, {"actor": "eli", "text": "You've only just met us."}, {"actor": "eli", "text": "If you ever want to talk something through, feel free to message me."}, {"actor": "eli", "text": "I'll leave you to it for now."}, {"actor": "eli", "text": "Take care."}],
  },
  {
    before: [{"actor": "noah", "text": "HELLO."}, {"actor": "noah", "text": "It's your favourite member of Same Old Chaos."}, {"actor": "noah", "text": "Well."}, {"actor": "noah", "text": "Statistically, someone has to be."}, {"actor": "noah", "text": "I figured you've had enough serious conversations for one evening."}],
    options: [
      { text: "Very confident of you to assume you're my favourite.", reply: [{"actor": "noah", "text": "Confidence is important."}, {"actor": "noah", "text": "Evidence is apparently optional."}] },
      { text: "I could definitely use a less serious conversation.", reply: [{"actor": "noah", "text": "Excellent."}, {"actor": "noah", "text": "You've come to the right person."}] },
      { text: "Do you always introduce yourself like this?", reply: [{"actor": "noah", "text": "Only on special occasions."}, {"actor": "noah", "text": "And apparently whenever the group gets too quiet."}] },
    ],
    after: [{"actor": "noah", "text": "I feel like I should warn you about a few things."}, {"actor": "noah", "text": "Ana takes board games way too seriously."}, {"actor": "noah", "text": "Maya will insist she's not hungry and then steal your food."}, {"actor": "noah", "text": "Sophie never decides where she wants to eat."}, {"actor": "noah", "text": "And Eli somehow manages to disappear whenever we're cleaning up."}, {"actor": "noah", "text": "As for me?"}, {"actor": "noah", "text": "Absolutely no character flaws."}, {"actor": "noah", "text": "None whatsoever."}, {"actor": "noah", "text": "Okay, maybe one or two."}],
  },
  {
    before: [{"actor": "noah", "text": "You know, Daniel used to be pretty good at getting everyone together."}, {"actor": "noah", "text": "Even when we were all busy."}, {"actor": "noah", "text": "He'd just throw something into the group."}, {"actor": "noah", "text": "Usually with absolutely no plan."}, {"actor": "noah", "text": "And somehow we'd all end up going."}, {"actor": "noah", "text": "It's been weird without that."}],
    options: [
      { text: "He sounds like someone who held the group together.", reply: [{"actor": "noah", "text": "Yeah."}, {"actor": "noah", "text": "I don't think any of us really noticed how much until now."}] },
      { text: "You're pretty good at keeping everyone's spirits up too.", reply: [{"actor": "noah", "text": "I try."}, {"actor": "noah", "text": "Someone has to stop the group from becoming permanently depressing."}] },
      { text: "I hope you all get to do those things together again.", reply: [{"actor": "noah", "text": "Me too."}, {"actor": "noah", "text": "I've still got a few arguments with him that I need to win."}] },
    ],
    after: [{"actor": "noah", "text": "People probably think I don't take things seriously."}, {"actor": "noah", "text": "I do."}, {"actor": "noah", "text": "I just don't always know what to say when things get bad."}, {"actor": "noah", "text": "Making someone laugh feels like something I can actually do."}, {"actor": "noah", "text": "Anyway."}, {"actor": "noah", "text": "Thanks for entertaining my nonsense."}, {"actor": "noah", "text": "If you need recommendations for terrible movies or questionable life decisions, you know where to find me."}, {"actor": "noah", "text": "Talk later!"}],
  },
  {
    before: [{"actor": "sophie", "text": "Hey."}, {"actor": "sophie", "text": "Still around?"}, {"actor": "sophie", "text": "Sorry, I disappeared for a while."}, {"actor": "sophie", "text": "I finally managed to eat something."}, {"actor": "sophie", "text": "I think I'm going to call it a night soon."}],
    options: [
      { text: "That's good. You should get some rest.", reply: [{"actor": "sophie", "text": "Yeah."}, {"actor": "sophie", "text": "I think I really need it."}] },
      { text: "Feeling a little better now?", reply: [{"actor": "sophie", "text": "A little."}, {"actor": "sophie", "text": "Talking to someone helped."}] },
      { text: "Thanks for trusting me enough to introduce me to everyone.", reply: [{"actor": "sophie", "text": "I'm glad I did."}, {"actor": "sophie", "text": "Even if today didn't go exactly as planned."}] },
    ],
    after: [{"actor": "sophie", "text": "I know we only started talking today."}, {"actor": "sophie", "text": "And I know this probably isn't how you expected to spend your evening."}, {"actor": "sophie", "text": "But I'm really glad you replied to my message."}, {"actor": "sophie", "text": "I don't know what's going to happen next."}, {"actor": "sophie", "text": "I just hope we find Daniel."}, {"actor": "sophie", "text": "Anyway..."}, {"actor": "sophie", "text": "I'll stop keeping you up."}, {"actor": "sophie", "text": "Goodnight, [PlayerName]."}, {"actor": "sophie", "text": "And thank you."}],
  },
]
