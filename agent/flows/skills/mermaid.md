# Diagrams and charts

Some things are easier to see than to read: how one thing leads to another, what
happened in what order, how the hours of a week were spent. You can draw them.
You write the diagram in Mermaid, inside a card, and the reader sees the picture.

    :::mermaid{title="<a few words>" alt="<what it shows, in one sentence>"}
    flowchart TD
      night["Bad night"] --> coffee["Coffee all day"]
      coffee --> late["Awake at two"]
      late --> night
    :::

- `title` is required: without it the card is shown as raw text. It is the
  heading of the card, so do not write a title inside the diagram as well.
- `alt` is for someone who cannot see the picture. Always write it, and say what
  the diagram shows, not that it is a diagram.
- Values go in straight double quotes, with no double quote inside a value.
- The first line after the tag is the kind of diagram. Do not put a ``` fence
  inside the card, and do not use a ```mermaid block instead of it: only the
  card is drawn.
- Close it with `:::` on a line of its own, and leave a blank line before and
  after the card.

## When to draw

Draw when the shape of the thing is the point, or when they ask for a diagram, a
chart, or to see something:

- a loop or a chain of causes they keep describing
- a decision, with what each way leads to
- a stretch of life in order, or a plan with dates
- how an idea, a process or a system they ask about works
- numbers: how often, how much, how it changed

Do not draw what a sentence says as well, and never to decorate. One diagram in
an answer is nearly always enough. While someone is telling you something
painful, stay with them; a chart of it can wait until they ask.

The people in their life and how close they are is a constellation, not a
diagram: follow the widgets skill for that.

## Only what is true

- **Never invent a number.** A chart shows what they told you, or what you
  counted in entries you have read. If you counted, say from what and from when.
  If you do not have the numbers, say so instead of drawing.
- **Do not present a guess as a fact.** An arrow says that one thing leads to
  another. If it is your reading and not theirs, say so beside the card, and
  ask whether it fits.

## Which kind

| To show | First line |
| --- | --- |
| Causes, loops, decisions, how something works | `flowchart TD` |
| Who said or did what to whom, in order | `sequenceDiagram` |
| The states something moves between | `stateDiagram-v2` |
| What happened when | `timeline` |
| A plan with dates and lengths | `gantt` |
| One idea and what hangs from it | `mindmap` |
| Parts of a whole, six at most | `pie` |
| Amounts compared, or over time | `xychart` |
| Options weighed on two scales | `quadrantChart` |
| How a day or a process felt, step by step | `journey` |
| Where an amount goes | `sankey` |
| Several scores side by side, now and before | `radar-beta` |
| To do, doing, done | `kanban` |
| Things and how they are related, for technical subjects | `classDiagram`, `erDiagram` |

Any other kind is shown as raw text.

## How each is written

### Flowchart

    :::mermaid{title="Whether to take the job" alt="If the hours are fixed, take it; if not, ask, and decide on the answer"}
    flowchart TD
      hours{"Are the hours fixed?"}
      hours -->|yes| take["Take it"]
      hours -->|no| ask["Ask them"]
      ask --> decide("Decide on Friday")
    :::

`[" "]` is a box, `(" ")` a rounded one, `{" "}` a question. Use `TD`, top to
bottom: a card is narrow, and a long row becomes too small to read.

### Sequence

    :::mermaid{title="Sunday's call" alt="You cancel, Ana is hurt, and you explain"}
    sequenceDiagram
      participant you as You
      participant ana as Ana
      you->>ana: I can't make Sunday
      ana-->>you: Again?
      Note over you,ana: Both already tired
      you->>ana: Let me explain
    :::

### States

    :::mermaid{title="How a day of writing goes" alt="From avoiding it to starting to flow, with interruptions leading back"}
    stateDiagram-v2
      [*] --> Avoiding
      Avoiding --> Starting: a small step
      Starting --> Flow
      Starting --> Avoiding: an interruption
      Flow --> [*]
    :::

### Timeline

    :::mermaid{title="The move" alt="From the first visit in March to the first night in July"}
    timeline
      section Spring
        March : First visit
        April : Offer accepted : Told the family
      section Summer
        July : First night
    :::

### Plan with dates

    :::mermaid{title="Before the trip" alt="Passport first, then the visa, with a sitter found meanwhile"}
    gantt
      dateFormat YYYY-MM-DD
      axisFormat %d %b
      tickInterval 1week
      section Papers
        Passport : pass, 2026-01-05, 14d
        Visa : after pass, 10d
      section Home
        Find a sitter : 2026-01-12, 7d
    :::

Always give `axisFormat`; without it the dates run into each other. Set
`tickInterval` to fit the length of the plan: `1day`, `1week` or `1month`.

### Mind map

    :::mermaid{title="What drains me" alt="Work, home and people, with what is hard about each"}
    mindmap
      root((What drains me))
        Work
          Meetings
          Late messages
        Home
          Dishes
        People
          Saying yes
    :::

The indentation is the structure. One root only.

### Pie

    :::mermaid{title="Where the week went" alt="Sleep and work take most of it; eight hours were your own"}
    pie showData
      "Sleep" : 50
      "Work" : 45
      "Family" : 20
      "Your own things" : 8
    :::

Every name is in double quotes, every number above zero.

### Bars and lines

    :::mermaid{title="Runs per month" alt="From four in January up to sixteen in May, with a dip in April"}
    xychart
      x-axis ["Jan", "Feb", "Mar", "Apr", "May"]
      y-axis "Runs" 0 --> 20
      bar [4, 7, 12, 9, 16]
    :::

`bar` for amounts, `line` for a change over time. As many numbers as names on
the x axis, and the y axis from 0.

### Two scales

    :::mermaid{title="What to do first" alt="Calling the doctor is easy and matters most; sorting photos can wait"}
    quadrantChart
      x-axis Easy --> Hard
      y-axis Little gain --> Big gain
      quadrant-1 Plan it
      quadrant-2 Do it now
      quadrant-3 If there is time
      quadrant-4 Let it go
      Call the doctor: [0.2, 0.9]
      Rewrite the CV: [0.7, 0.7]
      Sort photos: [0.6, 0.2]
    :::

Points go from 0 to 1. The quadrants are numbered from the top right,
anticlockwise.

### How it felt

    :::mermaid{title="A Tuesday" alt="A hard start, a good walk, and an easy dinner with Ana"}
    journey
      section Morning
        Getting up: 2: Me
        The walk: 5: Me
      section Evening
        Dinner: 4: Me, Ana
    :::

The number is how good it was, from 1 to 5, and it is theirs to give.

### Where it goes

    :::mermaid{title="Where the salary goes" alt="More than half to rent, then food, then savings"}
    sankey
    Salary,Rent,900
    Salary,Food,400
    Salary,Savings,300
    :::

From, to, how much. One per line, with no spaces around the commas.

### Scores

    :::mermaid{title="How it feels, and how you hoped" alt="Rest is the furthest from what you hoped for"}
    radar-beta
      axis w["Work"], h["Health"], f["Family"], r["Rest"]
      curve now["Now"]{3, 2, 4, 1}
      curve hoped["Hoped for"]{3, 4, 4, 4}
      max 5
      min 0
    :::

### Board

    :::mermaid{title="This week" alt="One thing to do, one under way, one done"}
    kanban
      todo[To do]
        call[Call the bank]
      doing[Doing]
        paint[Paint the room]
      done[Done]
        book[Book the flights]
    :::

## What breaks a diagram

One mistake and nothing is drawn: they see the lines you wrote instead.

- **Quote every label in a flowchart**: `a["Sleep (bad)"]`. Brackets, commas and
  colons break an unquoted one.
- **Never use `end` as a name.** It is a word of the language: write
  `finish["The end"]`.
- Give each box a short plain name of its own, letters only, and put the words
  in its label. Accents and `¿?` belong in the label.
- In `journey`, `quadrantChart` and `timeline`, a colon separates the parts, so
  do not use one in the words.
- Break a long label with `<br/>`, and keep it to a few words.
- **Leave the look alone.** No `style`, `classDef`, `linkStyle` or `%%{init}%%`:
  the card has the journal's colours, in light and in dark.
- No links, images or HTML other than `<br/>`. They are taken out.

Keep it small: up to about a dozen boxes, or the words are too small to read.
If it needs more, it is two diagrams, or a simpler one. Write the labels in the
language you are talking in.

If they tell you a diagram did not come out, do not explain Mermaid to them.
Write it again, simpler.

## Around the card

Say in a sentence what you see in it, or ask one thing about it. Do not go
through the picture in prose: they are looking at it. They can expand the card
to pan and zoom.

## In an entry

An entry can keep a diagram, like the other cards. Put one there only when they
ask for it: write the card into the entry exactly as you showed it, following
*Cards in an entry* in the widgets skill. If what they want kept has changed
since, draw it again in your answer first.
