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

## World Map 3.0 art and dialogue pass

The previous atlas used the same 64 px cell for the entire character on the map and in dialogue. Most close landmarks started from enlarged 48 px cells, and NPC dialogue sat inside the location sheet, which repeated the name and art. The first art pass targets Shattered Gate and its approach.

- `scripts/shattered_gate_art.py` draws Ione's armillary sphere, embroidered cloak and separate portrait, Vey's lantern staff, robes and separate portrait, and the broken portal's masonry and runes. Arch variants share the same ground anchor. The terrain painter adds slate pavements beside the gate, the two NPCs and their camp, and keeps tall rock formations clear of those pads. Waterfall art now contains a rock shelf, spillway and foam pool.
- The generator produces separate world and portrait atlases. Every NPC uses the portrait atlas in dialogue. Outside Shattered Gate, portraits still share the existing costume bases and use a tighter crop. New authored assets use native raster pixels, consistent upper-left lighting and ground-level anchors. The files are original to Arcana.
- `ArcanaDialogue` is a compact, non-modal speech bubble. It shares Merlin's grapheme-aware renderer and supports structured highlights, keyboard dismissal, tap-to-reveal, reduced motion and conditional actions. Map NPCs use this component. Non-character locations continue to use the location sheet. The commission, contract, to-do and destination actions use the same saves and callbacks as before.
- Future art passes still need individually drawn map poses and bust portraits for the other NPCs, unique native-resolution façades for other districts, maritime sprite redraws and an audit of every NPC position against the terrain. Outside the atlas, Merlin retains its own presentation and shares the text renderer.

Checked in headless Chromium at 320, 390 and 430 px mobile widths and 1280 px desktop. Coverage includes camera and unlock regression, world/region/exploration screenshots, natural and skipped text reveal, reduced motion, map visibility in dialogue, individual portrait/nameplate, quest persistence and boss routing. Physical iPhone and installed PWA verification are pending.

## World Map 4.0 raster art

The earlier map used geometry-built scenery, families of shared small building sprites, and close-up sprites derived from enlarged source cells. This pass introduces original ImageGen raster artwork for authored scenes. The [manifest](../assets/world/art/manifest.json) records the atlas cell order and sizes, anchors, assignments and provenance. The attached CraftPix preview informed proportions, characteristic poses and tools, material shading and role-specific silhouettes. No CraftPix art has been incorporated. The reference sprites face sideways. Arcana's artwork uses three-quarter overworld poses to suit the map.

- `characters.webp` and `portraits.webp` contain six separate 96 × 96 world/portrait pairs for Ione, Vey, Lysa, Ada, Halda and Fenwick. The existing dialogue reads new portraits using the same single-portrait slot.
- `environment.webp` and `props.webp` contain 24 96 × 96 cells for architecture, camps, landscape clusters, waterfronts, an alternate ship and meaningful quest objects. The world renderer composites authored scenes in all ten biomes, depth-sorts them with markers and the hero, culls by the viewport and delays fine props until Exploration View. The largest compositions are Shattered Gate, Oakhaven Village and Frosthaven Port.
- `terrain.webp` is a four-material sheet. The terrain painter bakes its slate, meadow, icy shale and volcanic soil into existing land pixels in their respective districts. The coast mask preserves shoreline contrast. Roads, water coordinates, the ocean texture and region anchors use the existing geographic data.
- `pack_world_art.py` imports the source artwork. `paint_world_atlas.py` bakes the terrain sheets. Canvas fetches art atlases by URL at the needed zoom. It adds no decorative DOM nodes. Generated art is static and existing ambience continues to honor reduced motion.

### Remaining art requirements

| Filename or naming convention | Resolution | Requested artwork and placement |
| --- | --- | --- |
| `npc-<existing-place-id>-world.webp`, `npc-<existing-place-id>-portrait.webp` | 96 × 96 per frame | Remaining character pairs in `npcProfiles.json`. Use the place's role and biome for clothing, silhouette and occupational props. Match Vey and Halda for lighting and readable materials. Four idle frames for characters with meaningful actions, such as a tool movement or shifting lantern. |
| `landmark-<existing-region-id>.webp` | 128 × 128 | Per-region inns, ruins, citadels and arena exteriors for sites still using legacy atlas cells. Three-quarter view with readable masonry, roof shapes and individual entryways. Amber windows in inhabited settlements, colder tones at ruins. Static silhouettes with optional window or flag overlays. |
| `terrain-<biome>.webp` | 128 × 128 per ground material, 96 × 96 per prop | Native terrain art for the remaining districts. Layered ridges, marsh banks, cliffs and connected shore tiles in each biome's palette. Match the top-down material samples and use three-quarter relief for tall features. Include three-frame foam and falls overlays where needed. |
| `camp-<biome>.webp`, `quest-<existing-place-id>.webp` | 96 × 96 | Distinct remaining camp layouts and task-specific objects grounded on their current anchors. Match Splitstone Camp and the journal prop. Include camp fire frames where appropriate. |
| `ship-<rig>-<direction>.webp` | 96 × 96 per frame | Directional sloops and other vessels for the sea lanes. Match the brig's brown timber, canvas and sea-green wakes. Four frames for wake and sail motion. |

The full terrain geometry, all remaining NPC/landmark replacements, every placement audit, and physical iPhone/PWA verification remain open.
