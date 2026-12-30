// Checks of what the pages say beside the data: the remarks on contradictory dates, on the
// keywords of threatened punishments, on the cut-out pages and on a search without hits.
// The lists behind them stand in ufbas-static.xsl, since a page cannot read the RDF and
// loading the edition would slow it; each is compared here with the RDF or the TEI.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { JSDOM } from 'jsdom';
import { ontologyRDF } from '../derive-rdf.mjs';
import { buildParams } from '../build.mjs';
import { datastream, render, root } from '../gams.mjs';
import { queryXML } from '../sparql.mjs';
import { ORIGIN, built, open, oxigraph, runner, rows } from './lib.mjs';

const { test, done } = runner('date-notes');
const ONT = 'https://gams.uni-graz.at/o:ufbas.ontology#';
const xml = (text) => new JSDOM(text, { contentType: 'application/xml' }).window.document;
const editionText = await datastream('o:ufbas.1563', 'TEI_SOURCE');
const edition = xml(editionText);
const stylesheet = xml(readFileSync(resolve(root, 'ufbas-static.xsl'), 'utf8'));
const variable = (name) => [...stylesheet.getElementsByTagName('xsl:variable')].find((v) => v.getAttribute('name') === name);
const notes = new Map([...variable('dateNotes').children].map((n) => [n.getAttribute('entry'), n]));
const entries = [...edition.querySelectorAll('div[ana="#uf_Eintrag"]')];
const id = (element) => element.getAttribute('xml:id');
const tokens = (element) => (element.getAttribute('ana') || '').split(/\s+/);
const page = new JSDOM(built('edition')).window.document;
const search = (state) => resultPage(buildParams(state));
const resultPage = async (params) => {
  return new JSDOM(await render('ufbas-search', (await queryXML('query:ufbas.search', params)).xml, { params: decodeURIComponent(params), mode: '' })).window.document;
};

await test('every Urfehde date with a conflict in the RDF has its remark, with the date and the weekday the RDF gives', async () => {
  const store = new oxigraph.Store();
  store.load(await ontologyRDF({ editionText }), { format: 'application/rdf+xml', base_iri: 'http://gams.uni-graz.at/o:ufbas.1563#' });
  const conflicts = rows(store.query(`PREFIX o: <${ONT}> SELECT ?s ?k ?d WHERE { ?t o:dateConflict ?k ; o:derivedFrom ?s . OPTIONAL { ?t o:dateSuggested ?d } }`))
    .map((r) => ({ span: r.s.split('#')[1], kind: r.k.split('#')[1], suggested: r.d }))
    .filter((c) => c.span.startsWith('DatumUrfehde-'));
  assert.ok(conflicts.length > 10);
  const spans = new Map([...edition.querySelectorAll('[ana~="#uf_DatumUrfehde"]')].map((s) => [id(s), s]));
  const expected = new Map();
  for (const { span, kind, suggested } of conflicts) {
    const element = spans.get(span);
    const entry = id(element.closest('div[ana="#uf_Eintrag"]'));
    const coded = element.getAttribute('when') || element.querySelector('[when]').getAttribute('when');
    expected.set(entry, kind);
    const note = notes.get(entry);
    assert.ok(note, `${entry} (${kind}) without a remark`);
    assert.notEqual(note.getAttribute('written'), coded, `${entry}: the remark repeats the coded date`);
    assert.equal(note.getAttribute('weekday'), { writtenDateConfirmed: suggested, codedDateConfirmed: coded, writtenDateDiffers: null }[kind], `${entry}: weekday`);
    if (suggested) { assert.equal(note.getAttribute('written'), suggested, `${entry}: written date`); }
  }
  // the one remark beyond the RDF: the date of the Urfehde is coded as that of the deed
  assert.deepEqual([...notes.keys()].filter((e) => !expected.has(e)), ['Eintrag-177']);
  const deed = entries.find((e) => id(e) === 'Eintrag-177').querySelector('[ana~="#uf_DatumTat"]');
  assert.equal(notes.get('Eintrag-177').getAttribute('written'), deed.getAttribute('when'));
});

await test('the edition shows the remark at exactly these entries and keeps the coded date in the heading', () => {
  const shown = [...page.querySelectorAll('article.entry .date-note')].map((p) => p.closest('article').id);
  assert.deepEqual(shown.sort(), [...notes.keys()].sort());
  const entry = page.getElementById('Eintrag-505');
  assert.match(entry.querySelector('.entry-title').textContent, /07\.08\.1563/);
  assert.equal(entry.querySelector('.date-note').textContent.trim(), 'Im Text steht der 07.08.1568. Der Wochentag bestätigt dieses Datum.');
  assert.equal(page.querySelector('#Eintrag-102 .date-note').textContent.trim(), 'Im Text steht der 26.01.1565. Der Wochentag spricht für den 27.01.1565.');
});

await test('the hit list shows the remark and its CSV names the date of the text', async () => {
  const doc = await search({ terms: 'Ludj Hodell' });
  const hit = doc.getElementById('r-Eintrag-505');
  assert.match(hit.querySelector('.date-note').textContent, /07\.08\.1568/);
  const window = await open(doc.documentElement.outerHTML, { url: ORIGIN + '/x', scripts: ['datenkorb.js', 'results.js'] });
  const row = window.ufbasResults.csv({}).split('\r\n').find((r) => r.includes('"Eintrag-505"'));
  assert.ok(row.includes('"1563-08-07";"1568-08-07"'), row.slice(0, 120));
});

await test('the entries per year, which the hits of a year are read against, are those of the TEI', () => {
  const counts = {};
  for (const entry of entries) {
    const span = [...entry.querySelectorAll('[ana~="#uf_DatumUrfehde"]')][0];
    const year = (span?.getAttribute('when') || '').slice(0, 4);
    counts[year] = (counts[year] || 0) + 1;
  }
  assert.deepEqual(Object.fromEntries([...variable('yearTotals').children].map((y) => [y.getAttribute('n'), Number(y.getAttribute('entries'))])), counts);
});

await test('each keyword with the remark on threats stands in a threat in most of its entries', () => {
  const keywords = [...variable('threatKeywords').getAttribute('select').matchAll(/'([^']+)'/g)].map((m) => m[1]);
  assert.equal(keywords.length, 5);
  for (const keyword of keywords) {
    const spans = entries.map((e) => [...e.querySelectorAll('[ana]')].filter((s) => tokens(s).includes(`#uf_${keyword}`))).filter((s) => s.length);
    const inThreat = (span) => { for (let e = span; e; e = e.parentElement) { if (tokens(e).includes('#uf_StrafeStrafandrohung') || tokens(e).includes('#uf_StrafeErmahnung')) { return true; } } return false; };
    const threats = spans.filter((s) => s.every(inThreat)).length;
    assert.ok(threats * 2 > spans.length, `${keyword}: ${threats} of ${spans.length}`);
  }
});

await test('a search without hits names the field for a year and the categories a modern term may mean', async () => {
  const hint = async (terms) => { const d = await search({ terms }); assert.equal(d.querySelectorAll('li.result').length, 0, terms); return d.querySelector('.no-hits'); };
  assert.match((await hint('Messer Brust 1564')).textContent, /Die Jahreszahl 1564 .* „Zeitraum“/);
  // the quick search of the navigation asks for word beginnings
  // and is the way most readers take, so its form is sent as on the home page
  const window = await open(built('home'), { url: ORIGIN + '/context:ufbas', scripts: ['buildquery.js'] });
  const form = window.document.getElementById('volltextsuche');
  form.elements.Stichwort.value = 'Messer Brust 1564';
  form.dispatchEvent(new window.Event('submit', { cancelable: true, bubbles: true }));
  const { params } = JSON.parse(Object.values(window.sessionStorage)[0]);
  assert.match(decodeURIComponent(params), /1564\*/);
  const navigation = await resultPage(params);
  assert.match(navigation.querySelector('.no-hits').textContent, /Die Jahreszahl 1564 wurde .* „Zeitraum“/);
  const links = async (terms) => [...(await hint(terms)).querySelectorAll('a[href*="query:ufbas.kategorien"]')].map((a) => a.textContent.trim());
  assert.deepEqual(await links('Selbstmord'), ['Selbstmordversuch']);
  assert.deepEqual(await links('Wiedertäufer'), ['Wiedertäuferei']);
  assert.deepEqual(await links('Quantenphysik'), []);
  // the link is the one the category page gives
  const category = new JSDOM(built('kategorien')).window.document;
  const own = [...category.querySelectorAll('.cat-term a')].find((a) => a.textContent.trim() === 'Wiedertäuferei').getAttribute('href');
  assert.equal((await hint('Wiedertäufer')).querySelector('a[href*="query:ufbas.kategorien"]').getAttribute('href'), own);
});

done();
