export const r2Dinner = [
  "Let’s just say I’m opening a window.",
  "You’re on washing-up duty, then.",
  "Already picking a song. This might take longer than the pasta."
] as const

export const r2Turns = [
  {
    "sophie": "Hey, it’s me. I’ve got Daniel’s contact export open. Turns out I missed something the first time.",
    "choices": [
      "What made you take another look?",
      "What made you slow down this time?",
      "So what did you do differently?"
    ]
  },
  {
    "sophie": "I was thinking about Daniel at work. He’d check every date on a page before he moved on. Me? I’d barely skimmed the list. So I opened the entry itself. And there it was.",
    "choices": [
      "What came up when you opened it?",
      "Something you couldn’t see in the list?",
      "Talk me through what you’re looking at."
    ]
  },
  {
    "sophie": "There’s a field called Remarks. You only see it when you open an entry. Most of them are blank. The starred one has something in it.",
    "choices": [
      "What does it say?",
      "Can you make out any of it?",
      "Take your time. Just read me what you can."
    ]
  },
  {
    "sophie": "The problem is, I can't read it properly. A few letters show up, then gaps, and these little square symbols. It's not even a complete sentence. I tried looking at it again, but I still can't make sense of it. I don't want to pretend I know what it says.",
    "choices": [
      "Let’s leave the gaps alone.",
      "I’d rather see the broken text than a guess.",
      "Can we keep it exactly as you found it?"
    ]
  },
  {
    "sophie": "Yeah. I’ll leave it as it is. There’s one thing I should be clearer about, though. What I’ve got is a copy.",
    "choices": [
      "Was this the copy from the family folder?",
      "Do you know who made it?",
      "Would the dates tell us when it was copied?"
    ]
  },
  {
    "sophie": "I found this copy in the family folder Daniel shared with me, but I don't know who originally exported it, or whether anyone changed it afterward. The file shows some dates, but I don't know if they're from the original contacts or just from when someone copied it. I wish I could be more certain.",
    "choices": [
      "Was Daniel always writing little notes?",
      "Would it be like him to leave himself a reminder?",
      "Forget the file for a second. What was he like when he was trying to stay organised?"
    ]
  },
  {
    "sophie": "Daniel used to make little notes for everything. Lists, reminders, even reminders to check his other reminders. I'd tease him about it, and he'd say, “There's a system, Soph. You just don't understand it.” I miss that. But just because he liked making notes doesn't prove he wrote this one.",
    "choices": [
      "I can almost hear the two of you arguing about that.",
      "Did you ever let him have the last word?",
      "Did you two tease each other like that after work, too?"
    ]
  },
  {
    "sophie": "Oh, we could keep that up all evening. He’d ring on his walk home from work while I was making dinner. He’d try to guess what I was cooking. Sometimes I’d let him get all the way home before I told him he was wrong.",
    "choices": [
      "Did he ever get anything right?",
      "Was there one thing he could always guess?",
      "Could he tell when you were chopping something?"
    ]
  },
  {
    "sophie": "Onions. Every time. Apparently I sniff in a very particular way. Those last few weeks, though, he’d mostly text to say he’d be late. I’d still reach for the phone when I started dinner.",
    "choices": [
      "That’s a hard habit to lose. I can look at the file if you like.",
      "I’m glad you told me. Want a second pair of eyes on that entry?",
      "We can take a look together, as long as the other contacts stay private."
    ]
  },
  {
    "sophie": "I’d like that. I can send it here, just between us. I’ll keep the other contacts covered. Do you want it now, or shall I hang on to it?",
    "choices": [
      "Send it here. I’ll look at the entry.",
      "Send it privately. I’ll check the source details too.",
      "Hold on to it for now. I’ll ask when I’m ready."
    ]
  },
  {
    "sophie": "Okay. I’ll leave that up to you. I’ll go through Daniel’s paper folders later. Right now, I’m going to put some music on and make myself dinner. Talk soon.",
    "choices": []
  }
] as const

export const r2Chat = {
  "intro": [
    "Hey.",
    "I was just about to start dinner.",
    "Then I opened that file again.",
    "Do you have a minute?"
  ],
  "invite": [
    "There’s something I’d rather talk you through.",
    "Can I call you?"
  ],
  "export": [
    "Here you go.",
    "I’ve kept the other contacts covered.",
    "It’s the entry I was telling you about.",
    "Look under Remarks when you get a chance.",
    "No rush.",
    "I’m still here.",
    "Daniel_Contacts_Export"
  ],
  "opened": [
    "I think I’ve stared at it long enough. What do you reckon?"
  ],
  "privacy": [
    "Yeah. I’m putting it away for tonight.",
    "I’ve got a much bigger decision to make.",
    "Pasta or toast?",
    "Actually, don’t answer that.",
    "Pasta.",
    "With enough garlic to annoy Daniel.",
    "He’d complain about the smell.",
    "Then he’d ask for some."
  ],
  "relay": [
    r2Dinner[0],
    "Oh, and Maya messaged me.",
    "She found an old conversation with Daniel.",
    "She said there was something in it she wanted to show you.",
    "Maybe talk to her when you get a chance?"
  ]
} as const

export const r2Choices = {
  "intro": [
    "Of course. What’s up?",
    "Did you find something?",
    "I’m here. Would a call be easier?"
  ],
  "opened": [
    "I’d leave it there for tonight.",
    "We can come back to it another time.",
    "I vote you take a dinner break."
  ],
  "privacy": [
    "How much garlic are we talking?",
    "I’m with Daniel. I’d ask for some too.",
    "Put the music on, Soph. Enjoy your dinner."
  ]
} as const

