/* Chart reading passages, assembled on the visitor's device by assets/big3.js.
   Each entry has one version per spice level (adhd, aut, aud). No em dashes.
   Labels say Autism; sentences may say autistic. Never diagnose, never ask anyone to disclose. */
const READING = {
 element: {
  fire: {
   adhd: "That's spark, courage and a need for momentum. Your brain lights up when there's something to chase, and your energy can warm a whole room.",
   aut: "That's conviction, honesty and inner fire. You burn steady once you care about something, and your passion for what matters runs deep.",
   aud: "That's warmth, momentum and a need for meaning, with both sides of your brain wanting a horizon to aim at."},
  earth: {
   adhd: "That's a love of real, touchable things. Your busy mind does its best work when it can build, make or hold something that lasts.",
   aut: "That's steadiness, practicality and a deep sense of what's real. Routine and the physical world are where you feel most at home.",
   aud: "That's a need for solid ground under a busy mind. When your hands are working on something real, both sides of you settle."},
  air: {
   adhd: "That's ideas, conversation and connection. Your mind moves fast between people and possibilities, and you light up when you get to share it.",
   aut: "That's logic, language and a love of how things work. You think in clear patterns, and ideas are your favorite place to be.",
   aud: "That's a mind that needs new ideas and room to think them through. Conversation energizes you, and quiet helps you make sense of it all."},
  water: {
   adhd: "That's deep feeling that arrives fast. You sense moods before anyone names them, and your empathy runs at full volume.",
   aut: "That's a rich, quiet emotional depth. You feel more than you show, and the people close to you know how deep it goes.",
   aud: "That's feelings that move like tides, sometimes spilling over, sometimes pulled inward. Your sensitivity is a source of real insight."},
  balanced: {
   adhd: "Your chart spreads across the elements, so you can switch modes fast: spark, steadiness, ideas and feeling are all within reach.",
   aut: "Your chart spreads across the elements, giving you a wide, balanced toolkit to draw on, depending on what the moment needs.",
   aud: "Your chart spreads across the elements, which suits a brain that holds more than one way of being at the same time."}
 },
 mode: {
  cardinal: {
   adhd: "you're a natural starter: you begin things with energy, and new beginnings refuel you.",
   aut: "you like to set the direction: once you've decided how something should go, you lead it there.",
   aud: "you love to launch things, especially when you've planned the landing."},
  fixed: {
   adhd: "once something truly grabs you, you hold on to it with surprising staying power.",
   aut: "you're steady and loyal by nature, and consistency is one of your quiet strengths.",
   aud: "you crave stability even while part of you itches for change, and you're learning to give both a home."},
  mutable: {
   adhd: "you're built to adapt: change keeps you interested, and you can pivot faster than anyone.",
   aut: "you adapt through understanding: once you know why something is changing, you adjust with real skill.",
   aud: "you're built to adjust on the fly, as long as you have a soft place to land."}
 },
 gather: {
  adhd: "This is where you light up first.",
  aut: "This is where you go deepest.",
  aud: "This is where both sides of you meet."},
 spread: {
  adhd: "Your planets spread out across your chart, so you've got lots of rooms to play in.",
  aut: "Your planets spread out across your chart, so your strengths show up in many areas of life.",
  aud: "Your planets spread out across your chart, giving each side of you plenty of places to thrive."},
 close: {
  adhd: "Every spark in this chart is yours to follow. Wired this way, written in the stars.",
  aut: "Every detail in this chart fits exactly where it is, and so do you. Wired this way, written in the stars.",
  aud: "Both sides of you belong here. Wired this way, written in the stars."}
};
