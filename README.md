# Meeting the Works I · Claude Monet
## A Ride Through Light · 在光影裡騎行

Follow the stone quay at Le Havre as dawn catches the sails. Ride beneath the iron roof of Saint-Lazare, through a garden and a windy meadow, and onto a wooden footbridge over the lilies at Giverny.

[![Meeting the Works I · Claude Monet](press/meeting-the-works-i.png)](https://jollychubbystudio.com/meeting-the-works-01/)

[Play at Jolly Chubby Studio · 線上遊玩](https://jollychubbystudio.com/meeting-the-works-01/)

### Play the complete ride

Download [Meeting-the-Works-I.html](https://github.com/jaychtw/meeting-the-works-01/raw/refs/heads/main/Meeting-the-Works-I.html) and open the saved file in a WebGL browser. The paintings, bicycle, boats, mirror, audio code and Three.js are embedded. The first ride works offline. Select **Begin ride** and drag left to look across the water. Release the view to face the road.

下載 [Meeting-the-Works-I.html](https://github.com/jaychtw/meeting-the-works-01/raw/refs/heads/main/Meeting-the-Works-I.html) 後，在支援 WebGL 的瀏覽器開啟檔案。畫作、單車和船隻都已內嵌，第一次遊玩即可離線。按「繁」切換語言，選「開始騎行」。沿著石砌碼頭騎行時，向左拖曳畫面就能看見港裡的船。放開後，視線會回到前方。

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

In *Women in the Garden* and *Woman with a Parasol*, the paintings stay fixed on the horizon as you steer. Watch the flowers pass beside the path, or drag to look around.

騎過《花園裡的女人》和《撐陽傘的女人》時，遠方的畫景會停留在地平線上。轉動車把，看路旁的花草從身邊掠過，也可以拖曳畫面環顧四周。

### The last bell

The bicycle slows on the bridge and stops before a standing mirror. Look for your own brass bell in the glass. Ring it with Space, tap the mirror or let cruise sound the final note after a short pause. The mirror has five colored stones, one for each impression. Every rider can see the ending.

After the reveal, use **Open gallery** to see the works and your discoveries. You can return to the mirror, explore a painting again or start a new ride. To revisit just the approach, choose **Gallery → Ride the last stretch** on the title screen. This takes you to the last 34 metres of the wooden bridge. Discoveries are preserved and skipped paintings remain unvisited.

單車在木橋盡頭的立鏡前緩緩停下。試著找找鏡中的車鈴。按空白鍵、點一下鏡面，或稍等片刻，聽最後一聲鈴響。鏡框上的五顆彩石，對應你沿路收集的印象。即使一個也沒收集，仍能看見結局。

若想直接重溫最後一段，請從首頁選「畫廊 → 從木橋出發」。遊戲會保留你收集的印象與金框，並從木橋最後 34 公尺開始。

### Development

- Open `index.html` from a static server for the modular build. Run `node tools/pack.mjs` from the project root to rebuild the standalone file. It has no external dependencies at runtime.
- Blender sources live in [model](model). The three .blend files are editable. To regenerate the scenes and the binary mesh files from the procedural originals, run `blender --background --python model/bicycle.py`, `blender --background --python model/harbour.py` and `blender --background --python model/mirror.py`. These commands overwrite the corresponding .blend and .bin files. Save hand edits separately before rebuilding. The portable builder only reads the exported binaries.
- The Three.js renderer projects the paintings and the wet paving in world coordinates. It streams foreground meshes in 20-metre sections. The boat meshes share geometry with their reflected counterparts, clipped to the waterline. The standing mirror uses a projected copy of the bicycle, a view of the pond and an unmoving self-portrait revealed at rest. A final pass adds grain and raised pigment.
- Run `node tests/route.cjs` for the five chapters and optional discoveries, `node tests/harbour.cjs` for the model buffers and path clearance, and `node tests/smoke.cjs` for scene construction, simulated controls and both ways to reach the ending. After packing, run `node tests/portable.cjs` to verify all inline resources against the source files. The automated tests mock the WebGL and browser interfaces.
- Browser storage holds language, mute, progress and discoveries locally where available. Moving a local file or using another browser can create a separate save.
- [Artwork and sound](CREDITS.md) · [Three.js license](vendor/LICENSE-three.txt)

The [catalog illustration](press/meeting-the-works-i.png) was created for the game with OpenAI image generation. The paintings used in the ride are listed in the [credits](CREDITS.md).
