/* Deeper compatibility: readings for each pairing of two charts.
   Each pairing has a base reading for how the two signs relate (kin = same element,
   flow = supporting elements, friction = everything else), one line for the kind of
   relationship, and a tip for each spice level. No em dashes, ever. */
const DEEP = {
  rel: {
    kin: "Same element",
    same: "Same sign",
    flow: "Easy flow",
    friction: "Friction that teaches"
  },
  kinds: [["partner", "Partners"], ["friend", "Friends"], ["family", "Family"], ["coworker", "Coworkers"]],
  summary: {
    easy: ["An easy fit", "Across every part we compared, your charts work with each other. Easy doesn't mean effortless, but you're starting with a lot in common."],
    mix: ["A good mix", "Some parts click right away and some take learning. That's most real relationships, and the friction spots are where you'll grow the most."],
    teach: ["A pairing that teaches", "Your charts are different in a lot of places. That can mean more misunderstandings early on, and more to learn from each other. Different isn't wrong."]
  },
  pairs: {
    moon: {
      title: "Moon and Moon",
      sub: "What you each need to feel safe",
      kin: "Your Moons speak the same language. You tend to need the same things when the world gets loud, so you can often spot what the other needs before they say it. The catch is that you can both run out of steam at the same time.",
      flow: "Your Moons are different, but they fit. One of you tends to steady and the other tends to soothe, so you can take turns being the safe place.",
      friction: "Your Moons recharge in different ways. What calms one of you can feel like too much, or too little, to the other. Nothing is broken here. You just can't guess, so ask, and believe the answer.",
      kind: {
        partner: "Agree on a shutdown signal ahead of time, a word or an emoji that means \u201cI'm not upset with you, I'm just empty.\u201d",
        friend: "It helps to say out loud what a good hangout looks like for each of you, including how it ends.",
        family: "In families, these needs were often set long before anyone had words for them. Naming them now can rewrite old patterns.",
        coworker: "At work, this shows up in how you each handle pressure. Share how you like to get bad news or urgent asks."
      },
      tip: {
        adhd: "Your battery can drain fast and without warning. Say you're running low as soon as you notice, even mid-plan.",
        autism: "Sensory and social load add up. Your recovery time is a need, not a rejection, and it's okay to say so.",
        audhd: "You can crave stimulation and quiet in the same hour. Both are real. Say which one is winning right now.",
        neurotypical: "Take their recharge needs at face value, even when they look nothing like yours."
      }
    },
    mercury: {
      title: "Mercury and Mercury",
      sub: "How you talk and process",
      kin: "You process in a similar way, so conversations can feel effortless. Info-dumps get matched and tangents get followed. Just watch for two people talking and nobody writing it down.",
      flow: "Your minds work differently in ways that complement each other. One of you tends to see the big picture and the other the details, so together you catch what either would miss.",
      friction: "You think and talk in different rhythms. One of you may want to talk it through right now while the other needs time, or one is direct while the other softens everything. Neither style is wrong.",
      kind: {
        partner: "Try having hard conversations in writing first, by text or in notes, so you both get time to find your words.",
        friend: "Let each other info-dump without needing a perfect reply. Sending a link back counts as love.",
        family: "Family arguments often loop because people are answering different questions. Try asking, \u201cDo you want help, or do you want me to listen?\u201d",
        coworker: "Agree on how you share updates: a quick message, a list or a call. Put decisions in writing so nobody has to hold them in their head."
      },
      tip: {
        adhd: "Your thoughts move fast and sometimes jump tracks. It's okay to say, \u201cHold on, I lost the thread.\u201d",
        autism: "You may want precise words and clear meaning. Asking \u201cDid you mean that literally?\u201d is a fair question.",
        audhd: "You might info-dump one minute and go quiet the next. Let them know both are normal for you.",
        neurotypical: "Say what you mean directly. Hints and hidden meanings are harder to catch than you'd think."
      }
    },
    venus: {
      title: "Venus and Venus",
      sub: "How you each show care",
      kin: "You show care in similar ways, so it lands easily. If one of you shows love by doing things, the other probably does too, and you both notice.",
      flow: "You show care differently, but each style fills a gap the other leaves. One of you may show it through doing, the other through words or just being there.",
      friction: "Your care styles don't match by default. One of you may be giving the way you'd want to receive, and it misses. Learning the other's style is the whole game here, and it's very learnable.",
      kind: {
        partner: "Tell each other what care actually looks like for you, down to the details. Parallel play counts. So does a snack you didn't have to ask for.",
        friend: "Small, specific things go far: a meme that's exactly them, remembering their special interest, showing up quietly.",
        family: "Some family members show love in ways that are easy to miss. Saying \u201cI noticed you did that\u201d helps it land both ways.",
        coworker: "At work, this is about appreciation. Notice what makes each of you feel valued: public credit, private thanks or being trusted to work alone."
      },
      tip: {
        adhd: "You may show love in bursts of enthusiasm and then get pulled away. Small, regular check-ins count more than grand gestures.",
        autism: "Your care may be practical and deeply loyal. Telling them \u201cthis is how I show it\u201d helps it get noticed.",
        audhd: "Your care can be intense and specific. Sharing your special interest with someone is a real gift, so say that's what it is.",
        neurotypical: "Notice the quieter ways they show care, like sharing an interest or doing a task you mentioned once."
      }
    },
    mars: {
      title: "Mars and Mars",
      sub: "Energy, pace and conflict",
      kin: "You run on similar fuel and move at a similar pace. On the same project, you're unstoppable. When you clash, you can both dig in.",
      flow: "Your energies balance out. One of you tends to start things and the other keeps them going, or one pushes while the other steadies.",
      friction: "You move at different speeds and handle conflict differently. One of you may want to fix it now while the other needs to cool down first. Plan for that before it happens.",
      kind: {
        partner: "Spark and friction share a source here. Agree that taking a break mid-argument is allowed, with a promise to come back.",
        friend: "Pick shared plans that fit both energy levels, and let either of you leave early without it meaning anything.",
        family: "Old roles can lock in here, like the one who always pushes and the one who always gives in. You're allowed to switch.",
        coworker: "Split work by pace: let the quick starter kick things off and the steady finisher close them out. Agree on deadlines in writing."
      },
      tip: {
        adhd: "Urgency can take over. Before a hard talk, take ten minutes to move or walk, then come back.",
        autism: "Sudden changes and raised voices can tip you into overload. It's fine to ask to pause and continue in writing.",
        audhd: "You may want to solve it now and need to shut down at the same time. Name both, and take the break first.",
        neurotypical: "Keep conflict slow and clear. Lower the volume and say exactly what you're asking for."
      }
    },
    rising: {
      title: "Rising and Rising",
      sub: "First impressions and masks",
      kin: "You give off a similar first impression, so you probably felt familiar right away. You may also recognize each other's masks, which can make them easier to drop.",
      flow: "Your public sides fit together well. In a group, you likely balance each other out, one opening doors and the other reading the room.",
      friction: "Your first impressions of each other may have been off. The mask one of you wears in public can read as cold, too much or confusing to the other. Getting past it is where this pairing really starts.",
      kind: {
        partner: "The version of each other the world sees isn't the whole person. Make home the place where you can both be fully unmasked.",
        friend: "This friendship likely gets better the more time you spend away from crowds, where neither of you has to perform.",
        family: "Family often sees past the mask, or holds on to an old one. Let each other be who you are now.",
        coworker: "At work, both masks are probably on. Assume good intent, and ask before reading tone into a message."
      },
      tip: {
        adhd: "Your first impression may be big energy. Let them see the quieter side too, when it feels safe.",
        autism: "Your public self may read as reserved. That's okay. Let them know the warmth is there underneath.",
        audhd: "You might switch between bubbly and blank in public. Telling them it's not about them takes a lot off both of you.",
        neurotypical: "Their public self may be a mask they've worked hard on. Make it easy for them to take it off around you."
      }
    },
    sunmoon: {
      title: "Sun and Moon",
      sub: "Who one of you is, meeting what the other needs",
      kin: "Who the Sun person is naturally lines up with what the Moon person needs. Just being themselves tends to feel comforting to the other.",
      flow: "The Sun person's way of being supports the Moon person's needs, even though they don't look alike. This one often feels easy without anyone trying.",
      friction: "Who the Sun person is can sometimes press on what the Moon person needs. It isn't personal. Knowing it ahead of time turns it into something you can work with.",
      kind: {
        partner: "This is one of the classic signs of a lasting match, and when it's tricky, it's where the most growth happens.",
        friend: "Friends with this pairing often say the other person just gets it, or that they had to learn each other first.",
        family: "In families, this can explain why one person feels easy to be around and another takes more effort, without anyone being wrong.",
        coworker: "At work, this shapes who feels supported by whom. Say what helps you do your best work."
      },
      tip: {
        adhd: "Being fully yourself, restless and curious, is part of what you bring. Just check that the pace works for them.",
        autism: "Your steadiness and honesty can be deeply comforting. Let your routines be shared, not just kept.",
        audhd: "Your mix of spark and depth is the point. Let them see both sides on purpose.",
        neurotypical: "Ask what support actually looks like for them, instead of offering what would help you."
      }
    }
  }
};
