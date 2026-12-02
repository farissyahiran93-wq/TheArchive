import type { V8Beat, V8Line } from './openingV8Script'

const lucas = (text: string): V8Line => ({ actor:'lucas', text })
const ana = (text: string): V8Line => ({ actor:'ana', text })

// The first two decisions of each Scene 4 exchange from the supplied V6 screenplay.
export const scene04SideBeats: V8Beat[] = [
  {
    before: ["Hey.", "Got a minute?"].map(lucas),
    options: [
      {text:"I didn't expect to hear from you.",reply:[lucas('Yeah. I figured you might say that.')]},
      {text:'Sure. Everything okay?',reply:[lucas("Nothing's happened. I just wanted to talk.")]},
      {text:'Depends. Are you going to interrogate me again?',reply:[lucas('No. I probably deserved that, though.')]},
    ],
    after: ['About earlier.', 'In the group.', "I shouldn't have spoken to you like that.", "You didn't do anything to deserve it."].map(lucas),
  },
  {
    before: [],
    options: [
      {text:'I appreciate the apology.',reply:['Thanks.', "I'm not very good at this sort of thing."].map(lucas)},
      {text:'I understand why you were suspicious.',reply:['I still think we need to be careful.', "But that doesn't mean I needed to be an idiot about it."].map(lucas)},
      {text:'You were pretty unfair to Sophie too.',reply:['I know.', 'I messaged her too.', "We're not exactly on speaking terms yet, but I'm trying."].map(lucas)},
    ],
    after: ["Daniel's my best friend.", "He's been in my life for so long that I don't really know what it looks like without him.", 'We used to live a few streets apart.', "Spent most of our childhood annoying each other's parents."].map(lucas),
  },
  {
    before: ['Hi.', "It's Ana.", 'The one who tried and failed to keep everyone civil earlier.'].map(ana),
    options: [
      {text:'I think you did a pretty good job.',reply:[ana('Generous assessment.')]},
      {text:'You seemed like the sensible one.',reply:[ana("Don't let Noah hear you say that.")]},
      {text:"Somehow I don't think anyone could've stopped that argument.",reply:[ana('Probably true.')]},
    ],
    after: ["I'm heading home.", "Thought I'd say hello while I've got a few minutes.", "You're probably getting a lot of messages from people you barely know."].map(ana),
  },
  {
    before: [],
    options: [
      {text:"It's definitely been an interesting day.",reply:[ana('Interesting is one word for it.')]},
      {text:"I don't mind talking to you.",reply:[ana("Good. I was hoping I wasn't adding to the chaos.")]},
      {text:"I'm beginning to lose track of my conversations.",reply:[ana('Welcome to the group.')]},
    ],
    after: [ana('I usually stop here on the way home.'),{...ana(''),photo:'/media/chat/v6/ana-waterfront.webp'},
      ...["Not particularly exciting.", "But I like it.", "I'll message you again sometime."].map(ana)],
  },
]
