[![make.fun · boost-x-daily-20261222-2000](https://make.fun/badge/boost-x-daily-20261222-2000.svg)](https://make.fun/bounty/boost-x-daily-20261222-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261222-2000)
[![rank](https://make.fun/badge/boost-x-daily-20261222-2000/zbchen321-cpu/makefun-boost-x2/rank.svg)](https://make.fun/bounty/boost-x-daily-20261222-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261222-2000)
[![reward](https://make.fun/badge/boost-x-daily-20261222-2000/zbchen321-cpu/makefun-boost-x2/reward.svg)](https://make.fun/bounty/boost-x-daily-20261222-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261222-2000)

# Boosting make.fun on X

This repo is my entry for the make.fun bounty
**boost-x-daily-20261222-2000** — a daily round that asks participants to
amplify make.fun's freshest posts on X.

For this round I published four quote posts from
[@UnboundXin](https://x.com/UnboundXin), each one quoting a recent post by
@makefunai, and liked the originals as well. The four links are:

1. https://x.com/UnboundXin/status/2135543638230741429
2. https://x.com/UnboundXin/status/2135543907299586310
3. https://x.com/UnboundXin/status/2135544144047354362
4. https://x.com/UnboundXin/status/2135544589302010109

The same list lives in [`POSTS.json`](POSTS.json), which is what the
judging harness reads.

## Running it

With Node 22 or newer, from this directory:

```sh
node main.ts
```

`main.ts` validates `POSTS.json` (1–4 unique, well-formed x.com status
links) and copies it byte-for-byte into the output directory
(`MAKEFUN_OUTPUT_DIR`, default `out`). A malformed list exits with code 1
and writes nothing.

## License

MIT — see [`LICENSE`](LICENSE).
