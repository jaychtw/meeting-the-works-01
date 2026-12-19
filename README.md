# Meeting the Works I · Claude Monet
## A Ride Through Light · 在光影裡騎行

Follow the stone quay at Le Havre as dawn catches the sails. Ride beneath the iron roof of Saint-Lazare, through a garden and a windy meadow, and onto a wooden footbridge over the lilies at Giverny.

### Play the review build

Download [Meeting-the-Works-I.html](https://github.com/jaychtw/meeting-the-works-01/raw/refs/heads/review/monet-ride/Meeting-the-Works-I.html) and open the saved file in a WebGL browser. The paintings, bicycle, boats, audio code and Three.js are embedded. The first ride works offline. Select **Begin ride** and drag left to look across the water. Release the view to face the road.

下載 [Meeting-the-Works-I.html](https://github.com/jaychtw/meeting-the-works-01/raw/refs/heads/review/monet-ride/Meeting-the-Works-I.html) 後，在支援 WebGL 的瀏覽器開啟檔案。畫作、單車和船隻都已內嵌，第一次遊玩即可離線。按「繁」切換語言，選「開始騎行」。沿著石砌碼頭騎行時，向左拖曳畫面就能看見港裡的船。放開後，視線會回到前方。

| Action | Keyboard | Touch or mouse |
| --- | --- | --- |
| Steer | A / D or left / right | Hold a direction |
| Pedal faster | W or up | Hold the up arrow |
| Brake and coast | S or down, then release | Hold the stop symbol, then release |
| Toggle cruise | C | Bicycle |
| Strike bell | Space | Bell |
| Look | Drag | Drag the scenery |
| Pause, gallery, sound | P or Escape, G, M | Upper toolbar |

Cruise begins automatically. Each chapter has two optional marks. At the first, steer into alignment and ring the bell when the mark turns ivory. At the second, brake, release the camera and keep still. A golden frame reveals the original painting. Revisit any discovered work through the gallery. All five objects unlock **Light, remembered**, a downloadable 1400 × 940 painting composed from the colors of the five works. Timing and position change its brush marks.

The route is 1,900 virtual metres. Cruise slows near discoveries. A continuous pass takes about nine minutes, with time to linger or revisit paintings. The work sequence is imaginative. Titles and observation prompts are available in English and Traditional Chinese.

### Development

- Open `index.html` from a static server for the modular build. Run `node tools/pack.mjs` from the project root to rebuild the standalone file. It has no external dependencies at runtime.
- Blender sources live in [model](model). The two .blend files are editable. To regenerate the scenes and the binary mesh files from the procedural originals, run `blender --background --python model/bicycle.py` and `blender --background --python model/harbour.py`. These commands overwrite the corresponding .blend and .bin files. Save hand edits separately before rebuilding. The portable builder only reads the exported binaries.
- The Three.js renderer projects the paintings and the wet paving in world coordinates. It streams foreground meshes in 20-metre sections. The boat meshes share geometry with their reflected counterparts, clipped to the waterline. A final pass adds grain and raised pigment.
- Run `node tests/route.cjs` for the five chapters and optional discoveries, `node tests/harbour.cjs` for the model buffers and path clearance, and `node tests/smoke.cjs` for scene construction and simulated controls. After packing, run `node tests/portable.cjs` to verify all inline resources against the source files. The automated tests mock the WebGL and browser interfaces.
- Browser storage holds language, mute, progress and discoveries locally where available. Moving a local file or using another browser can create a separate save.
- [Artwork and sound](CREDITS.md) · [Three.js license](vendor/LICENSE-three.txt)

This review branch is independent of GitHub Pages and the JollyChubby Studio catalog.
