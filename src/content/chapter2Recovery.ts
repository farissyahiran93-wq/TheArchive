export const otherCopy = {
  "opening": [
    "Are you there?",
    "I found something.",
    "It concerns the contact export Sophie sent."
  ],
  "turns": [
    {
      "prompts": [],
      "options": [
        {
          "text": "What about it?",
          "replies": [
            "There may be another version."
          ]
        },
        {
          "text": "Did you find something about my number?",
          "replies": [
            "Possibly.",
            "I need to check it against something first."
          ]
        },
        {
          "text": "Where did you find it?",
          "replies": [
            "In the recovered data.",
            "Part of an older reference survived."
          ]
        }
      ],
      "closing": [
        "Look at this."
      ]
    },
    {
      "prompts": [],
      "options": [
        {
          "text": "Another copy of Daniel's contacts?",
          "replies": [
            "Part of one.",
            "It's incomplete."
          ]
        },
        {
          "text": "How do you know it's the same document?",
          "replies": [
            "Some of the surviving references match.",
            "That's what we need to compare."
          ]
        },
        {
          "text": "Can this file be trusted?",
          "replies": [
            "Not completely.",
            "Treat it as another source, not an answer."
          ]
        }
      ],
      "closing": []
    },
    {
      "prompts": [],
      "options": [
        {
          "text": "What should I look for?",
          "replies": [
            "Start with the entries surrounding your number."
          ]
        },
        {
          "text": "Can TRACE compare them?",
          "replies": [
            "It should be able to align the surviving records."
          ]
        },
        {
          "text": "Why can't you just tell me what you found?",
          "replies": [
            "Because I don't want you relying only on my interpretation.",
            "You should see it yourself."
          ]
        }
      ],
      "closing": []
    },
    {
      "prompts": [],
      "options": [
        {
          "text": "My number isn't in the earlier copy.",
          "replies": [
            "That's what I noticed."
          ]
        },
        {
          "text": "There are differences between them.",
          "replies": [
            "Especially around your entry."
          ]
        },
        {
          "text": "The files aren't identical.",
          "replies": [
            "No.",
            "And that's important."
          ]
        }
      ],
      "closing": []
    },
    {
      "prompts": [],
      "options": [
        {
          "text": "Someone added my number.",
          "replies": [
            "That's one possibility.",
            "We still need the record history."
          ]
        },
        {
          "text": "Maybe the other copy is incomplete.",
          "replies": [
            "It is.",
            "But the surrounding entries give us a useful comparison."
          ]
        },
        {
          "text": "Could one of the copies be wrong?",
          "replies": [
            "Absolutely.",
            "That's why the source matters."
          ]
        }
      ],
      "closing": []
    },
    {
      "prompts": [
        "The number isn't the only thing worth paying attention to."
      ],
      "options": [
        {
          "text": "You mean the star?",
          "replies": [
            "Yes.",
            "It draws attention to that specific entry."
          ]
        },
        {
          "text": "The revision difference?",
          "replies": [
            "That too.",
            "We need to know what happened between versions."
          ]
        },
        {
          "text": "What's bothering you about it?",
          "replies": [
            "The way the entry stands out."
          ]
        }
      ],
      "closing": []
    },
    {
      "prompts": [],
      "options": [
        {
          "text": "Do you think Daniel added it?",
          "replies": [
            "I can't establish that."
          ]
        },
        {
          "text": "Could someone else have changed his contacts?",
          "replies": [
            "Possibly.",
            "But we don't have attribution."
          ]
        },
        {
          "text": "What if the document was changed, not the actual contacts?",
          "replies": [
            "Good point.",
            "Those aren't necessarily the same thing."
          ]
        }
      ],
      "closing": []
    },
    {
      "prompts": [],
      "options": [
        {
          "text": "Why did you wait until now to show me?",
          "replies": [
            "I didn't have enough to compare earlier."
          ]
        },
        {
          "text": "What else have you recovered?",
          "replies": [
            "Fragments.",
            "Nothing I can confidently interpret yet."
          ]
        },
        {
          "text": "Are you hiding something from me?",
          "replies": [
            "I know you're relying on information I provide.",
            "That's why I want you to verify what you can."
          ]
        }
      ],
      "closing": []
    },
    {
      "prompts": [
        "The earlier copy has some surviving reference information.",
        "It might help TRACE recover more."
      ],
      "options": [
        {
          "text": "Then let's try it.",
          "replies": [
            "That's what I was hoping you'd say."
          ]
        },
        {
          "text": "What exactly would it recover?",
          "replies": [
            "Possibly messages or record history.",
            "I can't guarantee which."
          ]
        },
        {
          "text": "I don't want to lose what we already have.",
          "replies": [
            "The existing recovery should remain intact.",
            "We can work from a separate reconstruction state."
          ]
        }
      ],
      "closing": []
    },
    {
      "prompts": [],
      "options": [
        {
          "text": "Let me know when it's ready.",
          "replies": [
            "I will."
          ]
        },
        {
          "text": "I'll take another look at both copies.",
          "replies": [
            "Good.",
            "Keep them available."
          ]
        },
        {
          "text": "I still have more questions than answers.",
          "replies": [
            "So do I.",
            "But at least they're becoming better questions."
          ]
        }
      ],
      "closing": []
    }
  ]
}

export const addedEntry = {
  "opening": [
    "I think the additional reference is usable.",
    "TRACE should be able to reconstruct a little more data."
  ],
  "turns": [
    {
      "prompts": [],
      "options": [
        {
          "text": "How much more?",
          "replies": [
            "Difficult to estimate.",
            "We won't know until it runs."
          ]
        },
        {
          "text": "Is this going to take us past twenty percent?",
          "replies": [
            "Hopefully."
          ]
        },
        {
          "text": "I'm ready.",
          "replies": [
            "Alright.",
            "Open TRACE when you're ready."
          ]
        }
      ],
      "closing": []
    },
    {
      "prompts": [
        "Anything useful?"
      ],
      "options": [
        {
          "text": "Daniel was questioning a different version.",
          "replies": [
            "Then he noticed some kind of discrepancy."
          ]
        },
        {
          "text": "There are new activity records.",
          "replies": [
            "Good.",
            "Those may tell us when something changed."
          ]
        },
        {
          "text": "There's an audio file, but it won't open.",
          "replies": [
            "I'll keep that in mind.",
            "We may need more data first."
          ]
        }
      ],
      "closing": []
    },
    {
      "prompts": [],
      "options": [
        {
          "text": "Daniel knew something was wrong.",
          "replies": [
            "He questioned a record.",
            "That's the strongest conclusion we can make right now."
          ]
        },
        {
          "text": "Could this be an ordinary work issue?",
          "replies": [
            "It could.",
            "We need to establish whether it connects to the export."
          ]
        },
        {
          "text": "Who was he talking to?",
          "replies": [
            "The participant information hasn't survived."
          ]
        }
      ],
      "closing": []
    },
    {
      "prompts": [
        "The note is interesting.",
        "Especially what he said about the newest copy."
      ],
      "options": [
        {
          "text": "He didn't trust the latest version.",
          "replies": [
            "That seems to be what he was concerned about."
          ]
        },
        {
          "text": "Maybe he had seen an earlier one.",
          "replies": [
            "Possibly.",
            "Which would explain why he noticed a difference."
          ]
        },
        {
          "text": "We don't know which document he meant.",
          "replies": [
            "Correct.",
            "Don't assume the reference without evidence."
          ]
        }
      ],
      "closing": []
    },
    {
      "prompts": [],
      "options": [
        {
          "text": "What happened after verification?",
          "replies": [
            "The activity log shows a modification event.",
            "Its full details are still damaged."
          ]
        },
        {
          "text": "Who made the change?",
          "replies": [
            "No recoverable identity yet."
          ]
        },
        {
          "text": "Can we recover the missing details?",
          "replies": [
            "Possibly.",
            "Some of the identifiers may already be available elsewhere."
          ]
        }
      ],
      "closing": []
    },
    {
      "prompts": [
        "I wouldn't try to interpret all of this at once."
      ],
      "options": [
        {
          "text": "You're telling me to take a break?",
          "replies": [
            "Believe it or not.",
            "Staring at corrupted records doesn't always help."
          ]
        },
        {
          "text": "We finally have something useful.",
          "replies": [
            "We do.",
            "It'll still be there when you come back."
          ]
        },
        {
          "text": "I need to understand what happened.",
          "replies": [
            "So do I.",
            "But we need to do it properly."
          ]
        }
      ],
      "closing": []
    },
    {
      "prompts": [],
      "options": [
        {
          "text": "Have you dealt with this kind of thing before?",
          "replies": [
            "Damaged records?",
            "Yes."
          ]
        },
        {
          "text": "You seem to know a lot about TRACE.",
          "replies": [
            "I know how to work with what it recovers."
          ]
        },
        {
          "text": "Why are you doing all this?",
          "replies": [
            "Because Daniel's disappearance deserves an explanation."
          ]
        }
      ],
      "closing": []
    },
    {
      "prompts": [],
      "options": [
        {
          "text": "I'm going to ask someone else about the records.",
          "replies": [
            "That's reasonable.",
            "Just be careful about what you share."
          ]
        },
        {
          "text": "I'd rather keep this between us for now.",
          "replies": [
            "That's your choice."
          ]
        },
        {
          "text": "I want another opinion.",
          "replies": [
            "Good.",
            "Evidence should survive more than one person's interpretation."
          ]
        }
      ],
      "closing": []
    },
    {
      "prompts": [
        "I'll see whether the audio reference can be reconstructed further."
      ],
      "options": [
        {
          "text": "Do you think we'll hear Daniel?",
          "replies": [
            "I don't know.",
            "There's no reliable speaker information."
          ]
        },
        {
          "text": "What if it's something important?",
          "replies": [
            "Then we'll deal with it when it's available."
          ]
        },
        {
          "text": "Don't make assumptions about the voices.",
          "replies": [
            "I wasn't planning to."
          ]
        }
      ],
      "closing": []
    },
    {
      "prompts": [],
      "options": [
        {
          "text": "Message me when you find something.",
          "replies": [
            "I will."
          ]
        },
        {
          "text": "Try not to disappear on me.",
          "replies": [
            "I'll be around."
          ]
        },
        {
          "text": "I still want to know why my number was there.",
          "replies": [
            "I haven't forgotten."
          ]
        }
      ],
      "closing": [
        "We'll come back to that."
      ]
    }
  ]
}
