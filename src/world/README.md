# Arcana world atlas

The Realm route mounts one full-viewport Canvas 2D world. React owns the controls, the accessible place directory, and the place sheet. The camera, textures, pixel effects, and hit testing stay in the canvas loop. The atlas is loaded separately from the other Realm sections.

## Add a place or change the terrain

- Geography, district palettes, rivers, shores, roads, and established region anchors are in `geography.json`. All positions are in the same 2048 × 1280 world space.
- Extend `places.ts` with a stable ID, translated copy, a sprite, and an anchor. An optional later region gate lets a side quest appear once its host region is reachable. Campaign stages and commission outcomes are derived from Arcana’s existing data.
- Regenerate art from the repository root with `python scripts/paint_world_atlas.py` and Pillow. Use `--sprites-only` for atlas-only work. The command renders the coast and terrain, 256 px landscape chunks, the overview, four cloud masks, and the 48 px landmark strip. Update the sprite-name order in both the generator and `places.ts` if you add an atlas cell.
- The PWA precaches the generated art. The renderer requests only the overview, intersecting full-detail chunks, fog, and the landmark strip as needed. It caches decoded textures until the map closes, caps the canvas at 2× DPR, and suspends the frame loop in hidden tabs. Reduced motion disables drift, inertia, and travel transitions.

## Progression and compatibility

Existing region IDs, region requirements, scout and guardian trials, travel, chapter stages, boss health and mechanics, camp commissions, and camp decoration remain authoritative. The existing save stores the latest camera, inspected sites, and the association between each side quest and a normal to-do. Finishing the to-do uses the normal rewards. Reporting back changes only the quest’s map status. Completed commission branches also place their outcomes back on the map when their destination is reachable. Older saves can enter the atlas without migration data.

The generated landscape and landmark art are used in the app. Examples of possible art extensions are region-specific ruin façades, additional NPC poses and a dedicated sprite for each chapter arena. These can be introduced through the same atlas without changing camera or progression code.
