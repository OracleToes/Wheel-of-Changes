// The wheel of changes: the data and the maths. One source for the page
// (index.html) and the command line (cli.js).
(function (root) {
    "use strict";

    // A trigram is the place in a cycle, one line for each cut in two. From the
    // bottom: first or second half, quarter, eighth. First = unbroken (yang).
    const TRIGRAMS = ["☰", "☱", "☲", "☳", "☴", "☵", "☶", "☷"];

    // Row = the personal trigram (above), column = the universal trigram (below).
    const HEX_NAMES = [
        "䷀ 1: Qian (The Creative)", "䷉ 10: Lu (Treading)", "䷌ 13: Tong Ren (Fellowship)", "䷘ 25: Wu Wang (Innocence)", "䷫ 44: Gou (Coming to Meet)", "䷅ 6: Song (Conflict)", "䷠ 33: Dun (Retreat)", "䷋ 12: Pi (Standstill)",
        "䷪ 43: Guai (Breakthrough)", "䷹ 58: Dui (The Joyous)", "䷰ 49: Ge (Revolution)", "䷐ 17: Sui (Following)", "䷛ 28: Da Guo (Preponderance of the Great)", "䷮ 47: Kun (Oppression)", "䷞ 31: Xian (Influence)", "䷬ 45: Cui (Gathering Together)",
        "䷍ 14: Da You (Great Possession)", "䷥ 38: Kui (Opposition)", "䷝ 30: Li (The Clinging)", "䷔ 21: Shi He (Biting Through)", "䷱ 50: Ding (The Caldron)", "䷿ 64: Wei Ji (Before Completion)", "䷷ 56: Lu (The Wanderer)", "䷢ 35: Jin (Progress)",
        "䷡ 34: Da Zhuang (Great Power)", "䷵ 54: Gui Mei (Marrying Maiden)", "䷶ 55: Feng (Abundance)", "䷲ 51: Zhen (The Arousing)", "䷟ 32: Heng (Duration)", "䷧ 40: Xie (Deliverance)", "䷽ 62: Xiao Guo (Preponderance of the Small)", "䷏ 16: Yu (Enthusiasm)",
        "䷈ 9: Xiao Xu (Small Taming)", "䷼ 61: Zhong Fu (Inner Truth)", "䷤ 37: Jia Ren (The Family)", "䷩ 42: Yi (Increase)", "䷸ 57: Xun (The Gentle)", "䷺ 59: Huan (Dispersion)", "䷴ 53: Jian (Development)", "䷓ 20: Guan (Contemplation)",
        "䷄ 5: Xu (Waiting)", "䷻ 60: Jie (Limitation)", "䷾ 63: Ji Ji (After Completion)", "䷂ 3: Chun (Difficulty at Beginning)", "䷯ 48: Jing (The Well)", "䷜ 29: Kan (The Abysmal)", "䷦ 39: Jian (Obstruction)", "䷇ 8: Bi (Holding Together)",
        "䷙ 26: Da Xu (Great Taming)", "䷨ 41: Sun (Decrease)", "䷕ 22: Bi (Grace)", "䷚ 27: Yi (Corners of the Mouth)", "䷑ 18: Gu (Repair)", "䷃ 4: Meng (Youthful Folly)", "䷳ 52: Gen (Keeping Still)", "䷖ 23: Po (Splitting Apart)",
        "䷊ 11: Tai (Peace)", "䷒ 19: Lin (Approach)", "䷣ 36: Ming Yi (Darkening of the Light)", "䷗ 24: Fu (Return)", "䷭ 46: Sheng (Pushing Upward)", "䷆ 7: Shi (The Army)", "䷎ 15: Qian (Modesty)", "䷁ 2: Kun (The Receptive)"
    ];
    const HEX_SYMBOLS = HEX_NAMES.map(name => name.charAt(0));

    // Universal anchor: 2000-12-21 00:00:00 UTC
    const ANCHOR_U_SEC = Date.UTC(2000, 11, 21) / 1000;

    // From slow to fast. Each cycle is 8 times the next one; level 6 is 30375 / 4 seconds.
    const LAYERS = [
        { level: 1, key: "AEON",  name: "Epoch", length: "7.88y" },
        { level: 2, key: "MACRO", name: "Year",  length: "360d" },
        { level: 3, key: "MESO",  name: "Phase", length: "45d" },
        { level: 4, key: "MICRO", name: "Pulse", length: "5.6d" },
        { level: 5, key: "NANO",  name: "Watch", length: "16.9h" },
        { level: 6, key: "PICO",  name: "Shi",   length: "2.1h" }
    ];
    for (const layer of LAYERS) layer.seconds = 30375 / 4 * 8 ** (6 - layer.level);

    const mod8 = n => ((n % 8) + 8) % 8;

    // One layer at the time `now`. All times are in seconds since 1970.
    // Trigrams are 0-7, hexagrams 0-63. `past` and `future` are the hexagrams
    // before the last turn and after the next one.
    function layerAt(layer, now, anchorU, anchorP) {
        const step = layer.seconds / 8;
        const nU = Math.floor((now - anchorU) / step), nP = Math.floor((now - anchorP) / step);
        const u = mod8(nU), p = mod8(nP);

        const lastU = anchorU + nU * step, lastP = anchorP + nP * step;
        const last = Math.max(lastU, lastP);
        const next = Math.min(lastU + step, lastP + step);

        return {
            layer, universal: u, personal: p,
            past: (lastP === last ? mod8(p + 7) : p) * 8 + (lastU === last ? mod8(u + 7) : u),
            present: p * 8 + u,
            future: (lastP + step === next ? mod8(p + 1) : p) * 8 + (lastU + step === next ? mod8(u + 1) : u),
            turnsAt: next
        };
    }

    // All six layers, from slow to fast.
    const wheelAt = (now, anchorP = ANCHOR_U_SEC, anchorU = ANCHOR_U_SEC) =>
        LAYERS.map(layer => layerAt(layer, now, anchorU, anchorP));

    const Wheel = { TRIGRAMS, HEX_NAMES, HEX_SYMBOLS, ANCHOR_U_SEC, LAYERS, wheelAt };
    if (typeof module !== "undefined" && module.exports) module.exports = Wheel;
    else root.Wheel = Wheel;
})(this);
