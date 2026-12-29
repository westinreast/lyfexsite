# Publishing a blog post

From idea to live. Commands run in the site folder. None of them pushes or deploys.

1. Pick one search from the list below. One post answers one search.
2. `npm run blog:new -- "Your title"` makes `content/blog/your-title.md`. The layout is in [FORMAT.md](FORMAT.md).
3. Write it. Open every source yourself, and put the day you checked it in `checked`.
4. `npm run blog:check` lists what to fix. ERROR must be fixed, warn is for you to judge. `npm run blog:links` checks the source links; "check by hand" means open it in a browser.
5. `npm run blog:preview`, then open the `.html` file it names on your phone and read the whole thing.
6. Happy with it? `npm run blog:publish -- your-title`. This records that you read it.
7. `npm test` and `npm run build`, then commit.
8. Put it live the usual way (merge into main and push). Then ask Google Search Console to index the address.

Every post gets two LyfeX cards by itself: one inside the text, one after the sources. The inside one is picked by topic, then by `cta`; `ad:` overrides it. A new card is one entry in `src/blog/ads.ts`.

## Searches still to write

From the 2026-12-28 search pass (`build/seo/seo.md` in the app project). Those phrases are things people type; none has a measured volume. Cross a line off when its post exists.

- maintenance calories to build muscle
- how to track macros for beginners
- should you train when sore
- what a readiness score means
- low HRV: what it can mean on a training day (general wellness, no medical advice)
- how to know when to deload, if the deload post does not already cover it
- hypertrophy training for beginners
- what a wearable can and cannot tell you about lifting

Written or drafted: adaptive TDEE, progressive overload, deload week.
