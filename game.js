// ============================================================
// Shattered Realms — Game Engine, AI & UI Controller
// Screens: menu | battle | collection | decks | packs
// ============================================================

/* ---------- Persistent profile ---------- */

function defaultProfile() {
    return {
        collection: { ...STARTER_COLLECTION },
        deck: [...STARTER_DECK],
        shards: 50,
        wins: 0,
        losses: 0
    };
}

function loadProfile() {
    try {
        const raw = localStorage.getItem("sr-profile");
        if (raw) {
            const p = JSON.parse(raw);
            if (p.collection && Array.isArray(p.deck)) return p;
        }
    } catch (e) { /* corrupted save — start fresh */ }
    return defaultProfile();
}

let profile = loadProfile();
const saveProfile = () => localStorage.setItem("sr-profile", JSON.stringify(profile));

/* ---------- Utilities ---------- */

const $ = sel => document.querySelector(sel);
const $$ = sel => [...document.querySelectorAll(sel)];
const shuffle = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = arr => arr[Math.floor(Math.random() * arr.length)];

/* ---------- Screen router ---------- */

function show(screen) {
    $$(".screen").forEach(s => s.classList.remove("active"));
    $("#screen-" + screen).classList.add("active");
    if (screen === "menu") renderMenu();
    if (screen === "collection") renderCollection();
    if (screen === "decks") renderDeckBuilder();
    if (screen === "packs") renderPacks();
}

/* ---------- Battle state ---------- */

let battle = null;

function newBattle() {
    if (auto) setAuto(false);
    const realms = shuffle(REALMS).slice(0, 3);
    battle = {
        turn: 1,
        realms,
        firstHere: { player: [true, true, true], enemy: [true, true, true] }, // Sky Bastion tracking
        board: { player: [[], [], []], enemy: [[], [], []] },
        energy: { player: 1, enemy: 1 },
        bonusNext: { player: 0, enemy: 0 },
        deck: { player: shuffle(profile.deck.map(instantiate)), enemy: shuffle(aiDeck().map(instantiate)) },
        hand: { player: [], enemy: [] },
        selected: null,
        log: [],
        over: false
    };
    draw("player", 3); draw("enemy", 3);
    logMsg(`The realms fracture: ${realms.map(r => r.name).join(" · ")}`);
    startTurn();
    show("battle");
    $("#battle-result").classList.remove("show");
}

function instantiate(cardId) {
    const base = CARD_BY_ID[cardId];
    return { ...base, uid: cardId + "-" + Math.random().toString(36).slice(2, 7), bonus: 0, debuff: 0, meta: {} };
}

function aiDeck() {
    // AI plays a themed deck drawn from the full card pool, legal copy counts.
    const pool = [];
    CARDS.forEach(c => { pool.push(c.id); if (Math.random() > 0.4) pool.push(c.id); });
    return shuffle(pool).slice(0, DECK_SIZE);
}

function draw(side, n = 1) {
    for (let i = 0; i < n; i++) {
        if (battle.deck[side].length && battle.hand[side].length < 7) {
            battle.hand[side].push(battle.deck[side].shift());
        }
    }
}

function startTurn() {
    battle.energy.player = battle.turn + battle.bonusNext.player;
    battle.energy.enemy = battle.turn + battle.bonusNext.enemy;
    battle.bonusNext.player = 0; battle.bonusNext.enemy = 0;
    logMsg(`— Turn ${battle.turn} · ${battle.energy.player} Aether Fuel —`);
    renderBattle();
    showTurnBanner();
}

function showTurnBanner() {
    if (typeof requestAnimationFrame !== "function") return; // headless test env
    const b = $("#turn-banner");
    if (!b) return;
    b.textContent = battle.turn >= MAX_TURNS ? "⚔ FINAL TURN ⚔" : `TURN ${battle.turn}`;
    b.classList.remove("sweep");
    void b.offsetWidth;
    b.classList.add("sweep");
}

/* ---------- Power calculation ---------- */

function cardPower(card, side, realmIdx) {
    const realm = battle.realms[realmIdx];
    let p = card.power + card.bonus - card.debuff;
    p += realm.modifier(card, card.meta);
    if (card.ability.kind === "ongoingPerAlly") {
        p += card.ability.n * (battle.board[side][realmIdx].length - 1);
    }
    return Math.max(0, p);
}

function realmPower(side, realmIdx) {
    return battle.board[side][realmIdx].reduce((sum, c) => sum + cardPower(c, side, realmIdx), 0);
}

/* ---------- Playing cards & abilities ---------- */

function canPlay(side, card, realmIdx) {
    return !battle.over &&
        card.cost <= battle.energy[side] &&
        battle.board[side][realmIdx].length < SLOTS_PER_REALM;
}

function playCard(side, handIdx, realmIdx) {
    const card = battle.hand[side][handIdx];
    if (!canPlay(side, card, realmIdx)) return false;

    battle.hand[side].splice(handIdx, 1);
    battle.energy[side] -= card.cost;
    card.meta.firstHere = battle.firstHere[side][realmIdx];
    battle.firstHere[side][realmIdx] = false;
    battle.board[side][realmIdx].push(card);
    battle.justPlayed = card.uid;

    resolveOnReveal(card, side, realmIdx);
    logMsg(`${side === "player" ? "You" : "Opponent"} played ${card.icon} ${card.name} → ${battle.realms[realmIdx].name}`, side);
    return true;
}

function resolveOnReveal(card, side, realmIdx) {
    const a = card.ability;
    const allies = battle.board[side][realmIdx].filter(c => c.uid !== card.uid);
    const foe = side === "player" ? "enemy" : "player";
    const enemies = battle.board[foe][realmIdx];

    switch (a.kind) {
        case "buffAlly":
            if (allies.length) { pick(allies).bonus += a.n; }
            break;
        case "buffAllHere":
            allies.forEach(c => c.bonus += a.n);
            break;
        case "buffEverywhere":
            battle.board[side].flat().forEach(c => { if (c.uid !== card.uid) c.bonus += a.n; });
            break;
        case "condAlly":
            if (allies.length) card.bonus += a.n;
            break;
        case "condLoner":
            if (!allies.length) card.bonus += a.n;
            break;
        case "condEnemies":
            card.bonus += a.n * enemies.length;
            break;
        case "condEnemyCrowd":
            if (enemies.length >= 2) card.bonus += a.n;
            break;
        case "debuffEnemies":
            enemies.forEach(c => c.debuff += a.n);
            break;
        case "drawCard":
            draw(side);
            break;
        case "energyNext":
            battle.bonusNext[side] += 1;
            break;
        case "condMiddle":
            if (realmIdx === 1) card.bonus += a.n;
            break;
    }
}

/* ---------- Greedy strategy (shared by AI opponent & auto-battle) ---------- */

function bestMove(side) {
    // Highest-value affordable card into the most winnable realm.
    const playable = battle.hand[side]
        .map((c, i) => ({ c, i }))
        .filter(({ c }) => c.cost <= battle.energy[side]);
    if (!playable.length) return null;

    playable.sort((x, y) => (y.c.power + y.c.cost) - (x.c.power + x.c.cost));
    const { c, i } = playable[0];

    const foe = side === "player" ? "enemy" : "player";
    const options = [0, 1, 2].filter(r => battle.board[side][r].length < SLOTS_PER_REALM);
    if (!options.length) return null;

    // Prefer contested realms it could flip, then emptiest.
    const score = r => {
        const gap = realmPower(foe, r) - realmPower(side, r);
        return (gap > 0 && gap <= c.power + 3 ? 100 - gap : 50 - Math.abs(gap)) - battle.board[side][r].length;
    };
    options.sort((r1, r2) => score(r2) - score(r1));
    return { handIdx: i, realmIdx: options[0] };
}

function aiTakeTurn() {
    let guard = 20;
    while (guard-- > 0) {
        const m = bestMove("enemy");
        if (!m || !playCard("enemy", m.handIdx, m.realmIdx)) break;
    }
}

/* ---------- Auto-battle ---------- */

let auto = false;

function setAuto(on) {
    auto = on;
    const btn = $("#auto-btn");
    btn.classList.toggle("on", auto);
    btn.textContent = auto ? "⏸ Auto: ON" : "▶ Auto";
}

function toggleAuto() {
    setAuto(!auto);
    if (auto) autoStep();
}

function autoStep() {
    if (!auto || !battle || battle.over) { setAuto(false); return; }
    const m = bestMove("player");
    if (m) {
        battle.selected = null;
        playCard("player", m.handIdx, m.realmIdx);
        renderBattle();
        setTimeout(autoStep, 600);   // pause so each play is visible
    } else {
        endTurn();
        if (battle.over) { setAuto(false); return; }
        setTimeout(autoStep, 900);
    }
}

/* ---------- Turn flow ---------- */

function endTurn() {
    if (battle.over) return;
    aiTakeTurn();
    if (battle.turn >= MAX_TURNS) { endBattle(); return; }
    battle.turn++;
    draw("player"); draw("enemy");
    startTurn();
}

function endBattle() {
    battle.over = true;
    let pRealms = 0, eRealms = 0, pTotal = 0, eTotal = 0;
    for (let r = 0; r < 3; r++) {
        const pp = realmPower("player", r), ep = realmPower("enemy", r);
        pTotal += pp; eTotal += ep;
        if (pp > ep) pRealms++; else if (ep > pp) eRealms++;
    }
    // Tiebreak on total power, like Snap.
    const won = pRealms > eRealms || (pRealms === eRealms && pTotal > eTotal);
    const reward = won ? REWARD_WIN : REWARD_LOSS;
    profile.shards += reward;
    won ? profile.wins++ : profile.losses++;
    saveProfile();

    $("#battle-result").innerHTML = `
        <div class="result-card ${won ? "win" : "loss"}">
            ${won ? `<div class="burst">${Array.from({ length: 10 }, (_, k) => `<span style="--i:${k}">💎</span>`).join("")}</div>` : ""}
            <h2>${won ? "🏆 VICTORY" : "💀 DEFEAT"}</h2>
            <p>Realms won: ${pRealms} — ${eRealms} &nbsp;·&nbsp; Total power: ${pTotal} — ${eTotal}</p>
            <p class="reward">+${reward} 💎 Aether Shards</p>
            <div class="result-actions">
                <button class="btn-game" onclick="newBattle()">Battle Again</button>
                <button class="btn-game ghost" onclick="show('menu')">Main Menu</button>
            </div>
        </div>`;
    $("#battle-result").classList.add("show");
    renderBattle();
}

/* ---------- Battle rendering ---------- */

function logMsg(msg, side) {
    battle.log.unshift({ msg, side });
    battle.log = battle.log.slice(0, 30);
}

function cardHTML(card, side, realmIdx, opts = {}) {
    const power = realmIdx != null ? cardPower(card, side, realmIdx) : card.power;
    const buffed = realmIdx != null && power > card.power;
    const nerfed = realmIdx != null && power < card.power;
    const r = RARITY[card.rarity];
    return `
        <div class="card ${opts.classes || ""}" ${opts.attrs || ""} style="--rarity:${r.color}">
            <div class="card-top"><span class="card-cost">${card.cost}</span><span class="card-icon">${card.icon}</span>
            <span class="card-power ${buffed ? "buffed" : ""} ${nerfed ? "nerfed" : ""}">${power}</span></div>
            <div class="card-name">${card.name}</div>
            <div class="card-text">${card.text}</div>
        </div>`;
}

function renderBattle() {
    $("#turn-display").textContent = `Turn ${battle.turn} / ${MAX_TURNS}`;
    $("#energy-display").textContent = battle.energy.player;
    $("#enemy-hand-count").textContent = battle.hand.enemy.length;

    // Realms
    const realmsEl = $("#realms");
    realmsEl.innerHTML = battle.realms.map((realm, r) => {
        const pp = realmPower("player", r), ep = realmPower("enemy", r);
        const lead = pp > ep ? "lead-player" : ep > pp ? "lead-enemy" : "";
        return `
        <div class="realm ${lead} ${battle.selected != null ? "targetable" : ""}" data-realm="${r}" onclick="targetRealm(${r})">
            <div class="realm-side enemy-side">${battle.board.enemy[r].map(c => cardHTML(c, "enemy", r, { classes: "mini" + (c.uid === battle.justPlayed ? " just-played" : "") })).join("")}</div>
            <div class="realm-core">
                <span class="realm-power enemy-pow">${ep}</span>
                <div class="realm-label" title="${realm.desc}">${realm.icon}<br><small>${realm.name}</small></div>
                <span class="realm-power player-pow">${pp}</span>
            </div>
            <div class="realm-side player-side">${battle.board.player[r].map(c => cardHTML(c, "player", r, { classes: "mini" + (c.uid === battle.justPlayed ? " just-played" : "") })).join("")}</div>
        </div>`;
    }).join("");

    // Hand
    $("#hand").innerHTML = battle.hand.player.map((c, i) => {
        const affordable = c.cost <= battle.energy.player;
        const sel = battle.selected === i ? "selected" : "";
        return cardHTML(c, "player", null, {
            classes: `in-hand ${affordable ? "" : "unaffordable"} ${sel}`,
            attrs: `onclick="selectCard(${i})" tabindex="0" role="button" aria-label="Play ${c.name}"`
        });
    }).join("") || `<div class="hand-empty">No cards in hand</div>`;

    // Log
    $("#battle-log").innerHTML = battle.log.map(l =>
        `<div class="${l.side === "player" ? "log-p" : l.side === "enemy" ? "log-e" : "log-n"}">${l.msg}</div>`).join("");

    $("#end-turn-btn").disabled = battle.over;
    $("#end-turn-btn").textContent = battle.turn >= MAX_TURNS ? "Final Reveal" : "End Turn";
}

function selectCard(i) {
    if (battle.over) return;
    const card = battle.hand.player[i];
    if (card.cost > battle.energy.player) { flashEnergy(); return; }
    battle.selected = battle.selected === i ? null : i;
    renderBattle();
}

function targetRealm(r) {
    if (battle.selected == null || battle.over) return;
    if (playCard("player", battle.selected, r)) {
        battle.selected = null;
        renderBattle();
    }
}

function flashEnergy() {
    const el = $("#energy-display");
    el.classList.remove("flash");
    void el.offsetWidth;
    el.classList.add("flash");
}

/* ---------- Menu ---------- */

function renderMenu() {
    $("#stat-shards").textContent = profile.shards;
    $("#stat-record").textContent = `${profile.wins}W — ${profile.losses}L`;
    const unique = Object.keys(profile.collection).length;
    $("#stat-collection").textContent = `${unique} / ${CARDS.length} cards`;
    $("#menu-deck-warning").style.display = profile.deck.length === DECK_SIZE ? "none" : "block";
}

/* ---------- Collection ---------- */

function renderCollection() {
    $("#collection-grid").innerHTML = CARDS.map(c => {
        const count = profile.collection[c.id] || 0;
        const r = RARITY[c.rarity];
        return `
        <div class="card gallery ${count ? "" : "locked"}" style="--rarity:${r.color}">
            <div class="card-top"><span class="card-cost">${c.cost}</span><span class="card-icon">${count ? c.icon : "🔒"}</span><span class="card-power">${c.power}</span></div>
            <div class="card-name">${c.name}</div>
            <div class="card-text">${c.text}</div>
            <div class="card-footer"><span class="rarity-tag">${r.name}</span><span class="copies">${count ? "×" + count : "Not owned"}</span></div>
        </div>`;
    }).join("");
}

/* ---------- Deck builder ---------- */

function renderDeckBuilder() {
    $("#deck-count").textContent = `${profile.deck.length} / ${DECK_SIZE}`;
    $("#deck-count").className = profile.deck.length === DECK_SIZE ? "deck-ok" : "deck-bad";

    // Current deck (grouped)
    const counts = {};
    profile.deck.forEach(id => counts[id] = (counts[id] || 0) + 1);
    $("#deck-list").innerHTML = Object.entries(counts)
        .sort((a, b) => CARD_BY_ID[a[0]].cost - CARD_BY_ID[b[0]].cost)
        .map(([id, n]) => {
            const c = CARD_BY_ID[id];
            return `<button class="deck-row" onclick="removeFromDeck('${id}')" title="Remove one">
                <span class="cost-pip">${c.cost}</span> ${c.icon} ${c.name} <span class="row-count">×${n}</span><span class="row-x">−</span>
            </button>`;
        }).join("") || `<p class="hint">Deck is empty — add cards from your collection below.</p>`;

    // Owned cards
    $("#builder-grid").innerHTML = CARDS.filter(c => profile.collection[c.id]).map(c => {
        const owned = profile.collection[c.id];
        const inDeck = profile.deck.filter(id => id === c.id).length;
        const maxed = inDeck >= Math.min(owned, MAX_COPIES) || profile.deck.length >= DECK_SIZE;
        const r = RARITY[c.rarity];
        return `
        <div class="card gallery selectable ${maxed ? "maxed" : ""}" style="--rarity:${r.color}" onclick="addToDeck('${c.id}')" tabindex="0" role="button" aria-label="Add ${c.name} to deck">
            <div class="card-top"><span class="card-cost">${c.cost}</span><span class="card-icon">${c.icon}</span><span class="card-power">${c.power}</span></div>
            <div class="card-name">${c.name}</div>
            <div class="card-footer"><span class="copies">In deck: ${inDeck}/${Math.min(owned, MAX_COPIES)}</span></div>
        </div>`;
    }).join("");
}

function addToDeck(id) {
    const owned = profile.collection[id] || 0;
    const inDeck = profile.deck.filter(d => d === id).length;
    if (profile.deck.length >= DECK_SIZE || inDeck >= Math.min(owned, MAX_COPIES)) return;
    profile.deck.push(id);
    saveProfile();
    renderDeckBuilder();
}

function removeFromDeck(id) {
    const i = profile.deck.indexOf(id);
    if (i >= 0) { profile.deck.splice(i, 1); saveProfile(); renderDeckBuilder(); }
}

/* ---------- Packs ---------- */

function renderPacks() {
    $("#pack-shards").textContent = profile.shards;
    $("#open-pack-btn").disabled = profile.shards < PACK_COST;
    $("#pack-reveal").innerHTML = "";
}

function weightedRandomCard() {
    const total = CARDS.reduce((s, c) => s + RARITY[c.rarity].weight, 0);
    let roll = Math.random() * total;
    for (const c of CARDS) {
        roll -= RARITY[c.rarity].weight;
        if (roll <= 0) return c;
    }
    return CARDS[0];
}

function openPack() {
    if (profile.shards < PACK_COST) return;
    profile.shards -= PACK_COST;

    const pulls = [];
    for (let i = 0; i < PACK_SIZE; i++) {
        const c = weightedRandomCard();
        const owned = profile.collection[c.id] || 0;
        if (owned >= MAX_COPIES) {
            profile.shards += DUPE_SHARDS[c.rarity];
            pulls.push({ card: c, dupe: true });
        } else {
            profile.collection[c.id] = owned + 1;
            pulls.push({ card: c, dupe: false });
        }
    }
    saveProfile();

    $("#pack-reveal").innerHTML = pulls.map(({ card, dupe }, i) => {
        const r = RARITY[card.rarity];
        return `
        <div class="pack-card" style="animation-delay:${i * 0.35}s">
            <div class="card gallery" style="--rarity:${r.color}">
                <div class="card-top"><span class="card-cost">${card.cost}</span><span class="card-icon">${card.icon}</span><span class="card-power">${card.power}</span></div>
                <div class="card-name">${card.name}</div>
                <div class="card-footer"><span class="rarity-tag">${r.name}</span>
                <span class="copies">${dupe ? `Dupe → +${DUPE_SHARDS[card.rarity]} 💎` : "NEW!"}</span></div>
            </div>
        </div>`;
    }).join("");
    $("#pack-shards").textContent = profile.shards;
    $("#open-pack-btn").disabled = profile.shards < PACK_COST;
}

/* ---------- Reset ---------- */

function resetProfile() {
    if (confirm("Wipe your collection, deck, and record? This cannot be undone.")) {
        profile = defaultProfile();
        saveProfile();
        show("menu");
    }
}

/* ---------- Boot ---------- */

document.addEventListener("DOMContentLoaded", () => show("menu"));

function clearDeck() {
    if (!profile.deck.length) return;
    profile.deck = [];
    saveProfile();
    renderDeckBuilder();
}

/* ---------- Auto deck builder ---------- */

function cardValue(c) {
    // Rough worth of a card: power above the cost curve, plus ability upside.
    const a = c.ability, n = a.n || 0;
    const bonus = {
        none: 0, buffAlly: n, buffAllHere: n * 1.5, buffEverywhere: n * 3,
        condAlly: n * 0.6, condLoner: n * 0.5, condEnemies: n, condEnemyCrowd: n * 0.5,
        debuffEnemies: n * 1.5, drawCard: 1.5, energyNext: 1.5,
        ongoingPerAlly: n * 1.5, condMiddle: n * 0.4
    }[a.kind] || 0;
    return c.power + bonus - c.cost * 0.9;
}

function autoBuildDeck() {
    // Pool: every owned copy (respecting the 2-copy limit), best value first.
    const pool = [];
    Object.entries(profile.collection).forEach(([id, owned]) => {
        const c = CARD_BY_ID[id];
        if (!c) return;
        for (let k = 0; k < Math.min(owned, MAX_COPIES); k++) pool.push(c);
    });
    pool.sort((a, b) => cardValue(b) - cardValue(a));

    // Pass 1 fills a smooth energy curve (2 cards per cost);
    // pass 2 tops the deck up with the best of what's left.
    const deck = [];
    const curve = { 1: 2, 2: 2, 3: 2, 4: 2, 5: 2, 6: 2 };
    const taken = new Set();
    for (const pass of ["curve", "fill"]) {
        for (let i = 0; i < pool.length && deck.length < DECK_SIZE; i++) {
            if (taken.has(i)) continue;
            if (pass === "curve" && curve[pool[i].cost] <= 0) continue;
            curve[pool[i].cost]--;
            taken.add(i);
            deck.push(pool[i].id);
        }
    }

    profile.deck = deck;
    saveProfile();
    renderDeckBuilder();
}
