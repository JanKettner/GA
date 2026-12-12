# THW – GA Adventure · Testbericht v0.36

Stand 11. Dezember 2026. Grundlage v0.6 und GA-Praxisaufgaben V3.3 (03/2020).

| Prüfung | Ergebnis |
|---|---|
| Katalog gegen PDF | 56 Aufgaben mit Quellseiten, darunter 2 übernommene Stromstationen und 54 neue Aufgabensequenzen. Lernabschnitte 1 und 2 enthalten laut PDF keine Praxisaufgaben. |
| Aufgabenkern | Alle 56 Erfolgswege in Node.js mit simuliertem DOM durchgespielt. |
| Knotenbrett P 3.1 | Im Lernmodus verfügbar. Zwei Gesprächsthemen und ein optionales Inventarrätsel. Falsche Reihenfolge und erfolgreiche Kombination geprüft. Das Rätsel verändert die Bewertung der Praxisaufgabe nicht. |
| P 3.1 Doppelstich | Zwei farbige Leinen und schematische Zwischenstände. Gleichgerichteter zweiter Halbknoten und zu kurze Enden abgelehnt. Die Simulation verlangt beide Qualitätsmerkmale; die PDF fordert neben dem korrekten Knoten mindestens eines davon. |
| Helmfarben | Gelbe Helme für alle drei Figuren. Gelbe Helmpixel in 115 Frames auf 31 Sprite-Dateien geprüft. |
| Nebenfiguren | Neue Pixel-Art-Sprites für Ausbilder und Stationshelferin. Das Signal ist eine kurze Bewegung der Figur. |
| Zusätzliche Stationsentscheidungen | 26 Aufgaben haben je eine konkrete Entscheidung mit zwei Ausführungsvarianten. Der Test lehnt die falsche Variante ab und prüft nach der richtigen Wahl die Statusanzeige mit zugehörigem Ausrüstungssprite. Die restlichen 30 Aufgaben nutzen ihre bestehenden Interaktionen. |
| P 3.2 Arbeitsleine aufschießen | Schläge einzeln legen und Drall korrigieren. Querwicklungen werden sichtbar ergänzt, gestrafft und der Überhang wird geprüft. Drei aufgeschossene Schläge sind eine Spielvorgabe für das Modell. Die Kurzlänge des ersten freien Endes wird noch nicht separat bewertet. |
| P 3.4 und P 3.5 | Drei Entscheidungen je Aufgabe mit sichtbarem Rundholz, schematischem Seilverlauf und Sicherungsschlag. Falsche Handgriffe an allen sechs Schritten getestet. Keine physikalische Seilsimulation. |
| P 3.3 und P 3.6 | Sichtbare Wicklungen einzeln legen und den Bund abschließen. Für P 3.3 werden je drei Längs- und Querschläge, für P 3.6 sechs Achterschläge verlangt. Zu wenige Schläge und fehlender Abschluss wurden abgelehnt. Geometrie und Lastwirkung sind vereinfacht. |
| P 3.9 Kettenenden verbinden | Sichtbare Kettenenden, Schäkel, Bolzenstellung und Bindedraht. Sicherung vor der geforderten halben Rückdrehung im Logiktest abgelehnt. Darstellung schematisch. Die Kombinationszange ist kein separater Handgriff. |
| P 4.5 Widerlager | Winkel in der Szene einstellbar. Beide Bauklammern getrennt ansetzen und befestigen. Fehlende Ausrichtung und fehlende Klammern wurden im Logiktest abgelehnt. Untergrund und Balkenmaße sind vereinfacht. |
| P 4.6 Fußpunktsicherung | Beide Seiten separat einbinden, spannen und lockern. Durchhang im Schema sichtbar. Fehlende Verbindung und ungleiche Spannung werden abgelehnt. Knoten, Querriegelbindung und Seilkräfte sind vereinfacht. |
| P 4.7 Kopfpunktsicherung | Leine schrittweise am Querriegel festlegen, um Holm und Sprosse führen, dreimal wickeln und sichern. Verlauf wird sichtbar ergänzt. Falsche Reihenfolge und zwei statt drei Wicklungen im Logiktest abgelehnt. Darstellung schematisch. |
| P 6.1.4 Kantholz ablängen | Führungsholz fixieren, Schnitt mit einzelnen vollen Hüben vertiefen und Winkel anlegen. Fehlende Handgriffe und ein kurzer Hub werden erkannt. Drei Hübe sind eine Modellvorgabe. Arbeitsböcke und Werkstückspannung sind vorbereitet. |
| P 6.1.5 Holzverbindung | Beide Lochblechwinkel einzeln mittig ansetzen. Vier Befestigungspunkte einzeln belegen und die weitere Ausführung erklären. Wiederholte Bedienung desselben Punkts ersetzt keinen fehlenden Punkt. Das Werkstück wird schematisch dargestellt. |
| P 6.1.6 Gewindestange | Anriss, Bohrung, Stange, quadratische Scheiben und Muttern erscheinen schrittweise am Werkstück. Fehler an allen fünf Prüfschritten abgedeckt. Das Spiel verlangt auch beide Muttern als Abschluss, die Vorlage behandelt diesen Punkt als Zusatzkriterium. |
| P 6.2.1 und P 6.2.2 | Schutz kontrollieren, Aufsatz einsetzen, Betriebsart wählen und Gerät erst am Block betätigen. Bohrloch und Meißelspur sind unterscheidbar. Falsche Betriebsart und zu früher Start getestet. Schutzausrüstung ist als Sammelprüfung modelliert. |
| P 8.2 und P 8.3 | Pumpenaufbau mit sichtbarer Leine, Schlauch, Auslauf und Wasserstrahl. Alle elf Handgriffe mit falscher und korrigierter Ausführung geprüft. Elektrischer Anschluss, Strahlrohrstellung und Kupplungen sind vereinfacht. |
| P 6.3.1 Gewindestange ablängen | Gewindeschutz, Anriss, Sägeschnitt, Entgraten und Probemutter werden dargestellt. Falsche Handgriffe an allen fünf Schritten abgelehnt. Schnittmaß und Sägezugzahl sind vereinfacht. |
| P 6.3.2 Rohr ablängen | Sägeblatt ausrichten und spannen, Schutzbacken einsetzen, Rohr einspannen und Schnitt nahe der Backen mit drei Sägezügen ausführen. Falsche Reihenfolge geprüft. Schnittprüfung und Sägezugzahl sind vereinfacht. |
| P 6.3.3 Säbelsäge | Schutz prüfen, Metallblatt verriegeln, erst danach Strom verbinden und das Rohr rechtwinklig sägen. Blatt, Kabel und Schnitt sichtbar. Zu frühes Anschließen und übersprungene Handgriffe getestet. Bedienung und Schutzprüfung sind vereinfacht. |
| P 6.3.4 Trennschleifer | Flansch, Scheibe, Schutzhaube, Anschluss und Schnitt erscheinen im Modell. Die Spiellogik prüft Montage, Drehzahl und Stillstand vor dem Ablegen. Schutzausrüstung und Arbeitsposition werden vereinfacht abgefragt. |
| P 6.3.5 Schutzausstattung | Sieben Ausrüstungsschritte mit Zuordnung zur Körperzone. Ausrüstung und Verschlüsse werden an einer schematischen Figur mit gelbem Helm sichtbar. Falsche Zuordnung an allen Schritten getestet. Passform wird nicht simuliert. |
| Point-and-Click-Verben | Gegenstand ansehen, Ausbilder ansprechen und Material mit dem Arbeitsbereich benutzen im Logiktest geprüft. Anschauen verändert den Fortschritt nicht. Dialoge sind kurze Stationshinweise. |
| Leiteraufstieg P 4.8 | Nach der Einteilung des Stationshelfers erscheint die Fußpunktsicherung. Die Griffwahl wird an der Leiter markiert. Holmgriff abgelehnt, Sprossengriff akzeptiert. Aufstiegsbewegung bleibt vereinfacht. |
| Steckleiter P 4.1 | Zwei sichtbare Leiterteile rücken beim Zusammenstecken zusammen. Die Zugprobe setzt die getrennte Kontrolle beider Federsperrbolzen voraus. Zweimaliges Prüfen desselben Bolzens reicht im Test nicht aus. Handschuhe und mechanische Belastung sind nicht modelliert. |
| Rettungsweste P 8.5 | Drei einzeln auswählbare Kontrollen der Aufblasvorrichtung sowie sichtbarer Verschluss und außenliegender Griff. Fehlende Handgriffe wurden im Logiktest abgelehnt. Funktionskontrolle und Passform sind vereinfacht. |
| Straßenquerung P 8.4 | Absicherung, Schlauchverlauf und zwei Schlauchbrücken sind sichtbar. Ein Knick und eine fehlende Brücke wurden im Logiktest abgelehnt. Fahrzeugüberfahrt und Schlauchdrall sind vereinfacht. |
| Sandsackstation P 8.1 | Füllstand sichtbar. Überfüllung und falsche Ausrichtung mit Lücken abgelehnt. Zwei Drittel und dichter, landwärts ausgerichteter Verbund akzeptiert. Bewertungsdetails sind für das Spiel vereinfacht. |
| Leiterwinkel P 4.2, P 4.3, P 4.4 und P 4.8 | 60° abgelehnt, 70° akzeptiert. Die Winkeländerung dreht die Leiterdarstellung. |
| Schadensmeldung P 9.2 | Abbildung der Schadenstelle eingebunden. Falscher Meldeempfänger erkannt. Richtige Kombination aus Adressat und Lagebeschreibung akzeptiert. |
| Ausrüstungssuche | Filter liefert drei Schraubstockvarianten und die zugehörigen Stationen. |
| Zustands- und Prüflogik | 56 Ergebnisse im simulierten lokalen Speicher. Frühe falsche Aktion im Prüfungsmodus erkannt. |
| Ausrüstung | 159 separate PNGs. Alle haben transparente und deckende Pixel. |
| Räume und Animation | 10 neue Raumbilder und 31 Animationsstreifen für Spielfigur, Ausbilder und Stationshelfer. Neun Raumgrafiken aus einem Pixel-Art-Tableau, Verkehrsübungsplatz und fiktives Schadenfoto separat im gleichen Stil. Die bereits vorhandenen Geh- und Laufanimationen der Spielfigur sind in die Engine übernommen. |
| Browser-Automation | Chromium fehlt lokal. Der Browser-Download und der lokale Dateiaufruf im Cloud-Browser waren blockiert. Reproduzierbares Browser-Testskript liegt bei. |
| Bedienung | Responsive Anordnung, 44 px Mindesthöhe regulärer Schaltflächen, große alternative Aktionsschaltflächen und Tastaturbindung implementiert. Geräteprüfung offen. |

## Offene Punkte

- Die neuen Stationsbewertungen verwenden lineare Spielsequenzen. Die PDF-Kriterien, Wahlvarianten, Pflichtpunkte, Mengen und Maßangaben sind noch nicht vollständig als prüfbare Zustände umgesetzt.
- Der Materialkatalog normalisiert Mengen und Varianten zu Inventartypen. 117 Bildvarianten für 159 Dateien. Einige ähnliche Teile verwenden gleiche Silhouetten. Eine Sichtprüfung je Sprite und die Ergänzung gerätespezifischer Details stehen aus.
- Die Tätigkeitsschleifen werden je Aufgabenfamilie wiederverwendet. Aufgabenspezifische Handgriffe, Werkzeugbewegungen und differenzierte Ergebnisgrafiken sind auszubauen.
- Der Anlagenbezug für P 9.2 ist als spielbare Entscheidung mit einem fiktiven, selbst gerenderten Schadenbild nachempfunden. Der konkrete Anlagensatz zur Schadenstelle und zu den Ansprechpartnern war nicht Teil des ausgewerteten PDFs.
- Touch, Schriftumbruch, Fokus und Browser-Speicherung auf realen Geräten sowie in Firefox und Safari prüfen.

## Tests ausführen

- `node tools/test_engine.cjs` prüft alle 56 Aufgabenerfolge und einen Fehlerpfad.
- `python tools/test_game.py` prüft Grafikdateien und UI. Benötigt Pillow, Playwright und Chromium.
