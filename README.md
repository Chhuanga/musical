# MusicPlayer - React Native Spotify Music Player

A beautiful, feature-rich music player app for iOS and Android powered by the Spotify Web API.

## Features

- 🎵 **Spotify Integration** - OAuth2 login with PKCE flow
- 🎨 **Beautiful UI** - Turntable-inspired player with spinning album art
- 🌓 **Dark Mode** - Automatic theme switching based on system preference
- 🎚️ **Full Playback Control** - Play, pause, skip, shuffle, repeat, volume control
- 🔍 **Search** - Search for tracks across Spotify's catalog
- 📚 **Library** - Browse and play your Spotify playlists
- ⚡ **Smooth Animations** - Spring animations powered by Reanimated 2
- 📱 **Cross-Platform** - Works on both iOS and Android

## Tech Stack

- **React Native** with Expo (managed workflow)
- **Expo Router** for file-based navigation
- **Spotify Web API** for music data and streaming
- **expo-auth-session** for OAuth2 PKCE authentication
- **react-native-track-player** for audio playback
- **Reanimated 2** for smooth animations
- **AsyncStorage** for secure token storage
- **expo-google-fonts** (Outfit & DM Mono)

## Prerequisites

Before you begin, ensure you have:

1. **Node.js** (v18 or higher)
2. **npm** or **yarn**
3. **Expo CLI** - Install globally: `npm install -g expo-cli`
4. **Expo Go** app on your phone (for testing)
5. **Spotify Developer Account**

## Setup Instructions

### 1. Clone and Install Dependencies

```bash
cd /Users/zenith/MusicPlayer
npm install
```

### 2. Set Up Spotify Developer Account

1. Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Click "Create an App"
3. Fill in the details:
   - **App Name**: MusicPlayer
   - **App Description**: Personal music player app
   - **Redirect URI**: `musicplayer://callback`
4. Copy your **Client ID**
5. Open `constants/config.ts` and replace `YOUR_SPOTIFY_CLIENT_ID` with your actual Client ID

### 3. Add Required Assets

You need to add the following image assets to the `assets/` folder:

- **turntable.png** - A turntable/vinyl record image (800x800px recommended)
- **placeholder-album.png** - Default album art (300x300px)
- **icon.png** - App icon (1024x1024px)
- **splash.png** - Splash screen (1242x2436px)
- **adaptive-icon.png** - Android adaptive icon (1024x1024px)
- **favicon.png** - Web favicon (48x48px)

Currently, `.placeholder` files exist - replace them with actual images.

### 4. Install Additional Dependencies

Some dependencies require additional setup:

```bash
# Install Slider component (not in Expo by default)
npx expo install @react-native-community/slider
```

### 5. Configure Deep Linking

Update your `app.json` to include your scheme:

```json
{
  "expo": {
    "scheme": "musicplayer"
  }
}
```

This is already configured in the current setup.

## Running the App

### Development Mode

```bash
# Start the development server
npm start

# Run on iOS simulator
npm run ios

# Run on Android emulator
npm run android

# Run on your phone using Expo Go
# Scan the QR code shown in the terminal
```

### Testing on Physical Device

1. Install **Expo Go** from App Store (iOS) or Play Store (Android)
2. Run `npm start`
3. Scan the QR code with:
   - **iOS**: Camera app
   - **Android**: Expo Go app

## Building for Production

### Using EAS Build

1. **Install EAS CLI**:
```bash
npm install -g eas-cli
```

2. **Configure EAS**:
```bash
eas init
eas build:configure
```

3. **Build for Android (APK)**:
```bash
eas build --platform android --profile preview
```

4. **Build for iOS (IPA)**:
```bash
eas build --platform ios --profile preview
```

5. **Download the built files** from your [Expo dashboard](https://expo.dev/)

### Building Locally (Android APK)

```bash
# Build APK locally
eas build --platform android --local
```

## Project Structure

```
MusicPlayer/
├── app/
│   ├── (tabs)/
│   │   ├── _layout.tsx       # Tab navigation
│   │   ├── index.tsx          # Main player screen
│   │   ├── queue.tsx          # Now playing queue
│   │   ├── search.tsx         # Search screen
│   │   └── library.tsx        # Library/playlists
│   └── _layout.tsx            # Root layout with auth
├── assets/                    # Images and fonts
├── constants/
│   └── config.ts              # App configuration
├── utils/
│   ├── auth.ts                # Spotify OAuth
│   ├── spotify.ts             # Spotify API calls
│   └── player.ts              # Audio player utilities
├── app.json                   # Expo configuration
├── package.json               # Dependencies
└── tsconfig.json              # TypeScript config
```

## Key Features Explained

### 🎵 Player Screen

- **Turntable Design**: Album art overlaid on a vinyl record
- **Spinning Animation**: Continuous rotation when playing (Reanimated 2)
- **Orange Glow Effect**: Shadow beneath album art when active
- **Seekable Progress Bar**: Drag to seek through the track
- **Full Controls**: Shuffle, previous, play/pause, next, repeat
- **Volume Slider**: Control playback volume

### 🔐 Authentication

- Uses **PKCE flow** (Proof Key for Code Exchange) for security
- No client secret needed (secure for mobile apps)
- Tokens stored securely with AsyncStorage
- Automatic token refresh

### 🎨 Theming

- **Light Mode**: Warm gray background (#F2F0EC)
- **Dark Mode**: Dark background (#0E0E10)
- Automatic switching based on system preference
- Orange accent color (#FF5500) throughout

### 📱 Animations

- **Spring animations** on button presses
- **Smooth track transitions** with fade effects
- **Play button pulse** when activated
- **Continuous vinyl rotation** during playback

## Troubleshooting

### Common Issues

1. **"No access token available"**
   - Make sure you've logged in with Spotify
   - Check that your Client ID is correct in `config.ts`
   - Ensure redirect URI matches in both code and Spotify dashboard

2. **"Cannot play tracks"**
   - Spotify preview URLs are only 30 seconds
   - For full playback, you need Spotify Premium and the SDK
   - This demo uses preview URLs for simplicity

3. **Fonts not loading**
   - Clear cache: `expo start -c`
   - Reinstall dependencies: `rm -rf node_modules && npm install`

4. **Android build fails**
   - Make sure you have JDK 17 installed
   - Update your `eas.json` with proper Android config

5. **iOS build fails**
   - Ensure you have an Apple Developer account
   - Configure signing in EAS: `eas credentials`

## Customization

### Change Colors

Edit `constants/config.ts`:

```typescript
export const COLORS = {
  light: {
    background: '#F2F0EC',
    accent: '#FF5500',  // Change this
    // ...
  },
};
```

### Change Fonts

1. Install new fonts from expo-google-fonts
2. Update imports in screen files
3. Update `fontFamily` in StyleSheet

### Add More Features

- **Lyrics**: Integrate Musixmatch API
- **Social**: Share tracks with friends
- **Offline**: Cache tracks for offline playback
- **Recommendations**: Use Spotify's recommendation API

## API Limits

- **Spotify API**: Rate limited to avoid abuse
- **Preview URLs**: Only 30 seconds per track
- **Premium Required**: Full playback requires Spotify Premium

## License

This project is for educational purposes. Spotify API usage is subject to [Spotify's Terms of Service](https://developer.spotify.com/terms/).

## Contributing

Feel free to submit issues and enhancement requests!

## Credits

- Design inspired by classic vinyl record players
- Powered by Spotify Web API
- Built with React Native and Expo

---

**Note**: This app requires a Spotify Premium account for full functionality. The current implementation uses preview URLs which are limited to 30 seconds per track.

For production use, integrate the [Spotify SDK](https://github.com/Spotifyd/spotify-web-api) for full track playback.

## Support

For issues and questions:
- Check the [Expo Documentation](https://docs.expo.dev/)
- Visit [Spotify API Docs](https://developer.spotify.com/documentation/web-api)
- Review [React Native Track Player Docs](https://react-native-track-player.js.org/)
