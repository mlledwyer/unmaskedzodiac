/* Big Three content. RISING is the mask: how people read you before they know you.
   MOON is what's underneath: emotional needs, overwhelm and recharging.
   Keyed by lowercase sign name, then level (adhd, aut, aud): [title, text, [three traits]].
   No em dashes. Kind, specific, never shaming, never clinical advice. */
const RISING = {
 "aries": {
  "adhd": [
   "The Fast Start",
   "People meet you mid-sprint: bold, quick and ready for anything. The mask is confidence, and it is half real. The other half is momentum, because if you slow down long enough to think, the nerves catch up.",
   [
    "Comes across as fearless",
    "First to volunteer, last to plan",
    "Speed covers the self-doubt"
   ]
  ],
  "aut": [
   "The Straight Shooter",
   "Aries rising reads as direct and self-assured, so your bluntness gets mistaken for confidence instead of honesty. People assume you never feel awkward. You just decided long ago that getting to the point was easier than guessing the script.",
   [
    "Seen as tough, feels unsure",
    "Skips small talk, gets labeled intense",
    "Directness is the mask and the truth"
   ]
  ],
  "aud": [
   "The Brave Face",
   "You come across as bold and unbothered, which hides how much it took to walk in. One side of you charges ahead, and the other was rehearsing the exit route the whole time. People see the charge, not the rehearsal.",
   [
    "Looks ready, ran three scenarios first",
    "Jumps in, then needs to hide",
    "Courage on the outside, alarm bells inside"
   ]
  ]
 },
 "taurus": {
  "adhd": [
   "The Calm Exterior",
   "People read you as relaxed, grounded and unhurried, which is wild, because your brain is running twelve tabs. Taurus rising gives you a steady face and an easy smile, so nobody guesses how hard you are working to keep up.",
   [
    "Looks chill, feels chaotic",
    "Comfort items in every bag",
    "People assume you have it handled"
   ]
  ],
  "aut": [
   "The Steady One",
   "Taurus rising makes your need for routine look like a calm personality. People see someone dependable and slow to rattle, and they are partly right. What they miss is how much the familiar is holding you up.",
   [
    "Reads as easygoing, runs on routine",
    "Same order at every restaurant",
    "Change shows up as quiet stubbornness"
   ]
  ],
  "aud": [
   "The Velvet Wall",
   "You come across as soft, warm and settled, a little hard to move. Underneath, one side craves something new and the other refuses to change a thing. Taurus rising hides the tug of war behind a cozy, unbothered face.",
   [
    "Looks settled, feels restless",
    "Says maybe, means no",
    "Comfort first, curiosity second"
   ]
  ]
 },
 "gemini": {
  "adhd": [
   "The Social Spark",
   "People meet you and think: funny, quick, fun to talk to. Gemini rising turns your racing brain into charming conversation, so the tangents look like wit. Nobody sees how many thoughts you dropped to keep the chat going.",
   [
    "Talks fast, thinks faster",
    "Starts ten conversations at once",
    "Reads as easygoing, feels scattered"
   ]
  ],
  "aut": [
   "The Studied Chatter",
   "Gemini rising gives you a friendly, talkative first impression, often learned like a second language. You know the questions to ask and the jokes that land. People call you outgoing and have no idea it is a skill you practiced.",
   [
    "Small talk by script, delivered well",
    "Asks questions to avoid answering them",
    "Exhausted after being 'fun'"
   ]
  ],
  "aud": [
   "The Quick Change",
   "You come across as curious, chatty and adaptable, a different version for every room. One side loves the variety, and the other is keeping notes on which version goes where. It looks effortless, and it is a lot of bookkeeping.",
   [
    "Shape-shifts by audience",
    "Lively in public, silent at home",
    "Curious mask, careful core"
   ]
  ]
 },
 "cancer": {
  "adhd": [
   "The Warm Welcome",
   "People feel instantly cared for around you: you remember the snack, the story, the name. Cancer rising makes you look nurturing and soft. What they do not see is how fast your feelings swing, and how hard you work to hide it.",
   [
    "Looks gentle, feels everything at volume",
    "Hosts beautifully, crashes after",
    "Takes care of others first"
   ]
  ],
  "aut": [
   "The Careful Shell",
   "Cancer rising reads as kind but guarded, someone who takes time to open up. That guardedness is often your sensory and social armor. People think you are shy. You are just checking whether the room is safe.",
   [
    "Reserved at first, loyal forever",
    "Protective of space and routines",
    "The shell is a safety system"
   ]
  ],
  "aud": [
   "The Soft Armor",
   "You come across as warm and approachable, with a hint of something private. One side of you wants to connect with everyone, and the other is already planning a retreat. Cancer rising wraps both in a gentle, caring face.",
   [
    "Kind on the outside, overwhelmed inside",
    "Wants closeness, needs distance",
    "Care comes first, recovery second"
   ]
  ]
 },
 "leo": {
  "adhd": [
   "The Spotlight",
   "People see you as bright, warm and fun, the one who lights up the room. Leo rising makes your energy look like charisma. The mask is the performance, and you are great at it, until the applause stops and the crash arrives.",
   [
    "Big entrance, quiet exit",
    "Charm runs on adrenaline",
    "Needs praise to keep going"
   ]
  ],
  "aut": [
   "The Practiced Performer",
   "Leo rising gives you a confident, polished presence, often built by watching how others shine. You learned the right expressions and the right volume. People think you love attention. Mostly you love getting the performance right.",
   [
    "Rehearsed confidence, flawless delivery",
    "Hates being caught off script",
    "Needs a dark room after"
   ]
  ],
  "aud": [
   "The Show Must Go On",
   "You come across as warm, bold and sure of yourself. Underneath, one side wants the stage and the other wants to disappear. Leo rising makes sure people only see the bow, never the backstage.",
   [
    "Shines, then hides",
    "Big presence, private panic",
    "Loves being seen, hates being watched"
   ]
  ]
 },
 "virgo": {
  "adhd": [
   "The Neat Front",
   "People see you as organized, capable and on top of it. Virgo rising makes you look tidy, even when your life is held together by sticky notes and panic. The mask is competence, and it is exhausting to keep polished.",
   [
    "Looks organized, lives in piles",
    "Over-prepares to hide forgetting",
    "Holds it together in public"
   ]
  ],
  "aut": [
   "The Quiet Expert",
   "Virgo rising reads as reserved, precise and helpful, someone who notices everything. That is accurate, and it hides how hard the noise and mess land on you. People think you are just particular. You are protecting your nervous system.",
   [
    "Notices every detail",
    "Helps instead of chatting",
    "Seen as picky, feels overwhelmed"
   ]
  ],
  "aud": [
   "The Tidy Tornado",
   "You come across as careful and composed, someone with systems. Underneath, one side builds the systems and the other blows them up. Virgo rising shows people the spreadsheet, never the storm that made it necessary.",
   [
    "Systems on top, chaos underneath",
    "Perfectionist mask, scattered core",
    "Fixes things to feel in control"
   ]
  ]
 },
 "libra": {
  "adhd": [
   "The Charming Blur",
   "People meet you and feel instantly liked: warm, funny, easy to talk to. The mask is social sparkle, and it works, right up until you leave the party and realize you agreed to four things you will forget.",
   [
    "Says yes before checking the calendar",
    "Reads as effortless, runs on adrenaline",
    "The charm hides the scramble"
   ]
  ],
  "aut": [
   "The Perfect Script",
   "Libra rising gives you a polished, pleasant first impression, often built by careful study. You learned what nice looks like and perform it beautifully. People call you easygoing and have no idea how much it costs.",
   [
    "Rehearsed small talk, flawless delivery",
    "Mirrors other people's tone to keep the peace",
    "Needs a long quiet after being \"on\""
   ]
  ],
  "aud": [
   "The Graceful Juggler",
   "You come across as calm and balanced, which is funny, because inside one side wants to meet everyone and the other wants to go home. Libra rising smooths it all into a pleasant smile, so people rarely see the tug of war.",
   [
    "Looks calm, feels like two radios playing",
    "People-pleases, then needs recovery time",
    "The mask is kind, and tiring"
   ]
  ]
 },
 "scorpio": {
  "adhd": [
   "The Mystery",
   "People read you as intense, magnetic and a little hard to figure out. Scorpio rising turns your hyperfocus into a stare that makes people lean in. They think you are mysterious. Sometimes you just forgot what you were saying.",
   [
    "Intense first impression",
    "Reveals little, feels a lot",
    "All in or totally checked out"
   ]
  ],
  "aut": [
   "The Locked Door",
   "Scorpio rising reads as private, perceptive and hard to read, which suits you fine. Your flat expression gets taken for depth, and your silence for strategy. People assume secrets. Mostly you are processing, and you will share when it is safe.",
   [
    "Seen as intimidating, feels unsure",
    "Watches the room before speaking",
    "Privacy is protection"
   ]
  ],
  "aud": [
   "The Still Water",
   "You come across as calm, deep and in control. Underneath, one side is a riot of ideas and the other is guarding every one of them. Scorpio rising shows people the still surface and none of the current.",
   [
    "Calm face, storm underneath",
    "Shares on its own timeline",
    "Intensity in both directions"
   ]
  ]
 },
 "sagittarius": {
  "adhd": [
   "The Good Time",
   "People meet you and think: fun, funny, up for anything. Sagittarius rising makes your restlessness look like a sense of adventure. It is real, and it also hides how often you are running from boredom.",
   [
    "Life of the party",
    "Big plans, loose details",
    "Jokes through the hard parts"
   ]
  ],
  "aut": [
   "The Honest Wanderer",
   "Sagittarius rising reads as open, frank and curious, so your bluntness passes as charm. People think you are carefree. Really you are following your interests, and you just never learned to pretend you find something interesting when you do not.",
   [
    "Says the true thing, cheerfully",
    "Info-dumps with enthusiasm",
    "Seen as carefree, needs structure"
   ]
  ],
  "aud": [
   "The Happy Escape Artist",
   "You come across as easygoing and adventurous. Underneath, one side wants the open road and the other wants the same hotel room every time. Sagittarius rising shows the grin, not the packing list you made four times.",
   [
    "Looks spontaneous, planned every exit",
    "Optimistic mask, anxious core",
    "Cheerful until the battery hits zero"
   ]
  ]
 },
 "capricorn": {
  "adhd": [
   "The Serious Face",
   "People read you as mature, capable and very put together. Capricorn rising makes you look like you have a five-year plan, when really you have a deadline tomorrow and no memory of agreeing to it. The mask is responsibility.",
   [
    "Looks in control, runs on deadlines",
    "Works twice as hard to seem steady",
    "Seen as serious, feels scattered"
   ]
  ],
  "aut": [
   "The Professional",
   "Capricorn rising reads as reserved, competent and older than your years. That formal manner is often a reliable script: work talk is easier than small talk. People think you are cold. You are just most comfortable with a clear role.",
   [
    "Formal by default",
    "More at ease working than mingling",
    "Respect earned, then loyalty forever"
   ]
  ],
  "aud": [
   "The Iron Mask",
   "You come across as steady and ambitious, someone who never drops the ball. Underneath, one side juggles too many balls and the other needs everything in its place. Capricorn rising shows the achievement, never the cost.",
   [
    "Achiever outside, exhausted inside",
    "Control as coping",
    "Rarely lets anyone see the struggle"
   ]
  ]
 },
 "aquarius": {
  "adhd": [
   "The Cool Weirdo",
   "People meet you and think: interesting, original, a little unusual. Aquarius rising makes your different brain look like a style choice. That is a pretty good mask, though it can make people think you do not need them.",
   [
    "Quirky and proud of it",
    "Friendly to everyone, close to few",
    "Ideas faster than plans"
   ]
  ],
  "aut": [
   "The Friendly Alien",
   "Aquarius rising reads as detached, smart and unconventional, so your differences get read as cool instead of odd. People think you are aloof. You are mostly observing, and you would rather talk about ideas than feelings.",
   [
    "Seen as cool, feels outside",
    "Prefers ideas to small talk",
    "Friendly but hard to know"
   ]
  ],
  "aud": [
   "The Outsider Everyone Likes",
   "You come across as unique and unbothered by what anyone thinks. Underneath, one side loves standing out and the other is quietly exhausted from never fitting in. Aquarius rising shows people the quirk, not the cost of it.",
   [
    "Weird on purpose, lonely by accident",
    "Detached face, deep feelings",
    "Belongs to everyone, close to no one"
   ]
  ]
 },
 "pisces": {
  "adhd": [
   "The Dreamy Drift",
   "People see you as gentle, artistic and a little far away. Pisces rising makes your wandering attention look like daydreaming, which it partly is. People find you easy to be around and hard to pin down.",
   [
    "Soft first impression",
    "Shows up late, means well",
    "Absorbs everyone's mood"
   ]
  ],
  "aut": [
   "The Quiet Mirror",
   "Pisces rising reads as kind, soft and easy to talk to, because you reflect people back to themselves. That mirroring is often a skill you learned to blend in. People think you are naturally adaptable. It takes more out of you than they know.",
   [
    "Mirrors whoever is in front of them",
    "Seen as gentle, feels flooded",
    "Needs alone time to remember who they are"
   ]
  ],
  "aud": [
   "The Shape-Shifter",
   "You come across as gentle and endlessly adaptable, a little magical. Underneath, one side loves dissolving into people and the other needs firm edges. Pisces rising blends you into every room, and you have to find yourself again after.",
   [
    "Becomes whoever the room needs",
    "Soft mask, firm needs underneath",
    "Disappears to recharge"
   ]
  ]
 }
};
const MOON = {
 "aries": {
  "adhd": [
   "The Flash Flood",
   "Your feelings arrive fast and loud: frustration, excitement, all of it at full volume. They pass just as fast. You recharge through movement and action, and being stuck waiting with a big feeling is the hardest part.",
   [
    "Feels it now, all at once",
    "Moves the body to move the mood",
    "Over it before anyone else is"
   ]
  ],
  "aut": [
   "The Hot Wire",
   "Underneath, you need control over your own space and choices. When something feels unfair or overwhelming, your reaction can come out sharp before you have words for it. You recharge alone, doing something physical or something you are good at.",
   [
    "Overwhelm shows up as anger first",
    "Needs control over their own space",
    "Calms down by doing, not talking"
   ]
  ],
  "aud": [
   "The Spark in the Bunker",
   "Your emotional core wants to fight and hide at the same time. A feeling hits, and you are ready to act and ready to vanish in the same moment. You recharge by burning off energy, then disappearing somewhere quiet to cool down.",
   [
    "Fast fuse, slow recovery",
    "Needs action and solitude",
    "Snaps, then feels awful"
   ]
  ]
 },
 "taurus": {
  "adhd": [
   "The Comfort Seeker",
   "Underneath, you need comfort you can touch: good food, soft fabric, a favorite spot. When your brain is too loud, those familiar pleasures bring you back. You recharge slowly, and being rushed through a hard feeling only makes it last longer.",
   [
    "Snacks are emotional support",
    "Calmed by touch and texture",
    "Needs to slow down to feel better"
   ]
  ],
  "aut": [
   "The Safe Burrow",
   "Your emotional core is built on routine, sameness and the right sensory input. Change you did not choose can feel like the ground moving. You recharge with your comfort items, your familiar foods and your own predictable space.",
   [
    "Same blanket, same show, same peace",
    "Change needs time to settle",
    "Sensory comfort is not optional"
   ]
  ],
  "aud": [
   "The Cozy Contradiction",
   "Underneath, you crave both the familiar and the new, and both feel urgent. You want the same meal and a surprise. You recharge in your favorite comforts, with one small new thing tucked in to keep the restless side happy.",
   [
    "Comfort with a twist",
    "Routine that allows a treat",
    "Stubborn when overloaded"
   ]
  ]
 },
 "gemini": {
  "adhd": [
   "The Busy Mind",
   "You process feelings by talking, texting or thinking them in circles. Underneath, you need stimulation and a place to put all the words. You recharge through conversation, music, podcasts and anything that keeps your mind busy enough to quiet down.",
   [
    "Talks it out to feel it",
    "Needs input to calm down",
    "Moods change like channels"
   ]
  ],
  "aut": [
   "The Inner Narrator",
   "Underneath, you make sense of feelings by naming and analyzing them. Emotions that do not have words yet can feel scary. You recharge by reading, researching or writing until the feeling has a shape you understand.",
   [
    "Understands feelings by explaining them",
    "Recharges with information",
    "Quiet outside, busy inside"
   ]
  ],
  "aud": [
   "The Two Voices",
   "Your emotional core wants to talk it out and to be left alone, often at once. You might text five people and then turn your phone off. You recharge with something to read or listen to, in a space where no one needs an answer.",
   [
    "Overshares, then hides",
    "Needs input without people",
    "Thinks feelings instead of feeling them"
   ]
  ]
 },
 "cancer": {
  "adhd": [
   "The Big Heart",
   "Underneath, you feel everything deeply and quickly, especially other people's moods. Rejection lands hard. You recharge at home, with people who make you feel safe, and a little reassurance goes a very long way.",
   [
    "Feels everyone's feelings",
    "Needs reassurance, not advice",
    "Home is the reset button"
   ]
  ],
  "aut": [
   "The Hermit Crab",
   "Your emotional core needs a safe shell: a home, a routine and a few trusted people. Overwhelm sends you inward fast. You recharge in familiar spaces with your comfort things, and being pulled out before you are ready hurts.",
   [
    "Retreats to recover",
    "Few people, very close",
    "The shell is not rejection"
   ]
  ],
  "aud": [
   "The Tidepool",
   "Underneath, you need deep connection and deep solitude, and the tide swings between them. One day you want to be held, the next you need a closed door. You recharge at home, with permission to switch between the two.",
   [
    "Wants closeness, then space",
    "Feels everything, shows little",
    "Home must be safe for both moods"
   ]
  ]
 },
 "leo": {
  "adhd": [
   "The Warm Glow",
   "Underneath, you need to feel seen and appreciated. Praise refuels you, and being overlooked can drain you fast. You recharge by creating, playing and being around people who light up when you walk in.",
   [
    "Encouragement is fuel",
    "Hurt pride hurts a lot",
    "Play is self-care"
   ]
  ],
  "aut": [
   "The Private Pride",
   "Your emotional core wants to be valued for who you really are, not for the mask. You may not want a crowd, but you need a few people who truly see you. You recharge through your passions, especially ones you can be proud of.",
   [
    "Wants to be known, not watched",
    "Loyal to those who understand",
    "Pride in their special interests"
   ]
  ],
  "aud": [
   "The Spotlight and the Blanket",
   "Underneath, you want applause and a hiding place in equal measure. Being seen fills you up, and too much attention empties you out. You recharge with creative projects, a small trusted audience and plenty of quiet after.",
   [
    "Needs praise, fears attention",
    "Creates to feel whole",
    "Recovers in private"
   ]
  ]
 },
 "virgo": {
  "adhd": [
   "The Fixer",
   "When feelings get messy, you want to do something useful: clean, organize, solve. Underneath, you need to feel capable. You recharge by finishing a small task, and a list crossed off can feel better than a pep talk.",
   [
    "Cleans when stressed",
    "Feels better after a small win",
    "Hard on themselves"
   ]
  ],
  "aut": [
   "The Order Keeper",
   "Your emotional core needs order, predictability and things done right. Mess, noise and chaos land in your body. You recharge by putting things back in their place and spending time in a calm, controlled space.",
   [
    "Order equals calm",
    "Sensory clutter is stress",
    "Self-criticism needs a gentle hand"
   ]
  ],
  "aud": [
   "The Anxious Organizer",
   "Underneath, one side creates the mess and the other cannot rest until it is fixed. You recharge by building small systems, then forgiving yourself when they break. A tidy corner can calm the whole storm.",
   [
    "Worries in spirals",
    "Organizes to self-soothe",
    "Needs grace more than plans"
   ]
  ]
 },
 "libra": {
  "adhd": [
   "The Peace Seeker",
   "Underneath, you need harmony, and conflict feels terrible fast. You often bend to keep everyone happy. You recharge with beauty, music, a pretty space and people who are easy to be around.",
   [
    "Conflict drains them",
    "Beauty is soothing",
    "Says yes to avoid friction"
   ]
  ],
  "aut": [
   "The Balance Keeper",
   "Your emotional core craves fairness and calm. Unfairness can stick with you for days, and tension in a room feels physical. You recharge in calm, beautiful, orderly spaces where nobody is upset.",
   [
    "Feels tension in the body",
    "Fairness matters deeply",
    "Needs calm, pleasant surroundings"
   ]
  ],
  "aud": [
   "The Inner Scale",
   "Underneath, you weigh everyone's feelings and your own, and the scale tips back and forth all day. You want company and you want quiet. You recharge in a lovely space, with one easy person or none at all.",
   [
    "Overthinks every choice",
    "People-pleases, then resents it",
    "Needs peace inside and out"
   ]
  ]
 },
 "scorpio": {
  "adhd": [
   "The Deep End",
   "Your feelings run hot and deep, and you rarely do anything halfway. Rejection can feel enormous. You recharge through intensity: a deep conversation, a hyperfocus project, or a long, honest cry.",
   [
    "Feels everything at full depth",
    "Trust is hard-won",
    "All-in on every feeling"
   ]
  ],
  "aut": [
   "The Vault",
   "Underneath, you feel intensely and show very little. You need trust and privacy before you can open up. You recharge alone, often deep in a special interest, and you do not like being asked to explain feelings before you are ready.",
   [
    "Private by nature",
    "Deep feelings, flat face",
    "Trust is everything"
   ]
  ],
  "aud": [
   "The Undercurrent",
   "Your emotional core is intense, private and changeable. One side wants to dive into every feeling, the other wants to lock it all away. You recharge with deep focus, total privacy and a very small circle.",
   [
    "Intense and guarded at once",
    "Needs privacy to process",
    "Loyal to the very few"
   ]
  ]
 },
 "sagittarius": {
  "adhd": [
   "The Escape Hatch",
   "When feelings get big, your instinct is to move: a drive, a new plan, a sudden trip idea. You recharge through freedom and novelty, and being stuck in a routine with no exit is the fastest way to drain you.",
   [
    "Processes feelings by going somewhere",
    "Boredom feels like an emergency",
    "Laughter is the reset button"
   ]
  ],
  "aut": [
   "The Need for Truth",
   "Underneath, you need honesty and meaning more than comfort. Vague reassurance leaves you uneasy, and a straight answer, even a hard one, settles you. You recharge deep in your special interests, especially the big-question ones.",
   [
    "Calmed by the truth, rattled by hints",
    "Recharges deep in an interest",
    "Needs space to think it through alone"
   ]
  ],
  "aud": [
   "The Wanderer Who Packs a Pillow",
   "Your emotional core wants freedom and the familiar at the same time: room to roam and a predictable place to come back to. When overwhelm hits, you may want to run and to hide in the same breath, and both are real ways to recharge.",
   [
    "Needs adventure with a safe return",
    "Shutdown and restlessness can show up together",
    "Optimism refills once you've rested"
   ]
  ]
 },
 "capricorn": {
  "adhd": [
   "The Quiet Pressure",
   "Underneath, you feel responsible for everything, and falling behind feels like failing. You often push feelings aside to get things done. You recharge by finishing something, and by learning that rest counts as productive too.",
   [
    "Feelings go on the to-do list",
    "Guilt when resting",
    "Achievement as comfort"
   ]
  ],
  "aut": [
   "The Steady Stone",
   "Your emotional core needs structure, clear expectations and a sense of control. You may not show feelings easily, but they are there. You recharge with routine, solo time and work you find meaningful.",
   [
    "Reserved about feelings",
    "Structure is soothing",
    "Shows care through actions"
   ]
  ],
  "aud": [
   "The Held Breath",
   "Underneath, you hold it all together until you cannot. One side craves rest and freedom, the other will not stop until the work is done. You recharge when someone gives you permission to put it down for a while.",
   [
    "Holds it in, then crashes",
    "Needs permission to rest",
    "Strong outside, tired inside"
   ]
  ]
 },
 "aquarius": {
  "adhd": [
   "The Detached Spark",
   "You process feelings from a little distance, often through ideas, humor or a new project. Underneath, you need freedom and space. You recharge with friends who do not demand too much and plenty of room to be yourself.",
   [
    "Thinks about feelings rather than feeling them",
    "Needs freedom to recover",
    "Friends over drama"
   ]
  ],
  "aut": [
   "The Observer",
   "Your emotional core is calm on the surface and complex underneath. You may need time to recognize what you feel. You recharge alone or with people who share your interests, and you need acceptance more than comfort.",
   [
    "Takes time to name feelings",
    "Wants acceptance, not fixing",
    "Recharges with ideas"
   ]
  ],
  "aud": [
   "The Lone Signal",
   "Underneath, you want to belong and to be left alone, and both feel true. You care deeply but from a distance. You recharge with your own projects, a few friends who get it and freedom to come and go.",
   [
    "Cares from a distance",
    "Needs space without abandonment",
    "Feelings arrive late"
   ]
  ]
 },
 "pisces": {
  "adhd": [
   "The Sponge",
   "Underneath, you soak up everything: moods, music, other people's stress. Feelings come in waves. You recharge with music, art, water, sleep and long stretches of daydreaming.",
   [
    "Absorbs every mood",
    "Needs dreamy downtime",
    "Cries at commercials"
   ]
  ],
  "aut": [
   "The Deep Pool",
   "Your emotional core feels intensely and quietly. Sensory overload and other people's emotions can flood you fast. You recharge in calm, soft environments, often through art, music or long time alone.",
   [
    "Floods easily",
    "Needs soft, quiet spaces",
    "Feels more than shows"
   ]
  ],
  "aud": [
   "The Tide",
   "Underneath, feelings come and go like waves, and one side wants to feel them all while the other needs to shut the door. You recharge through creativity and rest, and with a little time to drift.",
   [
    "Overwhelmed, then numb",
    "Creativity as recovery",
    "Needs time to drift"
   ]
  ]
 }
};
