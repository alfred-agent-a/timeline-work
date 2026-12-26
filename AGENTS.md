# Notes for AI agents

More than one AI works on this project, sometimes on the same day. Read this first.

## Which repo is the real one

**`arthur-fox/the-everything-timeline` is the only source of truth.** Its `main` publishes https://theeverythingtimeline.com/.

`alfred-agent-a/timeline-work` is a **drop-off copy, not a second version**. It exists because Claude's GitHub app isn't installed on Arthur's personal account, so Claude can't push branches here. Claude pushes a branch to the copy, opens a pull request from it to this repo, and merges it here as `alfred-agent-a`. Arthur agreed to this on 24 Dec 2026.

- Never treat the copy as current, build a site from it, or merge anything into its `main` that isn't already in this repo's `main`.
- If you can push branches to this repo directly, do that and ignore the copy.
- If the app is ever installed here, or this repo moves to the OMA-AFOX organisation, the copy is no longer needed. Ask Arthur before deleting it.

## Daily work

Claude does a small step every day, about one country a week, following `docs/DAILY.md`. Nothing from it goes live until Arthur says yes. If you are another AI, don't start country work of your own; ask Arthur first.

## Before you start

1. Fetch this repo's `main` and branch from it, every time. Another agent may have merged since you last looked.
2. Look at the open pull requests, so you don't redo or collide with work in progress.
3. Find where things stand in `ROADMAP.md` (search for `**Now:`). `README.md` explains how the code is laid out.

If you use the copy, bring it up to date first. This only ever moves it forward:

```bash
git remote add work https://github.com/alfred-agent-a/timeline-work   # once
git fetch origin && git push work origin/main:main
git checkout -b my-change origin/main
# … commit, then:
git push -u work my-change
```

Then open the pull request at `https://github.com/arthur-fox/the-everything-timeline/compare/main...alfred-agent-a:timeline-work:my-change?expand=1`. Pull requests from the copy may not get a preview link, so test locally.

## Adding or refining a country on the globe

- **See what is already there first.** From 1501 many states come from the nations layer (`src/globe-nations-head-start.js`), not from the country packs. Look at the globe for the country in 900, 1100, 1300, 1450, 1650 and 1810, note the real gaps, and fill only those.
- **One shape per place per year.** `check-nations.js` fails if a state is drawn twice. Don't raise its limit to get past it.
- **Look dates and places up** and name the page used. A right date on the wrong district is still wrong: the "Electorate of Saxony" was once drawn over Dresden in 1356, when it was a small duchy round Wittenberg.
- **Don't cut an empire to pieces** to make room for its parts. Draw the empire while it was the main power, and its parts when they were.
- **Look at the result.** Numbers of keyframes and "0 overlaps" say nothing about whether a visitor can read the map.

## Before you merge

- `npm run build` runs every check (about 3 minutes, or 6 after a change to any shape, because outlines are fitted to land again) and must pass.
- Passing checks don't prove that the page works, so open the built site too, on a desktop and a phone size. At least:
  - load `/`, wait for the globe, then press **Timeline**. The site opens on the globe, and the timeline was once blank after exactly this;
  - scrub across a few centuries and zoom in close. Leave it still for ten seconds: nothing should flicker or reload;
  - open one entry and check that its sources show.
- Merge only what Arthur has asked for or agreed to. Never force-push or delete history.
- After merging, publishing takes a few minutes, and browsers may keep the old page for up to ten more. Check the live site before saying that something is live.
- Update `ROADMAP.md` in the same pull request, including anything you left undone.
