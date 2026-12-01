export type FinalActor = 'maya' | 'ana' | 'noah' | 'sophie' | 'eli' | 'nora' | 'unknown'
export type FinalLine = [FinalActor, string]
interface Script { opening: FinalLine[]; turns: { prompts: FinalLine[]; closing: FinalLine[]; options: {text: string; replies: FinalLine[]}[] }[] }

export const finalActs = {
  "ana": {
    "opening": [
      [
        "ana",
        "Random question."
      ],
      [
        "ana",
        "Do you ever go through old photos and completely forget why you took them?"
      ],
      [
        "ana",
        "I found one earlier."
      ]
    ],
    "turns": [
      {
        "prompts": [],
        "options": [
          {
            "text": "All the time.",
            "replies": [
              [
                "ana",
                "Right?"
              ],
              [
                "ana",
                "Half my camera roll makes absolutely no sense."
              ]
            ]
          },
          {
            "text": "Depends what the photo is.",
            "replies": [
              [
                "ana",
                "Fair."
              ],
              [
                "ana",
                "This one's actually quite nice."
              ]
            ]
          },
          {
            "text": "What did you find?",
            "replies": [
              [
                "ana",
                "Something from a while ago."
              ]
            ]
          }
        ],
        "closing": [
          [
            "ana",
            "Daniel was in such a good mood that day."
          ]
        ]
      },
      {
        "prompts": [],
        "options": [
          {
            "text": "What was he like back then?",
            "replies": [
              [
                "ana",
                "More relaxed."
              ],
              [
                "ana",
                "He used to laugh at everything Noah said."
              ]
            ]
          },
          {
            "text": "You miss him.",
            "replies": [
              [
                "ana",
                "Yeah."
              ],
              [
                "ana",
                "More than I've been saying."
              ]
            ]
          },
          {
            "text": "Was that before he became quiet?",
            "replies": [
              [
                "ana",
                "Long before."
              ],
              [
                "ana",
                "The change was gradual."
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
            "I think everyone's so focused on finding him that we forget to talk about him sometimes."
          ]
        ],
        "options": [
          {
            "text": "Tell me more about him sometime.",
            "replies": [
              [
                "ana",
                "I'd like that."
              ]
            ]
          },
          {
            "text": "Remembering the good things matters.",
            "replies": [
              [
                "ana",
                "Yeah."
              ],
              [
                "ana",
                "It really does."
              ]
            ]
          },
          {
            "text": "I hope we get to make more memories with him.",
            "replies": [
              [
                "ana",
                "Me too."
              ]
            ]
          }
        ],
        "closing": [
          [
            "ana",
            "Thanks for listening."
          ]
        ]
      }
    ]
  },
  "noah": {
    "opening": [
      [
        "noah",
        "Very important question."
      ],
      [
        "noah",
        "Is this an acceptable dinner or have I officially given up?"
      ]
    ],
    "turns": [
      {
        "prompts": [],
        "options": [
          {
            "text": "That's a perfectly acceptable dinner.",
            "replies": [
              [
                "noah",
                "Thank you."
              ],
              [
                "noah",
                "Finally, some validation."
              ]
            ]
          },
          {
            "text": "You've officially given up.",
            "replies": [
              [
                "noah",
                "Devastating."
              ],
              [
                "noah",
                "Completely fair, but devastating."
              ]
            ]
          },
          {
            "text": "Depends. Are you sharing?",
            "replies": [
              [
                "noah",
                "Absolutely not."
              ],
              [
                "noah",
                "Okay, maybe."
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
            "Daniel would've had something to say about this."
          ],
          [
            "noah",
            "He always did."
          ]
        ],
        "options": [
          {
            "text": "Was he a good cook?",
            "replies": [
              [
                "noah",
                "Better than me."
              ],
              [
                "noah",
                "Which isn't exactly a difficult achievement."
              ]
            ]
          },
          {
            "text": "Sounds like you miss being teased.",
            "replies": [
              [
                "noah",
                "Never thought I would."
              ],
              [
                "noah",
                "But yeah."
              ]
            ]
          },
          {
            "text": "What would he have said?",
            "replies": [
              [
                "noah",
                "Probably that I should learn to cook."
              ],
              [
                "noah",
                "Again."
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
            "It's weird."
          ],
          [
            "noah",
            "You get used to someone always being there."
          ],
          [
            "noah",
            "And then the group just feels different."
          ]
        ],
        "options": [
          {
            "text": "You don't always have to be the funny one.",
            "replies": [
              [
                "noah",
                "Yeah."
              ],
              [
                "noah",
                "I'm working on that."
              ]
            ]
          },
          {
            "text": "Everyone's trying to keep going.",
            "replies": [
              [
                "noah",
                "I know."
              ],
              [
                "noah",
                "I guess we all do it differently."
              ]
            ]
          },
          {
            "text": "I'm glad you're still making everyone laugh.",
            "replies": [
              [
                "noah",
                "Thanks."
              ],
              [
                "noah",
                "Someone has to give Lucas something to complain about."
              ]
            ]
          }
        ],
        "closing": [
          [
            "noah",
            "Anyway."
          ],
          [
            "noah",
            "Thanks for the chat."
          ]
        ]
      }
    ]
  },
  "maya": {
    "opening": [
      [
        "maya",
        "Hey."
      ],
      [
        "maya",
        "Sorry I haven't messaged you properly today."
      ],
      [
        "maya",
        "Everything's been a bit much."
      ]
    ],
    "turns": [
      {
        "prompts": [],
        "options": [
          {
            "text": "You don't need to apologise.",
            "replies": [
              [
                "maya",
                "I know."
              ],
              [
                "maya",
                "Just feels like I've been neglecting everyone."
              ]
            ]
          },
          {
            "text": "How are you holding up?",
            "replies": [
              [
                "maya",
                "Some moments are better than others."
              ]
            ]
          },
          {
            "text": "Have you heard anything new?",
            "replies": [
              [
                "maya",
                "Nothing yet."
              ],
              [
                "maya",
                "I keep checking."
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
            "I still catch myself wanting to send Daniel things."
          ],
          [
            "maya",
            "Something funny happens and I reach for my phone."
          ]
        ],
        "options": [
          {
            "text": "It's hard to break a habit like that.",
            "replies": [
              [
                "maya",
                "Especially when you don't want to break it."
              ]
            ]
          },
          {
            "text": "You can still talk about him.",
            "replies": [
              [
                "maya",
                "Thanks."
              ],
              [
                "maya",
                "Sometimes I think people are afraid to bring him up."
              ]
            ]
          },
          {
            "text": "I hope you'll hear from him soon.",
            "replies": [
              [
                "maya",
                "I keep hoping."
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
            "Can I ask how you're doing?"
          ],
          [
            "maya",
            "You've been dealing with all of this too."
          ]
        ],
        "options": [
          {
            "text": "I'm managing.",
            "replies": [
              [
                "maya",
                "Okay."
              ],
              [
                "maya",
                "Just remember you don't have to handle everything alone."
              ]
            ]
          },
          {
            "text": "It's getting a little overwhelming.",
            "replies": [
              [
                "maya",
                "I understand."
              ],
              [
                "maya",
                "Please tell us if you need some space."
              ]
            ]
          },
          {
            "text": "I just want to understand what's happening.",
            "replies": [
              [
                "maya",
                "Me too."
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
            "If you're still trying to make sense of Daniel's records, you could ask Eli."
          ],
          [
            "maya",
            "She knew more about the technical side of his work than I ever did."
          ]
        ],
        "options": [
          {
            "text": "I'll talk to her.",
            "replies": [
              [
                "maya",
                "Good."
              ],
              [
                "maya",
                "She might be able to help."
              ]
            ]
          },
          {
            "text": "Do you trust her opinion?",
            "replies": [
              [
                "maya",
                "On something like that?"
              ],
              [
                "maya",
                "Yes. She's good at what she does."
              ]
            ]
          },
          {
            "text": "I might look through the records again first.",
            "replies": [
              [
                "maya",
                "That's fine."
              ],
              [
                "maya",
                "No need to rush."
              ]
            ]
          }
        ],
        "closing": [
          [
            "maya",
            "And thanks."
          ],
          [
            "maya",
            "For being here."
          ]
        ]
      }
    ]
  },
  "eli": {
    "opening": [
      [
        "eli",
        "Hey."
      ],
      [
        "eli",
        "Maya mentioned you might have something you wanted to ask me."
      ],
      [
        "eli",
        "She didn't go into detail."
      ]
    ],
    "turns": [
      {
        "prompts": [],
        "options": [
          {
            "text": "I could use your help with some records.",
            "replies": [
              [
                "eli",
                "Sure."
              ],
              [
                "eli",
                "What sort of records?"
              ]
            ]
          },
          {
            "text": "How much do you know about document revisions?",
            "replies": [
              [
                "eli",
                "More than I ever wanted to."
              ],
              [
                "eli",
                "Occupational hazard."
              ]
            ]
          },
          {
            "text": "I need another opinion.",
            "replies": [
              [
                "eli",
                "Okay."
              ],
              [
                "eli",
                "I'll tell you what I can."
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
            "text": "I found two versions of a contact export.",
            "replies": [
              [
                "eli",
                "Two versions of the same source?"
              ]
            ]
          },
          {
            "text": "There's a record that seems to have changed.",
            "replies": [
              [
                "eli",
                "Changed how?"
              ]
            ]
          },
          {
            "text": "I'd rather not share the entire document.",
            "replies": [
              [
                "eli",
                "That's fine."
              ],
              [
                "eli",
                "You can show me the relevant part if you're comfortable."
              ]
            ]
          }
        ],
        "closing": []
      },
      {
        "prompts": [
          [
            "eli",
            "An export is a copy of something at a particular point."
          ],
          [
            "eli",
            "Two exports can differ for perfectly ordinary reasons."
          ]
        ],
        "options": [
          {
            "text": "Even if the change happened after verification?",
            "replies": [
              [
                "eli",
                "That depends on what was verified."
              ],
              [
                "eli",
                "We'd need the sequence."
              ]
            ]
          },
          {
            "text": "So a different copy isn't automatically suspicious?",
            "replies": [
              [
                "eli",
                "Exactly."
              ]
            ]
          },
          {
            "text": "How can we tell what changed?",
            "replies": [
              [
                "eli",
                "Look for a surviving modification event and a matching entry identifier."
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
            "text": "Can a record be changed without changing the original contacts?",
            "replies": [
              [
                "eli",
                "Yes."
              ],
              [
                "eli",
                "A generated document and its source are different things."
              ]
            ]
          },
          {
            "text": "Would a revision always leave a trace?",
            "replies": [
              [
                "eli",
                "Not always."
              ],
              [
                "eli",
                "It depends on what the system recorded."
              ]
            ]
          },
          {
            "text": "Could damaged recovery create a false difference?",
            "replies": [
              [
                "eli",
                "Possibly."
              ],
              [
                "eli",
                "That's why matching independent fragments matters."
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
            "text": "The change happened after verification.",
            "replies": [
              [
                "eli",
                "Then the sequence is important."
              ],
              [
                "eli",
                "The revised record wasn't identical to the verified state."
              ]
            ]
          },
          {
            "text": "I managed to connect the modification to my entry.",
            "replies": [
              [
                "eli",
                "That's useful."
              ],
              [
                "eli",
                "At least now you're working with a specific record."
              ]
            ]
          },
          {
            "text": "The responsible identity is missing.",
            "replies": [
              [
                "eli",
                "Then we can't attribute the change."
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
            "text": "Does that mean someone deliberately changed it?",
            "replies": [
              [
                "eli",
                "It establishes a modification."
              ],
              [
                "eli",
                "Intent is a separate question."
              ]
            ]
          },
          {
            "text": "Could Daniel have made the change himself?",
            "replies": [
              [
                "eli",
                "It's possible."
              ],
              [
                "eli",
                "Nothing you've described establishes who did it."
              ]
            ]
          },
          {
            "text": "Could it have been an ordinary correction?",
            "replies": [
              [
                "eli",
                "Yes."
              ],
              [
                "eli",
                "You would need more context to rule that out."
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
            "text": "Why would someone mark an entry with a star?",
            "replies": [
              [
                "eli",
                "To draw attention to it, usually."
              ],
              [
                "eli",
                "But the purpose depends on the context."
              ]
            ]
          },
          {
            "text": "Could the star have been added separately?",
            "replies": [
              [
                "eli",
                "Possibly."
              ],
              [
                "eli",
                "Don't assume both changes came from the same action unless the log supports it."
              ]
            ]
          },
          {
            "text": "Would the modification have changed the star too?",
            "replies": [
              [
                "eli",
                "That depends on which fields were changed."
              ]
            ]
          }
        ],
        "closing": []
      },
      {
        "prompts": [
          [
            "eli",
            "Sorry if I'm giving you more questions than answers."
          ]
        ],
        "options": [
          {
            "text": "At least you're not guessing.",
            "replies": [
              [
                "eli",
                "I try not to."
              ],
              [
                "eli",
                "Although everyone else seems to enjoy doing it."
              ]
            ]
          },
          {
            "text": "You're pretty good at explaining this.",
            "replies": [
              [
                "eli",
                "Finally."
              ],
              [
                "eli",
                "Someone appreciates my extremely boring expertise."
              ]
            ]
          },
          {
            "text": "I was hoping for something more definite.",
            "replies": [
              [
                "eli",
                "I understand."
              ],
              [
                "eli",
                "I just don't want to tell you something that isn't supported."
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
            "text": "Did Daniel ever mention problems with records?",
            "replies": [
              [
                "eli",
                "He dealt with records regularly."
              ],
              [
                "eli",
                "I don't know whether any particular issue connects to this."
              ]
            ]
          },
          {
            "text": "Did Daniel seem worried about his work?",
            "replies": [
              [
                "eli",
                "He had stressful days."
              ],
              [
                "eli",
                "I wouldn't want to turn that into something it wasn't."
              ]
            ]
          },
          {
            "text": "Would you have noticed if something was wrong?",
            "replies": [
              [
                "eli",
                "Not necessarily."
              ],
              [
                "eli",
                "Working with someone doesn't mean knowing everything about them."
              ]
            ]
          }
        ],
        "closing": []
      },
      {
        "prompts": [
          [
            "eli",
            "Whatever you do next, keep the copies separate."
          ],
          [
            "eli",
            "Don't replace one with the other."
          ]
        ],
        "options": [
          {
            "text": "I'll keep everything.",
            "replies": [
              [
                "eli",
                "Good."
              ]
            ]
          },
          {
            "text": "Thanks for helping.",
            "replies": [
              [
                "eli",
                "Anytime."
              ],
              [
                "eli",
                "Well, within reasonable waking hours."
              ]
            ]
          },
          {
            "text": "I'll let you know if I find something else.",
            "replies": [
              [
                "eli",
                "Please do."
              ],
              [
                "eli",
                "I'm curious where this leads."
              ]
            ]
          }
        ],
        "closing": []
      }
    ]
  },
  "introduction": {
    "opening": [
      [
        "maya",
        "There's someone I think you should speak to."
      ],
      [
        "maya",
        "Daniel knew her."
      ],
      [
        "maya",
        "Her name's Nora."
      ],
      [
        "maya",
        "She sometimes helped him check things independently."
      ]
    ],
    "turns": [
      {
        "prompts": [],
        "options": [
          {
            "text": "What kind of things?",
            "replies": [
              [
                "maya",
                "Information he wanted another opinion on."
              ],
              [
                "maya",
                "He never explained all of it to me."
              ]
            ]
          },
          {
            "text": "Do you think she knows something about Daniel?",
            "replies": [
              [
                "maya",
                "I don't know."
              ],
              [
                "maya",
                "But she might be able to help."
              ]
            ]
          },
          {
            "text": "Can she be trusted?",
            "replies": [
              [
                "maya",
                "Daniel seemed to trust her."
              ],
              [
                "maya",
                "You'll have to make up your own mind."
              ]
            ]
          }
        ],
        "closing": []
      }
    ]
  },
  "nora": {
    "opening": [
      [
        "nora",
        "Hello."
      ],
      [
        "nora",
        "Maya mentioned you were helping look into Daniel's disappearance."
      ],
      [
        "nora",
        "I'm Nora Vance."
      ]
    ],
    "turns": [
      {
        "prompts": [],
        "options": [
          {
            "text": "Nice to meet you.",
            "replies": [
              [
                "nora",
                "Likewise."
              ],
              [
                "nora",
                "Although I wish the circumstances were different."
              ]
            ]
          },
          {
            "text": "Maya said you knew Daniel.",
            "replies": [
              [
                "nora",
                "Yes."
              ],
              [
                "nora",
                "He occasionally asked for an independent assessment."
              ]
            ]
          },
          {
            "text": "What exactly do you do?",
            "replies": [
              [
                "nora",
                "Investigative reporting."
              ],
              [
                "nora",
                "Usually a lot less exciting than people imagine."
              ]
            ]
          }
        ],
        "closing": []
      },
      {
        "prompts": [
          [
            "nora",
            "Before we talk about conclusions, tell me what you actually have."
          ]
        ],
        "options": [
          {
            "text": "Two different copies of a document.",
            "replies": [
              [
                "nora",
                "Okay."
              ],
              [
                "nora",
                "Where did each copy come from?"
              ]
            ]
          },
          {
            "text": "Evidence that a record was modified.",
            "replies": [
              [
                "nora",
                "Is the modification visible in the record history?"
              ]
            ]
          },
          {
            "text": "I'd prefer to explain without sending the files.",
            "replies": [
              [
                "nora",
                "That's reasonable."
              ],
              [
                "nora",
                "We can discuss the limits of what you know."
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
            "text": "One copy came from Sophie.",
            "replies": [
              [
                "nora",
                "Then Sophie is the source of your copy."
              ],
              [
                "nora",
                "That doesn't establish who originally produced it."
              ]
            ]
          },
          {
            "text": "The other was reconstructed.",
            "replies": [
              [
                "nora",
                "Then its recovery limitations matter."
              ]
            ]
          },
          {
            "text": "I'm still unsure about both sources.",
            "replies": [
              [
                "nora",
                "That's an important thing to acknowledge."
              ]
            ]
          }
        ],
        "closing": []
      },
      {
        "prompts": [
          [
            "nora",
            "Let's say one version contains an entry the other doesn't."
          ]
        ],
        "options": [
          {
            "text": "That means one of them was changed.",
            "replies": [
              [
                "nora",
                "It establishes a difference."
              ],
              [
                "nora",
                "The record history may establish a modification."
              ]
            ]
          },
          {
            "text": "Maybe neither copy is original.",
            "replies": [
              [
                "nora",
                "Exactly."
              ],
              [
                "nora",
                "That's something worth considering."
              ]
            ]
          },
          {
            "text": "How do we establish which is trustworthy?",
            "replies": [
              [
                "nora",
                "Look for independent provenance."
              ],
              [
                "nora",
                "Not just another person's opinion."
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
            "text": "Do you think someone was trying to hide something?",
            "replies": [
              [
                "nora",
                "Possibly."
              ],
              [
                "nora",
                "But I wouldn't publish that as a conclusion."
              ]
            ]
          },
          {
            "text": "Could both copies be genuine?",
            "replies": [
              [
                "nora",
                "Yes."
              ],
              [
                "nora",
                "They could represent different versions."
              ]
            ]
          },
          {
            "text": "What if Daniel noticed the same difference?",
            "replies": [
              [
                "nora",
                "Then a direct connection between his concern and this record would matter."
              ]
            ]
          }
        ],
        "closing": []
      },
      {
        "prompts": [
          [
            "nora",
            "People often confuse having more information with knowing more."
          ]
        ],
        "options": [
          {
            "text": "That sounds familiar.",
            "replies": [
              [
                "nora",
                "It happens to everyone."
              ]
            ]
          },
          {
            "text": "You're saying we're jumping to conclusions.",
            "replies": [
              [
                "nora",
                "I'm saying you have reasons to investigate."
              ],
              [
                "nora",
                "Not necessarily reasons to accuse."
              ]
            ]
          },
          {
            "text": "What would you do next?",
            "replies": [
              [
                "nora",
                "Preserve the documents."
              ],
              [
                "nora",
                "Find out what can be independently verified."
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
            "text": "Did Daniel ever talk about being in danger?",
            "replies": [
              [
                "nora",
                "He never gave me enough to make that claim."
              ]
            ]
          },
          {
            "text": "Was Daniel worried about false records?",
            "replies": [
              [
                "nora",
                "He valued having information checked independently."
              ],
              [
                "nora",
                "I wouldn't speculate beyond that."
              ]
            ]
          },
          {
            "text": "Was he working on something important?",
            "replies": [
              [
                "nora",
                "He had matters he considered worth checking."
              ],
              [
                "nora",
                "I won't invent details I don't have."
              ]
            ]
          }
        ],
        "closing": []
      },
      {
        "prompts": [
          [
            "nora",
            "Something else."
          ],
          [
            "nora",
            "Finding an earlier version doesn't necessarily mean you've found the original."
          ]
        ],
        "options": [
          {
            "text": "There could be another version?",
            "replies": [
              [
                "nora",
                "Of course."
              ]
            ]
          },
          {
            "text": "So we're still missing part of the record history.",
            "replies": [
              [
                "nora",
                "Potentially."
              ],
              [
                "nora",
                "That's a more careful conclusion."
              ]
            ]
          },
          {
            "text": "It feels like every answer creates another question.",
            "replies": [
              [
                "nora",
                "That's often what an investigation looks like."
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
            "text": "I'll keep looking for the original.",
            "replies": [
              [
                "nora",
                "Good."
              ],
              [
                "nora",
                "But don't discard what you already have."
              ]
            ]
          },
          {
            "text": "Thanks for being honest about it.",
            "replies": [
              [
                "nora",
                "I'd rather be useful than reassuring."
              ]
            ]
          },
          {
            "text": "Can I contact you again?",
            "replies": [
              [
                "nora",
                "Yes."
              ],
              [
                "nora",
                "If you find something new, let me know."
              ]
            ]
          }
        ],
        "closing": []
      }
    ]
  },
  "audio": {
    "opening": [
      [
        "unknown",
        "Remember the audio fragment?"
      ],
      [
        "unknown",
        "I think there's enough surviving data to reconstruct part of it."
      ]
    ],
    "turns": [
      {
        "prompts": [],
        "options": [
          {
            "text": "Finally.",
            "replies": [
              [
                "unknown",
                "Don't get too excited yet."
              ],
              [
                "unknown",
                "Most of it's still damaged."
              ]
            ]
          },
          {
            "text": "How much did you recover?",
            "replies": [
              [
                "unknown",
                "Enough for parts of a conversation."
              ]
            ]
          },
          {
            "text": "Is it Daniel?",
            "replies": [
              [
                "unknown",
                "I can't establish that."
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
            "text": "Can I listen to it?",
            "replies": [
              [
                "unknown",
                "TRACE should have the reconstruction available."
              ]
            ]
          },
          {
            "text": "Did you recognise any of the voices?",
            "replies": [
              [
                "unknown",
                "No reliable identification."
              ],
              [
                "unknown",
                "The distortion is too severe."
              ]
            ]
          },
          {
            "text": "Are you sure it's connected to the records?",
            "replies": [
              [
                "unknown",
                "The recovered reference suggests a possible connection."
              ],
              [
                "unknown",
                "The content may tell us more."
              ]
            ]
          }
        ],
        "closing": []
      },
      {
        "prompts": [
          [
            "unknown",
            "What did you make of it?"
          ]
        ],
        "options": [
          {
            "text": "They mentioned Daniel.",
            "replies": [
              [
                "unknown",
                "Yes."
              ],
              [
                "unknown",
                "That's one of the clearest surviving parts."
              ]
            ]
          },
          {
            "text": "They talked about another copy.",
            "replies": [
              [
                "unknown",
                "Which might be connected to the records."
              ]
            ]
          },
          {
            "text": "I couldn't understand everything.",
            "replies": [
              [
                "unknown",
                "Neither could I."
              ],
              [
                "unknown",
                "There are substantial gaps."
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
            "text": "Daniel wasn't supposed to see something.",
            "replies": [
              [
                "unknown",
                "That's what the surviving sentence suggests."
              ]
            ]
          },
          {
            "text": "They could be talking about something unrelated.",
            "replies": [
              [
                "unknown",
                "Correct."
              ],
              [
                "unknown",
                "We don't have the full context."
              ]
            ]
          },
          {
            "text": "Someone was keeping information from him.",
            "replies": [
              [
                "unknown",
                "Possibly."
              ],
              [
                "unknown",
                "But we can't establish exactly what."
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
            "text": "Can you identify either speaker?",
            "replies": [
              [
                "unknown",
                "No."
              ]
            ]
          },
          {
            "text": "Can TRACE recover their identities?",
            "replies": [
              [
                "unknown",
                "Not from the available fragments."
              ]
            ]
          },
          {
            "text": "What if one of them is someone we know?",
            "replies": [
              [
                "unknown",
                "Then we would need reliable evidence before naming anyone."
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
            "text": "Was this recorded on Daniel's phone?",
            "replies": [
              [
                "unknown",
                "The fragment is associated with his recovered data."
              ],
              [
                "unknown",
                "Its original recording source isn't established."
              ]
            ]
          },
          {
            "text": "Could someone have sent him the recording?",
            "replies": [
              [
                "unknown",
                "Possibly."
              ],
              [
                "unknown",
                "The transfer history hasn't survived."
              ]
            ]
          },
          {
            "text": "When was it recorded?",
            "replies": [
              [
                "unknown",
                "The available timestamp isn't reliable enough to establish that."
              ]
            ]
          }
        ],
        "closing": []
      },
      {
        "prompts": [
          [
            "unknown",
            "The line about the verified copy stands out."
          ]
        ],
        "options": [
          {
            "text": "It sounds like the document we found.",
            "replies": [
              [
                "unknown",
                "It might be."
              ],
              [
                "unknown",
                "We need more than similar wording."
              ]
            ]
          },
          {
            "text": "Maybe Daniel found the wrong version.",
            "replies": [
              [
                "unknown",
                "Or a version someone didn't expect him to find."
              ]
            ]
          },
          {
            "text": "We don't know which copy they meant.",
            "replies": [
              [
                "unknown",
                "Exactly."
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
            "text": "Should we tell Sophie?",
            "replies": [
              [
                "unknown",
                "That's your decision."
              ],
              [
                "unknown",
                "Be clear about what's confirmed."
              ]
            ]
          },
          {
            "text": "I want to ask Nora about it.",
            "replies": [
              [
                "unknown",
                "Another assessment could be useful."
              ]
            ]
          },
          {
            "text": "I'd rather keep it private for now.",
            "replies": [
              [
                "unknown",
                "Understood."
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
            "text": "Can we recover anything else?",
            "replies": [
              [
                "unknown",
                "Not from the fragments currently available."
              ]
            ]
          },
          {
            "text": "We're only at forty percent.",
            "replies": [
              [
                "unknown",
                "I know."
              ],
              [
                "unknown",
                "There's still a lot we can't access."
              ]
            ]
          },
          {
            "text": "What if the missing part explains everything?",
            "replies": [
              [
                "unknown",
                "It might."
              ],
              [
                "unknown",
                "Or it could create more questions."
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
            "text": "We're getting closer.",
            "replies": [
              [
                "unknown",
                "I hope so."
              ]
            ]
          },
          {
            "text": "This is starting to worry me.",
            "replies": [
              [
                "unknown",
                "That's understandable."
              ]
            ]
          },
          {
            "text": "I need to know why my number was added.",
            "replies": [
              [
                "unknown",
                "I've been thinking about that too."
              ]
            ]
          }
        ],
        "closing": [
          [
            "unknown",
            "There's something I want to check again."
          ],
          [
            "unknown",
            "I'll message you."
          ]
        ]
      }
    ]
  },
  "group": {
    "opening": [
      [
        "maya",
        "Anything new?"
      ],
      [
        "ana",
        "Not entirely."
      ],
      [
        "noah",
        "I'd like to believe we've made some progress."
      ]
    ],
    "turns": [
      {
        "prompts": [],
        "options": [
          {
            "text": "I found something that might be important.",
            "replies": [
              [
                "maya",
                "What is it?"
              ]
            ]
          },
          {
            "text": "There are still too many unanswered questions.",
            "replies": [
              [
                "ana",
                "Unfortunately, yeah."
              ]
            ]
          },
          {
            "text": "We have more information, but nothing conclusive.",
            "replies": [
              [
                "eli",
                "Probably the fairest way to describe it."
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
            "text": "I'll share what I've found.",
            "replies": [
              [
                "maya",
                "Okay."
              ],
              [
                "maya",
                "Let us know when you’re ready."
              ]
            ]
          },
          {
            "text": "I'll explain some of it.",
            "replies": [
              [
                "maya",
                "Okay."
              ],
              [
                "maya",
                "Let us know when you’re ready."
              ]
            ]
          },
          {
            "text": "I'd rather verify a few things first.",
            "replies": [
              [
                "maya",
                "Okay."
              ],
              [
                "maya",
                "Let us know when you’re ready."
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
            "text": "We're getting closer to understanding it.",
            "replies": [
              [
                "sophie",
                "I hope so."
              ]
            ]
          },
          {
            "text": "We still don't know enough.",
            "replies": [
              [
                "eli",
                "That's important to remember."
              ]
            ]
          },
          {
            "text": "Whatever happened, it's not your fault.",
            "replies": [
              [
                "sophie",
                "Thanks."
              ],
              [
                "sophie",
                "I'm trying to remember that."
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
            "I don't want us assuming everything is connected."
          ]
        ],
        "options": [
          {
            "text": "Neither do I.",
            "replies": [
              [
                "ana",
                "Good."
              ]
            ]
          },
          {
            "text": "There are enough similarities to investigate.",
            "replies": [
              [
                "eli",
                "Investigate, yes."
              ],
              [
                "eli",
                "Conclude, not yet."
              ]
            ]
          },
          {
            "text": "I'm more worried about what we haven't found.",
            "replies": [
              [
                "ana",
                "Me too, actually."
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
            "I think we've all had enough for today."
          ],
          [
            "noah",
            "Seconded."
          ]
        ],
        "options": [
          {
            "text": "Let's get some rest.",
            "replies": [
              [
                "maya",
                "Please."
              ]
            ]
          },
          {
            "text": "I'll keep you updated if anything changes.",
            "replies": [
              [
                "ana",
                "Thanks."
              ]
            ]
          },
          {
            "text": "We're not giving up.",
            "replies": [
              [
                "sophie",
                "Never."
              ]
            ]
          }
        ],
        "closing": [
          [
            "noah",
            "Night, everyone."
          ],
          [
            "ana",
            "Goodnight."
          ],
          [
            "eli",
            "Try to actually sleep."
          ],
          [
            "ana",
            "Take your own advice."
          ],
          [
            "eli",
            "Unfair."
          ],
          [
            "maya",
            "Goodnight."
          ]
        ]
      }
    ]
  },
  "final": {
    "opening": [
      [
        "unknown",
        "Still awake?"
      ],
      [
        "unknown",
        "I've gone through both copies again."
      ]
    ],
    "turns": [
      {
        "prompts": [],
        "options": [
          {
            "text": "Did you find something?",
            "replies": [
              [
                "unknown",
                "Something that's been bothering me."
              ]
            ]
          },
          {
            "text": "I was about to call it a night.",
            "replies": [
              [
                "unknown",
                "Sorry."
              ],
              [
                "unknown",
                "This shouldn't take long."
              ]
            ]
          },
          {
            "text": "Is it about my number?",
            "replies": [
              [
                "unknown",
                "Yes."
              ]
            ]
          }
        ],
        "closing": [
          [
            "unknown",
            "The earlier record we recovered doesn't contain your matching entry."
          ],
          [
            "unknown",
            "The later one does."
          ]
        ]
      },
      {
        "prompts": [],
        "options": [
          {
            "text": "Someone added my number.",
            "replies": [
              [
                "unknown",
                "The recovered record history points to a modification involving your entry."
              ]
            ]
          },
          {
            "text": "Could it have been a normal update?",
            "replies": [
              [
                "unknown",
                "Possibly."
              ],
              [
                "unknown",
                "But there's another part worth considering."
              ]
            ]
          },
          {
            "text": "Why would anyone choose my number?",
            "replies": [
              [
                "unknown",
                "That's the question I keep coming back to."
              ]
            ]
          }
        ],
        "closing": [
          [
            "unknown",
            "There's also the star."
          ],
          [
            "unknown",
            "It made your entry noticeable."
          ]
        ]
      },
      {
        "prompts": [],
        "options": [
          {
            "text": "That's why Sophie found it.",
            "replies": [
              [
                "unknown",
                "Exactly."
              ],
              [
                "unknown",
                "It stood out to her."
              ]
            ]
          },
          {
            "text": "Someone wanted the entry to stand out.",
            "replies": [
              [
                "unknown",
                "That's a possibility."
              ]
            ]
          },
          {
            "text": "The star could mean something else.",
            "replies": [
              [
                "unknown",
                "It could."
              ],
              [
                "unknown",
                "But think about what actually happened afterwards."
              ]
            ]
          }
        ],
        "closing": [
          [
            "unknown",
            "Sophie found the export."
          ],
          [
            "unknown",
            "She saw your number."
          ],
          [
            "unknown",
            "And she contacted you."
          ]
        ]
      },
      {
        "prompts": [],
        "options": [
          {
            "text": "You think someone wanted her to contact me?",
            "replies": [
              [
                "unknown",
                "I think that's a possibility we shouldn't ignore."
              ]
            ]
          },
          {
            "text": "Was I supposed to be part of this?",
            "replies": [
              [
                "unknown",
                "I don't know."
              ],
              [
                "unknown",
                "But your involvement might not be incidental."
              ]
            ]
          },
          {
            "text": "The card specifically warned her not to contact me.",
            "replies": [
              [
                "unknown",
                "Which makes the sequence even more interesting."
              ]
            ]
          }
        ],
        "closing": [
          [
            "unknown",
            "Think about it."
          ],
          [
            "unknown",
            "I don't think the number was necessarily left there to help Sophie find Daniel."
          ],
          [
            "unknown",
            "I think it might have been left there so she would find you."
          ]
        ]
      },
      {
        "prompts": [],
        "options": [
          {
            "text": "Why me?",
            "replies": [
              [
                "unknown",
                "I don't know."
              ],
              [
                "unknown",
                "Not yet."
              ]
            ]
          },
          {
            "text": "Who would do something like that?",
            "replies": [
              [
                "unknown",
                "That's what we need to find out."
              ]
            ]
          },
          {
            "text": "What have I gotten myself into?",
            "replies": [
              [
                "unknown",
                "I wish I could answer that."
              ]
            ]
          }
        ],
        "closing": [
          [
            "unknown",
            "But I don't think we should ignore it."
          ],
          [
            "unknown",
            "Be careful."
          ]
        ]
      }
    ]
  }
} satisfies Record<string, Script>
