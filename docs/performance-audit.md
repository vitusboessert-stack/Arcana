# Arcana · Performancevergleich

Referenz ist der Produktionsbuild von `2f14c9a`. Der Vergleich misst den Stand nach der Auslagerung von Village, Journal und Bilddateien sowie nach den Änderungen an Kalender, Listen und Camp. Beide Läufe nutzten Chromium 156 unter Linux mit Touch-Emulation, 390 × 844 CSS-Pixeln, DPR 2 und zwei virtuellen CPU-Kernen. Der lokale HTTP-Server lieferte unkomprimiert aus. Service Worker waren bei den Zeitmessungen deaktiviert. Das Testprofil enthielt zehn tägliche Habits mit je 60 Erledigungen, 20 offene To-dos, keine laufende Focus-Sitzung und deaktivierten Ton.

## Start

| Messgröße | Vorher | Nachher |
|---|---:|---:|
| Hauptskript, unkomprimiert | 2.212 kB | 1.322 kB |
| Hauptskript, gzip laut Build | 1.113 kB | 483 kB |
| Ressourcen im Startfenster | 3,60 MB | 2,69 MB |
| First Contentful Paint | 380 ms | 292 ms |
| Navigation im DOM | 797 ms | 789 ms |
| Ende des Load-Ereignisses | 828 ms | 632 ms |
| PWA-Precache laut Build | 14.840 KiB | 14.614 KiB |

Zeitwerte sind Mediane aus drei frischen Browserkontexten. Der erste Bildinhalt kann das Logo sein. In drei zusätzlichen Messläufen endete das Startbild über das Ereignis `arcana:opened` nach 1.716 / 1.716 / 1.291 ms und danach nach 1.387 / 1.595 / 1.241 ms. Die aktive Navigation erscheint damit nicht zwingend so viel früher wie das erste Bild. Die PWA lädt die ausgelagerten Dateien für den Offline-Betrieb weiterhin in den Cache.

## Tabwechsel

13 Runden mit jeweils vier programmatischen Klicks, 415 ms pro Messfenster. Angegeben sind die Mediane der einzelnen Fenster. Die Bildrate wird aus requestAnimationFrame-Abständen geschätzt. Die letzte Spalte zählt alle Abstände über 34 ms je Ziel. Main-Thread-Zeit umfasst auch Arbeit außerhalb des Skripts.

| Ziel | FPS vorher → nachher | Skript (ms) | Style (ms) | Main Thread (ms) | Lange Abstände |
|---|---:|---:|---:|---:|---:|
| Habits | 50,0 → 51,7 | 24 → 12 | 73 → 71 | 147 → 149 | 13 → 14 |
| To-dos | 57,8 → 57,9 | 16 → 12 | 26 → 27 | 105 → 110 | 3 → 3 |
| Focus | 60 → 60 | 10 → 9 | 24 → 22 | 64 → 72 | 1 → 2 |
| Camp | 60 → 60 | 12 → 11 | 18 → 20 | 81 → 90 | 2 → 2 |

Der Vorteil bei den Skriptzeiten führt nicht zu durchgehend flüssigeren Übergängen. Einzelne Wechsel liefen langsamer. Bei Habits blieben die Style-Kosten hoch, auch wenn die Zahl der Elemente im Dokument von 659 auf 574 sank. Im Camp liefen weiter 29 Animationen. Die Hauptthread-Zeit im ersten 2,5-s-Ruhefenster lag bei 509 bzw. 490 ms. Im zweiten Lauf waren es 529 bzw. 569 ms. Das belegt keine zuverlässige Einsparung im offenen Camp.

## Belastung mit 100 offenen To-dos

Gleiche Deadline für alle Aufgaben, zwei Aufrufe über je 800 ms. Der erste Aufruf stieg von 43,3 auf 52,4 FPS, der zweite von 53,5 auf 56,5 FPS. Der längste Hauptthread-Task fiel von 186 auf 94 ms. Die Seite behielt 2.664 Elemente. Der Browser kann die Darstellung entfernter Zeilen verschieben. Die alte Messsonde zählte 100 Aufrufe von Date.toLocaleDateString und danach null. Die neue Implementierung formatiert mit Intl.DateTimeFormat einmal pro unterschiedlicher Frist und Renderdurchlauf. Die Sonde erfasst diese neue API nicht.

## Speicher und Grenzen

JavaScript-Heap im Camp nach zweimaliger Garbage Collection mit 100 ms Abstand. Kontrolllauf mit 135 ms pro Wechsel, unabhängig von der Messreihe zur Framerate.

| Wechsel | Vorher (MiB) | Nachher (MiB) |
|---:|---:|---:|
| 4 | 4,63 | 3,77 |
| 44 | 5,37 | 4,51 |
| 84 | 5,44 | 4,58 |
| 124 | 5,49 | 4,63 |
| 164 | 5,51 | 4,66 |
| 204 | 5,53 | 4,68 |
| Nach 3 s Ruhe | 5,57 | 4,68 |

Bei allen Messpunkten blieben die Zahl der Dokumente (1), der Listener (232) sowie die DOM-Knoten je Build konstant (492 bzw. 495). Der zusätzliche Speicher beim wiederholten Wechsel verhielt sich ähnlich. Die niedrigere Ausgangslast ist kein Beleg für ein behobenes Leak. Im separaten 52-Wechsel-Test sank der Endwert von 5,37 auf 4,52 MiB.

Die Tabfolge enthielt weder Village noch Journal. Nach dem ersten Besuch dieser nachgeladenen Ansichten kann der Speicherbedarf steigen. GPU- und Bildspeicher, Akkuverbrauch, längere Audio- und Focus-Sitzungen sowie Safari auf realer Hardware bleiben ungemessen. Kleine Unterschiede einzelner Läufe sind wegen der Schwankungen der Testumgebung nur eingeschränkt aussagekräftig.

## Zweites Update · Navigation, Camp und Fokus

Neue Referenz ist der Stand nach dem ersten Update (`9cc40d4`). Die folgenden Zahlen verwenden dieselben 13 Navigationsrunden und dieselbe Auflösung wie oben. Während der Messung lief außerdem der separate Focus-Test in einem anderen Browserprozess. Die Zeitwerte sind deshalb Richtwerte.

| Ziel | FPS vorher → nachher | Style (ms) | Main Thread (ms) | Abstände über 34 ms |
|---|---:|---:|---:|---:|
| Habits | 51,7 → 57,9 | 71 → 25 | 149 → 86 | 14 → 2 |
| To-dos | 57,9 → 57,9 | 27 → 25 | 110 → 111 | 3 → 3 |
| Focus | 60 → 60 | 22 → 16 | 72 → 60 | 2 → 1 |
| Camp | 60 → 60 | 20 → 19 | 90 → 70 | 2 → 0 |

Der Wechsel zu Habits löste durch die Kalenderzentrierung eine globale Scroll-Markierung aus. Der ResizeObserver schrieb zusätzlich eine andere Dock-Höhe in die gesamte Ansicht. Beide Mutationen entfielen in der Kontrollmessung. Die Dock-Position und Höhe blieben bei 320, 390 und 430 CSS-Pixeln Breite in der normalen und simulierten Standalone-Ansicht unverändert. Eine To-do-Karte unterschied sich bei der Rundung um einen Pixel. Die tatsächlichen iPhone-Safe-Areas wurden nicht getestet. Nach 52 Wechseln und drei Sekunden Ruhe waren in beiden Builds 4,52 MiB JS-Heap belegt.

**Camp.** Die Leuchtpunkte bewegen sich in eigenen kleinen Ebenen. Drei aktive Messfenster von je 2,25 Sekunden mit 29 Animationen ergaben 399 / 610 / 716 ms Hauptthread-Zeit vor und 451 / 432 / 472 ms nach der Änderung. Der Median sank, die hohe Streuung erlaubt aber keine verlässliche Prognose für den Akku. In einem separaten Test mit geöffnetem Dialog sank die Zahl laufender Animationen bei Inaktivität auf null und stieg nach Berührung wieder auf fünf.

**Focus Room.** Fünf Minuten in Echtzeit mit aktiviertem forest-path-Audio und einem Aufwecken nach zwei Minuten. Die Anzeige stand an den Messpunkten bei 01:00, 02:00, 03:00, 04:00, 04:55 und am Ende bei 05:00. Ein AudioContext blieb aktiv, an jedem Messpunkt war ein Signal messbar. Seine Uhr erreichte nach 302 Sekunden etwa 291 Sekunden. Eine lückenlose Wiedergabe oder exakte Synchronität ist damit nicht nachgewiesen. Die DOM-Zähler lagen während der laufenden Sitzung konstant bei 392 Knoten und 212 Listenern.

Die abschließende Version lässt eine bereits geplante Buchbewegung vor dem Ruhen auslaufen. Ein zusätzlicher Test mit beschleunigter Browseruhr prüfte den Timer bis 90:00 einschließlich Abschlussstatus. Die Audiouhr lief dabei in Echtzeit, also keine 90 Minuten. Eine durchgehende 90-Minuten-Messung unter iOS mit gesperrtem Bildschirm steht noch aus.

## Dritter Durchlauf · Navigation, Focus und große Spielstände

Vergleich mit `93cdf41`. Das Hauptskript sank von 1.322.620 auf 908.763 Byte (−31,3 %, gzip 322 KB). Realm inklusive Boss, Einstellungen und Analytics sowie die Dialoge inklusive Avatar-Editor sind zwei separat geladene Pakete. Beim Camp-Start wurde keines der beiden angefordert. Der geschlossene Musikdialog hatte im ersten Versuch das Realm-Paket vorzeitig geladen. Ein manueller Aufruf über die UI-Automation öffnete das Habit-Formular und Realm. Der Offline-Cache lädt weiterhin Dateien im Hintergrund, die Skriptgröße ist also kein Maß für den gesamten Download.

### Focus Room

Kerzen und Schlafpose werden unabhängig von der Sekundenanzeige in 100 Intervallen pro Sitzung aktualisiert. Im Ruhezustand stoppt die Abtastung, beim Aufwecken gilt die aktuelle Systemzeit. Die Audiosequenz pausiert, wenn der Browser den AudioContext anhält. Bei laufendem Kontext bleibt Hintergrundton erlaubt.

- Beschleunigte Browserzeit mit Forest Path, 90 Minuten. Die Anzeige stimmte bei 15, 30, 45, 60, 75, 89 und 90 Minuten. Abschluss erreicht. Der Audiokontext lief dabei nur rund 21 echte Sekunden.
- Separater Echtzeitlauf mit zehn Sekunden simulierter Seitenpause per CDP. Bei der Rückkehr und am Ende war ein Audiosignal messbar. Nach 65 Sekunden zeigte der Timer 01:05. DOM-Knoten und registrierte Listener blieben an vier Stichproben konstant (390 und 215). Der JS-Heap nach GC stieg von 3,16 auf 3,45 MiB. Für eine Aussage zu langfristigen Lecks ist dieser Lauf zu kurz.
- Zwischen erster und letzter Probe vergingen 61,93 s Browserzeit und 59,95 s Audiozeit bei 44,1 kHz. Ein Kontrolllauf mit einem stillen ConstantSourceNode ohne Arcana ergab 18,52 s Audiozeit in 20,02 s. Die Abweichung tritt also auch ohne Spielcode auf. Keine Korrektur der Spielzeit anhand der Audiouhr. Eine echte iOS-Bildschirmsperre, Audioaussetzer am Lautsprecher und Energieverbrauch wurden nicht gemessen.

### Abhaken mit großem Profil

Reproduzierbar im Projektverzeichnis mit `PAGES_BASE_PATH=/ npm run build` und `python scripts/profile_tasks.py` (Python-Playwright und Chromium). Das Skript verwendet einen lokalen Server und einen isolierten Browserkontext. 100 tägliche Habits mit jeweils 365 Erledigungen, 1.000 To-dos davon 20 offen, 500 Journaleinträge. Fünf Neuladungen pro Ansicht, Klick auf die erste Checkbox, Median in ms. Der zweite requestAnimationFrame ist ein Näherungswert für die sichtbare Reaktion, keine Messung der tatsächlichen Displayausgabe.

| Ansicht | Synchroner Klick | Bis zum zweiten Frame | Davon primärer localStorage-Schreibaufruf |
|---|---:|---:|---:|
| Habits | 35,2 | 239,3 | 7,7 |
| To-dos | 23,3 | 84,4 | 3,1 |

Der primäre Schreibaufruf umfasst weder die Erstellung der Spielstandkopie noch Serialisierung oder Backup. Die Spalten sind nicht additiv. Der Großteil der gemessenen Wartezeit liegt außerhalb des synchronen Klicks. Nächster Prüfschritt ist ein Renderprofil der Habit-Zeilen und des Abschlussdialogs. Speicherformat und sofortige Sicherung bleiben unverändert.

### Navigation im direkten Vergleich

Je 13 Wechsel pro Ziel mit 415 ms Messfenster, zuerst Referenz, danach neuer Build. Die Werte zeigen die Mediane und die Summe längerer Frames. Kalenderergebnisse, Habit-Gruppen und die Sortierung werden wiederverwendet, solange ihre Eingaben gültig bleiben. Ganze Szenen bleiben beim Tabwechsel nicht im DOM.

| Ziel | FPS vorher → nachher | Hauptthread ms | Frames über 34 ms |
|---|---:|---:|---:|
| Habits | 60 → 57,9 | 83 → 77 | 1 → 4 |
| To-dos | 60 → 57,9 | 91 → 94 | 0 → 1 |
| Camp | 60 → 60 | 62 → 66 | 2 → 2 |
| Focus | 60 → 60 | 54 → 62 | 1 → 0 |

Nach 52 Wechseln und Garbage Collection sank der JS-Heap von 4,52 auf 4,05 MiB, die Zahl der DOM-Knoten von 505 auf 449. Der Lauf belegt keine durchgängig stabileren 60 FPS. Für kleine Differenzen sind wiederholte Läufe auf dem Zielgerät erforderlich.

## Performance 4.0 · Abschlüsse

Für den Vergleich wurde auch der Stand `12a73f8` mit denselben Messmarken gebaut. Beide Varianten liefen nacheinander im lokalen Chromium mit dem großen Profil aus dem dritten Durchlauf. Die Messung ist über `VITE_PROFILE_TASKS=1 PAGES_BASE_PATH=/ npm run build` und anschließend `python scripts/profile_tasks.py` wiederholbar. Im normalen Release sind die Messmarken deaktiviert.

Die Spielstandkopie dupliziert die Datumslisten per Array-Kopie. Die enthaltenen Datumsstrings sind unveränderlich. Hauptspeicher und Backup werden weiterhin synchron geschrieben. Die Zeilen verwenden die sichtbaren Metadaten wieder. Lange Habit-Gruppen können das Rendern entfernter Karten ohne Schritte aufschieben. To-do-Filter und Projektzuordnungen bleiben bei unveränderten Eingaben erhalten.

Der Belohnungsdialog öffnet sich nach einer Wartezeit von 120 ms ab dem React-Commit, damit die Häkchenanimation zuerst sichtbar wird. Die Messung bis zum zweiten Frame erfasst daher die Reaktion der Liste. Sie ist keine Zeitmessung bis zum geöffneten Dialog. Der Test prüft das Häkchen beim ersten Frame, das anschließende Öffnen des Dialogs sowie Aufgabenstatus, Gold und XP nach Undo und Neuladen.

Die folgende Tabelle zeigt Mediane aus fünf Wiederholungen pro Tab in Millisekunden. Aktion und Belohnungen umfassen die Spiellogik und Ereignisse, Speichern umfasst Synchronisierung, Serialisierung und beide Speicherzugriffe. Die Listenmessung erfasst den React-Teilbaum zwischen den Markierungen einschließlich Kalender bzw. Filter, ohne DOM-Commit oder CSS. Einzelmediane sind nicht additiv.

| Phase | Habits vorher → nachher | To-dos vorher → nachher |
|---|---:|---:|
| Spielstandkopie | 7,8 → 4,7 | 12,3 → 6,3 |
| Aktion und Belohnungen | 6,6 → 5,2 | 4,8 → 5,5 |
| Speichern | 11,4 → 14,3 | 15,5 → 10,2 |
| Listenansicht | 17,7 → 6,5 | 4,4 → 2,1 |
| Gesamter synchroner Klick | 33,3 → 24,2 | 31,4 → 24,2 |
| Bis zum zweiten Frame | 246,7 → 113,4 | 95,1 → 77,6 |

Das Ziel unter 50 ms bis zum zweiten Frame bleibt offen. Die getrennten Messungen zeigen keinen einheitlichen Gewinn beim Speichern oder bei Belohnungen. Die Messwerte schwanken mit der Last des Testsystems. Für die nächste Analyse sind insbesondere Style-Neuberechnung, Layout und Paint auf dem Zielgerät relevant.

## Performance 5.0 · Karten, Navigation und Langzeitbetrieb

**Abschlüsse.** Die Aktion einschließlich Belohnungen und Speicherung startet synchron im Klick. React priorisiert das Häkchen der betroffenen Zeile und darf die nachfolgende Aktualisierung von Kalender, Zählern und Belohnungsansicht unterbrechen. Vorabfragen wie Minimalziel oder Aufwand behalten ihren bisherigen Ablauf. Zeilen mit unveränderten Daten und Aktionen überspringen die erneute Darstellung. Der Test prüft die Speicherung bereits bei Rückkehr aus dem Klick und das Häkchen im ersten Frame. Die Messung der Listenarbeit läuft bis zum Dialog weiter.

**Speicher.** Für `python scripts/profile_tasks.py --stress` gilt der gleiche Build wie im vorigen Abschnitt. Ein isoliertes Profil mit 100 Habits, 1.000 To-dos und einem Jahr Verlauf wurde mit reduzierter Bewegung getestet. Die Scrollposition von 500 CSS-Pixeln blieb beim Wechsel Habits → To-dos → Habits erhalten. Je zwei unmittelbar aufeinanderfolgende Klicks auf jede der 100 Checkboxen ergaben je einen primären Schreibzugriff und insgesamt 100 gespeicherte Abschlüsse. Der Test schließt nach dem letzten Eintrag auch die Tagesauszeichnung.

| Abschlüsse | JS-Heap nach GC in MiB | DOM-Knoten | JS-Listener |
|---|---:|---:|---:|
| 0 | 6,76 | 4.388 | 433 |
| 10 | 9,67 | 4.680 | 450 |
| 25 | 9,58 | 4.749 | 450 |
| 50 | 10,59 | 4.835 | 450 |
| 75 | 10,83 | 4.848 | 450 |
| 100 | 10,96 | 4.922 | 457 |
| Wechsel zu Focus | 8,49 | 399 | 235 |

Der erste Versuchsaufbau hielt durch Playwright-Elementreferenzen geschlossene Dialoge fest. Der Kontrolllauf oben wartet auf boolesche Zustände. Die Knotenanzahl wächst u. a. mit sichtbaren Häkchen. Nach dem Tabwechsel wird der Großteil der Knoten freigegeben. Der verbliebene Speicherunterschied und zwei vom Browser gemeldete Dokumente erlauben keine pauschale Aussage zur Leckfreiheit.

**Navigation.** Separater Stresstest mit kleinem Profil auf einem Zwischenbuild der Kartenoptimierung, 125 Runden Habits → To-dos → Focus → Camp, 135 ms je Ziel. In allen Camp-Stichproben nach GC wurden 460 Knoten, 227 Listener und ein Dokument gemessen. Heap nach 100, 200, 300, 400 und 500 Wechseln jeweils 4,25 / 4,33 / 4,38 / 4,40 / 4,43 MiB. Dieser Durchlauf diente der Speicherprüfung, für die Framerate wurden längere Messfenster verwendet.

**Focus und Inaktivität.** Bei Inaktivität oder ausgeblendeter Seite pausieren zusätzlich Niederschlag und der Schmied-Timer. Das Kerzenintervall wird beim Ruhezustand direkt abgeräumt. Ein beschleunigter Timer mit Forest Path erreichte alle Kontrollpunkte bis 120:00 einschließlich der Abschlussanzeige. Der AudioContext lief rund 23 reale Sekunden mit messbarem Signal. Dieser Test deckt die maximale Sitzungsdauer auf einer simulierten Uhr ab. Reale mehrstündige Audioausgabe, iOS-Sperrbildschirm und Akkuleistung wurden nicht gemessen.

**Darstellung.** Der Klick speichert wie bisher sofort das Ergebnis einschließlich der Belohnungen. Das Häkchen erhält einen eigenen lokalen Zustand. Die übrigen UI-Updates folgen beim nächsten Bildwechsel, spätestens über einen 80-ms-Timer oder beim Verlassen der Seite. Während dieser kurzen Übergabe können weitere Klicks in der Spieloberfläche keinen alten Spielstand verändern. Die Fortschrittsbalken skalieren über `transform`, die Checkboxen animieren nur Deckkraft und Transformation. Layout- und Stilberechnungen sind pro Karte begrenzt.

Für einen A/B-Test am Zwischenbuild wurden neun Abschlüsse mit wechselnder Reihenfolge der Varianten in Chromium aufgezeichnet. Je Variante drei 670-ms-Fenster mit derselben Touch-Emulation wie beim Tabtest. Die Werte sind Mediane, keine GPU-Messung.

| Variante | Hauptthread ms | CSS-Neuberechnung ms | Frames über 34 ms |
|---|---:|---:|---:|
| Regulär | 342,7 | 88,0 | 2 |
| Ohne Hintergrundunschärfe des Dialogs | 285,2 | 89,6 | 1 |
| Ohne Boxschatten an Karteninhalten und Dialog | 241,1 | 88,9 | 1 |

Die Streuung ist groß. Unschärfe und Schatten bleiben erhalten, die Übergänge beschränken sich auf die relevanten Eigenschaften. Die Zeitfenster enthalten auch die Anzeige des Belohnungsdialogs.

**Start.** Onboarding, Inventar, Aufgabendetails und Focus werden separat geladen. React ist ein separat cachebares Paket. Nach 3,5 Sekunden im Spiel wird Focus im sichtbaren Tab vorab geladen, sofern der Browser keinen Datensparmodus meldet. Die Bilder von Portal, Dorf und Bibliothek werden nach der Dekodierung nicht dauerhaft in einem Array gehalten. Inter verwendet nun WOFF2 (122.376 statt 293.632 Byte, Zeichenzuordnung und horizontale Metriken geprüft). Der ungenutzte Preload einer weiteren Schrift entfällt.

**Reaktionszeiten.** Fünf Wiederholungen je Ansicht im großen Profil. Vergleich mit den zuvor protokollierten Medianen aus 4.0 bei gleicher Profilgröße. Die Messungen fanden zu unterschiedlichen Zeitpunkten statt. Beim aktuellen Durchlauf wird auch geprüft, dass zum ersten Frame das Häkchen im DOM vorhanden ist und dass Undo und Neuladen die korrekten Werte liefern.

| Phase in ms | Habits 4.0 → 5.0 | To-dos 4.0 → 5.0 |
|---|---:|---:|
| Kopie | 4,7 → 4,5 | 6,3 → 7,6 |
| Aktion und Belohnungen | 5,2 → 7,4 | 5,5 → 6,1 |
| Speichern inkl. Backup | 14,3 → 22,8 | 10,2 → 10,2 |
| React-Listenansicht | 6,5 → 5,4 | 2,1 → 2,3 |
| Klick bis Rückkehr | 24,2 → 34,7 | 24,2 → 26,8 |
| Bis zum zweiten Frame | 113,4 → 89,2 | 77,6 → 69,3 |

Das Ziel von 50 ms ist für die sichtbare Reaktion nicht zuverlässig erreicht. Ein vorheriger Durchlauf mit der neuen Übergabe ergab 91,7 und 49,0 ms. Der zweite Frame ist ein Näherungswert für die Anzeige. Die Dauer bis zur tatsächlichen Bildschirmausgabe auf einem iPhone ist unbekannt.

**Build und Tabwechsel.** Das unkomprimierte Hauptskript des Release-Builds umfasst 410.612 Byte (gzip 158,79 KB). Zusammen mit den fünf direkt im HTML vorgeladenen JS-Paketen sind es 842.536 Byte. Die Grenze von 750 KB gilt für das Hauptskript. Die ausgelagerten Bibliotheken werden weiterhin benötigt. Das ist kein Nachweis einer entsprechend verkürzten Startdauer.

In 52 regulären Wechseln mit je 415 ms Messfenster ergaben sich folgende Werte. Der Median allein verdeckt einzelne Ruckler.

| Ziel | FPS Median | CSS ms Median | Anzahl Frames über 34 ms |
|---|---:|---:|---:|
| Habits | 57,8 | 22 | 6 |
| To-dos | 60 | 21 | 3 |
| Focus | 60 | 13 | 1 |
| Camp | 60 | 17 | 4 |

Stabile 60 FPS in allen Ansichten sind weiterhin offen. Das betrifft insbesondere Habits.

## Offline-Navigation und Langzeitspeicher

Für die neue Messung mit `PAGES_BASE_PATH=/ npm run build` und
`python scripts/profile_navigation.py` wurde zuerst der Service Worker installiert.
Chromium lud die Seite dann offline neu. Das Testprofil enthielt zehn Habits
und 20 To-dos. Die 1.000 Wechsel liefen in der Reihenfolge Habits, To-dos,
Focus, Camp. Die Zeit vom programmatischen Klick zum nächsten Frame-Callback
betrug im Median 30,2 ms und im 95. Perzentil 57,5 ms. Der Test misst weder
Touch-Latenz noch die tatsächliche Bildausgabe auf einem iPhone.

| Nach Wechsel | JS-Heap nach GC | DOM-Knoten | Listener | Aktive Intervalle |
|---|---:|---:|---:|---:|
| 100 | 4,91 MiB | 1.868 | 324 | 0 |
| 500 | 5,15 MiB | 1.868 | 324 | 0 |
| 1.000 | 5,43 MiB | 1.868 | 324 | 0 |

Die beiden Listen bleiben nach dem ersten Besuch im Speicher. Die zusätzlichen
DOM-Knoten sind dabei beabsichtigt. Die Stichproben erfassen mit setInterval
gestartete Timer im Hauptfenster. Einzelne Timeouts und GPU-Speicher sind
nicht erfasst. Auch Village und Realm ließen sich offline öffnen.

`node --expose-gc --import tsx scripts/stress-save.mjs` simulierte 1.095 Tage
mit je sechs Journal-Einträgen und 500 To-do-Abschlüssen in der Engine.
Die Anzahl geschriebener JSON-Zeichen sank gegenüber zwei vollständigen Kopien
desselben jeweiligen Spielstands um 79,4 %. Der Heap nach GC stieg von
10,76 auf 11,86 MiB. Alle Abschlüsse, das Gold und der Verlauf waren nach
Beschädigung der Hauptkopie aus der Sicherung lesbar. Der Test verwendet einen
Speicher im RAM und ermittelt keine physische Schreibdauer.

Ab 365 Tagesdatensätzen enthält der Hauptschlüssel einen vollständigen Stand
und ein zweiter Schlüssel die kumulierten Änderungen seit diesem Stand.
Bei Änderungen ab halber Größe entsteht ein neuer vollständiger Stand.
Die Hauptänderung bleibt synchron. Die Sicherung der Änderungen erfolgt in
einer Leerlaufphase oder beim Verlassen der Seite. Für Exporte immer die
Exportfunktion der App verwenden. Der Hauptschlüssel allein kann veraltet sein.

Ein separater Browserlauf mit 100 Habit-Abschlüssen und Doppelklicks ergab
8,8 MiB vor und 13,76 MiB nach den Abschlüssen. Die Zahl der Listener
stieg von 481 auf 505. Dieser Lauf umfasste die erstmalige Anzeige von
Belohnungen. Er erlaubt keine abschließende Aussage über Leaks bei Abschlüssen.

## iOS-Start isolieren

Unter `launch-test/` stehen voneinander getrennte Installationen bereit.
F und G enthalten nur ein statisches HTML-Dokument mit einer Textmarkierung.
Bei G sollte das iOS-Startbild vor der Markierung zu sehen sein. E und B
zeigen das statische Arcana-Logo mit bzw. ohne iOS-Startbild. Alle vier
Varianten verzichten auf Anwendungs-JavaScript. Der Arcana-Service-Worker
nimmt die Testnavigation vom App-Routing aus.

- Flackert F, sind React und das Logo für den Effekt nicht erforderlich.
- Flackert G, während F stabil bleibt, ist die Übergabe vom Startbild an die Seite verdächtig.
- Flackert E, während G stabil bleibt, helfen B, C und D, die Startgrafik, den Statusleistenmodus und die Logo-Ebene einzugrenzen.
- Bleiben die statischen Varianten stabil, sind die dynamische Initialisierung, das App-Stylesheet, der Wechsel der Hintergrundfarbe und die Startanimation weitere Prüfpunkte.

Unter Chromium waren die unteren 70 Pixel nach dem Laden aller sechs Seiten
bei 1.320 × 2.868 Pixeln einheitlich #19191c. Das gilt auch für alle 13
Startgrafiken. Nur die Aufnahme eines echten iOS-Kaltstarts zeigt, was
zwischen den beiden Zuständen rund um den Home-Indikator passiert.
