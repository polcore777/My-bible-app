/* Tests for the upgraded search engine (modes + stemming + ranking + cross-version rationale).
 * Runs bridge-core against the real module DBs via node:sqlite. */
'use strict';
const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const BibleBridge = require('./bridge-core.js');
const MODS = path.resolve(__dirname, '../app/src/main/assets/modules');

const cache = {};
function modHandle(id) { if (!(id in cache)) { try { cache[id] = new DatabaseSync(path.join(MODS, id + '.db'), { readOnly: true }); } catch (e) { cache[id] = null; } } return cache[id]; }
function q(h, sql, prm) { return h.prepare(sql).all(...(prm || [])).map(o => Object.values(o)); }
const catalog = require('./catalog.json');
const bridge = BibleBridge.makeBridge({ modHandle, userHandle: () => null, q, run: () => {}, persist: () => {}, b64: u => Buffer.from(u).toString('base64'), catalog: () => catalog });
const S = (id, qy, scope, mode, lim) => bridge.call('search', [id, qy, scope || 'all', false, lim || 500, mode]);

let pass = 0, fail = 0;
const ok = (name, cond, extra) => { cond ? pass++ : fail++; console.log(`  ${cond ? 'ok  ' : 'FAIL'} ${name}${!cond && extra ? '  — ' + extra : ''}`); };
const hasRef = (res, b, c, v) => res.results.some(r => r[0] === b && r[1] === c && r[2] === v);

// 1. Exact phrase
const ph = S('kjv', 'in the beginning', 'all', 'phrase');
ok('phrase "in the beginning" finds Genesis 1:1', hasRef(ph, 1, 1, 1), 'total=' + ph.total);

// 2. Stemming bridges modern form -> archaic KJV form (believes -> believeth/believed)
const believes = S('kjv', 'believes', 'all', 'any');
ok('stem: "believes" finds KJV (believeth/believed)', believes.total > 0, 'total=' + believes.total);
const crushedKjv = S('kjv', 'crushed', 'all', 'any');

// 3. Cross-version rationale: "crushed" is sparse/absent in KJV (says "bruised") but present in a modern version
const crushedWeb = S('web', 'crushed', 'all', 'any');
ok('"crushed" finds more in WEB than KJV (modern wording)', crushedWeb.total > crushedKjv.total, `web=${crushedWeb.total} kjv=${crushedKjv.total}`);
ok('"crushed" (WEB) finds Isaiah 53:5', hasRef(crushedWeb, 23, 53, 5), 'not found');

// 4. any vs all: any is a superset of all for multi-word queries
const anyFW = S('kjv', 'faith works', 'all', 'any');
const allFW = S('kjv', 'faith works', 'all', 'all');
ok('any("faith works") >= all("faith works") >= 1', anyFW.total >= allFW.total && allFW.total >= 1, `any=${anyFW.total} all=${allFW.total}`);

// 5. any-mode ranking: a verse matching both stems should rank above one matching only one
const anyFaithAbr = S('kjv', 'faith Abraham', 'all', 'any', 20);
const first = anyFaithAbr.results[0];
const firstHtml = (first ? first[3] : '').toLowerCase();
ok('any-mode ranks a both-words verse first', /faith/.test(firstHtml) && /abraham/.test(firstHtml), 'top result missing one term');

// 6. scope still works
const nt = S('kjv', 'faith', 'nt', 'any');
const ot = S('kjv', 'faith', 'ot', 'any');
ok('scope NT/OT partition works', nt.total > 0 && ot.total >= 0 && nt.results.every(r => r[0] >= 40), `nt=${nt.total} ot=${ot.total}`);

// 7. Strong's still exact under a mode
const g = S('kjv', 'G2316', 'all', 'any');
ok('Strong\'s G2316 still works under a mode', g.total > 0, 'total=' + g.total);

// 8. legacy path untouched (no mode arg)
const legacy = bridge.call('search', ['kjv', 'faith', 'all', false, 500]);
ok('legacy (no mode) still returns results', legacy.total > 0, 'total=' + legacy.total);

// 9. Single-book filter: scope book:45 (Romans) returns only Romans
const rom = S('kjv', 'faith', 'book:45', 'any');
ok('book filter (Romans only) returns only book 45', rom.total > 0 && rom.results.every(r => r[0] === 45), `total=${rom.total}`);

// 10. Book filter composes with phrase mode
const romPhrase = S('kjv', 'the just shall live', 'book:45', 'phrase');
ok('book filter + phrase finds Romans 1:17', romPhrase.results.some(r => r[0] === 45 && r[1] === 1 && r[2] === 17), 'not found');

// 11. Unicode: Ukrainian search in Ohienko (any + phrase), case-insensitive via lowercasing
const ukrAny = S('ohienko', 'Бог', 'all', 'any');
ok('Ukrainian "Бог" (Ohienko, any) returns results', ukrAny.total > 0, 'total=' + ukrAny.total);
const ukrPhrase = S('ohienko', 'так бо Бог полюбив світ', 'all', 'phrase');
ok('Ukrainian phrase finds John 3:16 (Ohienko)', ukrPhrase.results.some(r => r[0] === 43 && r[1] === 3 && r[2] === 16), 'not found');

// 12. Kulish (new public-domain Ukrainian module) is searchable
const kul = S('kulish', 'Бог', 'all', 'any');
ok('Kulish "Бог" (any) returns results', kul.total > 0, 'total=' + kul.total);
const kulPh = S('kulish', 'Так бо полюбив Бог', 'all', 'phrase');
ok('Kulish phrase finds John 3:16', kulPh.results.some(r => r[0] === 43 && r[1] === 3 && r[2] === 16), 'not found');

console.log(`\n  RESULT: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
