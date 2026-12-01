import type { GroupSpeaker } from '../game/types'

export type DiscussionLine = [speaker: GroupSpeaker, text: string]
interface Discussion { opening: DiscussionLine[]; turns: { prompts: DiscussionLine[]; options: {text: string; replies: DiscussionLine[]}[]; closing: DiscussionLine[] }[] }

export const groupDiscussion: Discussion = {
  "opening": [
    [
      "noah",
      "Important announcement."
    ],
    [
      "ana",
      "Oh no."
    ],
    [
      "noah",
      "I have officially lost the ability to make decent coffee."
    ],
    [
      "lucas",
      "That implies you had the ability before."
    ],
    [
      "noah",
      "Unnecessary."
    ],
    [
      "eli",
      "Accurate, though."
    ],
    [
      "maya",
      "You guys."
    ]
  ],
  "turns": [
    {
      "prompts": [],
      "options": [
        {
          "text": "I'd still drink it.",
          "replies": [
            [
              "noah",
              "Finally. Someone with taste."
            ]
          ]
        },
        {
          "text": "That sounds like a crime scene.",
          "replies": [
            [
              "noah",
              "Betrayal."
            ],
            [
              "noah",
              "From the new person, too."
            ]
          ]
        },
        {
          "text": "How's everyone doing today?",
          "replies": [
            [
              "ana",
              "Getting through it, I suppose."
            ]
          ]
        }
      ],
      "closing": [
        [
          "maya",
          "It's nice seeing everyone talk again."
        ]
      ]
    },
    {
      "prompts": [],
      "options": [
        {
          "text": "I've been wondering the same thing.",
          "replies": [
            [
              "maya",
              "I don't think any of us have a good explanation."
            ]
          ]
        },
        {
          "text": "I'd like to know how it got there.",
          "replies": [
            [
              "eli",
              "That's probably a better question."
            ]
          ]
        },
        {
          "text": "I had nothing to do with that record.",
          "replies": [
            [
              "lucas",
              "I'm not saying you did."
            ],
            [
              "lucas",
              "I'm asking how it happened."
            ]
          ]
        }
      ],
      "closing": []
    },
    {
      "prompts": [
        [
          "lucas",
          "Are we actually sure Daniel put the number there?"
        ]
      ],
      "options": [
        {
          "text": "No. That's still unknown.",
          "replies": [
            [
              "eli",
              "Exactly."
            ],
            [
              "eli",
              "Finding an entry doesn't tell you who created it."
            ]
          ]
        },
        {
          "text": "That's what we're trying to find out.",
          "replies": [
            [
              "lucas",
              "Okay."
            ],
            [
              "lucas",
              "Then we're asking the same question."
            ]
          ]
        },
        {
          "text": "Why are you looking at me?",
          "replies": [
            [
              "lucas",
              "I'm not blaming you."
            ],
            [
              "lucas",
              "I'm trying to understand this."
            ]
          ]
        }
      ],
      "closing": []
    },
    {
      "prompts": [
        [
          "ana",
          "Could it have been a normal contact Daniel forgot about?"
        ]
      ],
      "options": [
        {
          "text": "Possibly.",
          "replies": [
            [
              "ana",
              "Then we shouldn't rule that out yet."
            ]
          ]
        },
        {
          "text": "The star makes it unusual.",
          "replies": [
            [
              "eli",
              "It makes it noticeable."
            ],
            [
              "eli",
              "We still don't know why."
            ]
          ]
        },
        {
          "text": "There could be another explanation.",
          "replies": [
            [
              "maya",
              "I'd like to believe that."
            ]
          ]
        }
      ],
      "closing": []
    },
    {
      "prompts": [
        [
          "maya",
          "Does anyone remember Daniel mentioning someone we hadn't met?"
        ],
        [
          "noah",
          "He mentioned people from work sometimes."
        ],
        [
          "eli",
          "He didn't always explain who he was talking about."
        ]
      ],
      "options": [
        {
          "text": "Could it have been work-related?",
          "replies": [
            [
              "eli",
              "Possibly."
            ],
            [
              "eli",
              "But that's a broad guess."
            ]
          ]
        },
        {
          "text": "Maybe it had nothing to do with work.",
          "replies": [
            [
              "ana",
              "That could be true as well."
            ]
          ]
        },
        {
          "text": "Did he seem different before he disappeared?",
          "replies": [
            [
              "maya",
              "He was quieter."
            ],
            [
              "maya",
              "But I didn't know why."
            ]
          ]
        }
      ],
      "closing": []
    },
    {
      "prompts": [
        [
          "lucas",
          "He wasn't exactly telling us everything."
        ]
      ],
      "options": [
        {
          "text": "Maybe he had his reasons.",
          "replies": [
            [
              "lucas",
              "He usually did."
            ]
          ]
        },
        {
          "text": "You sound like you've been thinking about something.",
          "replies": [
            [
              "lucas",
              "Just trying to remember a few things."
            ]
          ]
        },
        {
          "text": "Keeping secrets doesn't mean he did something wrong.",
          "replies": [
            [
              "maya",
              "Thank you."
            ],
            [
              "lucas",
              "I never said he did."
            ]
          ]
        }
      ],
      "closing": []
    },
    {
      "prompts": [
        [
          "noah",
          "I feel like we're going to drive ourselves crazy doing this."
        ]
      ],
      "options": [
        {
          "text": "At least we're trying.",
          "replies": [
            [
              "noah",
              "Yeah."
            ],
            [
              "noah",
              "Better than staring at my phone all day."
            ]
          ]
        },
        {
          "text": "We should stick to things we can prove.",
          "replies": [
            [
              "eli",
              "Agreed."
            ]
          ]
        },
        {
          "text": "It's okay to take a break.",
          "replies": [
            [
              "ana",
              "Probably something we all need to hear."
            ]
          ]
        }
      ],
      "closing": []
    },
    {
      "prompts": [
        [
          "sophie",
          "I just don't want anyone treating [PLAYER_NAME] like they've done something wrong."
        ]
      ],
      "options": [
        {
          "text": "Thanks, Sophie.",
          "replies": [
            [
              "sophie",
              "Of course."
            ]
          ]
        },
        {
          "text": "I understand why everyone has questions.",
          "replies": [
            [
              "lucas",
              "I appreciate that."
            ]
          ]
        },
        {
          "text": "I want the truth as much as all of you.",
          "replies": [
            [
              "maya",
              "I know."
            ]
          ]
        }
      ],
      "closing": []
    },
    {
      "prompts": [
        [
          "lucas",
          "Actually..."
        ],
        [
          "lucas",
          "Daniel did ask me something a while back."
        ]
      ],
      "options": [
        {
          "text": "What was it?",
          "replies": [
            [
              "lucas",
              "I'm checking something."
            ]
          ]
        },
        {
          "text": "Something related to all this?",
          "replies": [
            [
              "lucas",
              "I don't know yet."
            ]
          ]
        },
        {
          "text": "Take your time.",
          "replies": [
            [
              "lucas",
              "Give me a minute."
            ]
          ]
        }
      ],
      "closing": []
    },
    {
      "prompts": [
        [
          "noah",
          "Right. Before we all start imagining the worst again."
        ],
        [
          "noah",
          "Anyone planning to eat today?"
        ]
      ],
      "options": [
        {
          "text": "That depends. Are you cooking?",
          "replies": [
            [
              "noah",
              "Absolutely not."
            ],
            [
              "noah",
              "I've already demonstrated my abilities."
            ]
          ]
        },
        {
          "text": "Maybe we should give Lucas a minute.",
          "replies": [
            [
              "maya",
              "Yeah. Let's not pressure him."
            ]
          ]
        },
        {
          "text": "I'll catch up with you guys later.",
          "replies": [
            [
              "ana",
              "Talk later."
            ],
            [
              "ana",
              "Take care."
            ]
          ]
        }
      ],
      "closing": []
    }
  ]
}

export const lucasBackup: Discussion = {
  "opening": [
    [
      "lucas",
      "Hey."
    ],
    [
      "lucas",
      "You got a minute?"
    ],
    [
      "lucas",
      "There might be something you should see."
    ],
    [
      "lucas",
      "I've been looking through my old messages."
    ],
    [
      "lucas",
      "Found something I completely forgot about."
    ]
  ],
  "turns": [
    {
      "prompts": [],
      "options": [
        {
          "text": "Something from Daniel?",
          "replies": [
            [
              "lucas",
              "Yeah."
            ],
            [
              "lucas",
              "From before he disappeared."
            ]
          ]
        },
        {
          "text": "What did you find?",
          "replies": [
            [
              "lucas",
              "It's easier if I show you."
            ]
          ]
        },
        {
          "text": "Is everything okay?",
          "replies": [
            [
              "lucas",
              "I think so."
            ],
            [
              "lucas",
              "I'm just not sure what to make of this."
            ]
          ]
        }
      ],
      "closing": [
        [
          "lucas",
          "Here."
        ]
      ]
    },
    {
      "prompts": [],
      "options": [
        {
          "text": "Did he actually send you the backup?",
          "replies": [
            [
              "lucas",
              "Not that I could find."
            ],
            [
              "lucas",
              "I've checked the attachments."
            ]
          ]
        },
        {
          "text": "What was he trying to protect?",
          "replies": [
            [
              "lucas",
              "I wish I knew."
            ]
          ]
        },
        {
          "text": "That doesn't sound like a normal favour.",
          "replies": [
            [
              "lucas",
              "It didn't seem strange at the time."
            ],
            [
              "lucas",
              "It does now."
            ]
          ]
        }
      ],
      "closing": []
    },
    {
      "prompts": [],
      "options": [
        {
          "text": "Why didn't you tell us earlier?",
          "replies": [
            [
              "lucas",
              "Because I'd forgotten about it."
            ],
            [
              "lucas",
              "There wasn't much to remember."
            ]
          ]
        },
        {
          "text": "Did anything else happen after this?",
          "replies": [
            [
              "lucas",
              "He changed the subject later."
            ],
            [
              "lucas",
              "We never really came back to it."
            ]
          ]
        },
        {
          "text": "Thanks for looking through your messages.",
          "replies": [
            [
              "lucas",
              "Figured it was worth checking."
            ]
          ]
        }
      ],
      "closing": []
    },
    {
      "prompts": [
        [
          "lucas",
          "Daniel sometimes asked me for random favours."
        ],
        [
          "lucas",
          "I didn't exactly question every one of them."
        ]
      ],
      "options": [
        {
          "text": "That's normal between friends.",
          "replies": [
            [
              "lucas",
              "Exactly."
            ],
            [
              "lucas",
              "You don't expect every conversation to mean something."
            ]
          ]
        },
        {
          "text": "Did he ever ask you to hide anything?",
          "replies": [
            [
              "lucas",
              "Not that I remember."
            ],
            [
              "lucas",
              "Nothing like that."
            ]
          ]
        },
        {
          "text": "Maybe he was planning something.",
          "replies": [
            [
              "lucas",
              "Maybe."
            ],
            [
              "lucas",
              "But I don't know what."
            ]
          ]
        }
      ],
      "closing": []
    },
    {
      "prompts": [
        [
          "lucas",
          "Look."
        ],
        [
          "lucas",
          "I know I haven't exactly been welcoming."
        ]
      ],
      "options": [
        {
          "text": "You were worried about Daniel.",
          "replies": [
            [
              "lucas",
              "Yeah."
            ],
            [
              "lucas",
              "Still am."
            ]
          ]
        },
        {
          "text": "You didn't give me much of a chance.",
          "replies": [
            [
              "lucas",
              "Fair."
            ],
            [
              "lucas",
              "I probably could've handled that better."
            ]
          ]
        },
        {
          "text": "Let's just focus on finding him.",
          "replies": [
            [
              "lucas",
              "Works for me."
            ]
          ]
        }
      ],
      "closing": []
    },
    {
      "prompts": [
        [
          "lucas",
          "It's strange having someone new show up in the middle of all this."
        ]
      ],
      "options": [
        {
          "text": "It's strange being that person.",
          "replies": [
            [
              "lucas",
              "Yeah."
            ],
            [
              "lucas",
              "I hadn't really thought about it from your side."
            ]
          ]
        },
        {
          "text": "I didn't ask to be involved.",
          "replies": [
            [
              "lucas",
              "I know."
            ],
            [
              "lucas",
              "That's becoming pretty clear."
            ]
          ]
        },
        {
          "text": "You don't have to trust me immediately.",
          "replies": [
            [
              "lucas",
              "Good."
            ],
            [
              "lucas",
              "At least we're being honest."
            ]
          ]
        }
      ],
      "closing": []
    },
    {
      "prompts": [
        [
          "lucas",
          "If there really was another copy of something..."
        ],
        [
          "lucas",
          "Maybe he gave it to someone else."
        ]
      ],
      "options": [
        {
          "text": "That's worth looking into.",
          "replies": [
            [
              "lucas",
              "That's what I thought."
            ]
          ]
        },
        {
          "text": "We don't know if it was ever sent.",
          "replies": [
            [
              "lucas",
              "True."
            ],
            [
              "lucas",
              "Could've just been a plan."
            ]
          ]
        },
        {
          "text": "Could he have kept it himself?",
          "replies": [
            [
              "lucas",
              "Wouldn't surprise me."
            ],
            [
              "lucas",
              "Daniel liked having backups."
            ]
          ]
        }
      ],
      "closing": []
    },
    {
      "prompts": [],
      "options": [
        {
          "text": "Should we tell Maya?",
          "replies": [
            [
              "lucas",
              "Eventually."
            ],
            [
              "lucas",
              "I just don't want to give her false hope."
            ]
          ]
        },
        {
          "text": "Can I keep this screenshot?",
          "replies": [
            [
              "lucas",
              "Sure."
            ],
            [
              "lucas",
              "That's why I sent it."
            ]
          ]
        },
        {
          "text": "Are you going to tell the others?",
          "replies": [
            [
              "lucas",
              "Maybe."
            ],
            [
              "lucas",
              "Let me think about it."
            ]
          ]
        }
      ],
      "closing": []
    },
    {
      "prompts": [
        [
          "lucas",
          "He told me he'd explain later."
        ],
        [
          "lucas",
          "It's funny how much you take that for granted."
        ]
      ],
      "options": [
        {
          "text": "You thought there would be a later.",
          "replies": [
            [
              "lucas",
              "Yeah."
            ],
            [
              "lucas",
              "Exactly."
            ]
          ]
        },
        {
          "text": "You'll get the chance to ask him again.",
          "replies": [
            [
              "lucas",
              "I hope you're right."
            ]
          ]
        },
        {
          "text": "You couldn't have predicted what happened.",
          "replies": [
            [
              "lucas",
              "I know."
            ],
            [
              "lucas",
              "Doesn't stop me thinking about it."
            ]
          ]
        }
      ],
      "closing": []
    },
    {
      "prompts": [
        [
          "lucas",
          "Anyway."
        ],
        [
          "lucas",
          "Let me know if that screenshot helps."
        ]
      ],
      "options": [
        {
          "text": "It might be more important than you think.",
          "replies": [
            [
              "lucas",
              "Then I'm glad I found it."
            ]
          ]
        },
        {
          "text": "I'll see what I can do.",
          "replies": [
            [
              "lucas",
              "Thanks."
            ]
          ]
        },
        {
          "text": "I'll keep you updated.",
          "replies": [
            [
              "lucas",
              "Appreciate it."
            ],
            [
              "lucas",
              "Really."
            ]
          ]
        }
      ],
      "closing": []
    }
  ]
}

export const backupCapture: [speaker: 'lucas' | 'daniel', text: string][] = [
  [
    "daniel",
    "If I send you something, can you keep it for me?"
  ],
  [
    "lucas",
    "Depends. What is it?"
  ],
  [
    "daniel",
    "Just a backup."
  ],
  [
    "lucas",
    "A backup of what?"
  ],
  [
    "daniel",
    "Something I don't want to lose."
  ],
  [
    "daniel",
    "I'll explain later."
  ],
  [
    "lucas",
    "Alright."
  ]
]
