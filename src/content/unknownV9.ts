const beat=(intro:string[],choices:string[],replies:string[],common:string[]=[])=>({intro,choices,replies:replies.map(line=>[line]),common})
export const unknownV9=[
 beat(["Have you been talking to Daniel Mercer's friends?"],["Who are you?","How do you know that?","What do you want?"],
  ["Someone who wants to know what happened to him.","Your number turned up in a copy of Daniel's records. I wanted to know if you'd spoken to anyone looking for him.","Your help."],
  ["There's something about Daniel's disappearance that doesn't make sense.","I've been trying to figure it out.","I think you might be able to help."]),
 beat([],["Why me?","Do you know Daniel?","Why should I trust you?"],
  ["You might see things differently from those who know him.","I knew enough about him to realise something was wrong.","You shouldn't. Not without a reason."],
  ["I'm not asking you to believe everything I tell you.","I'd rather show you what I've found."]),
 beat(["I have a partial archive of Daniel's phone data.","Most of it is still unreadable.","There could be something useful in there. Messages. Notes. Maybe other records."],
  ["Can you access it?","How did you get it?","Have you told the police?"],
  ["Only parts of it so far.","That's something I'm not ready to explain.","I don't know yet whether anything in the archive is relevant to their investigation."],
  ["I've been working on recovering the remaining data.","I could use another person looking at what we find."]),
 beat(["There's a recovery application called TRACE.","I've prepared a recovery session for Daniel's archive.","If you're willing, I can give you access."],
  ["What would I have to do?","Is this going to affect my phone?","Why can't you do everything yourself?"],
  ["Try the recovery missions. I'll tell you when something useful turns up.","The session is separate from your personal data.","I can prepare another part while you work on this one."],
  ["I'll message you when we have something worth looking at."]),
 beat(["So?","Are you willing to take a look?"],["Alright. Let's do it.","I need some time.","I'm not comfortable with this yet."],
  ["Good. I've made TRACE available to you.","That's fine. The invitation will still be there.","Understood. Let me know if you change your mind."]),
]
