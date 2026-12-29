# Urfehdebücher online stellen

Diese Liste führt durch alle Schritte am Server. Sie beschreibt zwei Wege. Mit Staging wird zuerst dort geprüft und danach die Produktion umgestellt. Ohne Staging geht es direkt in die Produktion, mit einer Sicherung vorab. Welcher Weg genommen wird, entscheidet der Operator.

Alle Dateien liegen in diesem Repository, die Pfade gelten ab seinem Hauptordner. Die Seiten selbst (Stylesheets, CSS, JavaScript, Bilder) liegen im Repository `gams-www` auf ZimLab.

## Dateien

| Datei | Wohin |
|---|---|
| `gams/ufbas-TORDF-ontology.xsl` | Inhalt von `TORDF` in `cirilo:ufbas` |
| `tei/ufbas.kategorien.xml` | Ingest von `o:ufbas.kategorien` |
| `tei/ufbas.1563.xml` | Ingest von `o:ufbas.1563` |
| `ontology/ufbas.ontology.rdf` | Datenstrom `ONTOLOGY` in `o:ufbas.ontology` |
| `gams/query/ufbas.search.sparql` | `QUERY` in `query:ufbas.search` |
| `gams/query/ufbas.volltext.sparql` | `QUERY` in `query:ufbas.volltext` |
| `gams/query/ufbas.kategorien.sparql` | `QUERY` in `query:ufbas.kategorien` |
| `gams/query/ufbas.exploration.sparql` | `QUERY` in `query:ufbas.exploration` |
| `gams/datastreams/context-ufbas.IMPRINT.xml` | `IMPRINT` in `context:ufbas` |

## Vorbereitung

Vor der Umstellung der Produktion werden die alten Seiten mit ihren Daten auf Zenodo archiviert, und das alte RDF der Edition bleibt als eigener Datenstrom mit Datum im Namen in `o:ufbas.1563` erhalten. Die Datei dafür ist `rdf/ufbas.1563.rdf`.

1. VPN einschalten.
2. `gams-www` nach ZimLab `main` übertragen. Die Commits liegen lokal bereit, die Übertragung übernimmt auf Zuruf der Agent.
3. In Cirilo in den Voreinstellungen für TEI drei Haken entfernen, nämlich „Upload images“, „Create METS datastream“ und „Overwrite source document with expanded content“. Die Seitenbilder bleiben dadurch Verweise auf das Archiv und werden nicht hochgeladen.

## Weg mit Staging

Der Basispfad auf Staging ist `https://gams-staging.uni-graz.at/gamsdev/pollin/ufbas/gams-www/`.

1. Den Spiegel auf gamsdev auf den Stand von ZimLab `main` bringen.
2. In `cirilo:ufbas` den Datenstrom `TORDF` durch den Inhalt von `gams/ufbas-TORDF-ontology.xsl` ersetzen.
3. In `cirilo:TEI.ufbas` den Datenstrom `TORDF` auf `/archive/objects/cirilo:ufbas/datastreams/TORDF/content` und den Datenstrom `STYLESHEET` auf den Basispfad mit `ufbas-object.xsl` umleiten.
4. Den Ordner `tei/` ingestieren. Er enthält nur die beiden Dateien.
5. In `o:ufbas.kategorien` den Datenstrom `STYLESHEET` von Hand auf den Basispfad mit `ufbas-category.xsl` umleiten, weil der Ingest dort das Stylesheet der Edition einträgt. In `o:ufbas.1563` und `o:ufbas.kategorien` prüfen, ob `TORDF` auf dieselbe Adresse zeigt wie in Schritt 3.
6. `o:ufbas.ontology` anlegen, mit `ontology/ufbas.ontology.rdf` als `ONTOLOGY` und `STYLESHEET` als Umleitung auf den Basispfad mit `ufbas-ontology.xsl`.
7. Die vier Abfragen setzen. `query:ufbas.exploration` anlegen, falls es fehlt. In `query:ufbas.search`, `query:ufbas.volltext` und `query:ufbas.kategorien` zeigt `STYLESHEET` auf den Basispfad mit `ufbas-search.xsl`.
8. In `context:ufbas` die beiden Anhänge `SCHMIDtADMINIStRAtIVESHANDELN2016` und `NUM_ENTRY` aus der Produktion ergänzen, die auf Staging fehlen.
9. Die Seiten nach der Liste unter [Kontrolle](#kontrolle) ansehen, am Rechner und am Handy.
10. Wenn alles passt, die Produktion umstellen, wie im nächsten Abschnitt ab Schritt 1 beschrieben.

## Weg ohne Staging und Umstellung der Produktion

Die alten Seiten lesen die alten Daten und die neuen Seiten die neuen. Zwischen Schritt 3 und Schritt 7 zeigen Suche und Exploration deshalb keine oder falsche Treffer. Diese Schritte gehören in einen Durchgang, am besten zu einer ruhigen Stunde. Der Basispfad ist `https://gams.uni-graz.at/ufbas/`.

1. Den bisherigen Stand sichern. In Cirilo den Inhalt von `TORDF` in `cirilo:ufbas`, von `QUERY` in den drei bestehenden Abfragen und von `IMPRINT` in `context:ufbas` je in eine Datei speichern, ebenso die Adressen der `STYLESHEET`-Umleitungen, die in Schritt 7 geändert werden. `TEI_SOURCE` und `RDF` der beiden TEI-Objekte liegen in diesem Repository schon gesichert, die Edition als frühere Fassung von `tei/ufbas.1563.xml` in der Git-Geschichte, das RDF unter `rdf/`.
2. Vorab gefahrlos möglich, weil noch keine Seite darauf verweist, sind zwei neue Objekte. `o:ufbas.ontology` mit `ONTOLOGY` und `STYLESHEET` auf `ufbas-ontology.xsl`, und `query:ufbas.exploration` mit seiner Abfrage.
3. Das GAMS-Update für `/ufbas/` aus ZimLab `main` ausführen.
4. In `cirilo:ufbas` den Datenstrom `TORDF` durch den Inhalt von `gams/ufbas-TORDF-ontology.xsl` ersetzen. In `cirilo:TEI.ufbas` und `o:ufbas.1563` zeigt `TORDF` auf `/archive/objects/cirilo:ufbas/datastreams/TORDF/content`.
5. Den Ordner `tei/` ingestieren. Danach in `o:ufbas.kategorien` den Datenstrom `STYLESHEET` von Hand auf `ufbas-category.xsl` umleiten.
6. `QUERY` in `query:ufbas.search`, `query:ufbas.volltext` und `query:ufbas.kategorien` durch die drei Dateien ersetzen.
7. `STYLESHEET` umleiten, in `query:ufbas.graph` auf `ufbas-graph.xsl` und in `cirilo:Context.ufbas` auf `ufbas-context.xsl`. In `context:ufbas` den Datenstrom `IMPRINT` ersetzen.
8. Die Seiten nach der Liste unter [Kontrolle](#kontrolle) ansehen.

## Kontrolle

1. Im Protokoll `ingest.log` steht kein hochgeladenes Bild.
2. Die Startseite, das Projekt, das Impressum und die Kategorien öffnen sich im neuen Aussehen.
3. Die Edition zeigt Einträge mit Kategorien. Der Schalter „Text und Bild“ zeigt ein Seitenbild, und ein Klick auf eine Blattangabe öffnet die passende Seite.
4. Die Suche nach „Dieb“ bringt Treffer. In der erweiterten Suche bringt „Riehen“ mit dem Jahr 1566 Treffer, und eine Suche nur mit Zeitraum ebenso.
5. Bei den Kategorien öffnet „Diebstahl“ die Liste der Einträge.
6. Die Exploration zeigt Punkte. Ein Klick auf einen Punkt öffnet den Eintrag.
7. Die Seite „Ontologie“ öffnet sich, ihr Download funktioniert, und `/o:ufbas.ontology#Offence` springt an die richtige Stelle.
8. In der Edition öffnen die Symbole für TEI und RDF die Daten.
9. Am Handy lassen sich Edition, Suche und Exploration bedienen, und nichts ragt seitlich hinaus.

## Zurück zum alten Stand

Falls die Produktion nach der Umstellung nicht funktioniert, geht es in dieser Reihenfolge zurück.

1. Die gesicherten Inhalte in `TORDF`, `QUERY`, `IMPRINT` und `STYLESHEET` wieder einsetzen.
2. Die beiden TEI-Dateien in der früher veröffentlichten Fassung ingestieren. Sie steht in der Git-Geschichte im Commit `7624833`, und der Agent legt sie auf Zuruf als Ordner bereit.
3. Das GAMS-Update mit dem Stand von `gams-www` wiederholen, der vorher online war.

## Danach

Die Arbeitskopie `gamsdev/ufbas` außerhalb von `gams-www` und der alte Datenstrom `DATENKORB` in `context:ufbas` werden nicht mehr gebraucht. Beides erst entfernen, wenn die Kontrolle bestanden ist.
