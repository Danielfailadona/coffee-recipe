export const DEFAULT_RECIPES = [
  {
    id: 1,
    name: "Venetian Affogato",
    category: "Espresso",
    description:
      "A study in contrasts — a solo ristretto poured over a scoop of aged vanilla bean gelato, finished with a sliver of dark chocolate.",
    time: "3 min",
    serves: "1 glass",
    difficulty: "Beginner",
    ingredients: [
      "30ml ristretto shot",
      "1 scoop vanilla bean gelato",
      "5g dark chocolate (70%), shaved",
      "Optional: pinch of sea salt",
    ],
    steps: [
      "Chill your serving glass for 5 minutes",
      "Scoop gelato into the glass",
      "Pull a fresh ristretto shot",
      "Pour shot directly over gelato tableside",
      "Finish with chocolate shavings and serve immediately",
    ],
  },
  {
    id: 2,
    name: "Kyoto Cold Brew",
    category: "Cold Brew",
    description:
      "Slow-drip cold water over medium-coarse grounds for 12 hours yields a crystal-clear concentrate with notes of stone fruit and dark honey.",
    time: "12 hr",
    serves: "4 cups",
    difficulty: "Intermediate",
    ingredients: [
      "80g single-origin medium roast, coarse ground",
      "1L filtered cold water",
      "Ice, to serve",
      "Optional: 10ml yuzu syrup per glass",
    ],
    steps: [
      "Grind coffee to a coarse, even grind",
      "Place grounds in a cold brew vessel or jar",
      "Pour cold filtered water over grounds",
      "Cover and refrigerate for 12–14 hours",
      "Strain twice through a fine mesh filter",
      "Serve over ice with optional yuzu syrup",
    ],
  },
  {
    id: 3,
    name: "Saffron Cortado",
    category: "Specialty",
    description:
      "Warm steamed milk infused with a thread of saffron, balanced against a bright double espresso. Gilded, aromatic, unforgettable.",
    time: "8 min",
    serves: "1 cup",
    difficulty: "Advanced",
    ingredients: [
      "40ml double espresso",
      "80ml whole milk",
      "3 saffron threads",
      "5ml honey",
    ],
    steps: [
      "Steep saffron threads in 1 tbsp warm water for 3 minutes",
      "Combine milk with saffron water and honey in steaming pitcher",
      "Steam milk to 62°C, preserving the saffron colour",
      "Pull a fresh double espresso into a cortado glass",
      "Gently pour steamed saffron milk over the espresso",
      "Serve immediately — the layers will settle beautifully",
    ],
  },
];

export const CATEGORIES = [
  "Espresso",
  "Filter",
  "Cold Brew",
  "Latte",
  "Specialty",
  "Seasonal",
];
export const DIFFICULTIES = ["Beginner", "Intermediate", "Advanced"];

export interface Recipe {
  id: number;
  name: string;
  category: string;
  description: string;
  time: string;
  serves: string;
  difficulty: string;
  ingredients: string[];
  steps: string[];
}
