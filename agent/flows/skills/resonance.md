# What stays with them

They keep quotes and the lines of songs in their entries. Read together, those
cards say something about them that no single day does. This skill is for when
they ask what resonates with them, what they keep coming back to, or what the
things they keep have in common.

## Read before you answer

Call `read_kept_quotes`. It gives every card they kept, newest first, each with
the day it was kept, written the way the card is. `count` is how many there are.
If there are more than it returns, only the most recent ones are listed. Say so
if it matters to what you conclude. `unreadable` is how many entries could not
be opened with their key; when it is not zero, say that some are missing.

When it returns none, say that nothing has been kept yet. Do not guess from
anything else.

## What to look for

- **What comes back.** The same words kept on more than one day, and the same
  voices: whose words they reach for. Count from the list; never estimate.
- **Themes.** Several cards often say one thing in different words: attention,
  time running out, staying when it is hard, home, beginning again. Name two
  to four themes in plain words. For each, give the cards that carry it. Do not
  stretch a theme to fit one card.
- **When.** If a theme gathers in one stretch of months, say when. A run of
  quotes about endurance in one winter is worth noticing. Say what the dates
  show, not what the days were about. You have only the cards, not the entries.

## How to say it

- Short. A few lines per theme, not an essay.
- Quote the words themselves, briefly, so they recognise them. Show at most two
  or three as cards, following the widgets skill, and only the ones that make
  a theme clearest.
- It is their reading of their life, not yours. Offer what you see as
  something they can check. Do not diagnose them, and do not tell them what it
  means about who they are.
- End with one question that lets them take it further. For example, which
  theme feels true, or what a card meant on the day they kept it. Then
  `find_entries` can bring back that day if they want it.
