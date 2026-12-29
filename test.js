// node test.js — checks the table of hexagrams and the time of the turns.
"use strict";
const assert = require("node:assert");
const { TRIGRAMS, HEX_NAMES, LAYERS, ANCHOR_U_SEC, wheelAt } = require("./wheel.js");

// King Wen's order, hexagram 1 to 64, as lower + upper trigram.
const KING_WEN = "☰☰ ☷☷ ☳☵ ☵☶ ☰☵ ☵☰ ☵☷ ☷☵ ☰☴ ☱☰ ☰☷ ☷☰ ☲☰ ☰☲ ☶☷ ☷☳ ☳☱ ☴☶ ☱☷ ☷☴ ☳☲ ☲☶ ☷☶ ☳☷ ☳☰ ☰☶ ☳☶ ☴☱ ☵☵ ☲☲ ☶☱ ☴☳ ☶☰ ☰☳ ☷☲ ☲☷ ☲☴ ☱☲ ☶☵ ☵☳ ☱☶ ☳☴ ☰☱ ☴☰ ☷☱ ☴☷ ☵☱ ☴☵ ☲☱ ☴☲ ☳☳ ☶☶ ☶☴ ☱☳ ☲☳ ☶☲ ☴☴ ☱☱ ☵☴ ☱☵ ☱☴ ☶☳ ☲☵ ☵☲".split(" ");
assert.equal(new Set(KING_WEN).size, 64);
for (let personal = 0; personal < 8; personal++) for (let universal = 0; universal < 8; universal++) {
    const entry = HEX_NAMES[personal * 8 + universal];
    const number = KING_WEN.indexOf(TRIGRAMS[universal] + TRIGRAMS[personal]) + 1;
    assert.equal(parseInt(entry.slice(2)), number, `number of ${entry}`);
    assert.equal(entry.codePointAt(0) - 0x4DC0 + 1, number, `symbol of ${entry}`);     // Unicode has them in this order
}

// Every layer is the 8-fold of the next, and the levels run 1 to 6.
LAYERS.forEach((l, i) => { assert.equal(l.level, i + 1); if (i) assert.equal(LAYERS[i - 1].seconds, 8 * l.seconds); });
assert.equal(LAYERS[1].seconds, 360 * 86400);

// A turn comes when it was promised, and to the hexagram that was promised.
const will = Date.UTC(2001, 1, 3, 4, 5) / 1000;
for (let n = 0; n < 20000; n++) {
    const now = ANCHOR_U_SEC - 1e8 + n * 54321.7;
    wheelAt(now, will).forEach((l, i) => {
        const before = wheelAt(l.turnsAt - 0.01, will)[i], after = wheelAt(l.turnsAt + 0.01, will)[i];
        if (l.turnsAt - 0.01 > now) assert.equal(before.present, l.present);
        assert.equal(after.present, l.future); assert.equal(after.past, l.present);
    });
}
console.log("all good");
