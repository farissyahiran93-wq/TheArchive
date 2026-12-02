import type { V8Beat, V8Line } from './openingV8Script'

const sophie = (text: string): V8Line => ({ actor: 'sophie', text })

export const bulletinConversation: V8Beat = {
  before: [
    'Oh, actually.',
    "There's something I wanted to show you.",
    "Remember I mentioned that the police were looking into Daniel's disappearance?",
    "There's a detective handling his case.",
    'Rachel Hayes.',
    "I've been speaking to her since we reported Daniel missing.",
    'A local journalist wrote an article about him when he first disappeared.',
    'It came out three days ago.',
    "I don't know if you've seen it.",
    "Here, I'll send it to you.",
  ].map(sophie).concat([
    { ...sophie('Greyhaven Bulletin · Daniel Mercer'), attachment: 'article' },
    ...[
      'I remember seeing it for the first time.',
      "It felt strange seeing my brother's face in the news.",
      "I kept thinking I'd wake up the next morning and everything would be back to normal.",
      "But it's been three days now.",
      "And we still don't know where he is.",
    ].map(sophie),
  ]),
  options: [
    { text: 'Has Detective Hayes found anything since the article was published?', reply: [
      "Nothing she's been able to tell me yet.", "She's asked us quite a few questions over the past few days.",
      "About Daniel's routine.", 'His friends.', 'Where he normally goes.',
      "She said she'd contact me if there was anything important.", 'I just wish we had something more by now.',
    ].map(sophie) },
    { text: 'It must have been difficult seeing Daniel in the news.', reply: [
      'It was.', "I wasn't even sure I wanted to speak to a journalist at first.",
      'But Nora was quite understanding.', "She didn't make me talk about anything I wasn't comfortable with.",
      'I just thought...', 'If someone recognised Daniel because of the article, maybe it would help us find him.',
    ].map(sophie) },
    { text: 'I hope the article encourages someone to come forward.', reply: [
      "That's what we're hoping for.", 'Maybe someone saw him somewhere.', 'Or spoke to him before he disappeared.',
      'Even something small would help.', "I keep hoping that the next call I get will be someone telling me they've found him.",
    ].map(sophie) },
  ],
  after: [
    'Detective Hayes told me to call her if I remembered anything else.',
    "I've probably called her more times than she'd like already.", "She's been quite patient with me, though.",
    "Sometimes I feel like I'm bothering everyone.", 'The police.', 'Maya.', 'The others.',
    "I know they're all doing what they can.", "I just don't know how to sit here and wait.",
    'Anyway...', 'I should probably get something to eat.', "I haven't really been paying attention to the time.",
    "I'll message you again later, okay?", 'And thanks for listening.',
  ].map(sophie),
}
