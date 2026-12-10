# Arcana world atlas

Realm mounts one Canvas 2D world in a 3584 × 2304 coordinate space. React owns the controls, accessible place directory, location sheets and NPC dialogues. Camera, hit testing, projection and effects stay in the renderer. Camp's **Continue Journey** centers the hero when opening the map. Opening it from Realm restores the last saved view.

## World content

Aetherium, Eldoria, Frostfang, Moonveil and Ashen Marches retain their region IDs and progression rules. The eastern continent, southern islands and maritime crossings add Sunken Isles, Hollowreach, Golden Expanse, Emerald Wilds and Astral Highlands. The expansion adds 20 named NPCs, 15 camps, 25 side quests, five branching commissions and 15 campaign encounters. Its chapter finales have original combat sprites. Regional trials continue to use Arcana's existing scouting and guardian mechanics.

Combat HP, damage, XP, ranks, quest rewards and task completion come from Arcana's existing systems. Atlas contracts persist their link to ordinary to-dos. Reporting a completed contract changes its map status without awarding the to-do rewards again. Fog and interaction use the same unlock state. Existing saves load without an atlas migration.

## Rendering and assets

- `geography.json` holds the coastlines, district palettes, rivers, routes, sea lanes and established map anchors. Progression and narrative content for chapters VI–X are in `frontiers.ts` and `frontierSites.ts`.
- `places.ts` declares interactive anchors, sprites, visibility and translated text. Keep IDs stable. A stage inside a fortress uses the fortress anchor and art. `layout.ts` uses spatial buckets, priority, sprite footprints and alternate label placements. Drawing and hit testing use the same visible locations.
- `NPCDialogue.tsx` uses Merlin's typewriter renderer. The dialog chooses lines based on the location, quest, commission and chapter state. `npcProfiles.json` assigns each NPC a costume and silhouette configuration.
- Run `python scripts/paint_world_atlas.py` from the repository root with Pillow to regenerate the original Arcana artwork. `--sprites-only` regenerates the sprite atlases. Match the generator's sprite order when adding assets. The art includes a seamless 768 px ocean texture, 126 terrain chunks at 256 px, overview, nine cropped cloud layers, 48 px landmarks, 96 px close landmarks and a portrait atlas. The ocean continues behind the map with the same world alignment as the baked water. Near views add details at the same anchors. Ships follow authored sea routes.
- Vite keeps the map separately loaded from other Realm views. The PWA caches the art. The renderer requests visible chunks and evicts old decoded chunks, limits canvas density to 2× and suspends the frame loop when the tab is hidden. Reduced motion disables movement and animated transitions.

## Remaining art and device coverage

The first two campaign encounters per new chapter reuse combat sprite families. Individual art for those ten encounters can use the existing 80 × 68 pixel combat frame and the perspective of the chapter finales. The new regions reuse existing Camp and Travel Album landscapes. Individual landscapes can use 240 × 144 pixel frames with the established side-view composition. Some original landmarks still use shared façades. New close landmarks should use a 96 × 96 frame with a ground-level center anchor, the existing top-down three-quarter view and lighting from the upper left.

Verification covers TypeScript, the production build and Chromium checks for desktop and mobile viewport sizes. Testing on a physical iPhone or installed iOS PWA is still pending.
