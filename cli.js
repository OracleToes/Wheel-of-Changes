#!/usr/bin/env node
// The wheel of changes in the terminal. The maths is in wheel.js.
//
//   cli.js [--changing "YYYY-MM-DD HH:MM:SS -0700"] [--anchor "..."] [mode]
//
//   --changing  your own anchor. Give the timezone, or UTC is used.
//   --anchor    another universal anchor (default 2000-12-21 00:00 UTC)
//   mode        none     the timelines and the spine of now
//               -s       only the six hexagrams, fast to slow
//               -c       past, present and future hexagram of each layer
//               --json   everything, for other programs
//   -w          keep it on the screen, live (with none or -c)
"use strict";
const { TRIGRAMS, HEX_NAMES, HEX_SYMBOLS, ANCHOR_U_SEC, wheelAt } = require("./wheel.js");

function seconds(text) {
    // 2001-02-03[ 04:05[:06]][ -0700|-07:00|Z]
    const m = /^(\d{4}-\d\d-\d\d)(?:[ T](\d\d:\d\d)(:\d\d)?)?\s*(Z|[+-]\d\d:?\d\d)?$/.exec((text ?? "").trim());
    const zone = (m?.[4] ?? "Z").replace(/^([+-]\d\d)(\d\d)$/, "$1:$2");
    const t = m ? Date.parse(`${m[1]}T${m[2] ?? "00:00"}${m[3] ?? ":00"}${zone}`) : NaN;
    if (isNaN(t)) { console.error(`cannot read this date: ${text}`); process.exit(1); }
    return t / 1000;
}

let universal = ANCHOR_U_SEC, personal, mode = "", watch = false;
const args = process.argv.slice(2);
while (args.length) {
    const a = args.shift();
    if (a === "--anchor") universal = seconds(args.shift());
    else if (a === "--changing") personal = seconds(args.shift());
    else if (a === "-w") watch = true;
    else if (["-s", "-c", "--json"].includes(a)) mode = a;
    else { console.error(`unknown option: ${a}`); process.exit(1); }
}
personal ??= universal;

const color = (n, text) => `\x1b[${n}m${text}\x1b[0m`;
const red = t => color(31, t), green = t => color(32, t), blue = t => color(34, t), purple = t => color(35, t), dim = t => color(2, t);
const RULE = "=".repeat(79);

function picture(now) {
    const layers = wheelAt(now, personal, universal), fastFirst = [...layers].reverse();
    if (mode === "-s") return fastFirst.map(l => HEX_SYMBOLS[l.present]).join("");
    if (mode === "-c") return fastFirst.map(l => dim(HEX_SYMBOLS[l.past]) + HEX_SYMBOLS[l.present] + dim(HEX_SYMBOLS[l.future])).join("\n");
    if (mode === "--json") return JSON.stringify(fastFirst.map(l => ({
        level: l.layer.level, layer: l.layer.key, name: l.layer.name,
        symbol: HEX_SYMBOLS[l.present], hexagram: HEX_NAMES[l.present].slice(2),
        turnsIn: Math.ceil(l.turnsAt - now), next: HEX_NAMES[l.future]
    })));
    const row = l => ` ${`${l.layer.key.padEnd(5)} (${l.layer.length})`.padEnd(13)} ` + TRIGRAMS.map((t, i) => {
        if (i === l.personal && i === l.universal) return purple("》[") + green(t) + purple("]《");
        if (i === l.personal) return ` ${blue("}(")}${green(t)}${blue("){")} `;
        if (i === l.universal) return ` ${red(">[")}${green(t)}${red("]<")} `;
        return `   ${t}   `;
    }).join("");
    return [
        RULE,
        `    LEGEND:  ${red(">[ ]<")} Universal/Fate   ${blue("}( ){")} Personal/Will   ${purple("》[ ]《")} Alignment`,
        RULE, ...layers.map(row), "---",
        " THE SPINE OF NOW (The Emergent Hexagrams):",
        ...fastFirst.map(l => `  L${l.layer.level} ${l.layer.key.padEnd(5)} ${`(${l.layer.name})`.padEnd(7)} : ${HEX_NAMES[l.present]}`),
        RULE
    ].join("\n");
}

if (!watch) console.log(picture(Date.now() / 1000));
else {
    const leave = () => { process.stdout.write("\x1b[0m\x1b[?25h\n"); process.exit(); };
    process.on("SIGINT", leave); process.on("SIGTERM", leave);
    const draw = () => process.stdout.write("\x1b[H" + picture(Date.now() / 1000).replaceAll("\n", "\x1b[K\n") + "\x1b[K\x1b[J");
    process.stdout.write("\x1b[?25l\x1b[2J"); draw(); setInterval(draw, 1000);
}
