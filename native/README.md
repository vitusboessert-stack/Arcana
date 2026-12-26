# Arcana für iOS

Das Xcode-Projekt bindet dieselbe App lokal ein. Nur der Start wird nativ gesteuert.
Eine bestehende Homescreen-PWA bleibt eine eigene Installation mit eigenem Speicher.
Vor dem Wechsel in der PWA eine Sicherung exportieren und in der iOS-App importieren.
Die PWA behalten, bis der Spielstand geprüft ist.

## Auf einem Mac mit Xcode 26 und Node 22 oder neuer

Im Hauptordner ausführen.

```sh
npm install
npm ci --prefix native
npm --prefix native run sync
npm --prefix native run open
```

Xcode lädt die Swift-Pakete. Im Target App unter Signing & Capabilities das eigene
Team auswählen und bei Bedarf die Bundle-ID in Xcode und native/capacitor.config.json
angleichen. Das angeschlossene iPhone als Ziel wählen und Run drücken.
Nach Webänderungen erneut den Sync-Befehl ausführen.

## Kaltstart prüfen

Die native App bei deaktivierter Einstellung „Bewegung reduzieren“ im App-Umschalter
beenden und vom Home-Bildschirm starten. Drei Starts aufnehmen. Der Bildschirm
bleibt grau (#19191c), das weiße A bleibt zentriert und blendet einmal aus.
Nach erneutem Öffnen aus dem Hintergrund läuft die App direkt weiter.
Das LaunchScreen-Storyboard wird vom SplashScreen-Plugin gehalten, bis Arcana seine
Ansicht vorbereitet hat. Nur das vorhandene HTML-Logo animiert sich.
