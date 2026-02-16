# MusicPlayer - Complete Project Overview

## 📁 Project Structure

```
MusicPlayer/
│
├── app/                          # Expo Router app directory
│   ├── (tabs)/                   # Tab navigation group
│   │   ├── _layout.tsx           # Tab bar configuration
│   │   ├── index.tsx             # Main player screen (turntable UI)
│   │   ├── queue.tsx             # Now playing queue
│   │   ├── search.tsx            # Search for tracks
│   │   └── library.tsx           # User's playlists
│   └── _layout.tsx               # Root layout with authentication
│
├── assets/                       # Static assets
│   ├── turntable.png             # Turntable background image
│   ├── placeholder-album.png     # Default album art
│   ├── icon.png                  # App icon
│   ├── splash.png                # Splash screen
│   ├── adaptive-icon.png         # Android adaptive icon
│   └── favicon.png               # Web favicon
│
├── constants/
│   └── config.ts                 # App configuration & colors
│
├── utils/
│   ├── auth.ts                   # Spotify OAuth (PKCE flow)
│   ├── spotify.ts                # Spotify API wrapper
│   ├── player.ts                 # Audio playback controls
│   └── helpers.ts                # Utility functions
│
├── app.json                      # Expo configuration
├── package.json                  # Dependencies
├── babel.config.js               # Babel configuration
├── tsconfig.json                 # TypeScript configuration
├── eas.json                      # EAS Build configuration
├── README.md                     # Main documentation
├── SPOTIFY_SETUP.md              # Spotify setup guide
├── SETUP_CHECKLIST.md            # Quick setup checklist
└── setup.sh                      # Automated setup script
```

## 🎨 Design Specifications

### Color Palette

#### Light Mode (Default)
- **Background**: `#F2F0EC` (Warm gray)
- **Text**: `#0E0E10` (Almost black)
- **Accent**: `#FF5500` (Orange)
- **Secondary**: `#8E8E93` (Gray)
- **Card**: `#FFFFFF` (White)

#### Dark Mode
- **Background**: `#0E0E10` (Almost black)
- **Text**: `#FFFFFF` (White)
- **Accent**: `#FF5500` (Orange)
- **Secondary**: `#8E8E93` (Gray)
- **Card**: `#1C1C1E` (Dark gray)

### Typography

- **Titles**: Outfit Bold (28sp for track names)
- **Body**: DM Mono Regular (timestamps, artist names)
- **Consistency**: Monospace for all time displays

### UI Elements

#### Main Player Screen
- **Turntable**: Takes up ~45% of screen height
- **Album Art**: Circular, overlaid on turntable, 60% of turntable size
- **Orange Stripe**: 4px height at very top
- **Play Button**: 70x70px circle with orange background
- **Progress Bar**: Orange with time stamps on sides
- **Volume Slider**: Bottom of screen

#### Animations
- **Vinyl Spin**: Continuous rotation (10s per revolution) when playing
- **Play Button**: Scale down to 0.9 on press, spring back
- **Track Change**: 150ms fade out/in on album art
- **Orange Glow**: Soft shadow beneath album when playing

## 🔧 Technical Implementation

### Authentication Flow

1. **App Launch**: Check if user has valid access token
2. **If No Token**: Show login screen
3. **Login Button**: Initiate Spotify OAuth with PKCE
4. **Generate Code**: Create code_verifier and code_challenge
5. **Redirect to Spotify**: User logs in and approves permissions
6. **Callback**: App receives authorization code
7. **Exchange Code**: Swap code for access_token and refresh_token
8. **Store Tokens**: Save securely in AsyncStorage
9. **Access Granted**: Navigate to main app

### Audio Playback

Uses `react-native-track-player` for:
- Background audio playback
- Lock screen controls
- System integration (iOS Control Center, Android notifications)
- Queue management

**Note**: Currently uses Spotify preview URLs (30s clips). For full tracks, integrate Spotify SDK.

### API Calls

All Spotify API calls go through the `spotify.ts` utility:
- Automatic token refresh
- Error handling
- Consistent headers
- Type-safe responses

### State Management

- **Local State**: React hooks (useState, useEffect)
- **Persistent State**: AsyncStorage for tokens
- **Playback State**: TrackPlayer hooks (useProgress, usePlaybackState)

### Navigation

Expo Router with file-based routing:
- `app/_layout.tsx`: Root with auth check
- `app/(tabs)/_layout.tsx`: Tab bar setup
- `app/(tabs)/[screen].tsx`: Individual screens

## 📱 Screen Details

### 1. Login Screen (`app/_layout.tsx`)

**Layout**:
- Centered content
- Orange accent stripe at top
- App title and subtitle
- Large turntable icon
- "Connect with Spotify" button
- Disclaimer text

**Functionality**:
- Initiates OAuth flow on button press
- Checks for existing token on mount
- Redirects to player if authenticated

### 2. Player Screen (`app/(tabs)/index.tsx`)

**Layout**:
```
┌─────────────────────────┐
│ [Orange Stripe]         │ 4px
├─────────────────────────┤
│                         │
│    [Turntable Image]    │ 45% height
│    ┌─────────────┐      │
│    │ Album Art   │      │ Circular, spinning
│    │  (spinning) │      │
│    └─────────────┘      │
│                         │
├─────────────────────────┤
│   Track Name (Bold)     │
│   Artist (Mono)         │
├─────────────────────────┤
│ 0:00 [═══▓───] 3:45    │ Seekable
├─────────────────────────┤
│  🔀  ⏮  [⏸]  ⏭  🔁   │ Controls
├─────────────────────────┤
│ 🔉  [═══════▓] 🔊      │ Volume
└─────────────────────────┘
```

**Features**:
- Real-time progress updates
- Seek by dragging slider
- Shuffle toggle (orange when on)
- Repeat toggle (off → all → one)
- Volume control
- All animations (spin, pulse, fade)

### 3. Queue Screen (`app/(tabs)/queue.tsx`)

**Layout**:
- Header with "Now Playing" and track count
- Scrollable list of tracks
- Current track highlighted in orange
- Each item: thumbnail, title, artist, duration

**Functionality**:
- Tap any track to skip to it
- Visual indicator for current track
- Smooth scrolling

### 4. Search Screen (`app/(tabs)/search.tsx`)

**Layout**:
- "Search" header
- Search input with 🔍 icon
- Loading spinner while searching
- Results list (same format as queue)
- Empty states (no results, start typing)

**Functionality**:
- Real-time search (debounced)
- Minimum 2 characters to search
- Tap track to play immediately
- Clear previous results on new search

### 5. Library Screen (`app/(tabs)/library.tsx`)

**Layout**:
- Header with "Library" and playlist count
- Grid/list of playlists
- Each playlist: cover, name, track count
- Play button (▶) on right

**Functionality**:
- Load user's playlists on mount
- Tap playlist to load and play tracks
- Loading state while fetching
- Empty state if no playlists

## 🎯 Key Features

### 1. Spotify Integration
- OAuth 2.0 with PKCE flow (secure for mobile)
- Automatic token refresh
- API calls for:
  - User profile
  - Currently playing track
  - Recently played tracks
  - User playlists
  - Search tracks
  - Playlist tracks

### 2. Audio Playback
- Play/pause controls
- Skip forward/backward
- Seek to position
- Volume control
- Shuffle mode
- Repeat modes (off/all/one)
- Background playback
- Lock screen controls

### 3. Beautiful UI
- Turntable-inspired design
- Spinning vinyl effect
- Responsive layout
- Dark/light mode auto-switching
- Spring animations
- Orange accent throughout

### 4. Cross-Platform
- iOS support (iPhone, iPad)
- Android support (phone, tablet)
- Web support (via Expo)
- Responsive to different screen sizes

## 🚀 Performance Optimizations

1. **Lazy Loading**: Fonts and images load asynchronously
2. **Debounced Search**: Prevents excessive API calls
3. **Token Caching**: Reduces authentication requests
4. **Image Optimization**: Uses appropriate sizes from Spotify
5. **Efficient Re-renders**: Proper React hooks usage

## 🔒 Security

- **PKCE Flow**: No client secret in app code
- **Secure Storage**: AsyncStorage for tokens
- **Token Refresh**: Automatic renewal before expiry
- **Scope Limitation**: Only requests necessary permissions

## 📦 Dependencies

### Core
- `expo`: ~51.0.0
- `react-native`: 0.74.0
- `expo-router`: ~3.5.0

### Authentication
- `expo-auth-session`: ~5.5.0
- `expo-crypto`: ~13.0.0
- `expo-web-browser`: ~13.0.0

### Audio
- `react-native-track-player`: ^4.1.1

### UI/Animation
- `react-native-reanimated`: ~3.10.0
- `@react-native-community/slider`: 4.5.2
- `expo-linear-gradient`: ~13.0.0
- `react-native-gesture-handler`: ~2.16.0

### Fonts
- `@expo-google-fonts/outfit`: ^0.2.3
- `@expo-google-fonts/dm-mono`: ^0.2.3

### Storage
- `@react-native-async-storage/async-storage`: 1.23.1

## 🛠️ Development Workflow

1. **Setup**: Run `./setup.sh` or `npm install`
2. **Configure**: Add Spotify Client ID
3. **Assets**: Add required images
4. **Development**: `npm start`
5. **Testing**: Use Expo Go on device
6. **Building**: Use EAS Build for production

## 🏗️ Building for Production

### Android APK
```bash
eas build --platform android --profile preview
```

### iOS IPA
```bash
eas build --platform ios --profile preview
```

### Local Build
```bash
eas build --platform android --local
```

## 🐛 Known Limitations

1. **Preview URLs**: Only 30 seconds per track
   - Solution: Integrate Spotify SDK for full playback

2. **Premium Required**: Full playback needs Premium account
   - Free users can still use search, browse, view info

3. **API Rate Limits**: 180 requests/minute
   - Solution: Implement caching and request batching

4. **Background Playback**: iOS requires special entitlements
   - Solution: Configure in app.json (already done)

## 🔮 Future Enhancements

### Planned Features
- [ ] Lyrics integration (Musixmatch API)
- [ ] Offline mode (cache tracks)
- [ ] Social features (share tracks)
- [ ] Equalizer controls
- [ ] Crossfade between tracks
- [ ] Sleep timer
- [ ] Car mode UI
- [ ] Widget for lock screen
- [ ] Siri/Google Assistant integration

### Technical Improvements
- [ ] Redux for state management
- [ ] React Query for API caching
- [ ] Unit tests with Jest
- [ ] E2E tests with Detox
- [ ] Performance monitoring
- [ ] Crash reporting (Sentry)

## 📚 Learning Resources

- [Expo Documentation](https://docs.expo.dev/)
- [Spotify API Docs](https://developer.spotify.com/documentation/web-api)
- [React Native Track Player](https://react-native-track-player.js.org/)
- [Reanimated 2 Docs](https://docs.swmansion.com/react-native-reanimated/)
- [Expo Router Guide](https://docs.expo.dev/router/introduction/)

## 🤝 Contributing

To contribute to this project:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is for educational purposes. Respect Spotify's Terms of Service.

## 💡 Tips & Best Practices

1. **Test on Real Devices**: Emulators don't show true performance
2. **Use Preview Mode**: Test builds before production
3. **Monitor API Usage**: Stay within rate limits
4. **Cache Aggressively**: Reduce redundant API calls
5. **Handle Errors**: Network issues are common on mobile
6. **Test Dark Mode**: Users switch between themes
7. **Optimize Images**: Large images slow down the app
8. **Test Offline**: App should handle no internet gracefully

## 🎓 Code Organization Principles

- **Separation of Concerns**: UI, logic, and API separate
- **DRY**: Reusable utilities and components
- **Type Safety**: TypeScript throughout
- **Naming Conventions**: Clear, descriptive names
- **Comments**: Explain "why", not "what"
- **Error Handling**: Try-catch in all async operations

## 📞 Support

For questions or issues:
1. Check README.md and this file
2. Review Spotify API documentation
3. Check Expo documentation
4. Search GitHub issues
5. Ask in Expo Discord

---

**Happy Coding! 🎵**
