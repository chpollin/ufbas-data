---
title: Plan
project:
  name: Urfehdebücher der Stadt Basel
  repository: https://github.com/chpollin/ufbas-data
method:
  name: Promptotyping
  url: https://dhcraft.org/Promptotyping/
template:
  name: Vorlage Plan
  version: 0.3
  url: https://dhcraft.org/Promptotyping/promptotyping-document/plan
status: active
created: 2026-09-23
updated: 2026-11-10
authors: [Christopher Pollin]
generated-with: Claude Code (Claude Opus 5.5)
related: [specification.md, domain.md, architecture.md, testing.md]
---

# Plan

Open steps of the 2026 refactoring. Decisions are in [specification.md](specification.md), where ADR-13 is deferred until after the update, and what is done is in [journal.md](journal.md). Every step passes the local simulation, push and look on staging that [AGENTS.md](../AGENTS.md) prescribes, and reaches readers only with the operator's GAMS update.

## Staging

A read-only check of staging on 2026-10-21 found these Cirilo settings missing against the target values of [architecture.md](architecture.md#cirilo-configuration). Each is an action of the operator. The base is `https://gams-staging.uni-graz.at/gamsdev/pollin/ufbas/gams-www/`.

1. `STYLESHEET` of `query:ufbas.kategorien` and `query:ufbas.volltext` points to the generic `cirilo:Backbone/QUERYtoHTML`. Target is a redirect to base + `ufbas-search.xsl`.
2. `STYLESHEET` of `cirilo:TEI.ufbas` points to `gams-datastreams/cirilo-ufbas.TORDF.xsl`, which answers 404. Target is a redirect to base + `ufbas-object.xsl`.
3. `TORDF` of `cirilo:ufbas` is an empty XSLT stub, and `TORDF` of `cirilo:TEI.ufbas`, `o:ufbas.1563` and `o:ufbas.kategorien` point to the same 404 file. Target is `cirilo:ufbas/TORDF` inline with the content of `gams/ufbas-TORDF-ontology.xsl` of ufbas-data for the test of the update, and the other three as redirects to `/archive/objects/cirilo:ufbas/datastreams/TORDF/content`.
4. `context:ufbas` lacks the attachments `SCHMIDtADMINIStRAtIVESHANDELN2016` and `NUM_ENTRY`, which production has.
5. `query:ufbas.properties` is missing. No new page reads it, so it is needed only if the old graph addresses are to answer on staging.

## Exploration

The view reads the refactored RDF since 2026-10-21 (ADR-21, [testing.md](testing.md#exploration-view)). Open:

1. Look at the page on staging once `query:ufbas.exploration` is set, whether Blazegraph gives the answer of `exploration-rdf.test.mjs` for Diebstahl and Ausweisung and within what time.
2. User test with readers of both personas along [testing.md](testing.md#user-test), recorded as a snapshot.
3. The stories of Epic 3 ([specification.md](specification.md#epic-3-procedure-and-custody-g4-g5)). Query and view read marginal notes, durations, deadlines, amounts, place mentions, residence, cross-references and entry types, which the refactored RDF carries.
4. The draft on the branch `entwurf-oberflaeche` answers the stories of Epic 3 with the views Turmlöse and Dauer, splits the rows of the offence view by gender and writes the definitions of categories under their values on request. It waits for the operator's acceptance in the local preview.
5. From the independent reviews of 2026-12-30, left open because they need a decision or change accepted parts: "ohne Sanktion" also covers entries whose Strafe is a compensation, an apology, an admonition or a threat, which only the tooltip says; some entries state a duration that no span codes (Eintrag-141 "32 tag gfangen glegen", 327, 330, 552), so the longest custody shown is the longest coded one; the tooltip of a filter value can cover "Erklärungen zeigen"; the table and its CSV have no column for the tower fee and the durations.

## Evaluation and workflow

1. Evaluation with research questions. Readers without prior knowledge answer ten questions at the interface only, and the answers are compared with solutions computed from the TEI. The questions lie outside the repository under `Documents/PROJECTS/gams-evaluation/`, and whoever builds the interface does not open that folder before the evaluation. The result goes into [testing.md](testing.md) as a check by agents, which replaces neither the user test nor the judgement of the editors.
2. A guide to the path from the TEI over RDF, SHACL check and queries to the page for a reader without prior knowledge. `npm test` runs that path in one command and stops at the failing stage, but [testing.md](testing.md#how-to-run) assumes a reader who knows the harness.

## Edition page

1. A look at the facsimile viewer on staging, where the tiles come from the object store of the archive as on production ([design.md](design.md#views), [architecture.md](architecture.md#edition-page)).
2. The header and navigation CSS read `--page-max` through the shared `.container` rule of `template.css`, which a rebuild of the page head may take over.
3. The phone layout of the edition, drafted on the branch `entwurf-oberflaeche` in both repositories (gams-www as worktree `ZIMLAB/ufbas-entwurf`, tested with `UFBAS_WWW` set to it). The draft puts the tools in a bar at the bottom of the window, the quick search behind a magnifier and the citation closed, with a browser check that requires the edition text on the first screen. A second round moves the view switch into the bar and the source icons to the citation, and the operator accepts it in the local preview before it is merged.
4. Operator look on staging at the layout below 62rem, at the marks (1.5px, Orte 3px), at page head, entry heading, bookmark and tooltips, and confirmation of the acceptance sheet `local-test-build/abnahme.json` (question `op-ufbas-oberflaeche`). The vault anchor of that name left ACTIVE-WORK on 2026-10-21, where the staging check now stands as a next step of the entry Urfehdebücher der Stadt Basel (`project_id:: ufbas`).

5. A changed fragment with a view in it, typed into the address of an open page, changes the entry only and not the view (`js/edition-views.js`). The list behind "Kategorien" of an entry does not close with Escape.

## Project page

The text of 2016 differs from the new views in ways a reader notices, found by the independent review of 2026-12-30. The operator decides whether the text gets a dated note, which is the recommendation, or is revised.

1. The table of the tower fees counts Brucker 150, Köferlj 102, Bylger 24, Ylidorffer 16 and Veldbach 4, the view Turmlöse counts the annotated names of the marginal notes and gives 148, 114, 25, 27 and 5.
2. Rack and Veldtbach are Ratsknecht in the table and Stadtknecht in the normalisation of the marginal notes.
3. The text calls a formal ontology a desideratum, while the site now has one, and it counts 616 independent entries where the edition has 624 and the Exploration 622.
4. "Turnlöse" beside "Turmlöse", the visible link texts "link Tatbestände", "link Strafen" and "link Schlagworte", and the typing errors "SPAQRL", "ausgwählten" and "zu geordnet".
5. The suggested citation of the edition lacks a comma before "Basel/Graz".

## Ontology

What is built is in [domain.md](domain.md#domain-ontology). Open:

1. Publication as `o:ufbas.ontology` of model `cm:Ontology`, with only the `ONTOLOGY` datastream from `ontology/ufbas.ontology.rdf` and its `STYLESHEET` redirect (ADR-33), and of the refactored RDF of the edition derived under it (ADR-17), by ingest and re-ingest of the operator ([Delivery](#delivery)). Whether the default view of `cm:Ontology` hands `ONTOLOGY` to the stylesheet is unverified. The page renders without it, but then the navigation item is not marked. Until the ingest the page Ontologie is expected to fail on GAMS, since it reads only that datastream, so the ingest follows the push of gams-www closely. After it, `localDatastreams` of `local-test-build/gams.mjs` goes.
2. After the re-ingest, the downloads of the refactored data and concept scheme on the page "Ontologie", and a look whether Saxon on GAMS gives the triples that `local-test-build/saxon-check.mjs` gives locally.

## Delivery

Production still renders the 2017 site. The update waits until the Exploration view, the facsimile synopsis and the ontology with its RDF and search queries are built (ADR-19). Staging goes first where it is reachable, so that Blazegraph runs the new queries before production does. Every step is the operator's. The operator follows the German step list [ANLEITUNG.md](../delivery/ANLEITUNG.md), which also gives the way without staging and the way back.

1. Archiving, before anything on production changes: the pages of 2017 with their data on Zenodo and `rdf/ufbas.1563.rdf` as datastream `RDF_2017` of `o:ufbas.1563`. Then push of gams-www to ZimLab `main`, after a passing `npm test` and a passing `saxon-check.mjs` in ufbas-data, and sync of the gamsdev mirror. An accepted branch `entwurf-oberflaeche` is merged in both repositories before, since its Exploration page needs the columns of its query.
2. The settings of [Staging](#staging).
3. `cirilo:ufbas/TORDF` on staging inline with the content of `gams/ufbas-TORDF-ontology.xsl` of ufbas-data, which derives the data of the edition and the concept scheme of the taxonomy.
4. Re-ingest of `o:ufbas.kategorien` and `o:ufbas.1563` on staging from `tei/ufbas.kategorien.xml` and `tei/ufbas.1563.xml` of ufbas-data, the latter changed by the page images of ADR-34 ([architecture.md](architecture.md#ingest)), then `STYLESHEET` of `o:ufbas.kategorien` by hand to base + `ufbas-category.xsl`. Before the ingest the operator sets in the Cirilo preferences of TEI uploads "Upload images" off, "Create METS datastream" off and "Overwrite source document with expanded content" off. After it `ingest.log` names no image upload, and `TEI_SOURCE` of `o:ufbas.1563` keeps the external `graphic/@url` unchanged, so no image datastream was created. `THUMBNAIL` of `o:ufbas.1563` is read too, which the first `graphic` may have replaced. The edition page then shows the view "Text und Bild" instead of the note that stands in for it until the re-ingest.
5. Ingest of `o:ufbas.ontology` on staging with `ONTOLOGY` from `ontology/ufbas.ontology.rdf` of ufbas-data and `STYLESHEET` as redirect to base + `ufbas-ontology.xsl`.
6. `QUERY` of `query:ufbas.search`, `query:ufbas.volltext`, `query:ufbas.kategorien` and `query:ufbas.exploration` with the texts of `gams/query/` of ufbas-data, `query:ufbas.exploration` created where it does not exist.
7. Look at staging on a quick search (Dieb), a place name with a date range (Riehen, 1566), a category browse (Diebstahl), the Exploration view, the page "Ontologie" with its download, `/o:ufbas.ontology#Offence`, and the downloads of `/o:ufbas.1563/RDF` and `/o:ufbas.kategorien/RDF`.
8. Operator acceptance on staging at full width and at phone width.
9. On production in one step, the GAMS update of `/ufbas/` from ZimLab `main`, steps 3 to 6, the Cirilo settings of [architecture.md](architecture.md#cirilo-configuration) including `STYLESHEET` of `query:ufbas.graph` and `cirilo:Context.ufbas`, and the revised `IMPRINT` ([architecture.md](architecture.md#switching-the-graph-page)).
10. Check of production on the home page, the project page, the imprint, the edition (an entry with categories, a marking switch, an editorial note, the table of contents, folio labels), the category page, a category browse, the Exploration page, the view "Text und Bild" with the tiles of a page image loading and a folio label opening its page, a quick search, an advanced search with a regular expression and with a date range only, the Datenkorb with an entry from before the update, the TEI and RDF icons, and whether the pages load Droid Serif and Open Sans from `/assets/fonts/`.
11. Removal of the SVN working copy `gamsdev/ufbas` outside `gams-www`, which stays unmodified until production no longer references its `trunk/`, and of the stale `DATENKORB` datastream of `context:ufbas`.

## Cleanup

What remains of the audit of 2026-10-26.

1. Where work continues on this file, the pure part of `js/exploration.js` (parsing, selection, profile, frame) apart from drawing and interaction, with `placeDetail` marking its fallback by a flag.
2. After the GAMS update, `compare-production.mjs` and `npm run compare` after one last run against the updated production, `local-test-build/abnahme.json` once `op-ufbas-oberflaeche` is closed, and `gams/query/ufbas.properties.sparql` once the 2017 shell of the graph page no longer answers on production.

## Open improvements

- Logo files of the institute and of the University of Graz in the forms the green band and the footer need, placed in `img/` of gams-www.
