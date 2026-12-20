/* Compatibility content. Two layers that combine on the page:
   SIGN_PAIRS: keyed by the two sign names in alphabetical order, lowercase, joined by "+".
     name: the pairing's title. classic: the traditional astrology read.
     click / clash: where the pair works and where it rubs.
   SPICE_PAIRS: keyed by the two spice levels in alphabetical order ("adhd", "audhd", "autism").
     name, share: how the two brains share space.
     tips: one tiny tip per level; same-level pairs use "both".
   No em dashes. Kind, specific, never shaming, never clinical advice. */
const SIGN_PAIRS = {
"cancer+sagittarius": {
  name: "The Open Road and the Porch Light",
  classic: "Fire and water, mutable and cardinal. Traditional astrology usually calls this a long shot: Sagittarius wants the horizon, Cancer wants home, and each can read the other's needs as a threat to their own.",
  click: "Cancer gives Sagittarius somewhere to come back to, and Sagittarius gives Cancer a reason to leave the house. When it works, one of you brings the adventure and the other makes sure there's a warm place waiting when it's over.",
  clash: "Sagittarius bluntness can land like a slammed door on Cancer's soft shell, and Cancer's need for reassurance can feel like a leash to a sign that hates being fenced in. Then plans change, feelings get hurt, and nobody says the real thing."
}
};

const SPICE_PAIRS = {
"adhd+adhd": {
  name: "Two Tabs Open",
  share: "Two ADHD brains understand each other instantly: the tangents, the time blindness, the sudden 2am projects. The risk is that nobody is holding the calendar, and two sets of rejection sensitivity can turn a small misread into a big one.",
  tips: {both: "Pick one shared reminder system and let it hold the plans, so neither of you has to."}
},
"adhd+audhd": {
  name: "Spark Meets Spark With a Plan",
  share: "You share the same restless spark, so the ADHD partner rarely has to explain the urge to start something new. But the AuDHD partner also has an autistic side that needs warning before plans change, and spontaneity can hit that side hard. When the ADHD partner gives a heads up and the AuDHD partner names when they need a beat, you get adventure with a soft landing.",
  tips: {adhd: "Give a heads up before changing plans, even small ones.", audhd: "Say when you need a minute to switch gears, before overwhelm says it for you."}
},
"adhd+autism": {
  name: "The Spark and the Map",
  share: "One of you brings novelty, the other brings structure, and each has what the other is missing. The friction comes from the same place: a surprise that feels fun to the ADHD partner can feel like the floor dropping out for the autistic partner, and a routine that feels safe to one can feel like a cage to the other. Agree on which parts of life stay fixed and which are open to chaos.",
  tips: {adhd: "Protect their routines like they're yours. Some of them quietly hold you up too.", autism: "Leave one open slot in the week for their spontaneous idea."}
},
"audhd+audhd": {
  name: "Mirror, Mirror",
  share: "You get each other on a level few people do: craving new things and needing the same things, often in the same hour. The challenge is that you can both hit overload at once, with no one left to steady the room. Build in recovery time that belongs to each of you separately.",
  tips: {both: "Agree on a signal for 'I'm at capacity' that needs no explanation."}
},
"audhd+autism": {
  name: "Shared Ground, Different Speeds",
  share: "The autistic partner understands the AuDHD partner's need for sameness, sensory care and honesty without being told. Where you differ is pace: the AuDHD partner's ADHD side wants to switch tracks and chase new things faster than the autistic partner may be comfortable with. Let one of you lead with stability and the other with spark, and trade roles when it helps.",
  tips: {audhd: "Pitch new ideas with a little lead time instead of on the spot.", autism: "Ask what the new idea is really about before deciding it's a no."}
},
"autism+autism": {
  name: "Quiet Understanding",
  share: "Two autistic people often share a relief: no small talk, no hidden meanings, no explaining why the tag on a shirt matters. The challenge is that two different routines and two different sets of sensory needs can collide, and neither of you may want to bend first. Say what you need directly. You'll both appreciate it.",
  tips: {both: "Write down your non-negotiables and compare them, so nothing has to be guessed."}
}
};
