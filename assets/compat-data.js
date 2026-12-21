/* Compatibility content. Two layers that combine on the page:
   SIGN_PAIRS: keyed by the two sign names in alphabetical order, lowercase, joined by "+".
     name: the pairing's title. classic: the traditional astrology read.
     click / clash: where the pair works and where it rubs.
   SPICE_PAIRS: keyed by the two spice levels in alphabetical order ("adhd", "audhd", "autism").
     name, share: how the two brains share space.
     tips: one tiny tip per level; same-level pairs use "both".
   Compatibility also offers "neurotypical" (sorts last), so a partner, friend or family member can be included.
   No em dashes. Kind, specific, never shaming, never clinical advice. */
const SIGN_PAIRS = {
"cancer+sagittarius": {
  name: "The Open Road and the Porch Light",
  classic: "Fire and water, mutable and cardinal. Traditional astrology usually calls this a long shot: Sagittarius wants the horizon, Cancer wants home, and each can read the other's needs as a threat to their own.",
  click: "Cancer gives Sagittarius somewhere to come back to, and Sagittarius gives Cancer a reason to leave the house. When it works, one of you brings the adventure and the other makes sure there's a warm place waiting when it's over.",
  clash: "Sagittarius bluntness can land like a slammed door on Cancer's soft shell, and Cancer's need for reassurance can feel like a leash to a sign that hates being fenced in. Then plans change, feelings get hurt, and nobody says the real thing."
},
"aquarius+aquarius": {
  name: "The Think Tank",
  classic: "Air and air, both fixed. Traditional astrology calls this friendly, original and very independent.",
  click: "You understand each other's need for freedom and originality. You can be best friends, co-conspirators and partners in big ideas.",
  clash: "Two people who keep feelings at a distance can forget to connect emotionally. Both can be stubborn when a principle is on the line."
},
"aquarius+aries": {
  name: "Rebels With a Cause",
  classic: "Fire and air, cardinal and fixed. Traditional astrology sees a lively, independent match: two people who need freedom and give it easily.",
  click: "You both like doing things your own way, and neither of you minds the other having a life of their own. Aquarius brings the wild ideas and Aries brings the energy to chase them.",
  clash: "Aries runs hot and Aquarius can seem detached right when Aries wants a reaction. Aquarius digs in on principle, and Aries digs in out of pride."
},
"aquarius+cancer": {
  name: "The Future and the Family",
  classic: "Water and air, cardinal and fixed. Traditional astrology calls this a hard match: tradition meets reinvention.",
  click: "Aquarius helps Cancer see the world in new ways, and Cancer shows Aquarius the value of close, personal care. You can each broaden the other's world.",
  clash: "Cancer wants closeness and reassurance, and Aquarius needs independence and space. Aquarius can seem detached, and Cancer can seem clingy, to each other."
},
"aquarius+capricorn": {
  name: "The Old Guard and the New Wave",
  classic: "Earth and air, cardinal and fixed, neighbors on the wheel. Traditional astrology calls this an unusual pairing, though the two signs share Saturn as a traditional ruler.",
  click: "You are both independent, serious thinkers who value loyalty. Capricorn brings structure and Aquarius brings innovation.",
  clash: "Capricorn respects tradition and Aquarius wants to break it. Both can be emotionally reserved, so warmth may take work."
},
"aquarius+gemini": {
  name: "The Idea Factory",
  classic: "Air and air, mutable and fixed. Traditional astrology counts this among the best mental matches in the zodiac.",
  click: "You both live in your heads in the best way, trading ideas, theories and strange facts. You give each other plenty of freedom and you're genuinely friends.",
  clash: "Feelings can get intellectualized instead of felt, and Aquarius can dig in while Gemini keeps changing the subject. Emotional needs can get missed."
},
"aquarius+leo": {
  name: "The Star and the Crowd",
  classic: "Fire and air, both fixed, opposite each other on the wheel. Traditional astrology sees a magnetic pull between the personal and the collective.",
  click: "Leo brings warmth and heart, and Aquarius brings big ideas and a wider view. You are both original and can admire each other's boldness.",
  clash: "Leo wants personal adoration and Aquarius spreads its attention across the group. Two fixed signs can turn disagreements into standoffs."
},
"aquarius+libra": {
  name: "The Big Ideas",
  classic: "Air and air, cardinal and fixed. Traditional astrology counts this among the most compatible air matches.",
  click: "You both love ideas, fairness and people. Conversations are easy and stimulating, and you give each other space without fuss.",
  clash: "Both of you can be detached about feelings. Aquarius can be stubborn on principle, and Libra can avoid conflict until it explodes."
},
"aquarius+pisces": {
  name: "The Visionary and the Dreamer",
  classic: "Air and water, fixed and mutable, neighbors on the wheel. Traditional astrology calls this kind but mismatched.",
  click: "You both care about the world and imagine a better one. Aquarius brings ideas and Pisces brings compassion.",
  clash: "Pisces wants emotional closeness and Aquarius can seem detached. Aquarius' logic can feel cold, and Pisces' moods can feel confusing."
},
"aquarius+sagittarius": {
  name: "The Free Spirits",
  classic: "Fire and air, mutable and fixed. Traditional astrology counts this as easy, independent and full of ideas.",
  click: "You both love freedom, big ideas and doing things your own way. You give each other space and stay great friends.",
  clash: "Neither of you loves emotional heavy-lifting, so feelings can go unsaid. Aquarius can be stubborn and Sagittarius can be restless."
},
"aquarius+scorpio": {
  name: "The Secret and the Signal",
  classic: "Water and air, both fixed. Traditional astrology calls this a square: fascination plus two very stubborn minds.",
  click: "You are both unconventional and not afraid of the unusual. Scorpio brings depth and Aquarius brings perspective, and you can be intrigued for years.",
  clash: "Scorpio wants emotional closeness and Aquarius wants independence and distance. Two fixed signs can turn disagreements into long silences."
},
"aquarius+taurus": {
  name: "The Tradition and the Experiment",
  classic: "Earth and air, both fixed. Traditional astrology calls this a square: very different values, and two very firm minds.",
  click: "Aquarius shows Taurus new ways to see things, and Taurus shows Aquarius the value of slowing down. When you respect each other, you learn a lot.",
  clash: "Taurus wants the familiar and Aquarius wants the new. Both are fixed, so differences in values can harden into standoffs, and Aquarius' distance can feel cold to Taurus."
},
"aquarius+virgo": {
  name: "The Lab Partners",
  classic: "Earth and air, mutable and fixed. Traditional astrology calls this an unusual, mind-first match.",
  click: "You both value logic and want to improve things, Virgo in the details and Aquarius in the big picture. You can be great problem-solving partners.",
  clash: "Virgo wants routine and Aquarius wants to break the rules. Aquarius can seem aloof and Virgo can seem picky, so emotional warmth may need work."
},
"aries+aries": {
  name: "Two Matches, One Box",
  classic: "Fire and fire, both cardinal. Traditional astrology calls this a hot, fast match: two people who love to start things, hate to wait, and never run short of energy.",
  click: "You move at the same speed, so nobody gets left behind or slowed down. Life together feels like a string of dares you both say yes to, and you forgive as fast as you fight.",
  clash: "Two people who both need to lead will eventually want to lead in opposite directions. Arguments flare in seconds, and neither of you is great at being the one who backs down first."
},
"aries+cancer": {
  name: "The Charge and the Shell",
  classic: "Fire and water, both cardinal. Traditional astrology calls this a square: two leaders, one ruled by action and the other by feeling.",
  click: "Aries is a fierce protector and Cancer is a devoted caretaker, so you can make each other feel very safe. Cancer softens Aries, and Aries gives Cancer courage.",
  clash: "Aries' bluntness can sting Cancer, and Cancer's moods can confuse Aries. Aries moves on fast while Cancer remembers, so small hurts can quietly stack up."
},
"aries+capricorn": {
  name: "The Rocket and the Ladder",
  classic: "Fire and earth, both cardinal. Traditional astrology calls this a challenging square: two ambitious signs with very different ideas about how to get ahead.",
  click: "You are both driven, and when you aim at the same goal you are hard to stop. Aries brings the launch and Capricorn brings the long game.",
  clash: "Aries wants to move now and Capricorn wants a five-year plan. Capricorn can seem cold to Aries, and Aries can seem reckless to Capricorn, and both like to be the boss."
},
"aries+gemini": {
  name: "Dare and Double Dare",
  classic: "Fire and air, cardinal and mutable. Traditional astrology rates this pairing highly: air feeds fire, and both signs love novelty, banter and a fast pace.",
  click: "You never run out of things to do or say. Gemini has the ideas, Aries has the nerve to try them, and the jokes keep coming the whole way through.",
  clash: "Neither of you loves the boring follow-through, so plans can pile up unfinished. Aries can get impatient with Gemini's changes of mind, and Gemini can tire of Aries turning everything into a contest."
},
"aries+leo": {
  name: "The Main Characters",
  classic: "Fire and fire, cardinal and fixed. Traditional astrology calls this one of the warmest matches in the zodiac: big hearts, big energy and lots of mutual admiration.",
  click: "You cheer each other on loudly and mean it. Life together is bright, playful and a little dramatic in the best way, and you both love a grand gesture.",
  clash: "Two people who like the spotlight need a plan for sharing it. Leo wants to be adored and Aries wants to win, so pride can turn a small spat into a standoff."
},
"aries+libra": {
  name: "Opposites Attract",
  classic: "Fire and air, both cardinal, and opposite each other on the wheel. Traditional astrology sees strong attraction here: what one has, the other wants.",
  click: "Aries brings directness and Libra brings grace, and together you are better at both. Libra softens Aries' edges, and Aries helps Libra finally make a decision.",
  clash: "Aries says the blunt thing and Libra smooths it over, until Libra gets tired of cleaning up. Libra's need to weigh every side can make Aries feel stalled."
},
"aries+pisces": {
  name: "The Knight and the Dreamer",
  classic: "Fire and water, cardinal and mutable, neighbors on the wheel. Traditional astrology calls this an unlikely but tender pairing.",
  click: "Aries feels protective of Pisces, and Pisces brings out a gentler, more romantic side of Aries. Pisces imagines it and Aries makes it happen.",
  clash: "Aries can steamroll Pisces without noticing, and Pisces may go quiet instead of saying so. Aries wants directness, while Pisces drifts and dodges when things get tense."
},
"aries+sagittarius": {
  name: "The Adventure Club",
  classic: "Fire and fire, cardinal and mutable. Traditional astrology loves this pairing: optimistic, adventurous and full of laughter.",
  click: "You share a hunger for new experiences and a low tolerance for boredom. Road trips, big ideas and spontaneous plans come easily, and you both keep it light.",
  clash: "Neither of you loves the quiet, practical side of life, so bills and chores can slide. Both are blunt, so honest can tip into hurtful when you're tired."
},
"aries+scorpio": {
  name: "Fire Meets Deep Water",
  classic: "Fire and water, cardinal and fixed, both traditionally ruled by Mars. Astrology calls this an intense, magnetic and sometimes combustible match.",
  click: "You are both brave and fiercely loyal, and you respect each other's strength. There is a lot of passion here, and neither of you is easily scared off.",
  clash: "Aries fights out loud and then forgets it, while Scorpio fights quietly and remembers forever. Power struggles are likely, and jealousy can sneak in on either side."
},
"aries+taurus": {
  name: "The Sprint and the Stroll",
  classic: "Fire and earth, cardinal and fixed. Traditional astrology sees a slow burn at best: Aries wants it now, Taurus wants it right, and both can be very stubborn about it.",
  click: "Aries brings the spark that gets Taurus off the couch, and Taurus brings the patience that helps Aries finish what they start. Together you can build something that is both exciting and solid.",
  clash: "Aries pushes, Taurus plants its feet, and the harder one pushes the deeper the other digs in. Taurus can feel rushed and Aries can feel stuck, and both will wait for the other to cave."
},
"aries+virgo": {
  name: "The Leap and the Checklist",
  classic: "Fire and earth, cardinal and mutable. Traditional astrology calls this an awkward fit: Aries acts on instinct, Virgo acts on analysis, and their rhythms rarely line up.",
  click: "Virgo catches the details Aries runs past, and Aries gets Virgo out of their head and into the moment. When you respect each other's strengths, you cover a lot of ground.",
  clash: "Aries can hear Virgo's helpful notes as criticism, and Virgo can see Aries' speed as carelessness. One wants to jump, the other wants to check first, and both feel unappreciated."
},
"cancer+cancer": {
  name: "The Nest",
  classic: "Water and water, both cardinal. Traditional astrology calls this deeply nurturing: two people who understand each other's need for safety and closeness.",
  click: "You both get what it means to need home, comfort and reassurance. You take care of each other without being asked, and the bond can feel like family.",
  clash: "Two sensitive people can feed each other's moods, and both can retreat into the shell instead of talking. Old hurts can be held onto by both of you."
},
"cancer+capricorn": {
  name: "The House and the Foundation",
  classic: "Water and earth, both cardinal, opposite each other on the wheel. Traditional astrology sees strong attraction and complementary roles.",
  click: "Capricorn provides structure and security, and Cancer provides warmth and care. Together you can build a stable home and a long-lasting partnership.",
  clash: "Capricorn can seem cold or work-focused to Cancer, and Cancer can seem too emotional to Capricorn. One leads with feeling, the other with duty."
},
"cancer+gemini": {
  name: "The Chat and the Cozy",
  classic: "Air and water, mutable and cardinal, neighbors on the wheel. Traditional astrology calls this a tender but tricky match: head meets heart.",
  click: "Gemini lifts Cancer's mood with humor and lightness, and Cancer shows Gemini what it feels like to be deeply cared for. You can each teach the other a new language.",
  clash: "Cancer wants emotional depth and reassurance, while Gemini wants to keep things light and moving. Gemini can seem flaky to Cancer, and Cancer can seem clingy to Gemini."
},
"cancer+leo": {
  name: "The Hearth and the Sun",
  classic: "Water and fire, cardinal and fixed, neighbors on the wheel. Traditional astrology calls this warm but tricky: both want love, in different ways.",
  click: "Cancer gives Leo devoted care and Leo gives Cancer warmth and protection. You both love loyalty and family, and you can make each other feel cherished.",
  clash: "Leo wants to be admired publicly and Cancer wants to be held privately. Leo's need for attention can hurt Cancer, and Cancer's moodiness can wound Leo's pride."
},
"cancer+libra": {
  name: "The Pillow and the Ballroom",
  classic: "Water and air, both cardinal. Traditional astrology calls this a square: both want harmony, but they seek it in different places.",
  click: "You both value a pretty, peaceful home and a loving partner. Libra brings charm and Cancer brings comfort, and together you can make life feel gentle.",
  clash: "Cancer wants emotional closeness, while Libra wants social balance and space to think. Libra's detachment can hurt Cancer, and Cancer's sensitivity can overwhelm Libra."
},
"cancer+pisces": {
  name: "Two Soft Hearts",
  classic: "Water and water, cardinal and mutable. Traditional astrology counts this as tender, intuitive and deeply caring.",
  click: "You understand each other without words, and you both lead with empathy. There is a lot of kindness, creativity and gentleness here.",
  clash: "You can both avoid conflict and soak up each other's moods. Practical life can slide, and nobody may want to be the one to say the hard thing."
},
"cancer+scorpio": {
  name: "Deep End",
  classic: "Water and water, cardinal and fixed. Traditional astrology counts this among the most emotionally bonded matches in the zodiac.",
  click: "You both feel deeply and value loyalty above everything. Scorpio protects Cancer and Cancer nurtures Scorpio, and the trust between you can run very deep.",
  clash: "Both of you can be guarded, moody and slow to forgive. Jealousy or silence can take over when either of you feels hurt."
},
"cancer+taurus": {
  name: "Home Sweet Home",
  classic: "Earth and water, fixed and cardinal. Traditional astrology counts this among the most nurturing matches: both signs want safety, comfort and family.",
  click: "You both love home, care and routines that feel like a hug. Taurus is steady for Cancer's moods, and Cancer gives Taurus all the warmth they could want.",
  clash: "Both of you can hold on too tightly, to each other, to the past and to old grudges. Cancer's moods can puzzle Taurus, and Taurus' stubbornness can hurt Cancer."
},
"cancer+virgo": {
  name: "Care, Quietly",
  classic: "Water and earth, cardinal and mutable. Traditional astrology counts this as a gentle and supportive match.",
  click: "You both show love by taking care of each other, in small and steady ways. Virgo keeps things running and Cancer keeps them warm.",
  clash: "Virgo's helpful critiques can feel personal to Cancer, and Cancer's moods can seem irrational to Virgo. Both can worry so much that worry takes over."
},
"capricorn+capricorn": {
  name: "The Five-Year Plan",
  classic: "Earth and earth, both cardinal. Traditional astrology calls this solid, serious and loyal.",
  click: "You both value hard work, responsibility and a secure future. You respect each other's ambition and build steadily together.",
  clash: "Work can take over everything, and neither of you may show softness easily. Both can be stubborn about doing things their own way."
},
"capricorn+gemini": {
  name: "The Plan and the Pivot",
  classic: "Air and earth, mutable and cardinal. Traditional astrology calls this an unusual fit: playfulness meets ambition.",
  click: "Gemini makes Capricorn laugh and loosen up, and Capricorn gives Gemini focus and a plan. You can each sharpen what the other is missing.",
  clash: "Capricorn can see Gemini as unreliable, and Gemini can find Capricorn too serious or rigid. One wants structure and the other wants options."
},
"capricorn+leo": {
  name: "The Crown and the Empire",
  classic: "Fire and earth, fixed and cardinal. Traditional astrology calls this an unlikely match, but both signs love status and achievement.",
  click: "You both want to build something impressive, and you respect each other's ambition. Leo brings charisma and Capricorn brings strategy.",
  clash: "Capricorn can seem cold or stingy with praise, and Leo can seem showy to Capricorn. Work and pride can crowd out warmth."
},
"capricorn+libra": {
  name: "The Boardroom and the Ballroom",
  classic: "Air and earth, both cardinal. Traditional astrology calls this a square: two leaders with different priorities.",
  click: "You both appreciate quality, tradition and a polished life. Capricorn brings stability and Libra brings grace, and you can look great as a team.",
  clash: "Capricorn can be all business, while Libra wants romance and balance. Libra can find Capricorn cold, and Capricorn can find Libra indecisive."
},
"capricorn+pisces": {
  name: "The Lighthouse and the Sea",
  classic: "Earth and water, cardinal and mutable. Traditional astrology counts this as gentle, supportive and complementary.",
  click: "Capricorn gives Pisces security and Pisces gives Capricorn tenderness and imagination. You can each give the other what they lack.",
  clash: "Capricorn can be too practical for dreamy Pisces, and Pisces can seem unreliable to Capricorn. Feelings and plans need meeting in the middle."
},
"capricorn+sagittarius": {
  name: "The Summit and the Sky",
  classic: "Fire and earth, mutable and cardinal, neighbors on the wheel. Traditional astrology calls this an unlikely match.",
  click: "Capricorn gives Sagittarius focus, and Sagittarius helps Capricorn relax and dream bigger. You can balance each other well.",
  clash: "Capricorn wants structure and Sagittarius wants freedom. Capricorn can seem rigid, and Sagittarius can seem irresponsible, to each other."
},
"capricorn+scorpio": {
  name: "The Power Couple",
  classic: "Water and earth, fixed and cardinal. Traditional astrology counts this among the strongest and most loyal matches.",
  click: "You are both ambitious, private and serious about commitment. You build trust slowly and keep it, and together you can achieve a lot.",
  clash: "Both of you can be guarded and controlling. Emotions can get locked away, and power struggles can quietly grow."
},
"capricorn+taurus": {
  name: "The Long Game",
  classic: "Earth and earth, fixed and cardinal. Traditional astrology counts this among the most solid matches: loyal, practical and built to last.",
  click: "You both value hard work, security and keeping your word. You share goals and plan a future together without drama, and you trust each other with the big stuff.",
  clash: "Work can crowd out play, and both of you can bottle up feelings instead of saying them. When you disagree, neither of you rushes to give in."
},
"capricorn+virgo": {
  name: "The Well-Run Life",
  classic: "Earth and earth, mutable and cardinal. Traditional astrology counts this among the most reliable pairings in the zodiac.",
  click: "You both value hard work, responsibility and doing things right. You make a strong team and quietly support each other's goals.",
  clash: "Both of you can put work before fun and feelings. Criticism and pessimism can creep in when stress is high."
},
"gemini+gemini": {
  name: "The Group Chat",
  classic: "Air and air, both mutable. Traditional astrology calls this a lively, chatty match: two curious minds that never run out of things to say.",
  click: "You keep each other endlessly entertained, with inside jokes, new ideas and conversations that run until 3am. Nobody gets bored, and nobody feels pinned down.",
  clash: "With two people changing their minds, plans can dissolve and decisions never get made. You can talk about everything except the feelings that actually need saying."
},
"gemini+leo": {
  name: "The Party Starters",
  classic: "Air and fire, mutable and fixed. Traditional astrology calls this fun and flirty: air fans fire, and both signs love play and attention.",
  click: "Gemini's wit and Leo's warmth make you a great pair at any gathering. Gemini adores Leo's confidence, and Leo loves an audience who is this quick and this funny.",
  clash: "Leo wants loyalty and focused admiration, and Gemini's attention can wander. Gemini's teasing can sting Leo's pride, and Leo's drama can wear on Gemini."
},
"gemini+libra": {
  name: "The Social Butterflies",
  classic: "Air and air, mutable and cardinal. Traditional astrology counts this among the easiest pairings: shared curiosity, charm and conversation.",
  click: "You enjoy the same things: people, ideas, culture and long talks. Being together feels light, fun and easy, and you rarely run out of plans.",
  clash: "Neither of you loves conflict or hard decisions, so problems can get talked around rather than solved. Life can stay so light that real depth gets skipped."
},
"gemini+pisces": {
  name: "The Storytellers",
  classic: "Air and water, both mutable. Traditional astrology calls this dreamy but unstable: lots of imagination, little ground.",
  click: "You both have rich imaginations and can spin stories and daydreams together. Gemini brings words and Pisces brings feeling, and there is a lot of creativity here.",
  clash: "Neither of you loves to anchor plans, so things can drift. Gemini's logic can bruise sensitive Pisces, and Pisces' moods can confuse Gemini."
},
"gemini+sagittarius": {
  name: "The Opposite Explorers",
  classic: "Air and fire, both mutable, opposite each other on the wheel. Traditional astrology sees great chemistry and a shared love of freedom.",
  click: "You are both curious, funny and always up for something new. Gemini loves the details and Sagittarius loves the big picture, so together you see everything.",
  clash: "Both of you avoid being tied down, so commitment and follow-through can drift. Sagittarius' bluntness and Gemini's sarcasm can sometimes collide."
},
"gemini+scorpio": {
  name: "The Riddle and the Secret",
  classic: "Air and water, mutable and fixed. Traditional astrology calls this a hard but fascinating match: curiosity meets intensity.",
  click: "Scorpio is a mystery Gemini wants to solve, and Gemini's playful mind delights Scorpio. You can have fascinating, deep conversations when trust is there.",
  clash: "Scorpio wants total loyalty and emotional depth, and Gemini's flitting can look like a red flag. Gemini can feel smothered by Scorpio's intensity."
},
"gemini+taurus": {
  name: "The Anchor and the Kite",
  classic: "Earth and air, fixed and mutable, neighbors on the wheel. Traditional astrology calls this an odd couple: Taurus wants steady, Gemini wants variety.",
  click: "Gemini keeps Taurus curious and laughing, and Taurus gives Gemini a calm place to land. Each one gives the other something they rarely give themselves.",
  clash: "Taurus can find Gemini scattered and hard to pin down, and Gemini can find Taurus slow and set in their ways. Plans and moods change faster than Taurus likes."
},
"gemini+virgo": {
  name: "The Thinkers",
  classic: "Air and earth, both mutable, both ruled by Mercury. Traditional astrology sees a strong mental bond but different ways of using it.",
  click: "You both love to think, talk and analyze, and you can solve problems together for hours. There is a lot of respect for each other's minds.",
  clash: "Gemini likes to brainstorm and Virgo likes to fix, so Virgo can feel scattered by Gemini and Gemini can feel critiqued by Virgo. Both can overthink instead of feeling."
},
"leo+leo": {
  name: "Two Crowns",
  classic: "Fire and fire, both fixed. Traditional astrology calls this a dazzling, generous match with a pride problem.",
  click: "You both love big, play big and show up for each other loudly. Life together is warm, glamorous and full of celebration.",
  clash: "Two people who need the spotlight can end up competing for it. When pride is hurt, neither of you wants to be the first to apologize."
},
"leo+libra": {
  name: "The Golden Couple",
  classic: "Fire and air, fixed and cardinal. Traditional astrology counts this as charming, romantic and very social.",
  click: "You both love beauty, romance and a great night out. Libra adores Leo's warmth, and Leo loves Libra's grace, and people love being around you.",
  clash: "Leo can want all of Libra's attention, while Libra wants to please everyone. Libra's indecision can frustrate Leo, and Leo's ego can tire Libra."
},
"leo+pisces": {
  name: "The Stage and the Dream",
  classic: "Fire and water, fixed and mutable. Traditional astrology calls this a romantic but mismatched pairing.",
  click: "You both love romance, creativity and a little magic. Leo protects Pisces, and Pisces adores Leo, and you can create something beautiful together.",
  clash: "Leo's need for attention can overwhelm sensitive Pisces, and Pisces' vagueness can frustrate Leo. One wants the stage, the other wants a quiet corner."
},
"leo+sagittarius": {
  name: "The Grand Tour",
  classic: "Fire and fire, fixed and mutable. Traditional astrology loves this pairing: warm, playful and adventurous.",
  click: "You both love fun, laughter and living big. Sagittarius brings adventure and Leo brings heart, and you hype each other up constantly.",
  clash: "Sagittarius' bluntness can bruise Leo's pride, and Leo's need for attention can feel heavy to free-roaming Sagittarius."
},
"leo+scorpio": {
  name: "The Spotlight and the Shadow",
  classic: "Fire and water, both fixed. Traditional astrology calls this a square: powerful attraction and powerful wills.",
  click: "You are both loyal, passionate and all in when you commit. There is serious chemistry and mutual respect for each other's strength.",
  clash: "Leo wants openness and attention, and Scorpio values privacy and control. Two fixed signs can turn arguments into long standoffs, and jealousy can flare."
},
"leo+taurus": {
  name: "The Velvet Throne",
  classic: "Earth and fire, both fixed. Traditional astrology calls this a square: strong attraction, strong wills and plenty of friction.",
  click: "You both love luxury, loyalty and the finer things. Leo brings warmth and sparkle and Taurus brings comfort and devotion, and the affection runs deep.",
  clash: "Two fixed signs means neither wants to give an inch. Leo wants applause and Taurus wants peace and quiet, and money or pride can become a standoff."
},
"leo+virgo": {
  name: "The Show and the Stagehand",
  classic: "Fire and earth, fixed and mutable, neighbors on the wheel. Traditional astrology calls this an unlikely but workable match.",
  click: "Virgo quietly makes Leo's big plans actually happen, and Leo helps Virgo feel seen and celebrated. You can make a great team behind and in front of the curtain.",
  clash: "Leo wants praise and Virgo tends to give notes. Virgo can find Leo dramatic, and Leo can find Virgo picky or too reserved."
},
"libra+libra": {
  name: "The Mirror Ball",
  classic: "Air and air, both cardinal. Traditional astrology calls this harmonious, romantic and very pleasant.",
  click: "You both love beauty, fairness and a peaceful home, and you treat each other with real courtesy. Life together feels balanced and lovely.",
  clash: "Two people who avoid conflict can let problems pile up. Decisions can take forever, and both of you may hide what you really want to keep the peace."
},
"libra+pisces": {
  name: "The Romantics",
  classic: "Air and water, cardinal and mutable. Traditional astrology calls this sweet and idealistic but a little ungrounded.",
  click: "You both love romance, beauty and kindness. There is a lot of gentleness and imagination here, and you treat each other tenderly.",
  clash: "Neither of you loves to make firm decisions or face conflict, so things can drift. Libra's logic and Pisces' feelings can sometimes miss each other."
},
"libra+sagittarius": {
  name: "The Social Adventurers",
  classic: "Air and fire, cardinal and mutable. Traditional astrology counts this as fun, friendly and easygoing.",
  click: "You both love people, culture and new experiences. Libra brings charm and Sagittarius brings humor, and your social life is never dull.",
  clash: "Sagittarius' bluntness can upset Libra's sense of harmony, and Libra's indecision can bore Sagittarius. Neither may want to handle the hard conversations."
},
"libra+scorpio": {
  name: "The Velvet and the Blade",
  classic: "Air and water, cardinal and fixed, neighbors on the wheel. Traditional astrology calls this an intriguing but intense match.",
  click: "Libra's charm draws Scorpio in, and Scorpio's depth fascinates Libra. There is a lot of attraction and a lot to learn from each other.",
  clash: "Scorpio wants intensity and total honesty, while Libra wants harmony and lightness. Libra's flirty social side can trigger Scorpio's jealousy."
},
"libra+taurus": {
  name: "The Beauty Lovers",
  classic: "Earth and air, both ruled by Venus, fixed and cardinal. Traditional astrology sees shared taste but different needs.",
  click: "You both love beauty, pleasure and a good life, so dates, decor and dinners come easily. There is real sweetness and charm in how you treat each other.",
  clash: "Libra needs social time and conversation, while Taurus wants home and routine. Libra's indecision tries Taurus' patience, and Taurus' stubbornness frustrates Libra."
},
"libra+virgo": {
  name: "Order and Grace",
  classic: "Earth and air, mutable and cardinal, neighbors on the wheel. Traditional astrology sees a refined but cautious match.",
  click: "You both care about doing things well and treating others kindly. Virgo brings practicality and Libra brings charm, and together life looks lovely and works.",
  clash: "Virgo's honesty can feel harsh to peace-loving Libra, and Libra's indecision can frustrate Virgo. Both can avoid emotional conversations in different ways."
},
"pisces+pisces": {
  name: "The Daydream",
  classic: "Water and water, both mutable. Traditional astrology calls this tender, intuitive and dreamy.",
  click: "You understand each other's feelings without saying a word. There is endless empathy, imagination and gentleness between you.",
  clash: "Two dreamers can lose track of practical life, and both can avoid hard conversations. Moods can drift between you without anyone grounding them."
},
"pisces+sagittarius": {
  name: "The Seekers",
  classic: "Fire and water, both mutable. Traditional astrology calls this a square: idealistic, kind, and often confused about where it is going.",
  click: "You both love meaning, imagination and believing in something bigger. Sagittarius brings optimism and Pisces brings compassion.",
  clash: "Sagittarius' bluntness can wound sensitive Pisces, and Pisces' moods can puzzle Sagittarius. Neither may want to make the practical plans."
},
"pisces+scorpio": {
  name: "The Undertow",
  classic: "Water and water, fixed and mutable. Traditional astrology counts this as soulful, intuitive and deeply romantic.",
  click: "You understand each other on a level that needs no words. Scorpio protects Pisces, and Pisces brings out Scorpio's tenderness.",
  clash: "Scorpio's intensity can overwhelm Pisces, and Pisces' evasiveness can trigger Scorpio's suspicion. Both can sink into moods together."
},
"pisces+taurus": {
  name: "The Garden and the Rain",
  classic: "Earth and water, fixed and mutable. Traditional astrology calls this gentle and romantic: comfort meets imagination.",
  click: "Taurus gives dreamy Pisces something solid to lean on, and Pisces softens Taurus with tenderness and creativity. You share a love of art, comfort and quiet affection.",
  clash: "Taurus can grow frustrated with Pisces' vagueness, and Pisces can feel Taurus is too literal or too fixed. Avoiding conflict can let small problems grow."
},
"pisces+virgo": {
  name: "The Healer and the Helper",
  classic: "Earth and water, both mutable, opposite each other on the wheel. Traditional astrology sees a gentle, complementary pull.",
  click: "You both care deeply about others and want to help. Virgo grounds Pisces, and Pisces softens Virgo, and together there is real tenderness.",
  clash: "Virgo's practicality can clash with Pisces' dreaminess. Virgo can criticize and Pisces can retreat, and both can end up feeling misunderstood."
},
"sagittarius+sagittarius": {
  name: "The Road Trip",
  classic: "Fire and fire, both mutable. Traditional astrology calls this adventurous, funny and free.",
  click: "You both love travel, ideas and freedom, and you never hold each other back. Life feels like an endless adventure with your best friend.",
  clash: "Two people avoiding commitment and routine can leave important things undone. Bluntness on both sides can turn honest into hurtful."
},
"sagittarius+scorpio": {
  name: "The Deep Dive and the Wide Open",
  classic: "Water and fire, fixed and mutable, neighbors on the wheel. Traditional astrology calls this a challenging but fascinating match.",
  click: "Scorpio gives Sagittarius depth, and Sagittarius gives Scorpio lightness and laughter. You both love the truth and the big questions.",
  clash: "Scorpio wants loyalty and closeness, and Sagittarius wants freedom. Sagittarius' bluntness can hurt Scorpio, and Scorpio's intensity can feel like a trap."
},
"sagittarius+taurus": {
  name: "The Homebody and the Wanderer",
  classic: "Earth and fire, fixed and mutable. Traditional astrology calls this a tricky pairing: one wants roots and the other wants wings.",
  click: "Sagittarius brings adventure and laughter, and Taurus brings comfort and good food to come home to. You can both enjoy life's pleasures in your own ways.",
  clash: "Taurus wants routine and predictability, while Sagittarius gets restless at the very thought. Sagittarius' bluntness can bruise Taurus, and Taurus can feel like a fence to Sagittarius."
},
"sagittarius+virgo": {
  name: "The Map and the Horizon",
  classic: "Earth and fire, both mutable. Traditional astrology calls this a square: very different ideas about how to live.",
  click: "Sagittarius brings adventure and optimism, and Virgo brings care and planning. Each can help the other grow when you respect the difference.",
  clash: "Virgo wants details and order, and Sagittarius wants freedom and the big picture. Sagittarius' carelessness can stress Virgo, and Virgo's corrections can feel fussy."
},
"scorpio+scorpio": {
  name: "The Vault",
  classic: "Water and water, both fixed. Traditional astrology calls this the most intense match in the zodiac: total loyalty, total passion.",
  click: "You understand each other's depth like no one else can. Trust, once built, is unbreakable, and you protect each other fiercely.",
  clash: "Two people who keep secrets and hold grudges can get locked in power struggles. Jealousy and silence can be hard to break."
},
"scorpio+taurus": {
  name: "The Magnetic Opposites",
  classic: "Earth and water, both fixed, opposite each other on the wheel. Traditional astrology calls this deeply magnetic and deeply stubborn.",
  click: "You are both fiercely loyal, sensual and in it for the long haul. When you commit, you commit completely, and the bond can feel unbreakable.",
  clash: "Two fixed signs dig in hard, and Scorpio's intensity can clash with Taurus' calm. Possessiveness and grudges can creep in on both sides."
},
"scorpio+virgo": {
  name: "The Detective and the Mystery",
  classic: "Earth and water, mutable and fixed. Traditional astrology counts this as a loyal, perceptive and quietly intense match.",
  click: "You both notice everything and value loyalty. Virgo brings steadiness and Scorpio brings depth, and you trust each other with the real stuff.",
  clash: "Both of you can be critical or suspicious when stressed. Scorpio's intensity can rattle Virgo, and Virgo's analysis can feel cold to Scorpio."
},
"taurus+taurus": {
  name: "The Slow Cook",
  classic: "Earth and earth, both fixed. Traditional astrology calls this steady and sensual: two people who love comfort, loyalty and the good things in life.",
  click: "You both value stability, good food and a cozy home, and you build it together without fuss. Trust comes slowly but stays for good.",
  clash: "Two fixed signs means two people who do not budge. Ruts are a real risk, and when you disagree you can both wait it out for a very long time."
},
"taurus+virgo": {
  name: "Built to Last",
  classic: "Earth and earth, fixed and mutable. Traditional astrology sees this as easy and practical: shared values, shared routines and real trust.",
  click: "You both like things done properly and you notice when the other makes an effort. Life together runs smoothly, with good habits and quiet devotion.",
  clash: "Virgo can nitpick and Taurus can stonewall, so a small fix can become a silent stalemate. You can also get so practical that romance falls off the list."
},
"virgo+virgo": {
  name: "The Spreadsheet Sweethearts",
  classic: "Earth and earth, both mutable. Traditional astrology calls this practical, loyal and deeply devoted.",
  click: "You understand each other's standards and routines, and you show love in thoughtful, useful ways. Life together runs like a well-kept system.",
  clash: "Two perfectionists can turn their critiques on each other. Worry can double up, and it can be hard for either of you to fully relax."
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
},
"adhd+neurotypical": {
  name: "The Spark and the Steady Clock",
  share: "The neurotypical partner often brings a natural sense of time and follow-through, and the ADHD partner brings energy, ideas and spontaneity. Friction shows up when forgetfulness or lateness gets read as not caring. It isn't. Naming how ADHD works out loud turns a lot of hurt feelings into shared problem-solving.",
  tips: {adhd: "Tell them what helps you remember, so they're not guessing.", neurotypical: "Treat a missed detail as a brain thing, not a heart thing."}
},
"audhd+neurotypical": {
  name: "Building Your Own Language",
  share: "The AuDHD partner lives with a constant pull between craving new things and needing the same things, and from the outside that can be hard to see. Moments that seem small, like a changed plan or a loud restaurant, can cost the AuDHD partner a lot. When the neurotypical partner asks instead of assuming, and the AuDHD partner explains what's happening inside, you build a language that's just yours.",
  tips: {audhd: "Once you've recovered, tell them what a hard moment felt like from the inside.", neurotypical: "When plans change, ask what would make it easier instead of assuming it's fine."}
},
"autism+neurotypical": {
  name: "Say What You Mean",
  share: "The autistic partner values directness, routine and honesty, while the neurotypical partner may communicate through hints, tone and small talk. Neither way is wrong, but they can miss each other completely. Agree that clear words win: say the actual thing, and trust that it was meant kindly.",
  tips: {autism: "Let them know you'd rather be told directly than hinted at.", neurotypical: "Say the actual request instead of hinting at it."}
},
"neurotypical+neurotypical": {
  name: "The Control Group",
  share: "Two neurotypical partners on a neurodivergent site? Welcome. You probably share similar rhythms around time, plans and social energy, so your sign pairing is doing most of the work here.",
  tips: {both: "Ask each other what drains you and what recharges you. The answers may surprise you."}
}
};
