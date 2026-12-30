# Arthur's Voyage

Help Captain Arthur spell words in English, Spanish or French, then challenge the kraken in a duel. The game runs in a browser and on iOS.

| Spelling | Duel |
| --- | --- |
| ![Arthur beside a picture of a cat and three letter tiles](docs/images/spelling.png) | ![Arthur and the kraken facing each other on deck at sunset](docs/images/duel.png) |

## Play

Choose **Start**, pick a language and select an island. Tap the letters in order to spell each of eight words. Tap a placed letter to return it. The ear repeats the word and the spyglass gives a hint.

| Voyage | Ages | Extra letters |
| --- | --- | --- |
| Cabin Boy | 3–5 | None |
| First Mate | 6–8 | One |
| Captain | 8–10 | Two |

Choose **Duel** to fight the computer or tap **2 Player** to share a screen. Tap the sword to attack and hold the shield to guard.

| Keyboard | Attack | Guard |
| --- | --- | --- |
| Player one | F | S |
| Player two | K | L |

The game saves stars and treasure on the device. English clues use bundled recordings. French and Spanish clues use the voices available on the device.

## Run locally

Use Node.js 22.12 or later and npm. Start the development server from the project root.

```sh
npm ci
npm run dev
```

Open the local URL that Vite prints. Use landscape orientation on a phone.

To check the production build, run the tests and start the preview server.

```sh
npm test
npm run build
npm run preview
```

The production files go into `dist/`. The game uses Phaser and TypeScript. It loads Press Start 2P from Google Fonts.

## Run on iOS

The repository includes a Capacitor project for Xcode. On a Mac, install the npm dependencies first.

For a physical device, create `ios/Signing.local.xcconfig` with your Apple team ID and a unique bundle identifier. Replace both example values. Git ignores this file.

```xcconfig
DEVELOPMENT_TEAM = YOURTEAMID
PRODUCT_BUNDLE_IDENTIFIER = com.example.yourgame
```

Build and copy the game into the iOS project, then open Xcode.

```sh
npm run build
npx cap sync ios
npx cap open ios
```

Select the App scheme, choose a simulator or connected device and press Run. Repeat the build and sync commands after changing the game.

## Licence

The [MIT licence](LICENSE) covers the source code only.

The rights holders reserve all rights to the original artwork, screenshots, voice recordings and music. This includes the musical composition encoded in `src/audio/music.ts`. The playback code uses the MIT licence.

Third-party assets retain their own terms. Pixel Frog released [Pirate Bomb](https://pixelfrog-assets.itch.io/pirate-bomb) under [CC0](https://creativecommons.org/publicdomain/zero/1.0/). The [sprite packer](tools/pack-sprites.mjs) identifies the characters, props and tiles from that collection.
