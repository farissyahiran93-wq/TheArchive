/** V13 authored exchanges; the established scene runner still needs to adopt these. */
export const cipherV13Introduction = {
 opening: ["You're the one Sophie's been talking to, right?", 'I have something you should know about Daniel.'],
 choices: ['Who are you?', 'What do you know about Daniel?', 'Why are you contacting me?'],
 replies: [
  ["Someone who wants to find him too. I can't give you my real name yet."],
  ["He was looking into records that didn't seem to agree. He shared some of what he found with me."],
  ["Sophie reached out to you because of that number. I thought you deserved to know what Daniel was looking into."],
 ],
 closing: ['Call me Cipher.', 'Daniel was looking into something before he disappeared.', "I have copies of a few of his notes. I think you should see them."],
} as const

export const cipherV13Notes = {
 opening: ['Both notes mention the old Greyhaven records.', 'It sounds like Daniel was trying to find out which copy June meant.'],
 choices: ['Who is June Ellis?', 'Do you think this is connected to his disappearance?', "You seem to know more than you're telling me."],
 replies: [
  ["I can't explain her connection to Daniel yet. But those records mattered to him."],
  ["Possibly. He was looking into them before he disappeared, so I don't want to ignore them."],
  ["You're right to question me. There are things I can't explain yet, but you don't have to take my word for it."],
 ],
} as const

export const cipherV13Timeline = {
 opening: ["There's something strange about these timestamps.", "There's a file access at seven and an automatic sync at eight, but nothing readable in between.", 'An entire hour.'],
 choices: ['Could someone have removed those records?', "Maybe Daniel wasn't using his phone.", 'We should find out where he was during that hour.'],
 replies: [
  ["It's possible, but the gap alone doesn't tell us why the records aren't readable."],
  ["Maybe. A lack of readable records doesn't tell us whether anyone used the phone."],
  ["That would give us something to compare with the log. The sync doesn't tell us where he was."],
 ],
 closing: ["The records alone can't tell us what happened.", 'But Sophie might know where Daniel was that evening.'],
} as const
