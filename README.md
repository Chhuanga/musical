# Just Another Music Player

got tired of how spotify looked in landscape mode, wanted a minimal layout so i made this.

turns out React Native + Expo is pretty fun.

## What it does

- Acts as a remote control for Spotify (plays on your phone/pc).
- Looks way better in landscape mode (no cluttered UI).
- Minimalist vinyl player animation because why not.
- Dark mode by default (well, it respects your system settings but looks best in dark).

## How to run it

1.  Make a Spotify Developer app [here](https://developer.spotify.com/dashboard).
2.  Get your Client ID and put it in `constants/config.ts`.
3.  Add `musicplayer://callback` and `http://127.0.0.1:8081/` to the Redirect URIs in the Spotify dashboard.
4.  Run it:

```bash
npm install
npx expo start
```

## Tech

- Expo
- React Native
- Spotify Web API
- Coffee

## License

Do whatever you want with it. It's code.
