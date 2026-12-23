# Fréquence

**English** · [Français](README.fr.md) · [简体中文](README.zh-CN.md)

**Have you ever tweeted at 05:17?** What about every one of the 1,440 minutes in a day?

Fréquence turns your Twitter / X archive into a map of your posting habits. Pick a minute to read what you wrote, or click your busiest week to find out what was happening.

[**Try the demo**](https://vicnent.github.io/tweet-analyzer/?lang=en&demo=1) · [Open the dashboard](https://vicnent.github.io/tweet-analyzer/?lang=en) · [Download the offline HTML](https://vicnent.github.io/tweet-analyzer/download.html?lang=en)

[![Sample data. Each row represents an hour, each column a minute. 1,157 out of 1,440 minutes contain a tweet.](assets/minutes.svg)](https://vicnent.github.io/tweet-analyzer/?lang=en&demo=1)

*The demo contains 20,251 fictional tweets. Its archive covers 1,157 distinct minutes of the day. At 05:17, the count is zero.*

## Use your own archive

1. Open the dashboard online, or [download Frequence.html](https://vicnent.github.io/tweet-analyzer/download.html?lang=en) and open it in a recent desktop browser. If the download doesn’t start automatically, click the download button. You can also [download the repository ZIP](https://github.com/Vicnent/tweet-analyzer/archive/refs/heads/main.zip) and open `docs/index.html` after extracting it.
2. Select your X archive ZIP. You can also unzip it and select the `data` folder, or choose `tweets.js` together with every `tweets-part*.js` file.
3. Check the time zone, set to Paris by default. In **Hours & minutes**, pick a cell to see the count. Select **Read tweets** to open its entries.

## What can you find?

| Question | View |
| --- | --- |
| Which months and ISO weeks were the busiest? | Overview |
| How long did it take to cover half the clock? | Hours & minutes |
| What was my busiest rolling hour? My longest break? | Records |
| What share of likes came from my top 1% of tweets? | Engagement |
| How has the share of replies changed over time? | Year by year |
| What did I write about a particular topic? | Explore |

Filters apply to all views. Each tweet ID counts once. Rankings for likes and retweets received exclude posts you reposted. Counts reflect the archive export date.

## Privacy and exports

The dashboard runs in your browser. The app reads tweet files locally, skips direct message files and uses no analytics or third-party scripts. Opening a hosted copy requests the page from its host. The downloaded HTML also works with the network disconnected. Clicking a tweet’s external link opens X.

The JSON summary omits tweet text, handles and tweet IDs. Its timestamps and activity patterns may still be personal. The tweet CSV includes text and IDs. Keep archives and exports outside this repository.

[Build and tests](DEVELOPMENT.md) · Independent project, unaffiliated with X.
