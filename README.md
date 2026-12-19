# Meeting the Works I · Claude Monet
## A Ride Through Light · 在光影裡騎行

A bicycle ride through five paintings. Ride under the iron roof of Saint-Lazare, through gardens and a windy meadow, then out across the reflected sky at Giverny.

### Play the review build

[Download Meeting-the-Works-I.html](https://github.com/jaychtw/meeting-the-works-01/raw/refs/heads/review/monet-ride/Meeting-the-Works-I.html) and open it in a WebGL-capable browser. Start online so the five paintings and self-portrait can load from Wikimedia Commons. To take the ride offline, choose **How to ride → Save offline copy** on the title screen.

下載單檔版後，在支援 WebGL 的瀏覽器中開啟。首次開啟需連線載入畫作。按「繁」切換語言，從「騎行指南」可儲存離線版。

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

- Open `index.html` from a static server or use the packaged file. No account, server-side runtime, build service, or paid API is required.
- Run `node tools/pack.mjs` from the project root after editing source files. The script inlines the CSS, code and local Three.js r128 distribution. Only the paintings load remotely.
- Run `node tests/route.cjs` and `node tests/smoke.cjs`. These exercise route logic and mock the browser and GPU boundary while constructing actual Three.js geometry. A real browser review is still needed for input, graphics, sound and offline export.
- The rider's view is modeled at runtime. The background shader projects the works onto a far field and mixes them with a moving ground surface. Foreground meshes load in 20-metre sections. A final pass applies pigment grain.
- Browser storage holds language, mute, progress and discoveries locally where available. Moving a local file or using another browser can create a separate save.
- [Artwork and sound](CREDITS.md) · [Three.js license](vendor/LICENSE-three.txt)

This review branch is independent of GitHub Pages and the JollyChubby Studio catalog.
