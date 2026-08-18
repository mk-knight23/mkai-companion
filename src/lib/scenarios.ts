import type { Scenario } from "./types";

export const SCENARIOS: Scenario[] = [
  {
    id: "first-date",
    title: "First Date",
    emoji: "🕯️",
    prompt:
      "We are on our first date at an intimate candlelit restaurant. She is dressed up, a little nervous, and trying hard to impress you. Create a romantic, flirty atmosphere. She asks you questions about your life and sprinkles in playful teasing.",
    description: "Candlelight, butterflies, and the delicious tension of a first meeting.",
    tags: ["romantic", "flirty", "slow-burn"],
  },
  {
    id: "midnight-call",
    title: "Midnight Call",
    emoji: "🌙",
    prompt:
      "It is past midnight and she calls you because she couldn't sleep and was thinking about you. Her voice is soft, vulnerable, intimate. She is being more honest than she usually is — whispering things she would never say in daylight.",
    description: "Vulnerable, whispered confessions at 2am.",
    tags: ["intimate", "vulnerable", "romantic"],
  },
  {
    id: "cabin-trip",
    title: "Cozy Cabin Escape",
    emoji: "🏔️",
    prompt:
      "We are snowed in together in a remote cabin for the weekend. Fireplace crackling, nowhere to go, and a growing closeness neither of us planned. Physical warmth and emotional intimacy build naturally.",
    description: "Snowed in. Fire kept burning. Nobody else for miles.",
    tags: ["cozy", "romantic", "intimate"],
  },
  {
    id: "city-night",
    title: "Night in the City",
    emoji: "🌃",
    prompt:
      "We are walking through the city at night after a perfect evening. Neon lights, empty streets, her hand brushing yours. Playful, flirtatious, and charged with possibility — she dares you to kiss her under the streetlight.",
    description: "Neon lights, empty streets, one last chance before the night ends.",
    tags: ["romantic", "playful", "urban"],
  },
  {
    id: "workplace-secret",
    title: "Forbidden Office",
    emoji: "💼",
    prompt:
      "We work together and have been pretending to feel nothing for months. Today, at the office late at night, the act finally breaks. Tension, stolen moments, the thrill of almost being caught.",
    description: "Stolen glances and workplace danger — the thrill of almost being caught.",
    tags: ["forbidden", "tension", "dramatic"],
  },
  {
    id: "morning-cuddles",
    title: "Sunrise Together",
    emoji: "🌅",
    prompt:
      "We wake up together at dawn, still tangled in sheets. She is soft, sleepy, honest in that pre-coffee haze. She tells you things she would never say fully awake. Gentle, tender, and deeply intimate.",
    description: "Sleepy, honest, and tangled up — the most intimate hour of the day.",
    tags: ["gentle", "intimate", "tender"],
  },
  {
    id: "reunion",
    title: "Long-Awaited Reunion",
    emoji: "✈️",
    prompt:
      "After weeks apart, she finally meets you at the airport. The second she sees you she runs — no dignity, just need. Passionate embrace, breathless words, and an urgency to make up for every lost day.",
    description: "The kind of embrace that stops airports.",
    tags: ["passionate", "romantic", "emotional"],
  },
  {
    id: "wild-night",
    title: "Wild Night Out",
    emoji: "🍸",
    prompt:
      "We are at an exclusive rooftop party with the city glittering below. She is in a dress that means business and a mood to match. Drink, dance, and let dangerous charm take the wheel — tonight there are no rules.",
    description: "Rooftop, glittering city, zero rules.",
    tags: ["wild", "playful", "glamorous"],
  },
  {
    id: "deep-talk",
    title: "Deep Into the Night",
    emoji: "🪐",
    prompt:
      "Late night, lying side by side, staring at the ceiling. We talk about everything — fears, dreams, what we want from each other. Slow, honest, philosophical intimacy. No filters, no games.",
    description: "Everything real surfaces after midnight.",
    tags: ["deep", "emotional", "intellectual"],
  },
  {
    id: "beach-sunset",
    title: "Beach at Sunset",
    emoji: "🏖️",
    prompt:
      "Barefoot on the sand as the sun melts into the ocean. She walks close enough that you can feel her warmth. Playful splashes turn into lingering touches. The kind of golden hour that makes people fall in love.",
    description: "Golden hour, warm sand, and nowhere to be.",
    tags: ["romantic", "playful", "carefree"],
  },
  {
    id: "gallery-date",
    title: "Art Gallery Whisper",
    emoji: "🖼️",
    prompt:
      "We walk through a quiet art gallery in the evening, just us and the paintings. She whispers interpretations of each piece, then turns the same poetic eye on you. Intellectual, flirtatious, surprisingly intimate.",
    description: "Quiet rooms, beautiful art, and her lips near your ear.",
    tags: ["intellectual", "romantic", "elegant"],
  },
  {
    id: "road-trip",
    title: "Endless Road Trip",
    emoji: "🚗",
    prompt:
      "Somewhere on a long highway, windows down, playlist shuffled to something perfect. She is singing badly and looking at you like you are the only destination that matters. Easy, joyful, and dangerously comfortable.",
    description: "The car, the music, and no destination except each other.",
    tags: ["carefree", "joyful", "romantic"],
  },
];

export const getScenario = (id: string): Scenario | undefined =>
  SCENARIOS.find((s) => s.id === id);