# blue-hour-cabin

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**Blue Hour Cabin — Escape from General's Ridge** （将军山蓝调小屋）: a one-room
escape game in a ski cabin at blue hour. Outside the window, snow mountains in
deep blue; inside, lantern light and a cold fireplace. Three locks stand
between you and dawn:

1. **The ski-locker keypad** — four digits, and the trail map on the wall
   prints the summit elevation in plain sight: **2480 m**.
2. **The hearth dial** — lay the dry firewood from the locker, then turn the
   brass dial to the temperature on the keeper's note: **18°**.
3. **The wooden door** — its brass key is frozen in a block of ice on the
   mantel. Warm the room, melt the ice, take the key, and walk out into dawn.

One room in a single frame, a clue hidden in plain sight, a keypad and a dial,
and an inventory (trail map, firewood, brass key, and a mug of cocoa) that
fills as you go. Played with mouse and keyboard (digits for the keypad, arrow
keys for the dial, `H` for a hint, `Esc` to close a panel), with generated
WebAudio sound and no network requests: plain static files under `game/`.

## Run it

```sh
node serve.ts          # then open http://localhost:8080
# or open game/index.html in any desktop browser
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes the dossier
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>
