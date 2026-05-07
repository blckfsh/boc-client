# Business Logic: Book of Colors

This app presents the **Wordless Book**, a classic evangelical tool that tells the Christian salvation message through 6 colored pages. The primary users are youth and adults aged 13–25.

## Color Sequence & Meaning

The app presents a horizontal card-swipe carousel through these 6 pages in order:

1. **Gold** — *Heaven* (Rev 21:4, Rev 21:21)
   - God's wonderful home: no sickness, pain, or hunger; no death; perfect happiness
   - God loves us and wants us with Him
   - Summary: "There is something that prevents us from being with God"

2. **Dark/Black** — *Sin* (Rom 3:23, Rom 6:23)
   - Sin is anything that makes God unhappy: lies, disobedience, selfishness, hurt
   - All of us have sinned; our hearts are unclean
   - Punishment: we cannot be with God in heaven
   - We cannot fix this ourselves

3. **Red** — *Jesus* (Rom 5:8, Rom 6:23, Acts 13:30–31)
   - God sent His Son, Jesus, to earth — He is God and never sinned
   - Jesus took the punishment for our sins by dying on the cross
   - Jesus rose again on the third day
   - Summary: "Something amazing happened"

4. **White** — *Clean Heart* (1 John 1:9)
   - Our hearts can be made clean through Jesus's sacrifice
   - We must: admit we have sinned, believe Jesus died for us, invite Jesus into our lives
   - When we do these things sincerely, our hearts become clean

5. **Gold (again)** — *Restored Relationship* (John 1:12, John 3:16)
   - With clean hearts, we can be with God and become children of God
   - We can call God our Father
   - We can one day be with God in heaven
   - **This page includes an interactive prayer CTA:** "Pray with us" → navigates to prayer walk

6. **Green** — *Growth* (no specific verse)
   - Growth happens through talking to God, reading the Bible, and obeying Him
   - Emphasizes the ongoing relationship with Jesus

## App Structure

**Routes:**
- `/` — Landing page with app title and "Begin" button
- `/book` — Main carousel (6 color pages), horizontal swipe navigation
- `/prayer` — Line-by-line interactive prayer walk

**Navigation:**
- Horizontal card swipe between pages
- Prev/Next buttons (disabled on first/last page)
- Colored progress dots at bottom (tappable to jump to any page)
- From page 5 (Gold-2): "Pray with us" CTA navigates to `/prayer`
- From prayer: confirmation navigates back to `/book?page=5` (Green page)

**Content per Page:**
Each page shows:
- Full-bleed color background
- Title and summary text
- Three expandable/collapsible sections: Teaching Points, Questions, Bible Verses
- Empty sections do not render headings

**Interactive Prayer:**
Located on `/prayer` route, accessible from page 5 (Gold-2). The prayer is revealed line-by-line:
1. User taps "Next" to reveal each line
2. Lines fade in one at a time (10 total lines)
3. Progress counter shows `{current} / {total}`
4. After final line: button changes to "I prayed this prayer"
5. Clicking that button shows a confirmation screen
6. Confirmation navigates to `/book?page=5` (Green page)

## Sample Prayer (10 lines)
```
Dear Jesus,
Thank you for loving me.
I know that I have sinned.
I have done things that are wrong.
I believe that you died on the cross to take the punishment for my sins.
Please forgive all of my sins and make my heart clean.
Please come into my life and help me turn away from doing wrong.
Thank you that with a clean heart, I can have a relationship with you now
and will one day be with you in heaven.
In Jesus' name I pray. Amen.
```

## Visual Design

- **Style:** Clean & minimal — white space, flat design, page color as primary accent
- **Animations:** Smooth slide/fade transition between pages (280ms ease)
- **Responsive:** Fully responsive for mobile, tablet, desktop
- **Accessibility:** All interactive elements have `aria-label`, `aria-expanded`, `aria-current` attributes as appropriate

## Data Model

All content is static (no database, no server-side loading). The 6 pages and prayer lines are defined in `app/data/bookData.ts`:

```ts
interface BookPage {
  id: string;           // "gold", "dark", "red", "white", "gold-2", "green"
  bgColor: string;      // CSS var: "book-gold", "book-dark", etc.
  textColor: string;    // CSS var: "book-gold-text", etc.
  accentColor: string;  // for progress dots
  title: string;
  summary: string;
  teachingPoints: string[];
  questions: string[];
  verses: BibleVerse[];
  hasPrayer: boolean;   // true only on "gold-2" (page 5)
}

interface BibleVerse {
  reference: string;    // e.g. "Rev 21:4"
  text: string;
}
```

## State Management

- **Book carousel:** `currentIndex` (0–5) — local React state in `book.tsx`
- **Prayer walk:** `lineIndex` and `done` — local React state in `PrayerWalk` component
- **Cross-route navigation:** URL search param `?page=N` (SSR-safe, no sessionStorage)
