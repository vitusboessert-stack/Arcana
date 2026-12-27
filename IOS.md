# Arcana on iPhone with SideStore

## Download or build

1. Open [Arcana unsigned iOS IPA](https://github.com/vitusboessert-stack/Arcana/actions/workflows/ipa.yml) while signed in to GitHub. With repository write access, choose **Run workflow**, select the trusted `main` branch and run it. The separate simulator workflow does not produce an installable phone build.
2. Open the successful run and download **Arcana-IPA** under **Artifacts**. Extract the downloaded ZIP once in Files. Keep **Arcana.ipa** intact.
3. In an already configured SideStore, use **My Apps → +** and select **Arcana.ipa**. SideStore signs it for the phone. The unsigned file cannot be installed directly from Safari. No local Xcode, paid Apple membership or Apple credentials in GitHub are required. SideStore has its own setup and signing requirements. With free provisioning, refresh the app before its signing period expires (normally seven days).
4. For updates use the same SideStore account and app identity. Back up first and install over the existing app. Do not delete it to update. SideStore may adjust the identifier when signing.

## Transfer your progress safely

The Home Screen PWA, Safari, any previous native build with a different bundle ID and the SideStore app use separate storage. Installing Arcana does not transfer or delete a save.

1. Finish any active focus session. In the installation containing your progress, open **Realm → Settings → Save Backup → Export JSON** (German **Spielstand sichern → JSON exportieren**). Wait for the saved status. Save a dated copy in Files outside the app's own folder and keep an untouched second copy. Check that the JSON contains your hero name and habits. Keep saves private.
2. Keep the original installation. If the destination already has progress, export it separately before continuing. Import replaces the current adventure and does not merge saves. If you cannot verify a backup, stop before replacing anything.
3. Open the native app. Complete initial setup if required to reach Settings. Choose **Import JSON** (**JSON laden**) and select the source file once. Compare hero, level, gold, habits, tasks, journal and equipment. Close and reopen the app offline and check again.
4. Keep the source and backup until verified. If needed, restore the destination's own backup or return to the untouched PWA. Use one installation as your main save. There is no automatic sync between them.

## Build layout

- GitHub Pages continues to use `.github/workflows/deploy.yml`, repository-relative URLs, root `dist/` and the PWA worker.
- The manual `.github/workflows/ipa.yml` uses macOS 15, Xcode 26.3 and Node 22. Capacitor lives under `native/`. Run `npm install`, `npm ci --prefix native`, then `npm --prefix native run sync` from the repository root to prepare it. The native Vite build goes to `native/dist/` (Capacitor webDir `dist`). No remote server is configured. Internal navigation stays in React. Native assets resolve from the local WebView origin.
- The Release build targets iphoneos, bundle ID `com.vitus.arcana`, display name Arcana. The workflow checks the extracted Payload, metadata, executable architecture and bundled web files before upload. A successful build does not test signing, installation or physical-device behavior.
