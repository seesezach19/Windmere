<h1 align="center"><img src="public/windmere.svg" width="34" alt=""> Windmere</h1>

<p align="center"><em>When the orchard floated away, the wizard gave his observatory legs.</em></p>

<p align="center">
  <a href="https://windmere.z4ch5.chatgpt.site/"><strong>Explore Windmere</strong></a>
  &nbsp; · &nbsp; <a href="https://windmere.z4ch5.chatgpt.site/?room=hall">Walk aboard</a>
  &nbsp; · &nbsp; <a href="#run-locally">Run locally</a>
  &nbsp; · &nbsp; <a href="FIELD-GUIDE.md">Field guide</a>
</p>

[![Old Rowan crossing Spillway Bridge, with the clock, windmill and rooftop cherry tree above the lake](docs/images/spillway.jpg)](https://windmere.z4ch5.chatgpt.site/?stop=2&weather=sun)

**Windmere is a walking castle you can explore in your browser.** Old Rowan circles a mountain lake in 320 strides. Climb the stairs to the grand piano and stay for a song. On your way down, the window that looked out over a meadow might be behind a waterfall.

Each lap takes twelve minutes. Stay aboard as long as you like.

## Pick a door

| [Astrological Hall](https://windmere.z4ch5.chatgpt.site/?room=hall) | [Music Salon](https://windmere.z4ch5.chatgpt.site/?room=music&seated) | [Cloud Garden](https://windmere.z4ch5.chatgpt.site/?room=clouds&stop=6&weather=sun) |
| :---: | :---: | :---: |
| [![A brass orrery beneath a glass dome](docs/images/hall.jpg)](https://windmere.z4ch5.chatgpt.site/?room=hall) | [![Grand piano under floating sheet music](docs/images/salon.jpg)](https://windmere.z4ch5.chatgpt.site/?room=music&seated) | [![Cherry blossoms above the roof looking out toward the falls](docs/images/cloud-garden.jpg)](https://windmere.z4ch5.chatgpt.site/?room=clouds&stop=6&weather=sun) |
| Follow the blue carpet up, or slip beneath the star clock. | Take the piano bench and watch the keys follow the recording. | Look past the chimneys for the floating orchard. |

**First visit?** Choose **Guided walk** inside the castle. Take over at any point by moving or dragging. Tap or press a key to start the music and ambient sound.

## One lap around the lake

[![Eight stops in order from Bellflower Meadow through Spillway Bridge, Basalt Bluffs, Garden Overlook, Veil Falls, the Stone Arch, Elderwood and Heron Cove](docs/route.svg)](https://windmere.z4ch5.chatgpt.site/?view=lake&time=golden)

The clock starts at Bellflower Meadow. Times on the chart assume normal walking speed. Press **J** to jump to any stop, even from inside the castle.

- **At ground level** — [Watch a footfall](https://windmere.z4ch5.chatgpt.site/?view=footsteps&stop=1). The grass flattens under each shoe and springs back behind it.
- **In the rain** — [Sit on the Sunset Porch](https://windmere.z4ch5.chatgpt.site/?room=gallery&seated=lake&weather=rain). Step into the library and listen to the rain recede.
- **After dark** — [Look for the moonray](https://windmere.z4ch5.chatgpt.site/?room=gallery&seated=lake&time=night&weather=sun&at=57) as it crosses the southern lake.
- **Any time** — [Check on Marmalade](https://windmere.z4ch5.chatgpt.site/?view=cat). The sleeping loft has one very dedicated occupant.

<details>
<summary><strong>Controls for desktop and touch</strong></summary>

| Action | Desktop | Touch |
| --- | --- | --- |
| Look around | Drag | Drag |
| Zoom outside | Scroll | Pinch |
| Walk inside | WASD or arrow keys | Thumbstick |
| Board or leave | E to board, Esc to leave | Walk aboard or Exterior |
| Choose a room or vista | V | Viewpoints |
| Jump to a lake stop | J | Place name |
| Change weather, light or walking speed | T | Sun or moon |
| Pause the walk | Space | Pause button |
| Toggle sound | M | Speaker button |

Press **H** to hide the controls for a screenshot, **R** to reset the exterior camera, or **B** to see frame times. The [field guide](FIELD-GUIDE.md) covers camera links, benchmarks and more places to explore.

</details>

## How it works

Windmere uses **Three.js, WebGL 2 and Web Audio**. JavaScript builds the castle and valley in the browser. The walking viewer and the offline model export have separate entry points.

| What you see | Where to look in the code |
| --- | --- |
| A foot stays planted as the body rolls forward. | [The drive](keep/drive.js) offsets the four legs by a quarter cycle. [The circuit](keep/circuit.js) calculates footholds along bends and changes in grade. |
| A staircase carries you between decks while the house turns. | [The keep](keep/orrery.js) assembles the rooms. [The layout](model/collected/layout.js) and [walking controller](keep/aboard.js) share 26 flights and 35 starting points across seven levels. |
| A distant meadow turns into individual blades. | [The planting system](keep/flora.js) keeps the same roots across detail levels. [The footprint map](keep/footprints.js) reconstructs recent steps when you jump to a new stop. |
| The piano grows clearer as you approach the salon. | [Doorway acoustics](keep/acoustics.js) shape the mix. [The player](keep/recital.js) reads the recording clock and [MIDI data](keep/piano-roll.js) to animate 88 keys and the sustain pedal. |

The three piano recordings are **Windmere**, **Star Lake** and **Flightpath**. The [field guide](FIELD-GUIDE.md#landscape-assets) credits the landscape materials and links to the visual and technical references.

## Run locally

Use Node.js 22.12 or newer, npm, and a WebGL 2 browser.

```sh
git clone https://github.com/seesezach19/Windmere.git
cd Windmere
npm ci
npm run dev
```

Open the local URL printed by Vite. The runtime assets are included. Blender is optional.

| Command | Result |
| --- | --- |
| `npm test` | Checks movement, room connectivity, terrain, rendering logic and music timing. |
| `npm run build` | Builds the web app, standalone HTML and animated GLB in `dist/`. |
| `npm run preview` | Serves the production build locally. |
| `npm run model` | Regenerates just the GLB model study. |

For offline exploration, open **`dist/Windmere.html`** after building. The GLB uses an earlier floor plan. Start with [`keep/viewer.js`](keep/viewer.js) for the current live experience.

Older phones may reload during startup while the browser builds the full scene. For performance testing, open `/?stats` or run the eight-stop tour with `/?benchmark`.
