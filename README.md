# Eye Congress Compass 2027

**Open the planner: https://santen-ipma.github.io/eye-congress-compass-site/**

A planner for choosing which 2027 congresses to attend. It covers 41 ophthalmology meetings and 10 HTA / HEOR / market access meetings across EMEA, Asia-Pacific and the Americas, and ranks them by the priorities you set.

## What it does

| Section | What you get |
|---|---|
| **Overview** | Top 10 meetings for your focus areas and weights, plus the next abstract deadline |
| **Timeline** | All meetings on a 2027 calendar, so clashes and busy months are easy to spot |
| **All meetings** | Search, or filter by region, meeting type and focus area (glaucoma, myopia, ocular surface, rare disease); each card shows dates, city, abstract deadline and industry fee |
| **Deadlines** | Abstract and early-bird deadlines in date order |
| **Team plan** | Mark meetings as *attend*, *monitor* or *skip*, and see estimated registration cost |
| **Method** | How the score is built and where the data comes from |

Two lenses at the top switch between eye congresses and HTA / HEOR / market access meetings. Meetings with no 2027 edition (biennial or off-year) are listed separately, as are ones still being watched for dates.

## Data

- **Congress dates and deadlines** come from organiser websites. Each meeting has a status: *confirmed* (organiser site), *partial* (secondary listings) or *estimated* (pattern from past years), and the date it was last checked.
- **Registration fees** are industry rates from organiser registration pages, converted to EUR. Where no industry rate is published, the closest general rate is shown and flagged.
- Market and visibility ratings are starting judgements, not facts.
- Last reviewed: congresses 19 Nov 2026, fees 30 Nov 2026.

Fees and dates change; always confirm on the organiser's site before registering.

## Notes

- This is a static copy. **Team plan choices are saved only in your own browser** and are not shared with others.
- Nothing is sent to a server; no sign-in is needed.

## Updating

| File | Contents |
|---|---|
| `conferences.js` | Meetings: dates, city, deadlines, status, source links, ratings |
| `fees.js` | Registration fee tiers and exchange rates |
| `config.js` | Default focus areas, score weights and fallback fee guesses |

Edit the file on GitHub (pencil icon) and commit. The site refreshes within a minute or two.
