// ============================================================
// Shattered Realms — Card Database & Realm Definitions
// 20 handcrafted cards + 180 procedurally generated (seeded,
// deterministic — ids and stats are identical on every load).
// ============================================================

const RARITY = {
    common:    { name: "Common",    color: "#9ca3af", weight: 60 },
    rare:      { name: "Rare",      color: "#60a5fa", weight: 27 },
    epic:      { name: "Epic",      color: "#c084fc", weight: 10 },
    legendary: { name: "Legendary", color: "#fbbf24", weight: 3  }
};

// Ability kinds (resolved by engine):
//  none            — vanilla stat-stick
//  buffAlly        — On Reveal: +N power to a random other friendly card here
//  buffAllHere     — On Reveal: +N power to all other friendly cards here
//  buffEverywhere  — On Reveal: +N power to all other friendly cards in every realm
//  condAlly        — On Reveal: +N power to self if another friendly card is here
//  condLoner       — On Reveal: +N power to self if no other friendly card is here
//  condEnemies     — On Reveal: +N power to self per enemy card here
//  condEnemyCrowd  — On Reveal: +N power to self if enemy has 2+ cards here
//  debuffEnemies   — On Reveal: -N power to each enemy card here (min 0)
//  drawCard        — On Reveal: draw a card
//  energyNext      — On Reveal: +1 Aether Fuel next turn
//  ongoingPerAlly  — Ongoing: +N power per other friendly card here
//  condMiddle      — On Reveal: +N power to self if played in the middle realm

const CARDS = [
    { id: "aether-sprite",    name: "Aether Sprite",      cost: 1, power: 1,  rarity: "common",    icon: "✨", ability: { kind: "buffAlly", n: 2 },        text: "On Reveal: +2 power to another friendly card here." },
    { id: "vanguard-recruit", name: "Vanguard Recruit",   cost: 1, power: 2,  rarity: "common",    icon: "🛡️", ability: { kind: "none" },                   text: "A dependable frontline soldier." },
    { id: "umbral-scout",     name: "Umbral Scout",       cost: 1, power: 1,  rarity: "common",    icon: "🌑", ability: { kind: "drawCard" },               text: "On Reveal: draw a card." },
    { id: "shield-warden",    name: "Shield Warden",      cost: 2, power: 3,  rarity: "common",    icon: "⚔️", ability: { kind: "none" },                   text: "Holds the line, no questions asked." },
    { id: "rail-striker",     name: "Sonic Rail-Striker", cost: 2, power: 2,  rarity: "common",    icon: "⚙️", ability: { kind: "condAlly", n: 2 },         text: "On Reveal: +2 power if you have another card here." },
    { id: "flux-adept",       name: "Flux Adept",         cost: 2, power: 2,  rarity: "rare",      icon: "🔮", ability: { kind: "energyNext" },             text: "On Reveal: +1 Aether Fuel next turn." },
    { id: "grove-whisperer",  name: "Grove Whisperer",    cost: 2, power: 1,  rarity: "rare",      icon: "🌿", ability: { kind: "ongoingPerAlly", n: 1 },   text: "Ongoing: +1 power per other friendly card here." },
    { id: "storm-herald",     name: "Storm Herald",       cost: 3, power: 5,  rarity: "common",    icon: "🌩️", ability: { kind: "none" },                   text: "Arrives with thunder." },
    { id: "pyre-alchemist",   name: "Pyre Alchemist",     cost: 3, power: 3,  rarity: "rare",      icon: "🔥", ability: { kind: "buffAllHere", n: 1 },      text: "On Reveal: +1 power to your other cards here." },
    { id: "void-stalker",     name: "Void Stalker",       cost: 3, power: 4,  rarity: "rare",      icon: "🕷️", ability: { kind: "debuffEnemies", n: 1 },    text: "On Reveal: -1 power to each enemy card here." },
    { id: "mirror-wisp",      name: "Mirror Wisp",        cost: 3, power: 3,  rarity: "epic",      icon: "🪞", ability: { kind: "condMiddle", n: 3 },       text: "On Reveal: +3 power if played in the middle realm." },
    { id: "rune-golem",       name: "Rune Golem",         cost: 4, power: 6,  rarity: "common",    icon: "🗿", ability: { kind: "none" },                   text: "Carved from the bones of a dead realm." },
    { id: "dread-knight",     name: "Dread Knight",       cost: 4, power: 5,  rarity: "rare",      icon: "🐴", ability: { kind: "condEnemyCrowd", n: 3 },   text: "On Reveal: +3 power if the enemy has 2+ cards here." },
    { id: "aether-empress",   name: "Aether Empress",     cost: 4, power: 4,  rarity: "epic",      icon: "👑", ability: { kind: "buffEverywhere", n: 1 },   text: "On Reveal: +1 power to all your other cards, everywhere." },
    { id: "celestial-arbiter",name: "Celestial Arbiter",  cost: 5, power: 8,  rarity: "rare",      icon: "⚖️", ability: { kind: "none" },                   text: "Judges all realms equally." },
    { id: "velocity-reaver",  name: "Velocity Reaver",    cost: 5, power: 6,  rarity: "epic",      icon: "⚡", ability: { kind: "condLoner", n: 4 },        text: "On Reveal: +4 power if it's your only card here." },
    { id: "umbral-dread",     name: "Umbral Dread Knight",cost: 5, power: 7,  rarity: "epic",      icon: "💀", ability: { kind: "debuffEnemies", n: 2 },    text: "On Reveal: -2 power to each enemy card here." },
    { id: "titan-breach",     name: "Titan of the Breach",cost: 6, power: 10, rarity: "rare",      icon: "🏔️", ability: { kind: "none" },                   text: "The breach opened. The Titan answered." },
    { id: "world-dragon",     name: "Worldrender Dragon", cost: 6, power: 8,  rarity: "legendary", icon: "🐉", ability: { kind: "condEnemies", n: 2 },      text: "On Reveal: +2 power per enemy card here." },
    { id: "aether-avatar",    name: "Aether Avatar",      cost: 6, power: 8,  rarity: "legendary", icon: "🌟", ability: { kind: "buffAllHere", n: 2 },      text: "On Reveal: +2 power to your other cards here." }
];

/* ---------- Expansion generator (seeded PRNG, always the same 180 cards) ---------- */

function mulberry32(seed) {
    return function () {
        seed |= 0; seed = seed + 0x6D2B79F5 | 0;
        let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
}

(function generateExpansion() {
    const rand = mulberry32(0x5EED42);

    const ADJ = ["Ashen", "Gilded", "Feral", "Frostbound", "Blazing", "Silent", "Ancient", "Crimson", "Spectral", "Ironclad", "Wildwood", "Radiant", "Corrupted", "Astral", "Thorned"];
    const NOUN = ["Sentinel", "Reaver", "Oracle", "Colossus", "Assassin", "Warden", "Shaman", "Drake", "Valkyrie", "Harbinger", "Monk", "Behemoth"];
    const ICONS = ["🔥", "🌑", "🌿", "⚡", "❄️", "🗿", "🦅", "🐺", "🐍", "🦁", "🕸️", "🔱", "🛡️", "⚔️", "🏹", "☄️", "🌊", "🌪️", "💠", "🕯️"];
    const FLAVOR = [
        "Forged in a realm that no longer exists.",
        "It remembers the world before the shattering.",
        "Neither ally nor enemy — until fuel is spent.",
        "The realms whisper its name in static.",
        "Its loyalty was bought with aether.",
        "A veteran of a thousand fractured skirmishes.",
        "Born from the debris between worlds.",
        "It guards a door that leads nowhere."
    ];

    const BASE_POWER = { 1: 2, 2: 3, 3: 5, 4: 6, 5: 8, 6: 10 };
    const KINDS = ["none", "none", "none", "none", "none", "buffAlly", "buffAllHere", "condAlly", "condLoner", "condEnemies", "condEnemyCrowd", "debuffEnemies", "drawCard", "energyNext", "ongoingPerAlly", "condMiddle", "buffEverywhere"];
    const ABILITY_TAX = { none: 0, buffAlly: 1, buffAllHere: 2, buffEverywhere: 3, condAlly: 1, condLoner: 1, condEnemies: 2, condEnemyCrowd: 1, debuffEnemies: 2, drawCard: 1, energyNext: 1, ongoingPerAlly: 2, condMiddle: 1 };

    const textFor = (kind, n) => ({
        none: FLAVOR[Math.floor(rand() * FLAVOR.length)],
        buffAlly: `On Reveal: +${n} power to another friendly card here.`,
        buffAllHere: `On Reveal: +${n} power to your other cards here.`,
        buffEverywhere: `On Reveal: +${n} power to all your other cards, everywhere.`,
        condAlly: `On Reveal: +${n} power if you have another card here.`,
        condLoner: `On Reveal: +${n} power if it's your only card here.`,
        condEnemies: `On Reveal: +${n} power per enemy card here.`,
        condEnemyCrowd: `On Reveal: +${n} power if the enemy has 2+ cards here.`,
        debuffEnemies: `On Reveal: -${n} power to each enemy card here.`,
        drawCard: "On Reveal: draw a card.",
        energyNext: "On Reveal: +1 Aether Fuel next turn.",
        ongoingPerAlly: `Ongoing: +${n} power per other friendly card here.`,
        condMiddle: `On Reveal: +${n} power if played in the middle realm.`
    })[kind];

    for (let i = 0; i < 180; i++) {
        const adj = ADJ[i % ADJ.length];
        const noun = NOUN[Math.floor(i / ADJ.length) % NOUN.length];
        const name = `${adj} ${noun}`;
        const id = name.toLowerCase().replace(/\s+/g, "-");

        const cost = 1 + Math.floor(rand() * 6);
        const roll = rand();
        const rarity = roll < 0.50 ? "common" : roll < 0.80 ? "rare" : roll < 0.95 ? "epic" : "legendary";
        const kind = KINDS[Math.floor(rand() * KINDS.length)];

        let n = 0;
        if (!["none", "drawCard", "energyNext"].includes(kind)) {
            n = 1 + Math.floor(rand() * 2);                          // 1-2
            if (kind === "condLoner" || kind === "condMiddle") n += 1; // conditional self-buffs run bigger
            if (kind === "buffEverywhere") n = 1;                     // board-wide stays small
        }

        const rarityBump = { common: 0, rare: 1, epic: 1, legendary: 2 }[rarity];
        const power = Math.max(1, BASE_POWER[cost] + rarityBump - ABILITY_TAX[kind] + Math.floor(rand() * 2));

        CARDS.push({
            id, name, cost, power, rarity,
            icon: ICONS[Math.floor(rand() * ICONS.length)],
            ability: n ? { kind, n } : { kind },
            text: textFor(kind, n)
        });
    }
})();

const CARD_BY_ID = Object.fromEntries(CARDS.map(c => [c.id, c]));

// Realms (battle locations). modifier(card, meta) returns power delta for a card in this realm.
const REALMS = [
    { id: "aether-nexus",  name: "Aether Nexus",   icon: "🌀", desc: "Cards that cost 2 or less get +2 power here.", modifier: c => (c.cost <= 2 ? 2 : 0) },
    { id: "blighted",      name: "Blighted Wastes", icon: "☠️", desc: "All cards here get -1 power.",                modifier: () => -1 },
    { id: "living-grove",  name: "Living Grove",    icon: "🌳", desc: "All cards here get +1 power.",                modifier: () => 1 },
    { id: "ember-forge",   name: "Ember Forge",     icon: "🔨", desc: "Cards that cost 5 or more get +2 power here.",modifier: c => (c.cost >= 5 ? 2 : 0) },
    { id: "sky-bastion",   name: "Sky Bastion",     icon: "🏰", desc: "The first card each player plays here gets +3 power.", modifier: (c, meta) => (meta.firstHere ? 3 : 0) },
    { id: "void-rift",     name: "Void Rift",       icon: "🕳️", desc: "A dormant tear between worlds. No effect.",   modifier: () => 0 }
];

// Starter collection & deck — enough commons/rares to field a legal 12-card deck immediately.
const STARTER_COLLECTION = {
    "aether-sprite": 2, "vanguard-recruit": 2, "umbral-scout": 2, "shield-warden": 2,
    "rail-striker": 2, "storm-herald": 2, "pyre-alchemist": 1, "rune-golem": 2,
    "void-stalker": 1, "celestial-arbiter": 1, "titan-breach": 1
};

const STARTER_DECK = [
    "aether-sprite", "aether-sprite", "vanguard-recruit", "vanguard-recruit",
    "umbral-scout", "shield-warden", "rail-striker", "storm-herald",
    "pyre-alchemist", "rune-golem", "celestial-arbiter", "titan-breach"
];

const DECK_SIZE = 12;
const MAX_COPIES = 2;
const SLOTS_PER_REALM = 4;
const MAX_TURNS = 6;
const PACK_COST = 50;
const PACK_SIZE = 3;
const REWARD_WIN = 30;
const REWARD_LOSS = 10;
const DUPE_SHARDS = { common: 5, rare: 10, epic: 20, legendary: 40 };
