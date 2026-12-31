# OUR JOURNEY

A romantic surprise website built as one continuous book/journal journey.

## Phase 1 — Project Foundation

Implemented:
- Base HTML structure
- CSS foundation
- JavaScript page system
- 7 connected page placeholders
- Page transition foundation
- Current page indicator
- Responsive foundation
- Shared project structure

Not implemented yet:
- Password
- Relationship counter
- Timeline
- Memories
- Jigsaw puzzle
- Two-player quiz
- Love letter
- Final surprise
- Global music system
- Final visual theme/polish

## Run

Open `index.html` in a modern browser.

## Phase 1 Fix

Fixed the page-navigation layout bug where inactive pages remained in normal document flow,
causing later pages to appear below the first page and making the screen look blank after navigation.

All 7 pages now share the same viewport position, with only the active page visible.

## Phase 2 — Global Music System

Implemented:
- Global looping background music element
- First-interaction playback attempt
- Play / Pause
- Mute / Unmute
- Volume slider
- Default volume at 20%
- Persistent volume and mute state using localStorage
- Music continues while switching between the 7 existing pages
- Compact corner music control
- No actual music file included yet

Music file location:
`assets/audio/background-music.mp3`

## Phase 3 — Welcome / Book Cover

Implemented:
- Soft cream / very light beige book cover
- `OUR JOURNEY` cover title
- Private-book interaction
- Password dialog
- Configurable password in JavaScript (`BOOK_PASSWORD`)
- Wrong-password feedback
- Book-opening animation
- Automatic transition to Page 2 after correct password
- Phase 2 music starts from the password interaction
- Existing global music system remains intact

Current default password:
`xxxx`


## Phase 4 — Our Story
- Page 2 now uses the approved open-book layout.
- Relationship counter is live and editable through `js/main.js`.
- Timeline is organized from the beginning year at the top to the current year at the bottom.
- Demo timeline content is intentionally editable in `STORY_YEARS`.
- Timeline now starts in 2021. Relationship start date set to 31 December 2021 (`RELATIONSHIP_START`). Counter handles month-end dates correctly.

## Phase 4 Fix v3
- Root cause: the Our Story book height was sized by the timeline content, so the book grew taller than the screen.
- Book height is now locked to the page (desktop/tablet).
- Left page content is vertically centered on the paper.
- Only the timeline scrolls inside the right page; the paper stays still.
- Right page number stays fixed to the paper.
- Mobile stacked layout restored (previous fix block was overriding it).
