/** Text replies follow the player's sent choice; recordings remain unchanged. */
export const scene10ChoiceReplies = [
  ["Thank you. I wasn't sure how to begin.", "I'll tell you what I found.", "I'm at home. I'm safe, just shaken."],
  ["I'm trying. It's been difficult going through them.", "It was in the family paper folder.", "Yes. I don't want to confuse the two."],
  ["I thought I'd checked everything already.", "I'll describe what I can see.", "I can't rule that out. I don't know who put it there."],
  ["It's strange seeing something that reminds me of him.", "The shape of the letters feels familiar, but that's all I can say.", "You're right. I can't be certain."],
  ["Thank you. I checked it more than once.", "Yes. As far as I can tell, they match.", "I know. I don't know why it's there."],
  ["Thank you. I'll switch it on.", "I think so. You can say no if you'd rather not.", "That's okay. We can stay on audio until you're ready."],
  ["Thank you. Give me a moment.", "Yes. I'll show you the folder first.", "I will. I'll be careful what I show you."],
  ["Okay. I'll keep the camera steady.", "I'll try. There are a few things in the folder.", "You're right. I don't want to show anything else unnecessarily."],
  ["It frightened me too. I don't understand it.", "Yes. I checked against the copy I found.", "No. I wish I knew who did."],
  ["Thank you. I can barely make it out.", "I'll bring it closer.", "Yes. I don't want to guess at the words."],
] as const

/** The original recordings for these beats refer to the camera. */
export const scene10VoiceOnlyBeats: Partial<Record<number, {
  sophie: string
  choices: readonly [string, string, string]
  replies: readonly [string, string, string]
}>> = {
  5: {
    sophie: "I keep staring at this card, trying to find a less frightening explanation. Can I tell you what it says?",
    choices: ["Yes, Sophie. Tell me what you found.", "Are you sure you're comfortable sharing it?", "Take your time. I'm listening."],
    replies: ["Thank you. I'll describe it.", "Yes. I want you to know.", "Thanks. Give me a moment."],
  },
  6: {
    sophie: "My hands are shaking a little. I haven't told anyone else about this yet.",
    choices: ["Take your time, Sophie.", "Is the card still in the folder?", "Only tell me what you're comfortable sharing."],
    replies: ["Thank you. Give me a moment.", "Yes. It's still with the papers.", "I will. Thank you."],
  },
  7: {
    sophie: "The GH-DSC-03-A reference card is in the folder. The card I'm calling about is a different one. It has a star beside a number ending in 09.",
    choices: ["I understand. There's no rush.", "Can you read out the part that matters?", "Let's keep the two cards separate."],
    replies: ["Okay. The star is beside the number.", "Yes. I checked the number against the export.", "Yes. They're two different cards."],
  },
  9: {
    sophie: "There's writing underneath it. I nearly missed it because it's so faint. It says…",
    choices: ["I'm here, Sophie. What does it say?", "Can you make out the writing?", "Tell me only what you can read clearly."],
    replies: ["Thank you. I'll read it.", "Yes. I can just make it out.", "Yes. I don't want to guess at the words."],
  },
}

/** Supplied recordings; automatic transcript, human listening acceptance pending. */
export const scene10Clips = [
  {
    "file": "SOP10_VC_01.mp3",
    "sophie": "Hey, it's Sophie. I'm sorry to call so suddenly. Are you somewhere you can talk? I... I found something in Daniel's things and I didn't want to put it in a message.",
    "choices": [
      "Of course, Sophie. I'm here. Tell me what happened.",
      "You found something? What exactly did you discover?",
      "Is everything okay? Are you somewhere safe?"
    ]
  },
  {
    "file": "SOP10_VC_02.mp3",
    "sophie": "Remember those old paper folders I said I hadn't gone through properly? I went back to them this morning. Not the contact export. The actual papers Daniel left in our family folder. I think I overlooked something important.",
    "choices": [
      "I remember. Take your time; what did you find?",
      "Where in the family folder was it?",
      "We should keep the papers separate from the contact export."
    ]
  },
  {
    "file": "SOP10_VC_03.mp3",
    "sophie": "There was a small card tucked behind some old receipts. It wasn't labeled. It wasn't with his computer stuff. If I hadn't pulled everything out, I probably wouldn't have seen it at all.",
    "choices": [
      "You must have gone through so much to find it.",
      "What did the card look like when you found it?",
      "Could someone else have placed it among those receipts?"
    ]
  },
  {
    "file": "SOP10_VC_04.mp3",
    "sophie": "There are a few words written on it. The handwriting looks like Daniel's, the way he makes his letters especially, but I can't prove he wrote it. I just know it looks painfully familiar.",
    "choices": [
      "I can hear how familiar it feels to you.",
      "What makes the handwriting look like Daniel's?",
      "It may resemble his writing, but we can't prove authorship yet."
    ]
  },
  {
    "file": "SOP10_VC_05.mp3",
    "sophie": "And there's a little star beside a phone number, the same sort of mark we talked about after Lucas questioned that contact in the group. I checked the digits against the export. I didn't want to believe what I was seeing.",
    "choices": [
      "I'm here with you, Sophie. What did you see?",
      "Did the number match the one in the export?",
      "Let's be careful about what a matching number can prove."
    ]
  },
  {
    "file": "SOP10_VC_06.mp3",
    "sophie": "I keep staring at this card, trying to find a less frightening explanation. Would you mind switching to video? I want you to see it for yourself. I can hold it up to the camera. You don't have to share anything back. Just please look at it.",
    "choices": [
      "Yes, Sophie. Turn on the camera. I'll take a look.",
      "Before we switch, are you sure you're comfortable showing me?",
      "I'd rather stay on audio for now."
    ]
  },
  {
    "file": "SOP10_VD_01.mp3",
    "sophie": "Hey, can you see me? Okay, sorry, my hands are shaking a little. I haven't shown this to anyone else yet.",
    "choices": [
      "I can see you. Take your time, Sophie.",
      "Yes. Is the card still in the folder?",
      "I can see you. Please only show what you're comfortable sharing."
    ]
  },
  {
    "file": "SOP10_VD_02.mp3",
    "sophie": "This is the paper folder I was talking about, and here, this is the card. Hang on, I'm turning the camera around. Can you see it clearly? I'll hold it still.",
    "choices": [
      "I can see it. There's no rush.",
      "Yes. Can you hold the card still for a moment?",
      "I can see it. Please keep any other private papers out of view."
    ]
  },
  {
    "file": "SOP10_VD_03.mp3",
    "sophie": "Look beside the star. That number? It's yours. It's the number I used when I first asked you about Daniel. I compared every digit. It matches the contact export. I don't understand how it got onto a card in his folder.",
    "choices": [
      "I understand why that frightened you.",
      "The number matches the export you showed me?",
      "A match matters, but it doesn't explain who wrote it there."
    ]
  },
  {
    "file": "SOP10_VD_04.mp3",
    "sophie": "There's writing underneath it. I nearly missed it because it's so faint. I'm going to bring the card closer. Please look at the words, not just the number. It says...",
    "choices": [
      "I'm here, Sophie. We can read it together.",
      "Can you bring the writing closer?",
      "Let's read only what we can actually make out."
    ]
  },
  {
    "file": "SOP10_VD_05.mp3",
    "sophie": "DO NOT CONTACT THE STARRED NUMBER. That's what it says, right there under your number."
  },
  {
    "file": "SOP10_VD_06.mp3",
    "sophie": "I found the export first. I thought that if your number was there, maybe you knew Daniel. Maybe you could help me find him. I had no idea this card was in the folder. He was warning someone not to contact that number. But… I already did."
  }
] as const
