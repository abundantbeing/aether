<h1 align="center">
  <img src="docs/brand/cover.jpg" width="900" alt="Aether, a Hermes Desktop plugin: a dithered marble Hermes raising the caduceus before a snow-capped gold Greek-key halo of Aether scenes, between an aurora and a crescent moon, over the AETHER wordmark with snow on its letters">
</h1>

<p align="center">
  <b>Living themes for Hermes Desktop.</b><br>
  Describe any world and Hermes paints it behind your chats: a full palette and a moving scene, with Undo.<br>
  Twenty-six scenes, ten finishes, a colour editor and Randomize. Scenes that answer what Hermes is doing,<br>
  a winter collection with snow on the chat box, and a theme schedule that follows your day.
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-111?style=flat" alt="MIT license"></a>
  <a href="#install"><img src="https://img.shields.io/badge/Hermes_Desktop-plugin-FFCD42?style=flat" alt="A Hermes Desktop plugin"></a>
  <a href="#how-it-works"><img src="https://img.shields.io/badge/Python-agent_half-3776AB?style=flat&logo=python&logoColor=white" alt="Python agent half"></a>
  <a href="#how-it-works"><img src="https://img.shields.io/badge/JavaScript-desktop_half-F7DF1E?style=flat&logo=javascript&logoColor=111" alt="JavaScript desktop half"></a>
  <a href="#the-scenes"><img src="https://img.shields.io/badge/WebGL-30_scene_engines-0000F2?style=flat" alt="30 WebGL scene engines"></a>
  <a href="https://github.com/abundantbeing"><img src="https://img.shields.io/badge/by-abundantbeing-181717?style=flat&logo=github&logoColor=white" alt="by abundantbeing on GitHub"></a>
</p>

**Living themes for Hermes Desktop.** Tell Hermes the look you want ("a slow dithered sunset over the sea", "a black hole, but gold", "my terminal, amber and raining") and it paints a full palette plus an animated scene behind your chats. Or pick one of twenty-six hand-tuned scenes: auroras over still lakes, the real Earth turning under your own sun, a neon city in the rain, a temple above the clouds in Nous blue and gold, and eight winter scenes with snow that piles up on your chat box.

![Asking Hermes for a dithered sunset: the theme, the scene and a preview card with Undo](docs/screenshots/hero-agent-theme.png)

Screenshots show the actual plugin in Hermes Desktop on Windows, with a real model answering.

## What you get

- **Works in both Hermes Desktops.** The classic look and the redesign: Aether sees which one you're running and fits itself to it. Same plugin, same themes, nothing to switch.
- **Living scenes, when you want them.** Turn on Living scenes and the backdrop answers what Hermes is doing: a gust when you send, a surge while it thinks, a sweep of light during a tool call, a flare when the reply lands. Ambient keeps the weather and your clock without the reactions. It is off until you turn it on.
- **A winter collection.** Eight winter themes, from a hearth fire to a sleeping pine forest, with snow that has already piled up on the chat box, frost on the sidebar glass, icicles under the title bar and a garland of lights.
- **A theme schedule.** Pick a theme for the morning, the evening and the night (or just day and night) and Aether changes it for you, in your time zone, without cutting off a reply.
- **Ask for any look.** Describe a mood, a place, a palette or a texture in any chat. Hermes picks the scene, the colours and the finish, calls `aether_theme`, and the window you are chatting in repaints a moment later. Ask for changes the same way ("slower", "more violet", "less busy").
- **Twenty-six scenes worth looking at.** Landscapes, skies, space, a city, the Hermes brand itself and a winter collection, each animated, most of them dithered.
- **Thirty-one scene engines, ten finishes.** A Greek temple, wings in flight, mountains, auroras, cloud seas, moonlit water, dunes, black holes, the real Earth, skylines, blossoms, engraved rays, a hearth fire, a blizzard, pine forests, lanterns, a Christmas Eve tree, fireworks, a snowed-in cabin and more, printed smooth, dithered (Bayer 2x2, 4x4, 8x8 or blue noise, down to one bit), as halftone dots, in ascii, in braille, with film grain, scanlines, a full CRT (phosphor mask, colour fringing, curved glass), occasional glitch bursts, or as chunky pixels.
- **Make any theme yours.** Open any preset or saved theme in the editor and change its colours, put any of the ten finishes on it, or press **Randomize colours** for a new palette that follows colour theory and keeps the theme's light and dark.
- **Your other themes, in one place.** Theme plugins you already have from other creators show in the gallery under **From other creators**, with the creator's name and their own picture. One click switches to one, and its creator's scene and styles run exactly as they made them. You can also give any of them a new accent, the way Hermes recolours any theme: only buttons, links and highlights change, and the recolour stays on your computer as "by its creator, recoloured by you".
- **It can react to you.** Pick a pointer reaction in Settings and the scene responds while your pointer moves, in a way that suits it: bending like a lens under glass, rippling like water (clicks send out rings), being drawn into a gravity well, parting around the pointer, or being blown along by it. Auto picks one per scene (water ripples, the black hole pulls, petals, sparks and falling characters are pushed aside, wings, clouds and dunes are blown, everything else bends), or you choose one. It is off until you pick one. Every effect fades when you stop to read, and none adds more light than the scene's own brightest colour. Switching themes dissolves one scene into the next.
- **Text stays readable, always.** Every theme is held to a floor: body text 7:1 on its background, secondary text 4.5:1, accents 3:1, and body text 4.5:1 over the brightest part of the moving scene once the glass veil is laid over it. When a request would break that, Aether moves the colour (hue kept) or thickens the veil and says exactly what it changed.
- **Your call on intensity.** Scene strength is Balanced by default (the readability floor), Vivid when you want the scene first, Calm for long reading sessions.
- **Glass behind the sidebar.** The sidebar sits on glass: the scene behind it is blurred, its colours lifted, and tinted with the theme's own sidebar colour under a fine matte grain, so its text stays easy to read over the brightest scenes. A soft glare drifts across the glass and colours flow along its lit edge, in a shimmer drawn from the theme's accent; it holds still on Still motion and Battery quality. On light themes the glass stays clear enough to see the scene through it. It follows Scene strength (thicker on Calm, clearer on Vivid), and one switch turns it off.
- **A real theme, not a wallpaper.** Each Aether theme registers with Hermes Desktop like a built-in: it shows in Settings, Appearance, the theme picker and `/skin`, it is remembered per profile, and picking any other theme removes the scene.
- **Undo, everywhere it changed.** A short notice with Undo when Hermes or `/aether` changes your theme, and a live preview card with Undo right in the conversation that made it.
- **Motion that sleeps.** Scenes pause while Hermes is hidden or minimised, hold still when your system asks for reduced motion, and offer Full, Calm and Still plus a Battery, Balanced or High quality setting.

## The scenes

![All eighteen scenes in Hermes](docs/screenshots/presets.png)

| Scene | What it is |
|---|---|
| Olympus | A temple above the clouds, its roof lifted on the light of an engraved sun, in Nous blue (#0000F2) and gold |
| Cyanotype | Nous blue ink stippled through paper, drifting like a print still developing |
| Aether | An aurora arcing over snowy peaks, mirrored in a still mountain lake |
| Alpenglow | Ranges fading into a violet dusk, valley fog drifting between them |
| Event Horizon | A black hole wearing its own light: the disk bent into a burning ring |
| Earthrise | The real Earth turning in the dark, its countries, clouds and city lights, lit by your own sun when Living scenes is on |
| Selene | A full moon laying a road of light across a quiet night sea |
| Mirage | Golden-hour dunes, sand streaming off their crests |
| Above the Clouds | A sea of cloud at first light, seen from the window seat |
| After Hours | A neon city in the rain, its windows doubled in the wet street |
| Hanami | Cherry boughs overhead and petals drifting down through spring light |
| Helios | A striped sun over an endless grid, dithered like an old arcade cabinet |
| Talaria | Silver wings at full speed over a sea of cloud, feathers torn loose by the wind |
| Styx | Dark river contours drifting slowly |
| Phosphor | The classic Hermes amber terminal, raining in text characters |
| Caduceus Gold | Sparks rising in the gold-to-bronze of the Hermes banner |
| Folio | Mountains in one-bit ink on paper, like a page from a field journal |
| Pocket | A moonlit sea in four shades of handheld green |

### The winter collection

![The eight winter themes in Hermes: Solstice, Hestia, Boreas, Hyperborea, Saturnalia, Kairos, Pocket Winter and Evergreen Folio](docs/screenshots/winter-collection.png)

| Scene | What it is |
|---|---|
| Solstice | The longest night on Olympus in Hermes navy: snow on the temple, the sun's first gold coming back |
| Hestia | The hearth goddess's fire in a stone hearth, warm light on the brick, frost on the panes |
| Boreas | The north wind over the ranges: a blizzard in ink and pale blue on paper |
| Hyperborea | The land beyond the north wind: an aurora in three curtains over a snowfield and a ridge of pines |
| Saturnalia | Christmas Eve: a lit tree with a star and presents, snowy rooftops, and a sleigh across the moon when you send |
| Kairos | Midnight over the temple city, fireworks for the right moment, for New Year's Eve |
| Pocket Winter | Snow in four shades of handheld green, pines and a low moon |
| Evergreen Folio | A pine grove in soft green ink on warm paper, a cabin at its edge, like a winter field journal |

The winter themes sit in their own section of the gallery. Each one dresses the app as well as the backdrop, with or without Living scenes. **Snow and frost on the app** in Settings turns it off.

- **Snow on the chat box.** It is already piled up when the theme comes on, shaped to the box's rounded corners, and tops itself up from the flakes that land on it. Click it to knock some off, or swipe across it to wipe it clean. Sending a message shakes a little loose. It takes the theme's own colours, shaded on light themes so it never turns into a line.
- **Frost, icicles and a garland.** Frost creeps over the sidebar glass and clears where your pointer passes. Icicles hang under the title bar and drip now and then. On Saturnalia a garland of lights hangs in swags across the top of the chat and chases while Hermes thinks.

![Snow piled on the chat box in Solstice, Hestia, Evergreen Folio and Pocket Winter](docs/screenshots/chatbox-snow.png)

![Saturnalia's garland across the top of the chat](docs/screenshots/winter-saturnalia.png)

### Living scenes

Settings, Plugins, Aether, **Living scenes** has three positions, and it starts on **Off** for everyone, so a theme you already use paints exactly as before.

- **Ambient** gives each scene weather and the time of day. Snow, rain or a storm comes on some days where the scene suits it (and from December to February, snow more often, unless you turn Seasonal weather off), and Earthrise turns to face where you are, lit by the real sun for your clock, with city lights on the night side.
- **Reactive** also answers what Hermes is doing in the chat you are watching: you send and a gust passes through; while it thinks the scene surges (the temple's rays reach further, the aurora ripples, spiral arms wind into the black hole's disk, After Hours lights up floor by floor); a tool call sends a glint or a beacon across it; and the reply landing gets a flare (a lensing ripple, a sweep of light up the city, the sun warming over the temple).

Every reaction is painted into the scene itself, behind the same glass as the rest of it, and settles back within a second or two.

![Event Horizon, After Hours and Hestia at rest, while Hermes thinks, while it answers and after the reply](docs/screenshots/living-reactions.png)

![Earthrise at night in Copenhagen: the lit crescent and the city lights of Europe](docs/screenshots/earthrise-living.png)

### A theme for every part of the day

Turn on **Change theme by time of day** in Aether's settings (or run **Aether: Theme schedule...**, or `/aether schedule`) and pick a theme for the morning, the evening and the night, or just day and night. Any theme works: presets, themes Hermes made for you, your custom ones, other creators' and Hermes's own. The schedule follows your computer's clock or a time zone you pick, waits for a reply in progress to finish, and then dissolves slowly into the next scene. Pick a theme yourself and the schedule steps aside until the next change, with **Resume now** in the settings and the status chip. It is off until you turn it on.

![The theme schedule in Aether's settings, with the day drawn as a timeline](docs/screenshots/theme-schedule.png)

### On a phone and a tablet

Everything, the snow on the chat box included, fits the Hermes webapp on a phone and a tablet as well as the desktop window.

![Solstice in the Hermes webapp on a phone and on a tablet](docs/screenshots/phone-and-tablet.png)

### It moves when you do

![Event Horizon drawn into the pointer's gravity well in Hermes Desktop](docs/screenshots/pointer-well.png)

### The gallery

Open it from **Aether** in the sidebar, the command palette (Aether: Open theme gallery), the status-bar chip, or Settings, Plugins, Aether. Every card is a live preview of the theme with a small mock of the app painted in its colours; hover to animate. The box at the top hands your description to Hermes in a fresh chat.

![The Aether gallery](docs/screenshots/gallery.png)

### Themes from other creators

Already have a theme plugin from another community creator, such as Borealis? Aether finds it on its own. It shows in the gallery under **From other creators** with its creator's name and their own picture, and one click switches to it: the creator's scene and styles run exactly as they made them. Hover a card to give it a new accent (buttons, links and highlights) or to open the creator's page. A recolour is saved only on your computer, sits next to the original as "by its creator, recoloured by you", and can be deleted at any time to go back. Recolouring other creators' themes is experimental.

![Borealis by Adolanium in the gallery's From other creators section, beside a recolour of it in orange](docs/screenshots/other-creators.png)

![Recolouring Borealis: Hermes's accent swatches, any colour, and a live preview of the whole window](docs/screenshots/recolour-other-creator.png)

### Balanced and Vivid

![Selene at Balanced and at Vivid](docs/screenshots/strength-balanced-vivid.png)

### In the redesigned Desktop

In the redesign the scene takes the place of Desktop's built-in artwork. The sidebar sits on the same glass, the agent cards wear a glowing edge in the theme's accent, the composer and cards take the theme's colours, and the gallery uses the redesign's type. The accent you pick in Desktop's Appearance settings still colours buttons, badges and selections.

![Olympus in the classic Hermes Desktop and in the redesign](docs/screenshots/redesign-side-by-side.png)

![The redesign's sidebar on glass, with the agent card's glowing edge in Olympus and in Hanami](docs/screenshots/redesign-glass-cards.png)

## Install

You need Hermes 0.23.1 or newer with Hermes Desktop (or the Webapp).

Aether is in the [Hermes plugin marketplace](https://hermes-agent.nousresearch.com/marketplace/aether).

```bash
hermes plugins install aether
```

Then, in Hermes Desktop:

1. Open **Hermes Market, Plugins** (**Capabilities, Plugins** in the classic look and on Hermes 0.23.6 and earlier) and select **Aether**.
2. Confirm **Agent** is enabled. This gives Hermes the theme tools, the `/aether` command and the design skill.
3. Enable **Desktop**. This adds the scenes, the gallery, the status chip and the settings page. The Desktop half is opt-in.
4. Ask Hermes for a theme, or run **Aether: Open theme gallery** from the command palette.

Use the same Hermes profile for installation and Desktop. No API keys or extra services are needed.

## Using it

- **Ask in any chat.** "Make me a background like rainy Tokyo at night", "something calm for late-night coding", "Selene, but in gold". Hermes finds `aether_theme` through tool search and calls it.
- **Slash command.** `/aether` opens a picker, `/aether event horizon` applies one, `/aether off` returns to your previous theme, `/aether list` lists everything, and `/aether schedule` opens the theme schedule (`/aether schedule on`, `off` or `resume`).
- **From another app.** Ask from Telegram or the CLI and the theme is saved; Hermes Desktop applies it the next time it connects to that profile.
- **The status chip.** While a scene is on, the status bar shows its name. Click it for motion, scene strength, the gallery, Off and all of Aether's settings.
- **Settings, one click away.** The **Settings** button at the top of the gallery opens Settings, Plugins, Aether directly.
- **Settings, Plugins, Aether.** Four sections, with a picture card for each choice. Look: motion, scene strength, frosted glass behind the sidebar, and snow and frost on the app. Living scenes: Off, Ambient or Reactive, seasonal weather and the theme schedule. Performance: quality, reduced motion and pausing in the background. More: pointer reaction (off until you pick Auto, Lens, Ripples, Gravity well, Repel or Wind) and whether theme changes are announced.

![The /aether slash command applying Event Horizon](docs/screenshots/slash-command.png)

### Customising a theme

Every card in the gallery has a **Customise** button (so does the status chip, for the theme that is on). It opens an editor with a live preview of the scene and three ways to change it:

- **Colours.** The theme's background, accent, text and 2 to 5 scene colours, each with a picker and a hex field.
- **Finish.** Any of the ten finishes on any scene: Smooth, Dither, Halftone, ASCII, Braille, Pixel, CRT, Scanlines, Glitch or Grain, with a size slider for the finishes made of cells or dots and the four dither patterns. Olympus in braille, Talaria in halftone, Event Horizon on a CRT: every pairing works.
- **Randomize colours.** A new palette from one colour harmony (analogous, complementary, split complementary, triadic or monochrome) around a random hue. Each colour keeps its lightness and vividness, so the dark stays dark, the highlight stays bright, and the result still feels like the theme it came from. Hues are chosen where the screen can show them at full strength, so a vivid colour never turns muddy. Each roll starts from the theme as you opened it, and the editor names the harmony it used.

As you change anything, Aether checks readability exactly as it does for Hermes's themes and says in plain words what it had to move, for example an accent lightened so it stays visible or the glass thickened for a busier finish. **Save and apply** keeps the result for this profile: a preset becomes "Selene (custom)" next to the original (or "Talaria, halftone" when only the finish changed), and a theme of your own is updated in place. You can also just ask: "Selene, but gold" or "Talaria, but halftone" starts from that theme and changes only what you name. Saving needs the Agent half; without it the editor is read-only.

![Olympus in the editor, recoloured in Tyrian purple; Aether names what it moved to keep text readable](docs/screenshots/customise.png)

![The custom Olympus saved and applied behind a chat](docs/screenshots/customise-saved.png)

## Languages

Aether follows the language you pick in Hermes (Settings, Language, or `display.language`): the gallery, settings, editor, chip, palette commands, notices and `/aether` replies all switch with it. It ships in English, Arabic, Chinese (Simplified and Traditional), French, German, Japanese, Russian and Spanish. Anything a language is missing falls back to English, and theme names such as Olympus or Selene stay as they are.

To add a language, copy `locales/en.json` to `locales/<code>.json` (the code Hermes uses, such as `pl` or `pt-br`), translate the text and keep every `{placeholder}` as it is, then add the file to `desktop-src/locales.js`. `npm run check` tells you about any string that is missing or has a different placeholder.

## How it works

```mermaid
flowchart LR
  subgraph Agent["Hermes agent (Python half)"]
    T["aether_theme / aether_gallery<br/>/aether"] --> N["normalize: palette from seeds,<br/>readability floor, scene clamps,<br/>SVG guard"]
    N --> S[("plugin-data/aether/themes.json<br/>(per profile)")]
    N -- "ctx.emit_to_session<br/>plugin.aether.theme" --> E
    R["RPC plugin.aether.state / ack / delete<br/>preview / save (editor)"] --- S
  end
  subgraph Desktop["Hermes Desktop (desktop/plugin.js)"]
    E["session event"] --> A["THEMES_AREA + requestTheme"]
    A --> H["backdrop host (titleBar.center)"]
    H --> G["WebGL scene + glass veil<br/>createBudgetedLoop"]
    Y["sync on connect / profile switch"] --- R
  end
```

A theme reaches the Desktop window that is viewing the chat through a session event, so asking in one window never repaints another window on a different profile. When nobody is viewing (the request came from a messaging app), the theme waits in a pending slot that the next Desktop to connect applies once.

Every scene is a fixed shader that ships with the plugin; the agent only chooses parameters. A hand-written SVG scene is checked on the agent side (no script, no foreign content, no external references, no event attributes) and is only ever shown as an image, where the browser runs no script and fetches nothing.

## Privacy and disclosure

- **No network calls of its own, no telemetry, no credentials.** The Desktop half talks only to your configured Hermes backend through the plugin SDK.
- **Living scenes and the schedule.** They read your computer's clock and time zone, and whether a chat is busy, inside the app. Nothing about your chats is read beyond that, and nothing leaves your machine. Earthrise's map is drawn from [Natural Earth](https://www.naturalearthdata.com/) data, which is in the public domain, and ships inside the plugin.
- **Fonts.** A theme may pick one of five UI fonts. Choosing Inter, IBM Plex Sans, Space Grotesk or Courier Prime loads that font from Google Fonts through Hermes Desktop's own theme typography, the same way Hermes's built-in themes load Courier Prime. JetBrains Mono ships with the app. The default keeps your current font and loads nothing.
- **Pointer.** With pointer reaction on, the Desktop half listens to pointer movement inside the Hermes window, and to clicks when the mode uses them (Ripples and Repel, not at Battery quality), to move the scene. The listeners are passive and never block or change a click. Nothing is recorded or sent anywhere, and clicks are kept only as a position and a time for about two seconds.
- **Other creators' themes.** To show who made each theme the gallery does not recognise, the agent half reads the installed plugins of the active profile (`<hermes home>/plugins`): each one's `plugin.yaml` (name, author), its Desktop script (to see which themes it registers) and one picture from inside its own folder (its catalog banner or first README image). It reads nothing else, writes nothing, and sends nothing anywhere. Switching to one of those themes asks Hermes for it by name; Aether never copies or changes another plugin.
- **Stored data:** themes Hermes made, in `<hermes home>/plugin-data/aether/themes.json` for each profile. Desktop preferences (motion, strength, quality), a cache of seen themes and your recolours of other creators' themes are in the app's own plugin storage on your machine.
- **Desktop surface:** only the documented SDK (`ctx.register`, `ctx.registerSettingsPage`, `ctx.onEvent` (including `message.start`, `message.complete` and `tool.start` for Living scenes), `ctx.storage`, `ctx.setTimeout`, `ctx.setInterval` (the schedule's check, twice a minute), `ctx.addEventListener`, `host.state` (whether a chat is busy), `COMPOSER_AREAS.top` (the snow on the chat box), `host.request`, `host.composer`, `host.notify`, `requestTheme`, `useTheme` (including its theme list and palette preview), `setAccentOverride` (the live recolour preview, cleared when the dialog closes), `os.openExternal` (a creator's page), `createBudgetedLoop`, `DecodeText`, `Dialog` and `Input` (the editors), the `titleBar.center` and `statusBar.right` slots, `THEMES_AREA`, `TRANSCRIPT_DIRECTIVE_AREA`). While a scene is on, it adds one fixed layer behind the window and one style tag that applies Desktop's own Window Glass transparent-surface rules under its own `data-aether-backdrop` and `data-aether-glass` attributes. The app shell is found only through `[data-contrib-shell]` and `[data-glass-raised]`, the documented window-glass hooks; the sidebar glass is sized from the main pane's edges Desktop publishes (`--workspace-left`, `--workspace-right`); in the redesigned shell (`html[data-shell='portal']`, its documented gate) the style sets only the redesign's own design tokens. No app-internal markup is named. Turning the theme off or disabling the plugin removes all of it.
- **No tools beyond its own two, no hooks, no shell commands, no background processes, no self-update, no binaries, no third-party code.**

## Compatibility and known limits

- Needs Hermes 0.23.1 or newer (session events and plugin RPC). The Desktop half feature-detects newer SDK pieces.
- Living scenes, the winter touches and the schedule need Hermes Desktop 1.0 or newer. On an older Desktop the setting stays available but the snow on the chat box, which needs the composer slot, is left out.
- Scenes need WebGL. Without it, a theme falls back to a still gradient of its colours.
- Works in both Hermes Desktop shells, the classic one and the redesign, and follows whichever you switch to. In the redesign, buttons, badges and selections keep the accent you pick in Desktop's Appearance settings.
- Themes from other creators paint their own scenes. In the redesigned Desktop a creator's theme shows its scene once its creator has updated it for the redesign; until then Desktop's own artwork shows instead.
- In Simple mode Desktop hides the status bar, and the status chip with it. The gallery stays one command (`/aether`) or one click (Settings, Plugins, Aether) away.
- The sidebar glass blurs a moving scene, which costs a little GPU. Battery quality and your system's reduce-transparency setting keep the tint and drop the blur.
- A plugin theme registers when the Desktop half loads, so the very first frame of a cold start paints your previous palette for a moment.
- Runtime-verified in native Hermes Desktop on Windows 11 (GPU WebGL) and in the Hermes Webapp on Linux (software WebGL). macOS uses the same renderer and SDK but has not been runtime-verified yet.
- At Vivid strength, text that crosses the brightest part of a scene can fall below the readability floor. Balanced always holds it.
- A main-branch checkout of Hermes reports the last tag on its own branch (0.22.x), so the loader skips plugins that require 0.23.x there. Install on a release, or lower `requires_hermes` in your local copy.

## Development

The Desktop half is written in `desktop-src/` and bundled with esbuild into `desktop/plugin.js`, which is what Hermes loads and what reviewers read. The presets are defined once in `_presets.py`; `scripts/gen_presets.py` writes them, normalized by the same code the agent uses, into the Desktop bundle.

```bash
npm install
npm run build                 # presets + desktop/plugin.js
npm run check                 # presets in sync, colour harmonies, schedule and weather maths, translations complete, house lint, every shader compiles and paints

# Python: contract tests (including 300 fuzzed themes) and end-to-end tests through Hermes's real
# plugin discovery
cd tests && python -m pytest -q

# Catalog admission check, in a scratch HERMES_HOME
hermes plugins validate .
```

`tests/shaders.mjs` compiles every engine and finish pair (300 programs) in headless Chromium and checks each paints more than one colour. It also paints every pointer mode on every engine and checks the frame changes while the pointer moves, is identical to the untouched scene at rest, and never goes brighter than the scene's top colour. `tests/harmony.mjs` rolls Randomize 150 times on every preset and checks each roll keeps the theme's lightness, stays on its harmony's hues and keeps vivid colours vivid. `tests/render_presets.mjs` and `tests/render_scenes.mjs` render presets or any scene spec to PNG for art direction. A scene entry for `render_scenes.mjs` can also carry `life` (`send`, `think`, `tool`, `done` from 0 to 1), `clock` (`[hour, declination, utc offset]`), `weather` (`[kind, density, wind]`) and `time`, to see a living scene at any moment.

`tests/render_frames.mjs` renders any preset (or `all` of them, or a scene spec) as a frame-exact PNG sequence for video, up to 4K, with optional finish override, glass veil and a scripted pointer sweep (`--pointer sweep`, with `--interaction auto|lens|ripples|well|repel|wind|off`, `--clicks 0.5,1.2` for scripted clicks in seconds, and `--move` / `--hold` to stop the pointer and watch the effect relax):

```bash
node tests/render_frames.mjs "Event Horizon" out --width 3840 --height 2160 --scale 2 --fps 60 --seconds 10 --pointer sweep
node tests/render_frames.mjs Selene out --pointer sweep --interaction ripples --clicks 0.5,1.2 --move 1 --hold 0 --seconds 3
ffmpeg -framerate 60 -i out/event-horizon/%05d.png -c:v libx264 -crf 12 -preset slow -pix_fmt yuv420p event-horizon.mp4
```

MIT licence, see [LICENSE](LICENSE). Aether is an unofficial community plugin.
