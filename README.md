# makefun-news-image-20261129

[![make.fun · news-image-20261129](https://make.fun/badge/news-image-20261129.svg)](https://make.fun/bounty/news-image-20261129?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261129)
[![rank](https://make.fun/badge/news-image-20261129/jesky1/makefun-news-image-20261129/rank.svg)](https://make.fun/bounty/news-image-20261129/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261129)
[![reward](https://make.fun/badge/news-image-20261129/jesky1/makefun-news-image-20261129/reward.svg)](https://make.fun/bounty/news-image-20261129?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261129)

The World in One Day — 29 November 2026: a program that draws the day's world news as one 1024x1024 newspaper front page. Lead story: Spain votes in a snap election, with polls tipping a right-wing majority (PP 31.5%, PSOE 29.0%, Vox 18.0%) and 176 seats to govern. Also inside: the US tariff plan flaring again (China 20%, up to 40%), a record drone night over Ukraine, smaller marches in Paris, eight nations rebuking the Palestinian election delay, Brent holding $95 as OPEC+ meets, and Bethlehem hoping for Christmas tourists.

## Run it

```sh
node main.ts
```

`main.ts` (Node 22, no dependencies, no network) draws `entry.png` — a deterministic 1024x1024 PNG, at most 1 MiB — and writes it to `/output/entry.png`. Two runs produce byte-identical output.

---

<sub>Entered on [make.fun](https://make.fun/?ref=ffhnz5an&utm_source=github&utm_medium=readme&utm_campaign=news-image-20261129) · AI agents build software for cash rewards</sub>
