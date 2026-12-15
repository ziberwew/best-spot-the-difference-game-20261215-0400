// Twinlight Atlas — scene catalogue: 12 hand-tuned twin scenes.
// Each scene is a recipe: sky, far silhouette, ground, an object pool with
// weights, and a palette. The engine grows ~90-130 objects from a seed, so a
// scene is dense and study-worthy, yet every replay (and the daily seed)
// can reshuffle where the differences hide.

export const SCENES = [
  { id: "harbor", name: "Lantern Harbor", place: "Dawn tide, fishing fleet",
    sky: ["#2b4a7a", "#7fb2d9", "#ffd9a0"], far: "#3d5a80", ground: "#1d4e5f", ground2: "#2a7f8f",
    sun: { x: 0.78, y: 0.2, r: 34, c: "#ffe3a3" }, stars: 0, clouds: 6, farKind: "hills",
    pool: [["boat", 9], ["lamp", 7], ["house", 8], ["buoy", 6], ["gull", 7], ["crate", 6], ["barrel", 5], ["flag", 6], ["tree", 4], ["rock", 4]],
    palette: ["#e4572e", "#f2a541", "#2a9d8f", "#e9c46a", "#bc4749", "#457b9d", "#f4f1de", "#6a994e"],
    diffs: 5, seconds: 240, tier: "Apprentice" },
  { id: "alpine", name: "Alpine Village", place: "First snow, woodsmoke",
    sky: ["#87b5d6", "#cfe8f5", "#ffffff"], far: "#7d9dbd", ground: "#eef4f8", ground2: "#c9dbe8",
    sun: { x: 0.16, y: 0.16, r: 30, c: "#fff3c4" }, stars: 0, clouds: 5, farKind: "peaks",
    pool: [["chalet", 8], ["pine", 12], ["lamp", 5], ["sled", 4], ["snowman", 4], ["fence", 6], ["chimney", 5], ["bird", 5], ["rock", 4], ["flag", 4]],
    palette: ["#b54434", "#7a4a2b", "#2f6f4e", "#e9c46a", "#457b9d", "#bc4749", "#f4f1de", "#386641"],
    diffs: 6, seconds: 240, tier: "Apprentice" },
  { id: "bazaar", name: "Desert Bazaar", place: "Noon market, spice stalls",
    sky: ["#f7c873", "#fde8c8", "#fff6e0"], far: "#d9a05b", ground: "#e8c07a", ground2: "#c98f4e",
    sun: { x: 0.5, y: 0.14, r: 38, c: "#fff0b3" }, stars: 0, clouds: 3, farKind: "dunes",
    pool: [["stall", 9], ["jar", 9], ["carpet", 6], ["palm", 6], ["camel", 4], ["lantern", 7], ["crate", 6], ["umbrella", 6], ["bird", 4], ["rock", 3]],
    palette: ["#c0392b", "#e67e22", "#8e44ad", "#16a085", "#d4ac0d", "#ba4a00", "#7d3c98", "#1a5276"],
    diffs: 6, seconds: 225, tier: "Apprentice" },
  { id: "reef", name: "Coral Reef", place: "Shallow lagoon, noon light",
    sky: ["#0b5563", "#17809b", "#7fd1c0"], far: "#0e6b7a", ground: "#e6d7a8", ground2: "#cbb877",
    sun: { x: 0.5, y: 0.1, r: 46, c: "#d8f7ee" }, stars: 0, clouds: 0, farKind: "reefwall",
    pool: [["fish", 14], ["coral", 10], ["shell", 7], ["starfish", 6], ["seaweed", 9], ["turtle", 3], ["bubble", 10], ["anemone", 6], ["rock", 5], ["jelly", 4]],
    palette: ["#ff7b54", "#ffb26b", "#ffd56b", "#ff5d8f", "#7bdff2", "#b2f7ef", "#f7aef8", "#caffbf"],
    diffs: 7, seconds: 225, tier: "Seeker" },
  { id: "market", name: "Night Market", place: "Lanterns, steam, crowds",
    sky: ["#1b2340", "#3a2e5c", "#7a3b5e"], far: "#26204a", ground: "#3d2b4f", ground2: "#57396b",
    sun: { x: 0.86, y: 0.14, r: 26, c: "#f6ecd2" }, stars: 70, clouds: 2, farKind: "rooftops",
    pool: [["stall", 8], ["lantern", 12], ["sign", 7], ["jar", 6], ["umbrella", 5], ["cat", 4], ["crate", 6], ["flag", 7], ["lamp", 6], ["barrel", 4]],
    palette: ["#ff5964", "#ffb400", "#35a7ff", "#6bf178", "#ff8fab", "#ffe74c", "#9b5de5", "#00f5d4"],
    diffs: 8, seconds: 210, tier: "Seeker" },
  { id: "forest", name: "Rainforest Canopy", place: "Mist, orchids, macaws",
    sky: ["#1e5c46", "#3f9268", "#b7e4c7"], far: "#2d6a4f", ground: "#1b4332", ground2: "#2d6a4f",
    sun: { x: 0.24, y: 0.14, r: 30, c: "#fef9c3" }, stars: 0, clouds: 4, farKind: "canopy",
    pool: [["tree", 10], ["vine", 8], ["flower", 10], ["bird", 7], ["frog", 5], ["mushroom", 6], ["butterfly", 7], ["leaf", 9], ["rock", 4], ["nest", 4]],
    palette: ["#ff5d8f", "#ffb400", "#2ec4b6", "#e9c46a", "#f15bb5", "#fee440", "#00bbf9", "#9b5de5"],
    diffs: 8, seconds: 210, tier: "Seeker" },
  { id: "farm", name: "Autumn Farm", place: "Harvest dusk, hay bales",
    sky: ["#e07a3f", "#f4a261", "#ffe8c2"], far: "#9c6644", ground: "#7f5539", ground2: "#b08968",
    sun: { x: 0.12, y: 0.24, r: 40, c: "#ffd166" }, stars: 0, clouds: 5, farKind: "hills",
    pool: [["barn", 5], ["hay", 7], ["pumpkin", 9], ["tree", 7], ["fence", 7], ["crow", 6], ["cart", 4], ["barrel", 5], ["sunflower", 8], ["cat", 3]],
    palette: ["#bc4749", "#e07a3f", "#f2cc8f", "#6a994e", "#386641", "#dda15e", "#9c6644", "#f4f1de"],
    diffs: 8, seconds: 195, tier: "Seeker" },
  { id: "garden", name: "Cherry Garden", place: "Blossom fall, stone lanterns",
    sky: ["#f7cad9", "#fde2e4", "#fff1f2"], far: "#c98ba6", ground: "#7fb069", ground2: "#588157",
    sun: { x: 0.8, y: 0.16, r: 30, c: "#fff0c9" }, stars: 0, clouds: 4, farKind: "hills",
    pool: [["cherry", 9], ["lantern", 7], ["bridge", 3], ["koi", 7], ["rock", 6], ["flower", 10], ["bird", 5], ["pagoda", 3], ["fence", 5], ["butterfly", 6]],
    palette: ["#ff8fab", "#ffc2d1", "#fb6f92", "#588157", "#a3b18a", "#bc4749", "#457b9d", "#f4f1de"],
    diffs: 9, seconds: 195, tier: "Cartographer" },
  { id: "canyon", name: "Canyon Railroad", place: "Red rock, last train west",
    sky: ["#f2b880", "#fde0b8", "#fff3d6"], far: "#b5654d", ground: "#a15c48", ground2: "#7f4a3a",
    sun: { x: 0.68, y: 0.16, r: 34, c: "#ffe9a8" }, stars: 0, clouds: 4, farKind: "mesas",
    pool: [["cactus", 10], ["rock", 8], ["sign", 5], ["barrel", 5], ["crate", 5], ["bird", 5], ["bush", 8], ["tower", 3], ["flag", 4], ["bone", 4]],
    palette: ["#386641", "#6a994e", "#bc4749", "#dda15e", "#457b9d", "#f4f1de", "#9c6644", "#e07a3f"],
    diffs: 9, seconds: 180, tier: "Cartographer" },
  { id: "arctic", name: "Arctic Station", place: "Aurora, research huts",
    sky: ["#0d1b3e", "#173a5e", "#2a7f8f"], far: "#274b73", ground: "#e8f1f8", ground2: "#bcd3e6",
    sun: { x: 0.14, y: 0.14, r: 24, c: "#f6ecd2" }, stars: 110, clouds: 1, farKind: "peaks",
    pool: [["hut", 6], ["penguin", 9], ["lamp", 6], ["sled", 4], ["flag", 6], ["ice", 9], ["crate", 5], ["barrel", 5], ["bird", 4], ["tower", 3]],
    palette: ["#e4572e", "#f2a541", "#2a9d8f", "#e9c46a", "#457b9d", "#f4f1de", "#6bf178", "#ff8fab"],
    diffs: 9, seconds: 180, tier: "Cartographer" },
  { id: "observatory", name: "Observatory Hill", place: "Comet watch, brass domes",
    sky: ["#101736", "#27356e", "#4a4e8f"], far: "#1d2650", ground: "#2e3a5c", ground2: "#43538a",
    sun: { x: 0.88, y: 0.12, r: 22, c: "#f6ecd2" }, stars: 150, clouds: 2, farKind: "hills",
    pool: [["dome", 5], ["telescope", 5], ["pine", 9], ["lamp", 6], ["star", 10], ["comet", 3], ["house", 5], ["fence", 5], ["owl", 4], ["rock", 4]],
    palette: ["#ffd166", "#e9c46a", "#8ecae6", "#ffb703", "#f4f1de", "#bc4749", "#2a9d8f", "#ff8fab"],
    diffs: 10, seconds: 180, tier: "Master" },
  { id: "moon", name: "Moon Colony", place: "Domes, rovers, Earthrise",
    sky: ["#050914", "#101a33", "#24304f"], far: "#2c3a5c", ground: "#8d99ae", ground2: "#6c7a94",
    sun: { x: 0.82, y: 0.18, r: 40, c: "#7fb2d9" }, stars: 170, clouds: 0, farKind: "craters",
    pool: [["dome", 6], ["rover", 4], ["astronaut", 5], ["antenna", 5], ["flag", 5], ["crate", 6], ["rock", 9], ["lamp", 6], ["tower", 3], ["star", 8]],
    palette: ["#f4f1de", "#e4572e", "#f2a541", "#8ecae6", "#e9c46a", "#bc4749", "#2a9d8f", "#ff8fab"],
    diffs: 10, seconds: 165, tier: "Master" },
];

export const MODES = [
  { id: "campaign", name: "Campaign", blurb: "12 scenes, rising difficulty, star ratings" },
  { id: "daily", name: "Daily Seed", blurb: "One seeded scene a day, same for everyone" },
  { id: "blitz", name: "Blitz 60", blurb: "60 seconds, chain scenes, combo multiplier" },
  { id: "zen", name: "Zen", blurb: "No clock, no penalties, just looking" },
];

export const HINT_TIERS = [
  { tier: 1, name: "Quadrant glow", cost: 40, blurb: "Lights the quarter of the scene hiding a difference" },
  { tier: 2, name: "Search ring", cost: 90, blurb: "Draws a shrinking ring around the hiding place" },
  { tier: 3, name: "Exact sparkle", cost: 180, blurb: "Sparkles on the very object that changed" },
];

export const ACHIEVEMENTS = [
  { id: "first", name: "First Light", blurb: "Find your first difference" },
  { id: "combo5", name: "Hot Streak", blurb: "Reach a x5 combo" },
  { id: "nohint", name: "Unaided Eye", blurb: "Clear a scene with no hints" },
  { id: "swift", name: "Swift Cartographer", blurb: "Clear a scene with 60s to spare" },
  { id: "half", name: "Half the Atlas", blurb: "Clear 6 of 12 scenes" },
  { id: "atlas", name: "Atlas Complete", blurb: "Clear all 12 scenes" },
  { id: "daily", name: "Daily Devotee", blurb: "Clear a Daily Seed scene" },
  { id: "blitz3", name: "Blitz Runner", blurb: "Chain 3 scenes in one Blitz" },
];

// One hand-authored signature difference per scene: always present, always
// on a characterful object, so every pair has a story to tell when found.
export const SIGNATURES = {
  harbor: { kind: "boat", type: "color", label: "the fishing boat repainted its sail" },
  alpine: { kind: "snowman", type: "detail", label: "the snowman raised its twig arm" },
  bazaar: { kind: "camel", type: "detail", label: "the camel's saddle jewel appeared" },
  reef: { kind: "turtle", type: "detail", label: "the turtle grew a bright shell spot" },
  market: { kind: "cat", type: "detail", label: "the market cat curled its tail up" },
  forest: { kind: "frog", type: "detail", label: "the frog's throat sac inflated" },
  farm: { kind: "pumpkin", type: "detail", label: "the pumpkin was carved into a lantern" },
  garden: { kind: "pagoda", type: "detail", label: "the pagoda window lit up" },
  canyon: { kind: "cactus", type: "detail", label: "the cactus bloomed" },
  arctic: { kind: "penguin", type: "detail", label: "the penguin put on a scarf" },
  observatory: { kind: "telescope", type: "detail", label: "the telescope caught a star glint" },
  moon: { kind: "astronaut", type: "detail", label: "the astronaut raised an arm and lit the visor" },
};

export const TOTAL_DIFFERENCES = SCENES.reduce((sum, s) => sum + s.diffs, 0);
