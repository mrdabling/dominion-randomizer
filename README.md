# Dominion Randomizer

Dominion Randomizer builds a Dominion kingdom from the expansions you choose. It runs in the browser, including on a phone. On iPhone you can add it to the Home Screen and open it like an app. The page follows the device appearance setting, using the parchment light theme or a matching dark theme.

Live site: https://mrdabling.github.io/dominion-randomizer/

## What it does

- Picks Kingdom cards from Adventures, Alchemy, Allies, Base, Cornucopia & Guilds, Dark Ages, Empires, Hinterlands, Intrigue, Menagerie, Nocturne, Plunder, Promos, Prosperity, Renaissance, Rising Sun, and Seaside. The expansion list is alphabetical.
- Can add landscape cards: Events, Landmarks, Projects, Ways, Allies, Prophecies, and Traits.
- Writes a setup checklist for the piles, tokens, mats, and special rules that kingdom needs, scaled to the player count.
- Saves the current kingdom and settings in the browser, and can copy or share a link.
- Deals a new kingdom in one card at a time, flips a rerolled card, and keeps the screen awake while the page is open. If the phone asks for reduced motion, those animations stay off.
- Loads the recommended kingdoms printed in the current rulebooks, including first games.

## How to use it

1. Open Expansions and tick the sets you own. The panel starts collapsed and shows how many sets are selected. Random sets stays at the top of that panel. The expansion checkboxes are listed alphabetically.
2. Open Options to choose players, a genre, kingdom size, landscapes, and filters. The panel starts collapsed and shows a short summary of the current settings.
3. Press Generate Kingdom. On a phone, that button stays at the bottom of the screen, beside Just Play. Each press uses a new random seed unless you typed a seed in Options. After a kingdom is dealt, the page scrolls to the kingdom.
4. Tap a card to open its rules, or use the buttons on that card if you want a different one. After a kingdom is dealt, Cost and Expansion sort only the kingdom cards on screen. Cost goes from low to high. Cards that cost coins or a Potion come before cards that cost Debt. Within the same coin cost, cards without a Potion come before cards that also need a Potion. Expansion groups cards by expansion in alphabetical order, then uses that same cost order. Name breaks any remaining tie. The chosen sort is remembered. Landscape cards are not sorted. Sorting does not change the kingdom, seed, share link, History, Saved, or copy text.
5. Or tap Just Play beside Generate Kingdom. In the pop-up, choose the number of players and expansions, then press Just Play. Just Play ignores the expansions ticked on the page. The dice tumbles, then Just Play randomly picks that many expansions, a genre, and 0 to 2 landscape cards from those expansions and builds the kingdom. Warnings use the Options settings after Just Play finishes.
6. Random sets, in Expansions, changes only the ticked expansions, choosing from every set. Generate afterward, or adjust the selection yourself.
7. Open Standard sets, at the bottom of the page below History and Saved, to browse the recommended kingdoms from the rulebooks. The panel starts collapsed. Choose an expansion, then tap a set to load that exact kingdom, including its landscapes and the setup details the rulebook specifies. Loading a set selects the expansions that kingdom uses, so setup notes and rerolls match it. Your player count stays the same.

Just Play adds landscape cards only from the expansions it picked. If the kingdom needs an Ally or Prophecy, that card is added only when its expansion was picked. A Trait can appear only if Plunder was picked.

Manual expansion ticks still control a normal Generate. Random picks do not depend on the current ticks, and pressing the button again chooses from every expansion again.

Card buttons:

- **Reroll** swaps that card for another from the ticked expansions that best fits the current genre and options. The same choice is used when you ban a card and it has to be replaced. A landscape reroll stays within the landscape rules for that genre, and a Trait keeps a pile to sit on.
- **Reroll all landscapes** replaces every landscape at once. New landscapes can come from any ticked expansion, not only the expansion the old landscape came from. The result keeps the same number of Events, Landmarks, Projects, and Ways the kingdom already has. A Prophecy stays required when an Omen is in the kingdom, an Ally stays required when a Liaison is in the kingdom, and a Trait is replaced only when the kingdom already has one. The Trait still points at an Action pile. Landscapes cannot be locked, so none are held back. The kingdom cards and the seed stay the same. The button is hidden when the kingdom has no landscapes, and disabled when the ticked expansions have no other landscape to use.
- **Rules** opens a pop-up with that card's current official rules, official clarifications, and any errata. Tapping the card itself opens the same pop-up. The Dominion Strategy Wiki link is at the end of the pop-up. Split piles, Knights, and Castles use the same Rules button as every other card. That button, or tapping the card, opens one pop-up with a tab for each card in the pile. Related cards, such as Madman or a Heirloom, can be opened from the same pop-up. Closing it leaves the kingdom and History unchanged.
- **More** contains Lock and Ban. The menu opens over the card and does not change the card's size. Lock keeps the card when you generate again, and a locked card says Locked. Ban hides it. Undo brings the last ban back, and the banned-card list can remove a ban later. Landscape cards show Ban directly, because landscapes cannot be locked.

## Options

- **Players** sets setup counts such as Victory piles, Curses, Ruins, Colony, Castles, VP tokens, and Sun tokens. New users start at 4 players. A player count already saved in the browser is kept. Changing the player count updates the current kingdom's setup checklist, copy text, and share link immediately. The cards, landscapes, and seed stay the same. A saved kingdom stores the player count it was saved with, so opening it later restores that same setup. Changing the player count afterward updates the current kingdom and its History entry, and leaves the named saved copy unchanged until you save again.
- **Kingdom size** is 10 to 14 piles. 10 is the standard game.
- **Landscapes** adds 0 to 4 Events, Landmarks, Projects, or Ways. An Ally or Prophecy is added when the kingdom needs one. A Trait sometimes appears if Plunder is selected.
- **Min. expansions** requires the kingdom to use at least that many selected sets.
- **Platinum & Colony** and **Shelters** can be automatic, always on, or off.
- **Spread across expansions** prefers a mix of the selected sets.
- **No Attacks** removes Attack cards. A split pile counts as an Attack if any card in it is an Attack.
- **Need 2+ cheap cards** asks for at least two cards costing $2 to $3.
- **Seed** replays a kingdom. Leave it blank for a new random seed on every Generate Kingdom press. Typing a seed and pressing Generate uses that seed with the current settings. **Replay this seed** fills in the current kingdom's seed so the next Generate can rebuild it. The seed in use is shown under Options.

Except for Any (pure random), genres favor at least two cheap opening cards that do not need a Potion. If a genre or option cannot be fully satisfied, the app still builds the closest kingdom it can and shows a warning.

## Genres

- **Any (pure random):** no scoring.
- **Engine:** Villages, draw, +Buy, and trashing. Some Engine kingdoms also include one Attack.
- **Big Money+:** money cards and a few strong terminal cards, with few Villages.
- **Attack-heavy:** about 4 or 5 Attacks and some Curse-givers, plus a trasher or defense card.
- **Peaceful:** no Attacks, with Villages and draw.
- **Trash & Build:** trashers and gainers.
- **Curse Fest:** Curse-givers, plus trashing and Reactions.
- **Alt-VP / Gardens-style:** alternate Victory cards, +Buy, and gainers.
- **Villages & Multipliers:** Throne Room-style cards, Villages, and draw.
- **Sloggy / Draw-light:** Curses and Attacks, with little draw.
- **Quick Setup:** cards that need no extra piles, tokens, or mats.
- **Beginner Friendly:** simple cards, no harsh Attacks, and a few clear ways to build a deck.
- **Treasure Hunt:** special Treasures and cards that interact with Treasures.
- **Pile Race:** cheap cards, +Buy, and gainers.
- **Long Game:** Duration cards, Projects, and other later payoffs, with money and draw.
- **Surprise Me:** picks a genre the selected expansions can support, then shows which genre it chose. The same seed picks the same genre.

## Reading the cards

The stripe on top of a card matches the organizer divider color for that pile, not the expansion:

- Yellow: Treasure, and Ally cards
- Green: Victory, including Landmarks
- Purple: Traits
- Orange: Duration, including Projects
- Blue: Reaction, including Ways and Prophecies
- White: Action, Night, Events, and other piles

The icon and set name on the card still show the expansion. Expansion glyphs are black in the light theme and light in the dark theme, so they stay visible. The cost badge stays in the top-right corner and shows coins, Potions, or Debt. Long names wrap beside it, and a single long word shrinks slightly if it would not otherwise fit. A `+` means you may overpay. A `*` means the cost can change during the game. Split piles list the cards inside them, and their Rules pop-up shows each card in the pile. Farm is the current name of the Intrigue card formerly called Harem.

## Standard sets

Standard sets, at the bottom of the page, are the recommended kingdoms from the current Dominion rulebooks. Where a newer rulebook reprinted a set with current cards, that version is used. Farm is loaded wherever an older printing still says Harem. A set is left out when it needs a card that is not in the current edition and no current rulebook reprinted a replacement. Promos have no rulebook recommended kingdoms.

Some sets name extra setup, such as a Young Witch Bane, Druid Boons, a Ferryman or Riverboat card, a Way of the Mouse card, or the pile a Trait goes on. Those details appear in the setup checklist. Prosperity sets use Platinum and Colony. Dark Ages sets use Shelters. Invasion Fleet and Distant Hordes include the extra Attack pile that Approaching Army asks for, so those two kingdoms have 11 piles.

## Saving and sharing

The browser remembers the selected expansions, options, bans, history, and the current kingdom, including rerolls and locks. Reloading the page restores that kingdom.

**Copy text** copies the kingdom and setup notes. **Copy share link** copies a link that opens the same settings and the same kingdom. **Share** opens the phone share sheet with the kingdom text and that link. If sharing is not available, Share copies the text and link instead. A successful copy briefly marks the button and shows a short message that fades away. If copying fails, the app asks you to copy the text yourself. Older links that contain only a seed still generate from that seed and the opener's current settings.

History keeps the last 10 kingdoms. Each entry shows a numbered game with the date and time and genre on the first line, then the expansions, then the player count, seed, and a short preview of the cards. The current kingdom is marked. Tap an entry to restore that kingdom exactly. Older entries without a saved time are shown without a date. Exact duplicate entries are not saved again. Rerolling a card or landscape, using Reroll all landscapes, or banning a card, updates the matching History entry and marks it Rerolled. A toast then offers Undo for a few seconds. Undo restores the kingdom, bans, and History to the state before that change. If the current kingdom came from Saved, a share link, or after History was cleared, the reroll adds a History entry and later rerolls keep updating that same entry. Undo ban updates the entry too. Restoring the entry brings back the final version. A named saved kingdom stays unchanged.

**Save** stores the current kingdom, including rerolls, in Saved, briefly confirms the save, and shows a short confetti burst. If the browser cannot store it, the page shows an error. You can name the save and rename it later. Saved kingdoms stay until you delete them, even if History is cleared or rolls past 10 entries. Changing the current kingdom does not change a saved copy. Tap a saved kingdom to restore it.

## Home Screen and offline use

On iPhone, open the live site in Safari, tap Share, then Add to Home Screen. The Home Screen icon opens the randomizer without the Safari toolbar, using the notch, Dynamic Island, and home indicator safe areas. After you scroll, a slim title bar sits under the status bar, and kingdom cards pass behind that bar and the Generate bar. Both bars use a light frosted background, so the cards stay clearly visible underneath. Splash screens, the standalone status bar style, and the Home Screen icon apply only when the app is opened from that icon. In a normal Safari tab, those launch screens do not appear. Safari can still tint its toolbar from the page theme color. After the first visit, the page, rules, fonts, icons, and splash screens are stored so a kingdom can still be opened offline. When you are online, the app checks for a newer page and rules file, so an update is not stuck behind an old copy. Rules load after the page, so the first screen can appear before the rules file finishes. The rules popup and Just Play panel slide up from the bottom and can be dragged down to dismiss.

## Setup checklist

Until a kingdom is generated, the Kingdom section asks you to tap Generate Kingdom, and Copy, Share, Save, Banned cards, the setup checklist, and the sort control stay hidden. The checklist is a plain list of what to put out for that game. It is not a set of checkboxes.

## Run it locally

Open `index.html` in a browser, or serve the repository folder with any static file server. Keep `rules.js`, `manifest.webmanifest`, `service-worker.js`, and the `Icons`, `fonts`, and `splash` folders next to `index.html` so the rules pop-up, expansion icons, typefaces, splash screens, and offline cache load. The service worker needs a local server or the live site. Opening the file directly still runs the randomizer, without offline caching.

## Rules pop-up

Rules are bundled in `rules.js`, so the pop-up opens without a network request. Each entry summarizes the current official card rules, the official rulebook clarifications, and official errata when a later printing or rules update changed the card. The current rules are shown first. A changed card says what earlier printings did. If a card has no errata, the pop-up does not mention errata. The notes are summaries, not a reprint of the published wording. The Sources line links to that card on the Dominion Strategy Wiki and to the official rulebook page where that card's rules are described. The page number is the PDF page, which is the page the link opens. Every device, including iPhone and iPad, uses the `#page=N` link. Promo cards link to the official promo rules page.

Sources are the current Rio Grande Games rulebooks and the Dominion Strategy Wiki, which records the latest official card text, official FAQ, and errata. Where a posted rulebook still describes an earlier printing, the later official errata is used and the change is noted. Promo cards use the official promo clarifications published by Rio Grande Games, checked against the wiki.
