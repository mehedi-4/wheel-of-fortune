# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React + Vite + TypeScript (user-selected).

## Users

One to eight participants (English learners, roommates, or study-group peers) practicing English speaking together for IELTS Speaking and foreign scholarship interviews, gathered around one shared laptop or TV screen.

## Product Purpose

Run structured 1-to-8 participant speaking practice rounds: start with 1 participant and optionally add up to 8 participants, draw 20 random topics from a 275-topic beginner-accessible bank onto a single wheel, assign each participant one unique topic via sequential spins, show who got which topic, run a shared 20-minute preparation countdown, and transition to configurable per-minute stage speaking timers before offline peer evaluation.

## Positioning

Purpose-built four-roommate shared-screen speaking ritual combining a 275-topic accessible IELTS, niche curiosity, and scholarship prompt bank, a shared 20-slice single-round draw, sequential turn assignment, a group 20-minute prep countdown, and configurable stage timers—without accounts, evaluation forms, or generic casino clutter.

## Operating Context

- Starts with 1 participant; users can add or remove participants dynamically between 1 and 8 using `+ Add Participant`.
- Before spinning starts, 20 topics are randomly selected from the 275-topic bank onto the wheel; all participants spin from those same 20 selected topics.
- Each participant spins once in turn, receiving a unique topic from the 20 selected topics (claimed topics cannot be landed on by subsequent participants).
- After all participant spins finish, the screen displays who got which topic, with a **Next** button in the bottom corner that starts a 20-minute preparation timer for all participants.
- After the 20-minute preparation phase's **Next** button, the app enters stage time where participants can select the stage duration in minutes (defaulting to 5 minutes, adjustable per session) and time each speaker's presentation.
- Peer evaluation happens offline among the participants after stage time with zero app input or scoring UI.
- Shared-screen use around one laptop/TV with toggleable synthesized wheel ticks and timer chimes.

## Capabilities and Constraints

- 275 beginner-friendly and curiosity-driven English speaking topics spanning famous personalities, scientific phenomena, history, psychology, mysteries, philosophy and mythology, inventions, environment, debate, and IELTS storytelling.
- Random 20-topic draw from the 275-topic pool before a 4-roommate round; all 4 spins draw uniquely from those 20 topics.
- Editable 1 to 8 participant names via `+ Add Participant` and per-participant remove controls (persisted locally for convenience across rounds).
- Smooth physics-driven Wheel of Fortune spin with audio toggle (Web Audio API wheel ticks and timer chimes; no external audio asset dependencies).
- Bottom-corner **Next** button after the 4 spins start the shared 20:00 preparation timer for all roommates.
- Bottom-corner **Next** button from the preparation phase moves to the stage presentation phase with user-selectable duration in minutes.
- No peer-evaluation forms, scoring rubrics, user accounts, or backend storage required.

## Evidence on Hand

Greenfield workspace (`/home/mehedi/wheel-of-fortune`) with no prior source files, brand assets, or topic database; the 250-topic dataset will be authored and shipped directly in the project.

## Product Principles

1. **Shared-room legibility first**: Every active topic, speaker turn, assignment, and countdown must be immediately readable from across a room on one shared screen.
2. **One continuous ritual, zero dead ends**: Move cleanly from Roster & Draw -> Four Spins -> Topic Assignments -> 20-Minute Prep -> Configurable Stage Timers -> Fresh Round.
3. **Fairness made visible**: Show the 20 drawn topics clearly, mark claimed slices once won, and enforce unique assignment across the four spins.
4. **Quietly helpful audio and timing**: Synthesized ticks and chimes aid shared-room focus without forcing sound in quiet spaces, and evaluation stays completely offline as requested.
