/* Planets and houses at each spice level. Read by tools/build.py (pages) and, later, the chart calculator.
   Each level is [title, text, [three traits]]. inSign is reserved for Phase 3:
   inSign.<sign>.<level> = [title, text, [three traits]] for a planet in a specific sign.
   No em dashes. Labels say Autism; sentences may say autistic. */
const CHART = {
 "planets": [
  {
   "k": "mercury",
   "n": "Mercury",
   "sub": "How your mind works",
   "about": "Mercury rules thinking, talking, learning and every message you send.",
   "adhd": [
    "The Lightning Router",
    "Your thoughts travel by shortcut: one idea sparks three more before the first is finished. You connect things fast and talk to find out what you think, and your best ideas often arrive mid-sentence.",
    [
     "Thinks out loud, on purpose",
     "Links ideas nobody else connected",
     "Forgets the word, remembers the whole story"
    ]
   ],
   "aut": [
    "The Precise Processor",
    "You take in information carefully and completely, and you like words to mean exactly what they say. Once you understand something, you understand it all the way down, and your explanations are clear because of it.",
    [
     "Literal, accurate, thorough",
     "Needs the full picture before deciding",
     "Text over phone calls, every time"
    ]
   ],
   "aud": [
    "The Fast Lane With Guardrails",
    "Your mind races ahead and checks every detail at the same time. One side wants to jump to the next idea, and the other wants to finish this one properly. That tension makes you quick and thorough, once you give it room.",
    [
     "Brainstorms, then fact-checks itself",
     "Fast ideas, slow replies",
     "Info-dumps with footnotes"
    ]
   ],
   "inSign": {}
  },
  {
   "k": "venus",
   "n": "Venus",
   "sub": "What you love and how you connect",
   "about": "Venus rules love, beauty, pleasure and the things that make life feel good.",
   "adhd": [
    "The Crush Collector",
    "Your Venus falls fast and bright. New people, new songs, new aesthetics: you love with your whole chest, and you make everyone you adore feel like the most interesting person alive.",
    [
     "Falls for ideas and people quickly",
     "Love language: sending you things",
     "Romance stays lit with novelty"
    ]
   ],
   "aut": [
    "The Devoted Collector",
    "Your Venus loves deeply and specifically: the exact song, the right texture, the person who gets you. Affection shows up as attention and loyalty, and once you love something, you love it for years.",
    [
     "Shows love through shared interests",
     "Sensory comfort is romance",
     "Loyal for the long haul"
    ]
   ],
   "aud": [
    "The Slow Burn in a Hurry",
    "Your Venus wants the thrill of the new and the safety of the known, sometimes in the same person. You fall quickly and attach deeply, and the right connection gives you both the spark and a steady place to land.",
    [
     "Wants excitement and reassurance",
     "Parallel play is a love language",
     "Needs space to come back closer"
    ]
   ],
   "inSign": {}
  },
  {
   "k": "mars",
   "n": "Mars",
   "sub": "Your drive",
   "about": "Mars rules action, energy, courage and what gets you moving.",
   "adhd": [
    "The Interest Engine",
    "Your Mars runs on interest, urgency and novelty. When it's on, you're unstoppable. When it isn't, no amount of \"should\" can start the engine, and that's simply how your fuel works.",
    [
     "Interest beats importance",
     "Deadlines are rocket fuel",
     "Bursts of action, then rest"
    ]
   ],
   "aut": [
    "The Steady Force",
    "Your Mars moves with purpose and persistence. You act best with a clear plan and a reason that makes sense, and once you commit, you keep going long after others have quit.",
    [
     "Clear plan, full effort",
     "Persistence over speed",
     "Sudden changes drain the tank"
    ]
   ],
   "aud": [
    "The Engine With Two Fuels",
    "Your Mars needs both a spark of interest and a solid plan to really go. Get the mix right and you're a force: fast, focused and thorough. When you stall, it's a fuel problem, not a character flaw.",
    [
     "Needs interest and structure",
     "Hyperfocus with a checklist",
     "Knows rest from quitting"
    ]
   ],
   "inSign": {}
  },
  {
   "k": "jupiter",
   "n": "Jupiter",
   "sub": "How you grow",
   "about": "Jupiter rules growth, luck, wisdom and the urge to expand.",
   "adhd": [
    "The Big Yes",
    "Your Jupiter grows by saying yes. New hobbies, new places, new rabbit holes: every one teaches you something, and your optimism opens doors other people didn't notice.",
    [
     "Learns by trying everything",
     "Luck follows curiosity",
     "Big vision, contagious hope"
    ]
   ],
   "aut": [
    "The Deep Library",
    "Your Jupiter grows by going deep. Special interests are your expansion: each one turns into real expertise, and that knowledge becomes something generous you share with the people around you.",
    [
     "Grows through mastery",
     "Special interests as wisdom",
     "Teaches what they love"
    ]
   ],
   "aud": [
    "The Expanding Rabbit Hole",
    "Your Jupiter grows in waves: a burst of new interest, then a long deep dive. You collect passions and master them, and every season leaves you knowing more than anyone expected.",
    [
     "Interests that come in seasons",
     "Breadth and depth, both",
     "Every phase adds something"
    ]
   ],
   "inSign": {}
  },
  {
   "k": "saturn",
   "n": "Saturn",
   "sub": "Structure and limits",
   "about": "Saturn rules structure, time, responsibility and the lessons that take a while.",
   "adhd": [
    "The Scaffolding Builder",
    "Your Saturn lesson is building outside structure instead of fighting your brain: alarms, body doubling, lists you can see. That's not cheating. That's engineering, and it gets smarter every year.",
    [
     "External structure is a tool",
     "Learns time by working with it",
     "Wiser about limits every year"
    ]
   ],
   "aut": [
    "The Keeper of Systems",
    "Your Saturn feels at home in structure. Clear rules, reliable routines and known expectations give you a solid floor to stand on, and from there you build remarkably steady things.",
    [
     "Thrives inside clear structure",
     "Reliable to the core",
     "Rest is part of the routine"
    ]
   ],
   "aud": [
    "The Flexible Framework",
    "Your Saturn needs structure that bends. Too rigid and the ADHD side rebels; too loose and the autistic side feels lost. Your gift is designing systems with just enough give, a skill most people never learn.",
    [
     "Routines with room to move",
     "Builds systems that adapt",
     "Learns limits, then protects them"
    ]
   ],
   "inSign": {}
  },
  {
   "k": "uranus",
   "n": "Uranus",
   "sub": "Your originality",
   "about": "Uranus rules invention, rebellion and sudden change. Astrologers often call it the neurodivergent planet.",
   "adhd": [
    "The Lightning Bolt",
    "Your Uranus strikes fast: flashes of insight, bold experiments and a refusal to do things the usual way just because. You change things, and they're usually better for it.",
    [
     "Insight out of nowhere",
     "Allergic to \"that's how it's done\"",
     "Changes things for the better"
    ]
   ],
   "aut": [
    "The Original Thinker",
    "Your Uranus sees the world from its own angle and doesn't pretend otherwise. You question rules that don't make sense and notice what everyone else accepted without checking. That's where real innovation comes from.",
    [
     "Questions everything, kindly",
     "Unbothered by trends",
     "Logic that surprises people"
    ]
   ],
   "aud": [
    "The Inventor",
    "Your Uranus pairs sudden sparks with deep systems thinking. You get wild ideas and then build them properly, and you've never once been interested in fitting a mold.",
    [
     "Wild ideas, real follow-through",
     "Different on purpose",
     "Builds the future early"
    ]
   ],
   "inSign": {}
  },
  {
   "k": "neptune",
   "n": "Neptune",
   "sub": "Imagination and sensitivity",
   "about": "Neptune rules dreams, imagination, art and the invisible threads between people.",
   "adhd": [
    "The Daydream Channel",
    "Your Neptune drifts beautifully: you get lost in music, stories and possibilities, and you come back with ideas that feel like magic.",
    [
     "Daydreams with purpose",
     "Creativity without borders",
     "Feels the vibe of every room"
    ]
   ],
   "aut": [
    "The Inner World",
    "Your Neptune lives in a rich inner world: vivid detail, deep feeling and imagination that runs for miles. Beauty can move you completely, and your inner landscape is a place of rest and invention.",
    [
     "A detailed inner universe",
     "Moved by beauty, deeply",
     "Solitude is where the magic happens"
    ]
   ],
   "aud": [
    "The Tide of Dreams",
    "Your Neptune moves between big, wandering daydreams and intricate inner worlds. You absorb a lot, imagine even more and turn it all into something only you could make.",
    [
     "Absorbs, imagines, creates",
     "Needs quiet to come back to shore",
     "Art as a home"
    ]
   ],
   "inSign": {}
  },
  {
   "k": "pluto",
   "n": "Pluto",
   "sub": "Depth and transformation",
   "about": "Pluto rules power, rebirth and deep change. Around here, it's the unmasking planet.",
   "adhd": [
    "The Phoenix Sprint",
    "Your Pluto changes in bursts: you reinvent yourself, burn down what isn't working and rise faster than anyone expected. Every version of you is brave.",
    [
     "Reinvention as a skill",
     "Intensity that clears the way",
     "Comes back stronger"
    ]
   ],
   "aut": [
    "The Deep Truth",
    "Your Pluto goes to the bottom of things, including yourself. Over time you strip away what never fit, and what's left is unshakably real. Unmasking is your Pluto story, and it's powerful.",
    [
     "Truth over comfort",
     "Transforms slowly and completely",
     "Knows who they are under it all"
    ]
   ],
   "aud": [
    "The Great Unmasking",
    "Your Pluto is where you take off the mask, layer by layer. Some changes come in sudden bursts, others slowly over years, and each one brings you closer to the person you were all along.",
    [
     "Change in bursts and in layers",
     "More themselves with time",
     "Power in being seen"
    ]
   ],
   "inSign": {}
  },
  {
   "k": "chiron",
   "n": "Chiron",
   "sub": "The healing place",
   "about": "Chiron is the wounded healer: where you once felt different, and where you now help others most.",
   "adhd": [
    "The Healer Who Gets It",
    "Your Chiron turns old \"too much\" and \"too distracted\" messages into deep compassion for anyone who's heard them too. Where you once felt out of step, you now help others feel less alone.",
    [
     "Turns old hurts into empathy",
     "Makes others feel less alone",
     "Proof that different isn't broken"
    ]
   ],
   "aut": [
    "The Gentle Translator",
    "Your Chiron sits where you once felt misunderstood. Over time it becomes your gift: you understand people who don't fit the script, and you explain the world in ways that make them feel at home.",
    [
     "Understands the misunderstood",
     "Builds safe spaces for others",
     "Wisdom earned the hard way"
    ]
   ],
   "aud": [
    "The Bridge Builder",
    "Your Chiron knows what it's like to be told you're too much and not enough at the same time. That's exactly why you're so good at meeting people where they are and helping them see their own worth.",
    [
     "Holds space for contradictions",
     "Helps others feel seen",
     "Healing that ripples outward"
    ]
   ],
   "inSign": {}
  }
 ],
 "houses": [
  {
   "k": "1",
   "n": "The 1st House",
   "sub": "The front door",
   "about": "The 1st house is your Rising sign's home: how you arrive, the first impression and the mask.",
   "adhd": [
    "The Bright Entrance",
    "This is how you arrive in a room, and yours is lively. People meet your energy before anything else: quick, warm, a little unpredictable. The best part is when they get to see the person behind the spark too.",
    [
     "First impressions full of energy",
     "Shows up fully, then needs a reset",
     "Hard to forget"
    ]
   ],
   "aut": [
    "The Considered Doorway",
    "The 1st house is the face you show the world, and yours is careful. You might seem reserved at first, because you're taking in the room before you step into it. The people who wait get to know someone remarkable.",
    [
     "Observes first, joins second",
     "Reads as calm, feels everything",
     "Warms up slowly, stays for good"
    ]
   ],
   "aud": [
    "The Revolving Door",
    "Your 1st house is where the mask lives, and yours can switch styles fast: bubbly one day, quiet the next. Both are really you. This house is a reminder that you get to choose which door you open, and when.",
    [
     "Different first impressions, same person",
     "Reads the room, then picks a version",
     "Learning to show up unmasked"
    ]
   ]
  },
  {
   "k": "2",
   "n": "The 2nd House",
   "sub": "The treasure room",
   "about": "The 2nd house is what you value, what you own and what makes you feel secure.",
   "adhd": [
    "The Treasure Pile",
    "Your 2nd house collects: interesting objects, lucky finds, things that sparked joy at the time. Your real wealth is how much delight you find in the world, and how freely you share it.",
    [
     "Joy-based collecting",
     "Values freedom over stuff",
     "Generous with what they have"
    ]
   ],
   "aut": [
    "The Curated Collection",
    "Your 2nd house finds security in the right things: the trusted brand, the complete set, the comfort object that never lets you down. You know exactly what you value, and you protect it.",
    [
     "Collections with meaning",
     "Comfort items are essentials",
     "Values that don't waver"
    ]
   ],
   "aud": [
    "The Cozy Hoard",
    "Your 2nd house wants new treasures and old favorites in equal measure. You're thrilled by the find and loyal to the classics, and your space fills with things that each tell a story.",
    [
     "Treasure hunter and keeper",
     "Every object has a story",
     "Security through comfort"
    ]
   ]
  },
  {
   "k": "3",
   "n": "The 3rd House",
   "sub": "The conversation",
   "about": "The 3rd house is how you talk, learn and move through your everyday world.",
   "adhd": [
    "The Group Chat",
    "Your 3rd house is busy: quick messages, voice notes, side quests and a hundred tiny connections. You learn by talking it through, and you're always mid-conversation with someone.",
    [
     "Learns by talking it through",
     "Always mid-conversation",
     "Knows everyone nearby"
    ]
   ],
   "aut": [
    "The Clear Channel",
    "Your 3rd house communicates with care and accuracy. You prefer depth to small talk, writing to guessing and questions that get real answers. People learn a lot from you.",
    [
     "Depth over small talk",
     "Says it once, says it clearly",
     "Learns through research"
    ]
   ],
   "aud": [
    "The Info-Dump Express",
    "Your 3rd house talks in two modes: fast and sparkly, or deep and detailed. When a topic lights you up, you share all of it, and the people who love you learn to love the deep dive too.",
    [
     "Bursts of words, then quiet",
     "Shares passions in full detail",
     "Writes better than they phone"
    ]
   ]
  },
  {
   "k": "4",
   "n": "The 4th House",
   "sub": "The safe place",
   "about": "The 4th house is home, roots and the place you go to be fully yourself.",
   "adhd": [
    "The Lived-In Home",
    "Your 4th house is full of life: projects in progress, favorite things within reach and a space that changes as you do. Home is wherever you can be all of you.",
    [
     "Home tells your story",
     "Comfort over perfection",
     "Rearranges for a fresh start"
    ]
   ],
   "aut": [
    "The Sanctuary",
    "Your 4th house is your recovery zone: predictable, sensory-friendly and exactly how you like it. Home is where the mask comes off, and you've built it to hold you.",
    [
     "Home as a safe haven",
     "Everything in its place",
     "The place to fully recharge"
    ]
   ],
   "aud": [
    "The Nest With a Door",
    "Your 4th house needs to be cozy and flexible: a safe base with room for new projects, and a door that closes when the world is too much. You've learned to build exactly that.",
    [
     "Cozy and changeable",
     "A door that closes",
     "Home recharges both sides"
    ]
   ]
  },
  {
   "k": "5",
   "n": "The 5th House",
   "sub": "The playground",
   "about": "The 5th house is play, creativity, romance and everything that brings you joy.",
   "adhd": [
    "The Joy Generator",
    "Your 5th house is a fireworks show: new hobbies, spontaneous fun and a talent for making an ordinary day feel like an event.",
    [
     "Fun is a priority",
     "Creates for the thrill of it",
     "Brings the party"
    ]
   ],
   "aut": [
    "The Special Interest Studio",
    "Your 5th house plays deep. Your joy lives in special interests, and losing yourself in one is your favorite kind of fun. What you create there is detailed, devoted and entirely yours.",
    [
     "Play as deep focus",
     "Creates with devotion",
     "Joy in mastery"
    ]
   ],
   "aud": [
    "The Hyperfocus Playground",
    "Your 5th house plays hard and deep: a new obsession every season, explored all the way down. Your joy is intense, and what you make in those bursts is unforgettable.",
    [
     "Obsessions as celebrations",
     "Creative bursts, deep dives",
     "Play that recharges"
    ]
   ]
  },
  {
   "k": "6",
   "n": "The 6th House",
   "sub": "The daily rhythm",
   "about": "The 6th house is your daily routines, habits and how you take care of things.",
   "adhd": [
    "The Rhythm Remixer",
    "Your 6th house works best with variety: rotating routines, a little novelty in the chores and systems that stay interesting. Fresh is what keeps you consistent.",
    [
     "Routines that rotate",
     "Novelty keeps habits going",
     "Body doubling works wonders"
    ]
   ],
   "aut": [
    "The Reliable Rhythm",
    "Your 6th house finds peace in routine. The same steps in the same order free your mind for everything else, and your consistency makes you someone people can always count on.",
    [
     "Routine as freedom",
     "Steady, dependable habits",
     "Transitions planned with care"
    ]
   ],
   "aud": [
    "The Routine With Wiggle Room",
    "Your 6th house needs a routine and a way out of it. A steady backbone with room to switch things up keeps both sides happy, and you've become great at designing exactly that.",
    [
     "Structure with flexibility",
     "Plan A, plan B, plan snack",
     "Knows what their day needs"
    ]
   ]
  },
  {
   "k": "7",
   "n": "The 7th House",
   "sub": "The partnership",
   "about": "The 7th house is your one-on-one relationships: partners, best friends and collaborators.",
   "adhd": [
    "The Adventure Partner",
    "Your 7th house thrives on shared adventures. You bring endless fun, spontaneity and loyalty to the people you choose, and life with you is never boring.",
    [
     "Partners in every adventure",
     "Brings the spark",
     "Loves out loud"
    ]
   ],
   "aut": [
    "The True Companion",
    "Your 7th house looks for honesty, consistency and real understanding. You want a partner who means what they say, and you offer the same deep, reliable loyalty in return.",
    [
     "Honesty is the foundation",
     "Quiet time together counts",
     "Devoted for the long run"
    ]
   ],
   "aud": [
    "The Co-Pilot",
    "Your 7th house wants someone who can ride along with both sides of you, the adventurer and the homebody. The right person gives you room to roam and a steady place to land.",
    [
     "Needs freedom and safety",
     "Loves side-by-side time",
     "Chooses people who get both sides"
    ]
   ]
  },
  {
   "k": "8",
   "n": "The 8th House",
   "sub": "The deep end",
   "about": "The 8th house is trust, intimacy and the bonds that change you.",
   "adhd": [
    "The All-In Heart",
    "Your 8th house dives in fast: when you connect, you connect intensely, and your openness invites others to go deep too.",
    [
     "Fast trust, deep connection",
     "Intensity as intimacy",
     "Transforms through closeness"
    ]
   ],
   "aut": [
    "The Vault of Trust",
    "Your 8th house opens slowly and completely. Trust is earned over time, and once someone has it, they get a depth of connection few people ever experience.",
    [
     "Trust built carefully",
     "Depth over breadth",
     "Keeps every confidence"
    ]
   ],
   "aud": [
    "The Deep Dive",
    "Your 8th house wants deep connection and plenty of space, often at once. You let people in in waves, and the ones who stay find a bond that goes all the way down.",
    [
     "Lets people in, in waves",
     "Depth with breathing room",
     "Bonds that transform"
    ]
   ]
  },
  {
   "k": "9",
   "n": "The 9th House",
   "sub": "The horizon",
   "about": "The 9th house is adventure, big ideas, travel and the search for meaning.",
   "adhd": [
    "The Explorer",
    "Your 9th house wants to go everywhere and learn everything. Your curiosity turns life into one long, fascinating trip.",
    [
     "Wanderlust, mind and body",
     "Big questions, big plans",
     "Learns by going"
    ]
   ],
   "aut": [
    "The Philosopher",
    "Your 9th house explores through ideas. You think deeply about how the world works and what's true, and your well-researched views are worth listening to.",
    [
     "Deep thinking, real answers",
     "Travels through books and ideas",
     "Strong, honest beliefs"
    ]
   ],
   "aud": [
    "The Planned Adventure",
    "Your 9th house craves the horizon and a good itinerary. You love exploring new places and ideas, especially with a plan, a backup plan and a quiet room at the end of the day.",
    [
     "Adventure with an itinerary",
     "Curious about everything",
     "Brings wisdom home"
    ]
   ]
  },
  {
   "k": "10",
   "n": "The 10th House",
   "sub": "The public stage",
   "about": "The 10th house is your public role: work, reputation and what you're known for.",
   "adhd": [
    "The Trailblazer",
    "Your 10th house shines in work with variety, creativity and a little urgency. You're often known for doing things your own way, and for the big ideas that come with it.",
    [
     "Thrives in dynamic work",
     "Known for big ideas",
     "Builds a path, not a ladder"
    ]
   ],
   "aut": [
    "The Expert",
    "Your 10th house builds a reputation on depth and reliability. You become known for knowing your field inside out and for doing things right, every time.",
    [
     "Respected for expertise",
     "Work that matches their interests",
     "Integrity on record"
    ]
   ],
   "aud": [
    "The Specialist With Range",
    "Your 10th house wants meaningful work with both variety and depth. You often build a career out of several passions, and you bring something nobody else can.",
    [
     "Careers built from passions",
     "Range and expertise",
     "Unforgettable at what they do"
    ]
   ]
  },
  {
   "k": "11",
   "n": "The 11th House",
   "sub": "Your people",
   "about": "The 11th house is friendship, community and your hopes for the future.",
   "adhd": [
    "The Connector",
    "Your 11th house knows people everywhere. You're the one who introduces everyone and brings the group chat back to life.",
    [
     "Friends in every corner",
     "Brings people together",
     "Big hopes for the world"
    ]
   ],
   "aut": [
    "The Chosen Few",
    "Your 11th house prefers a small circle of people who really get you, often found through shared interests. Your friendships are honest, loyal and built to last.",
    [
     "Friends through shared interests",
     "Small circle, strong bonds",
     "Community that fits"
    ]
   ],
   "aud": [
    "The Found Family",
    "Your 11th house finds its people in unexpected places, usually other folks who think differently too. Your community is a little unconventional, deeply loyal and full of people who let you be all of you.",
    [
     "Finds fellow different thinkers",
     "Friends who don't need explaining",
     "Community as a safe place"
    ]
   ]
  },
  {
   "k": "12",
   "n": "The 12th House",
   "sub": "The quiet room",
   "about": "The 12th house is rest, solitude and your hidden inner world.",
   "adhd": [
    "The Dream Room",
    "Your 12th house recharges in daydreams, music and wandering thoughts. Some of your best ideas arrive in the time you spend drifting.",
    [
     "Rest that wanders",
     "Ideas arrive in quiet moments",
     "Needs unscheduled time"
    ]
   ],
   "aut": [
    "The Recharge Chamber",
    "Your 12th house is where you restore: quiet, soft light, no demands. Solitude isn't loneliness for you. It's how you come back to yourself, ready to meet the world again.",
    [
     "Solitude restores everything",
     "Quiet as nourishment",
     "An inner world, rich and safe"
    ]
   ],
   "aud": [
    "The Secret Garden",
    "Your 12th house is a private world only you fully know: part dreamscape, part sanctuary. Time there recharges both sides of your brain, and you come back clearer every time.",
    [
     "A private inner world",
     "Rest that restores both sides",
     "Comes back clearer"
    ]
   ]
  }
 ]
};
