# Shattered Realms — Collectible Card Battler

A complete Marvel Snap-style collectible card game in vanilla JavaScript: battle an AI across three shifting realms, grow your collection through pack openings, and tune your 12-card deck between matches. Progress persists between sessions.

## Game rules

- **3 realms per battle**, drawn from a pool of 6, each with its own effect (power bonuses, penalties, or nothing at all — check before you deploy)
- **6 turns**; your Aether Fuel equals the turn number, so games escalate from 1-cost skirmishes to 6-cost bombs
- **Win 2 of 3 realms** by total power; ties break on overall power
- Cards carry **On Reveal** and **Ongoing** abilities: buffs, debuffs, draw, energy ramp, and positional bonuses

## Collection & progression

- **20 cards** across 4 rarities (Common → Legendary)
- Win battles to earn **Aether Shards** (+30 win / +10 loss), spend 50 on a 3-card pack
- Duplicates beyond 2 copies auto-convert back into shards
- **Deck builder** enforces 12 cards, max 2 copies each

## Tech

- Vanilla JS, zero dependencies, no build step — open `index.html` and play
- Data-driven card database (`cards.js`) — new cards and realms are one-line additions
- Greedy AI with lane evaluation: contests realms it can flip, avoids over-committing
- `l