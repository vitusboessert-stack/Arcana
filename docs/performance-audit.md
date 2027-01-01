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
