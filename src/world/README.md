# Arcana world atlas

Realm mounts one Canvas 2D world in a 3584 × 2304 coordinate space. React owns the controls, accessible place directory, location sheets and NPC dialogues. Camera, hit testing, projection and effects stay in the renderer. Camp's **Continue Journey** centers the hero when opening the map. Opening it from Realm restores the last saved view.

## World content

Aetherium, Eldoria, Frostfang, Moonveil and Ashen Marches retain their region IDs and progression rules. The eastern continent, southern islands and maritime crossings add Sunken Isles, Hollowreach, Golden Expanse, Emerald Wilds and Astral Highlands. The expansion adds 20 named NPCs, 15 camps, 25 side quests, five branching commissions and 15 campaign encounters. Its chapter finales have original combat sprites. Regional trials continue to use Arcana's existing scouting and guardian mechanics.

Combat HP, damage, XP, ranks, quest rewards and task completion come from Arcana's existing systems. Atlas contracts persist their link to ordinary to-dos. Reporting a completed contract changes its map status without awarding the to-do rewards again. Fog and interaction use the same unlock state. Existing saves load without an atlas migration.

## Terrain and art

`geography.json` holds the stable map anchors, land and lake outlines, channel courses, palettes, roads and sea lanes. Run `python scripts/paint_world_atlas.py` with Pillow and NumPy from the repository root. `--sprites-only` skips the terrain bake.

- `scripts/world_relief.py` defines connected ridge spines with a continuous height field. Blended corridor masks carve valleys and reduce grades near routes, major anchors and settlement foundations. The half-resolution greyscale `elevation.png` is an inspectable height data export with one sample per two world units. The generator classifies water with a separate in-memory mask.
- The bake uses one north-west light direction, dry-land heights, slope and wet-bank masks to paint shaded relief, ledges, snow lines and the lower vegetation belt. Waterways use interpolated courses, changing widths and bank tint. Decks are composited where roads cross the actual channel mask. The Shattered Gate tributary joins an upper channel to a rock ledge and a pool connected to the lower channel.
- `settlements.json` links native environment sprites to path junctions and local grades. Shattered Gate includes an observatory, village buildings and an uphill approach with steps. Oakhaven and Frosthaven have their own smaller road networks. The atlas renderer depth-sorts buildings with the existing markers. Exploration props fade in at closer zoom.
- The visual grid is one terrain pixel per two world units for geological surfaces, with deliberately clustered native pixel art for buildings and 48 × 64 character sprites. 48 px landmarks use the same contact anchor as their 96 px detail variants. The previous mixed raster art has been removed. Arcana's original art supplies landmark silhouettes, vessels and markers.
- The client uses the baked 256 px landscape chunks, the overview, cloud covers and a shared seamless ocean texture. It requests visible chunks, limits decoded terrain caching, and suspends the frame loop in hidden tabs. No height solver runs on mobile.

## Character rendering

`npcProfiles.json` holds 30 stable character IDs and explicitly records each character's avatar parameters, profession and outfit palette. `characters.ts` defines NPC-only capes, clothing, headwear and tools for the existing avatar compositor in `heroSprite.ts`. Ione's armillary sphere, Vey's lantern staff, Ada's apron and hammer, and the sailors' coats are built on the same pixel grid as the player. The canvas uses the complete character and the dialogue uses a shoulder crop of the same pixels. Outfit layers have no gear IDs, prices, ownership checks or inventory entries.

The dialogue retains the existing compact nameplate, portrait slot, typewriter, highlights and quest actions. NPC IDs and all quest/boss progress keys remain stable. Halda, Jorren and Tess have slightly adjusted world anchors to keep their feet on dry terrain.

## Coverage and remaining art

The geographic bake spans all ten biomes. Bespoke settlement layout is limited to Shattered Gate, Oakhaven and Frosthaven. Bridge decks are available at road/channel crossings. Fully custom stone arches, suspension crossings and trade bridge architecture are still open. One tributary has a composed fall with an upper run and plunge pool. More engineered water profiles and waterfalls need a channel-specific elevation pass. Some established landmark silhouettes still share the same façades. Future building variants should ship with 48/96 px footprints, matching shadows, authored street connections and foundation clearance. NPC identities share profession layers where appropriate, and can be extended with character-specific details or idle frames in the existing renderer. Physical iPhone and installed PWA verification are pending.

## World Map 6.0

See the [overworld art direction](art-direction.md) for material and composition rules. The 6.0 bake retains the authored terrain data and uses broad exposure groups and material changes to depict the relief. The former contour-like wall shading and fine grain have been replaced. `scripts/overworld_style.py` contains the shared biome palettes and original tree sprites. Interpolated dirt trails vary in width, converge at crossings, and pass onto timber decks across rivers and short straits. Coast shallows, forest groups and the fog palette use the same art pass.

The settlement pass concentrates on Oakhaven and Frosthaven. It adds native atlas cells for the valley cottage, winter lodge and winter harbor, plus a forge hall for Ashen Marches. Oakhaven has a small orchard and cultivated beds, and the Frosthaven approaches have snow-covered windbreaks. Other regions share the renewed terrain and road style and retain a mix of existing architecture silhouettes. Remaining work includes distinctive architecture for Moonveil and more remote settlements, additional ship and camp silhouette variants, and validation on an actual iPhone PWA.

## Coastline and zoom follow-up

The western Eldoria shore and western Frostfang approaches use revised land outlines. A separate surf mask produces shallows and broken foam, while the offshore ocean retains its repeat. Eldoria has a denser oak edge and a large roadside oak. Region and progression IDs remain stable. Halda and Jorren use adjusted dry-ground anchors after the coastline bake.

`fogFallback.json` is generated from the same masks as the display clouds. The renderer draws the terrain and uses the conservative silhouette when a cloud image is missing. This also handles a failed image request without blanking the map or exposing locked land. During zoom transitions, the overview and cached terrain cover the viewport. The renderer defers requests for missing detail tiles until the gesture settles. The tile cache is separate from icons, characters and cloud textures.

## World Map 8.0 reference corridor

The previous terrain bake sampled smoothed height and slope for visible color across entire surfaces. Many sites also shared the same small landmark cell regardless of their identity. The 8.0 reference corridor keeps the layout and height data but uses discrete grass and snow materials under separately composed ridges and tree groups. The original, ImageGen-assisted 12-cell artwork is packed from the source with `scripts/pack_overworld_art.py`. `artRebuild.ts` maps artwork to scenery and existing place IDs. Both map markers and their place panels select the new art where a mapping exists.

The ocean repeat uses a flat blue base with sparse crests. An opaque coverage mask protects locked regions while broad pixel cloud puffs extend into nearby water. Reveal combines motion and fading. On Continue Journey, Camp remains mounted until the map module and opening textures are ready. The prepared images are reused by the canvas and the first frame is painted before the camera transition.

The full art replacement is pending. Other districts retain their previous terrain shading, many sites still use the legacy atlas, and this pass does not introduce new animal or camp animations. The reference scene uses existing roads and watercourses. The build precaches the new content-hashed atlas and processed textures. Physical iOS validation remains open.

## World Map 9.0 terrain and targeted art

`terrain_tiles.py` defines 16px material tiles with hand-authored pixel runs and blank variants. The bake picks discrete material tiles across all ten districts. Heights limit vegetation placement and continue to feed the geography model. They no longer shade ground pixels. River masks select bank materials and reed locations. The two terrain composition files place vegetation, ridge chains and crags into the baked terrain at authored anchors. Existing coordinates, watercourses and travel paths still drive the world.

`artRefinement.ts` selects the targeted 12-cell atlas for the map and its place sheet. It maps quest signs to objects, camps to tent variants, and the specified areas to revised art. The existing castle atlas is reused untouched. The stone and iron citadels and ordinary/winter tents deliberately share variants. Glasswater adds a quay at the existing lake with the waterfront buildings in its own art. The scene atlas and opening textures are prepared during Camp, and the first visible Continue Journey frame holds for 180 ms before the camera zoom.

The two original ImageGen-assisted sheets were packed by `scripts/pack_overworld_art.py`. The current pass uses existing river and lake geometry. It does not author a separate terrain feature for every path segment. Mobile Chromium checks exercise existing gameplay interactions. Physical iOS validation remains open.

## Natural pixel correction

`natural_pixel_art.py` draws native-resolution skyline, grove and masonry silhouettes with small material ramps. The terrain bake uses that art in place of the previous generated region sprites, clips decoration to dry land, and preserves clearance around mapped paths. Lava has a narrow ash channel and occasional ember pixels. River edges select short bank segments from the existing water mask, with additional dry-bank reeds, scrub and small cultivated plots along settlement approaches. Existing geography and progression coordinates remain the source of truth.

Eclipse Throne uses a dark stone gatehouse, Eternity Apex uses an old lookout tower, and Moss Catacombs uses a compact mossy entrance. They are packed into the existing detail atlas. The other cells and castle atlas are retained.
