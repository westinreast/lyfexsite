# Blog post format
One file per post: `content/blog/<slug>.md`. The slug is the web address: `lyfex.ai/blog/<slug>/`.

    ---
    title: Plain title, 60 characters or fewer
    description: One sentence for the search result, 155 characters or fewer
    query: the search this post answers
    status: draft            # draft or published; only the owner's yes makes it published
    published:               # YYYY-MM-DD, set when published
    updated:
    reviewed:                # YYYY-MM-DD the owner read it
    cta: calculator          # calculator, quiz or app
    ad:                      # optional: which LyfeX card, a name from src/blog/ads.ts (else picked by topic, then cta)
    video:                   # optional YouTube link
    sources:
      - id: hall2011
        title: Exact paper or page title
        by: Authors or organisation
        year: 2011
        url: https://doi.org/...
        checked: 2026-12-28   # the day somebody opened it and confirmed the claim
        supports: One line: which claim in the post this backs
    ---
    Body in Markdown. Cite with [^hall2011]. Headings start at ##.
    Start with the answer in two or three sentences. 700 to 1,300 words.

Rules
- Every number or health claim has a citation, or says it is our rule of thumb.
- A claim about LyfeX must be true in the live app.
- No diagnosis or treatment advice, no invented quotes, reviews, results or people.
- No em-dashes, exclamation marks or emoji. "goal", never "target".
- Link to at least one other LyfeX page and one other post when one fits.
