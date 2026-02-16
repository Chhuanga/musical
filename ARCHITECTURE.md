# MusicPlayer Architecture Diagram

## 🏗️ App Flow

```
┌─────────────────────────────────────────────────────────────┐
│                        App Launch                            │
│                      (app/_layout.tsx)                       │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ├──────────────┐
                           │              │
                    ┌──────▼─────┐ ┌─────▼─────────┐
                    │  No Token  │ │  Has Token    │
                    │  Show Auth │ │  Show Tabs    │
                    └──────┬─────┘ └─────┬─────────┘
                           │              │
                    ┌──────▼──────┐       │
                    │   Login     │       │
                    │   Screen    │       │
                    └──────┬──────┘       │
                           │              │
                    OAuth Flow            │
                           │              │
                    Store Tokens          │
                           │              │
                           └──────┬───────┘
                                  │
                    ┌─────────────▼─────────────┐
                    │     Tab Navigator         │
                    │   (app/(tabs)/_layout)    │
                    └──────────────┬────────────┘
                                   │
         ┌─────────────────────────┼────────────────────────┐
         │             │            │            │           │
    ┌────▼───┐   ┌────▼───┐  ┌────▼───┐   ┌────▼────┐
    │ Player │   │ Queue  │  │ Search │   │ Library │
    │  🎵    │   │  📋    │  │  🔍    │   │   📚    │
    └────────┘   └────────┘  └────────┘   └─────────┘
```

## 🔄 Authentication Flow

```
┌──────────────┐
│ User Opens   │
│ App          │
└──────┬───────┘
       │
       ▼
┌──────────────┐      ┌──────────────┐
│ Check        │ NO   │ Show Login   │
│ AsyncStorage ├─────►│ Screen       │
│ for Token    │      └──────┬───────┘
└──────┬───────┘             │
       │ YES                 │ User Taps
       │                     │ "Connect"
       │              ┌──────▼───────┐
       │              │ Generate     │
       │              │ PKCE         │
       │              │ Challenge    │
       │              └──────┬───────┘
       │                     │
       │              ┌──────▼───────┐
       │              │ Redirect to  │
       │              │ Spotify      │
       │              │ Login        │
       │              └──────┬───────┘
       │                     │
       │              ┌──────▼───────┐
       │              │ User Logs In │
       │              │ & Approves   │
       │              └──────┬───────┘
       │                     │
       │              ┌──────▼───────┐
       │              │ App Receives │
       │              │ Auth Code    │
       │              └──────┬───────┘
       │                     │
       │              ┌──────▼───────┐
       │              │ Exchange for │
       │              │ Access Token │
       │              └──────┬───────┘
       │                     │
       │              ┌──────▼───────┐
       │              │ Store in     │
       │              │ AsyncStorage │
       │              └──────┬───────┘
       │                     │
       └─────────────────────┘
                      │
               ┌──────▼───────┐
               │ Show Main    │
               │ App          │
               └──────────────┘
```

## 🎵 Player Screen Architecture

```
┌─────────────────────────────────────────────────┐
│            PlayerScreen Component               │
│                                                  │
│  ┌──────────────────────────────────────┐      │
│  │ Orange Accent Stripe (4px)           │      │
│  └──────────────────────────────────────┘      │
│                                                  │
│  ┌──────────────────────────────────────┐      │
│  │   Turntable Container                │      │
│  │                                       │      │
│  │   ┌─────────────────────────┐        │      │
│  │   │ Background Turntable    │        │      │
│  │   │ (Static PNG)            │        │      │
│  │   └─────────────────────────┘        │      │
│  │                                       │      │
│  │   ┌─────────────────────────┐        │      │
│  │   │ Animated Album Art      │        │      │
│  │   │ (Rotating with          │        │      │
│  │   │  Reanimated 2)          │        │      │
│  │   │ + Orange Glow           │        │      │
│  │   └─────────────────────────┘        │      │
│  └──────────────────────────────────────┘      │
│                                                  │
│  ┌──────────────────────────────────────┐      │
│  │ Track Info                            │      │
│  │  Song Name (Outfit Bold 28sp)        │      │
│  │  Artist Name (DM Mono)               │      │
│  └──────────────────────────────────────┘      │
│                                                  │
│  ┌──────────────────────────────────────┐      │
│  │ Progress Bar                          │      │
│  │  0:00  [████████────────] 3:45       │      │
│  │       (Slider Component)              │      │
│  └──────────────────────────────────────┘      │
│                                                  │
│  ┌──────────────────────────────────────┐      │
│  │ Controls                              │      │
│  │  🔀   ⏮   [⏸]   ⏭   🔁             │      │
│  │      (Animated Buttons)               │      │
│  └──────────────────────────────────────┘      │
│                                                  │
│  ┌──────────────────────────────────────┐      │
│  │ Volume                                │      │
│  │  🔉  [████████────] 🔊               │      │
│  └──────────────────────────────────────┘      │
│                                                  │
└─────────────────────────────────────────────────┘
```

## 🔄 Data Flow

```
┌─────────────┐
│   User      │
│   Action    │
└──────┬──────┘
       │
       ▼
┌─────────────────┐
│  UI Component   │
│  (Screen)       │
└──────┬──────────┘
       │
       ▼
┌─────────────────┐
│  Utility        │
│  Function       │
│  (utils/)       │
└──────┬──────────┘
       │
       ▼
┌─────────────────┐
│  API Call       │
│  (Spotify)      │
└──────┬──────────┘
       │
       ▼
┌─────────────────┐
│  Response       │
│  Processing     │
└──────┬──────────┘
       │
       ▼
┌─────────────────┐
│  Update State   │
│  (React State)  │
└──────┬──────────┘
       │
       ▼
┌─────────────────┐
│  Re-render UI   │
└─────────────────┘
```

## 🎨 Component Hierarchy

```
App (_layout.tsx)
│
├─ Font Loading
├─ Auth Check
│
└─ Stack Navigator
   │
   ├─ Login Screen (if not authenticated)
   │  └─ Login Button
   │     └─ OAuth Flow (auth.ts)
   │
   └─ Tab Navigator ((tabs)/_layout.tsx)
      │
      ├─ Player Tab (index.tsx)
      │  ├─ StatusBar
      │  ├─ Accent Stripe
      │  ├─ Turntable Container
      │  │  ├─ Turntable Image
      │  │  └─ Album Art (Animated)
      │  ├─ Track Info
      │  ├─ Progress Bar (Slider)
      │  ├─ Control Buttons (Animated)
      │  └─ Volume Slider
      │
      ├─ Queue Tab (queue.tsx)
      │  ├─ Header
      │  └─ Track List (FlatList)
      │     └─ Track Item (×N)
      │
      ├─ Search Tab (search.tsx)
      │  ├─ Header
      │  ├─ Search Input
      │  └─ Results List (FlatList)
      │     └─ Track Item (×N)
      │
      └─ Library Tab (library.tsx)
         ├─ Header
         └─ Playlist List (FlatList)
            └─ Playlist Item (×N)
```

## 🗂️ State Management

```
┌─────────────────────────────────────┐
│         Application State           │
├─────────────────────────────────────┤
│                                     │
│  AsyncStorage (Persistent)          │
│  ├─ access_token                    │
│  ├─ refresh_token                   │
│  ├─ expires_at                      │
│  └─ code_verifier                   │
│                                     │
├─────────────────────────────────────┤
│                                     │
│  React State (Screen-level)         │
│  ├─ currentTrack                    │
│  ├─ volume                          │
│  ├─ isShuffle                       │
│  ├─ repeatMode                      │
│  ├─ searchQuery                     │
│  ├─ searchResults                   │
│  ├─ playlists                       │
│  └─ queue                           │
│                                     │
├─────────────────────────────────────┤
│                                     │
│  TrackPlayer State (Audio)          │
│  ├─ playbackState                   │
│  ├─ progress.position               │
│  ├─ progress.duration               │
│  ├─ activeTrack                     │
│  └─ queue                           │
│                                     │
├─────────────────────────────────────┤
│                                     │
│  Reanimated Values (Animation)      │
│  ├─ rotation                        │
│  ├─ playButtonScale                 │
│  └─ albumOpacity                    │
│                                     │
└─────────────────────────────────────┘
```

## 📡 API Integration

```
User Action
    │
    ▼
┌─────────────────┐
│ Screen          │
│ Component       │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ spotify.ts      │ ◄──── Wrapper for all API calls
│ - searchTracks  │
│ - getPlaylists  │
│ - getTrack      │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ auth.ts         │ ◄──── Handle authentication
│ - getToken      │
│ - refreshToken  │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ fetch()         │ ◄──── Native HTTP request
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Spotify API     │
│ api.spotify.com │
└────────┬────────┘
         │
         ▼
    JSON Response
         │
         ▼
  Update Component
```

## 🎬 Animation System

```
┌──────────────────────────────────┐
│   Reanimated 2 Shared Values     │
├──────────────────────────────────┤
│                                   │
│  rotation.value                   │
│    │                              │
│    ├─ withRepeat()               │
│    └─ withTiming()               │
│       Duration: 10000ms           │
│       Easing: linear              │
│                                   │
│  playButtonScale.value            │
│    │                              │
│    └─ withSpring()               │
│       Config: default             │
│       Sequence: 1 → 0.9 → 1      │
│                                   │
│  albumOpacity.value               │
│    │                              │
│    └─ withTiming()               │
│       Duration: 150ms             │
│       Sequence: 1 → 0 → 1        │
│                                   │
└──────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────┐
│   useAnimatedStyle()             │
│   - Converts values to styles    │
└──────────┬───────────────────────┘
           │
           ▼
┌──────────────────────────────────┐
│   Animated.View                  │
│   - Applies animated styles      │
└──────────────────────────────────┘
```

## 🔐 Security Architecture

```
┌─────────────────────────────────────┐
│         OAuth 2.0 PKCE Flow         │
├─────────────────────────────────────┤
│                                     │
│  1. Generate Random String          │
│     code_verifier (128 chars)       │
│          │                          │
│          ▼                          │
│  2. SHA256 Hash                     │
│     code_challenge                  │
│          │                          │
│          ▼                          │
│  3. Store Verifier Locally          │
│     AsyncStorage                    │
│          │                          │
│          ▼                          │
│  4. Send Challenge to Spotify       │
│     (in authorization URL)          │
│          │                          │
│          ▼                          │
│  5. User Authenticates              │
│     (on Spotify's servers)          │
│          │                          │
│          ▼                          │
│  6. Receive Auth Code               │
│     (via redirect URI)              │
│          │                          │
│          ▼                          │
│  7. Exchange with Verifier          │
│     code + code_verifier            │
│          │                          │
│          ▼                          │
│  8. Get Tokens                      │
│     access_token                    │
│     refresh_token                   │
│          │                          │
│          ▼                          │
│  9. Store Securely                  │
│     AsyncStorage (encrypted)        │
│                                     │
└─────────────────────────────────────┘

Why PKCE?
✓ No client secret in app code
✓ Prevents authorization code interception
✓ Recommended by OAuth 2.0 for mobile apps
✓ Works without backend server
```

---

This diagram shows the complete architecture of the MusicPlayer app!
