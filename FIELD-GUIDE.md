# Windmere field guide

[Walk aboard](https://windmere.z4ch5.chatgpt.site/) · [Back to the repository guide](README.md)

Windmere loads immediately and shows a progress bar until the first frame is ready. It opens automatically on the exterior or at the room, stop or camera specified in a direct link. Board the keep for **Guided Walk**.

The walking viewer carries [The Collected House](keep/orrery.js) around the lake. Its 26 flights, outdoor decks and crystal chamber travel on the same chassis. The Blender and GLB exports use an earlier floor plan.

Open `?view=cherry` for the flowering tree or `?room=clouds` to climb the Orchard Steps. Try `?room=foyer` for the opera house, `?room=glassworks` for the kiln and `?room=lantern` for the prism. Press **E** or tap the action button to use either instrument, even when the journey is paused. **Esc** returns outside.

## Meet Old Rowan

The wizard's observatory grew legs so it could follow the stars. When his orchard floated away, he asked the keep to watch over it. Old Rowan still takes the same twelve-minute walk around the lake.

- Open `?room=gallery&seated=lake` to start in the lakeside armchair. Use **C** or the seat button to stand up. Walk near the other armchair or the settee and sit for a different view. Drag to look around, **J** to change scenery and **H** to hide the controls.
- Open `?view=face` to follow the swallows with Old Rowan, or `?view=face&at=417` to catch the sneeze after Veil Falls. Use `?view=porch` to watch the rear gallery. Drag to release these cameras.
- Open `?view=mill` for the flour mill, `?view=orchard` for the dovecote and its underslung boat, `?view=galleries` for the upper wing or `?view=bow` for the ferry bow.
- Choose **Isolate model**, then **Cutaway** for a view into the upper rooms.

## Open the model

- `dist/Wandering-Keep.html` runs offline in a WebGL 2 browser. Drag to orbit, right-drag to pan and scroll or pinch to zoom. Space pauses the walk, I isolates the keep, R resets the camera and H hides the controls.
- `dist/Wandering-Keep.glb` contains the complete furnished keep with its embedded textures, mechanical walk, floating sapphire and moving library flames. The viewer adds the Hanging Gardens landscape, interactive stairs, local lighting and sound.
- Press **J** or click the place name to jump between eight landmarks on the [Hanging Gardens circuit](docs/route.svg). At normal speed, 320 strides cover 2,304 m in 12 minutes. Choose **Sky Balcony** under **V** to see the lake from aboard, then use **J** to move the keep without leaving the balcony.
- The terrain, forests, veiled passage, arch and gardens are 3D geometry built around [the survey](model/Landscape/Map/route.json). The sky and small wildflower patches use textures. The standalone HTML includes both. Use `?stop=1` through `?stop=8` for a particular landmark or `?room=lookout&stop=4&paused` for a still view from the upper balcony.
- Under **V → Vistas**, choose **Above the Valley** for the full watershed, **The Eastern Divide** for the split peaks, or **Elderwood Spring** for the stream. **Elderwood Pass** looks up the lane toward the arch. Open `?at=480` to ride through the pass with the keep.
- The ridges, watercourses and erosion pass live in `keep/landforms.js`. The ground mesh and planting heights share a single triangulated survey in `keep/shore.js`. The visible rock shelves and spring follow this surface in `keep/outcrops.js`.
- The optional Blender script creates `model/Wandering-Keep.blend` with the editable model, studio lights, cameras and a 648-frame loop at 48 fps. The Studio collection holds the lighting and photographic backdrop.

## Explore the keep

Press **B** for local frame time and geometry statistics. Open `?benchmark` to measure browser refresh at idle and run a moving sample at each of the eight stops. After a warm-up, each stop reports average FPS and 95th-percentile frame time. GPU time appears on browsers that support timer queries. Results stay on screen.

Press **E** to enter the Astrological Hall and **E** or **Esc** to return outside. Use **WASD** or the thumb pad to move, drag to look and press **V** for 35 starting viewpoints. Choose **Guided walk** to follow the stair loop. Any movement takes back control.

- Take the carpeted stairs to the music salon and the glass bridge. Cross to the observatory or follow the garden stairs to the flowering tree.
- Walk through the library to the Sunset Porch. The sleeping loft is above the Curiosity Vault, across the hall.
- Descend under the star clock to supper. The four return flights beside the kitchen lead around the crystal. The glasshouse leads to the pilot’s deck.

Append `?room=library`, `?room=quarters`, `?room=chamber` or `?room=observatory` to start aboard.

## The Hanging Gardens

Press **T** or select the sun or crescent in the top right. Choose **Day**, **Golden Hour** or **Night**. The light stays fixed across lake stops, rooms and full laps. You can change the light even when the walk is paused.

Press **V** and choose **Vistas**. Start at **Bellflower Outlook** for a wide view. **Giant Footsteps** follows the keep at grass level so you can see blades splay under each step and spring back. Try **Under the Canopy** for individual leaves, **Meadow Glade** for wind moving through the wildflowers, and **Heron Shallows** for reeds and reflections. **R**, **Esc** or **Return to the keep** restores the chase camera.

- Open [the lake at golden hour](https://windmere.z4ch5.chatgpt.site/?view=lake&time=golden), [the arch](https://windmere.z4ch5.chatgpt.site/?view=arch&time=day), [the island](https://windmere.z4ch5.chatgpt.site/?view=island&time=day) or [the meadow by moonlight](https://windmere.z4ch5.chatgpt.site/?time=night).
- Direct links accept `view=footsteps|meadow|lake|basin|divide|pass|spring|arch|moss|falls|island|temple|blossom|glade|oak|canopy|pine|shore` and `time=day|golden|night`. Old dawn and dusk links open Golden Hour. Decimal hours select the corresponding preset. Add `paused` to pause the walk and weather.
- The landscape and lighting run in the web viewer and offline HTML. The castle GLB remains a separate asset.

### Weather and inhabitants

Press **T** or tap the sun or moon. **Auto** moves the valley through showers, sun breaks and patches of mist in any light. **Sun**, **Mist**, **Rain** and **Rays** let you hold a weather pattern. Direct links accept `weather=auto|sun|mist|rain|break`. The selected light and weather stay in effect when changing rooms.

At **Spillway Bridge**, turn toward the floating garden. Its lowest basalt column lines up with a cleft in the distant hillside. The two pull apart as the keep walks on. **Twin Falls** shows the hanging roots and the paths of the two streams. **The Eastern Divide** faces the snowy ridgeline above Basalt Bluffs. Try **Elderwood Pass** in the rain to see the wet ledges, then **Meadow Glade** for the fallen wood among the ferns.

- Look down at **Heron Shallows** for trout. Try `?view=glade&at=703` for deer lifting their heads as the keep approaches. Watch the grass at **Giant Footsteps** for dust and leaves. On rainy days the ground stays damp and the dust settles.
- Two worn paths lead to cottages. Follow the road to find an abandoned camp, an old shrine and a broken arcade.
- The moonray swims across the southern lake at night on its own schedule. Open `?room=gallery&seated=lake&time=night&weather=sun&at=57` for the view from the porch.
- **House walking speed** in the same menu adjusts the stride and the trip around the lake from 0.25× to 2×. The normal 1× setting takes twelve minutes. Keyboard and thumb pad walking top out at 1.75 m/s and the guided walk at 1.5 m/s.
- Start beside [Marmalade](https://windmere.z4ch5.chatgpt.site/?view=cat), [the owl perch](https://windmere.z4ch5.chatgpt.site/?view=owls) or [the library fire](https://windmere.z4ch5.chatgpt.site/?view=fire). All three views start on walkable floor.
- The refractor now aims 24° above the horizon. Its drawtube stops inside the open bay, leaving the full circle of the Sky Balcony clear.
- For phone testing, use `?stats&weather=rain`. The viewer adjusts pixel density if frame rate stays under 29 FPS and restores it as performance recovers. Add `&native` to hold the initial pixel density. The eight-stop `?benchmark` always holds the initial density. No statistics leave the device.

### How the valley renders

- Grass fades out by 224 m, taller clumps by 344 m and wildflower patches by 414 m. Five blade meshes share the same roots, so the meadow thins without shifting as the camera moves. The viewer skips offscreen blocks before looking up individual patches and leaves ground cover out of lake reflections.
- The sky samples a drifting 3D cloud volume. Each light preset has its own precomputed light transmission through the cloud banks. The ground and light shafts share that projection. Smaller turbulent curls change the sky silhouette independently. Fine cirrus and the storm layer use procedural noise.
- The lake mirrors the landscape and a simplified copy of the moving keep from a second camera. The suspension and all four legs follow the same pose. The trout and moonray bend light at the water surface before blending into the ripples. It widens the field of view slightly to allow for wave distortion at the screen edges. Fixed underwater gravel catches moving light in the shallows. The two plunge pools and Veil Falls disturb the waves and the reflection.
- Near moss uses a shared buffer of shoots and cushions. Further out, rock shading carries the same vegetation pattern. Rigid parts of the keep share shadow draws while keeping individual finishes in the colour pass.
- The WebP files under `model/Landscape/Runtime` ship at their source dimensions. To repack after changing a source, run `node scripts/pack-valley.mjs` with Chrome and `playwright-core` available. The script checks alpha, luminance error and file size. Normal maps and leaf cutouts keep their source encoding.

### Real-time art references

- [Sucker Punch’s wind and particle systems](https://blog.playstation.com/2021/01/12/how-stunning-visual-effects-bring-ghost-of-tsushima-to-life/) and [procedural grass](https://gdcvault.com/play/1027033/) inspired the shared wind field, a second layer of flutter at the leaf tips and blossom drift.
- [Cortiz Dev’s grass demo](https://youtu.be/Pqyu7-DDmOM) inspired the curved blades, backlit tips and responsive ground cover. The keep uses the same terrain triangles and path wear for grass placement as the landscape. A local pressure map reconstructs the last few steps from the leg animation, including when you jump to another stop.
- [Guerrilla’s vegetation presentation](https://media.gdcvault.com/gdc2018/presentations/gilbert_sanders_between_tech_and.pdf) and [Nubis³](https://www.guerrilla-games.com/read/nubis-cubed) informed the crown shading and cloud lighting. The viewer projects a moving field into the valley and samples sunlit gaps at half resolution.
- [Stefan Groenewoud’s cliff work](https://www.stefangroenewoud.com/projects/0354ay) and [Naughty Dog’s environment rendering](https://advances.realtimerendering.com/other/2016/naughty_dog/NaughtyDog_TechArt_Final.pdf#page=32) guided the layered rock, moss and damp crevices.
- [Stray’s feline movement studies](https://blog.playstation.com/?p=367025) and [Massimo Righi’s cat grooming](https://80.lv/articles/realistic-3d-cat-model-groomed-in-xgen) informed the tabby’s posture and coat. Models, textures and character animation here are original.

### Visual references

The resting pose and coat follow [Katha Tränkle’s ginger tabby](https://www.flickr.com/photos/194381522%40N08/52887477305/). The owlery uses [Wildland Bayern’s tawny owl](https://www.wildland-bayern.de/tierarten/waldkauz-strix-aluco/) and [Cornell’s snowy owl](https://cwhl.vet.cornell.edu/article/could-be-another-big-year-northern-invaders) for eye proportions, facial discs and markings. The skiff birds follow [a perched dove](https://www.cairo24.com/2121977). The library fire draws on [this study of burning logs](https://www.scienceabc.com/pure-sciences/what-happens-to-wood-when-it-burns.html). The landscape also uses the source materials credited below.

### Landscape assets

The mountains, arch, floating island and trees are procedurally built. The [material loader](keep/nature-maps.js) uses 22 local [Poly Haven CC0](https://polyhaven.com/license) maps. Colour maps use sRGB. OpenGL normals and cutout masks use raw channel values. Touch devices keep the leaf and fern atlases at 1024 px and reduce other maps to 512 px.

- **Trees** use [Tree Bark 03](https://polyhaven.com/a/tree_bark_03), [Pine Bark](https://polyhaven.com/a/pine_bark), [Sakura Bark](https://polyhaven.com/a/sakura_bark) and leaf scans from [Island Tree 01](https://polyhaven.com/a/island_tree_01). Near the camera, folded leaves turn on their stems and individual needles catch the light on spruce tips. Distant branches use textured clusters. Choose **The Old Oak** and **Spruce Tips** under **Vistas**.
- **Terrain** combines [Rock 06](https://polyhaven.com/a/rock_06), [Seaside Rock](https://polyhaven.com/a/seaside_rock), [Leafy Grass](https://polyhaven.com/a/leafy_grass), [Forest Leaves 02](https://polyhaven.com/a/forest_leaves_02), [Grass Path 2](https://polyhaven.com/a/grass_path_2) and [River Small Rocks](https://polyhaven.com/a/river_small_rocks). The lake uses the surveyed shoreline and underwater slope to estimate the refracted view of the bed.
- **Undergrowth** includes reduced meshes derived from [Fern 02](https://polyhaven.com/a/fern_02) and [Rock Moss Set 01](https://polyhaven.com/a/rock_moss_set_01). Run `node scripts/prepare-understory.mjs` to rebuild the four variants. The full study meshes stay out of the viewer. Run `node model/Landscape/Research/count-plants.mjs` to count submitted vegetation for each vista.

### Field references

- The [cliffs at Étretat](https://en.normandie-tourisme.fr/unmissable-sites/etretat/) and the [Natural Bridges formations](https://www.nps.gov/articles/nps-geodiversity-atlas-natural-bridges-national-monument-utah.htm) informed the asymmetrical span, recessed beds and eroded shoulders.
- [Wulingyuan](https://whc.unesco.org/en/list/640/) influenced the fluted island. [Medieval English architecture](https://www.english-heritage.org.uk/learn/story-of-england/medieval/architecture/) informed the open arcade. The flowering drapes draw on [Ashikaga Flower Park](https://www.ashikaga.co.jp/parkdayori/flower.php?srym=202604).
- The [RHS Yoshino cherry](https://www.rhs.org.uk/plants/253106/prunus-%C3%97-yedoensis/details) and the [Morton Arboretum’s Norway spruce](https://mortonarb.org/plant-and-protect/trees-and-plants/norway-spruce/) guided the spreading crowns and hanging boughs.
- [Michael Valjak’s Lago di Sorapis](https://www.photocircle.net/eu/photos/michael-valjak/113283-Lago-di-Sorapis-in-the-Dolomites) informed the cool water against warm limestone. [Bryce Canyon’s night skies](https://www.nps.gov/brca/planyourvisit/faqs.htm) inspired the faint star band.

## Ambient sound

Music and ambience start on your first interaction. Use the speaker button or **M** to mute or unmute. Wind, water, rain and birds grow clearer as you approach open doors and fade as you move back inside. The drive sounds follow the keep's stride and stop when walking is paused. The tab goes silent when hidden.

Windmere, Star Lake and Flightpath play quietly on a loop. Approach the Music Salon to hear the grand piano come forward. In the salon, choose a piece, sit at the keyboard or press **E** to pause just the piano. The keys and pedal follow the recording even when the keep stops walking.

## Rebuild

With Node 22.12+ installed, run `npm ci`, `npm test` and `npm run build`. Use `npm run dev` for editing or `npm run preview` for the built site. Both servers bind to loopback. `npm run model` rebuilds the integrated GLB.

To recreate the editable file and studio render after building the GLB, run Blender 4.2 from this directory using `blender --background --factory-startup --disable-autoexec --python-exit-code 1 --python scripts/blender-keep.py -- --render-keep`. Omit the final two arguments to skip the render.

The exported model uses metres, Y up and +X travel. At frame zero the keep is 49.86 m wide, 52.83 m tall and 32.42 m deep. Attach rooms and furnishings directly to `Aerial manor` to work in metres and follow the walk. Its `Architecture` child carries the 2× exterior scale. The 7.2 m stride at 3.2 m/s lasts 2.25 s. The crystal and shards complete a 13.5 s loop over six strides. The exporter samples 648 frames plus a closing pose at 48 fps. The browser drives the same joints continuously.

The earlier Windmere prototype is preserved separately in `src/` and `windmere-prototype.html` for the development server. Its orchestral sample bank uses [VSCO 2 Community Edition recordings](src/music/orchestra/recordings.txt) under CC0. The live viewer uses the three piano recordings described above.

Run `node scripts/route-chart.mjs` after changing the survey to redraw the README chart. The optional `scripts/stage-atlas.mjs` helper requires a separate Sites checkout. It is outside the normal build.
