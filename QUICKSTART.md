# 🎵 MusicPlayer - Quick Start Guide

## ⚡ Get Started in 5 Minutes

### 1️⃣ Install Dependencies
```bash
cd /Users/zenith/MusicPlayer
npm install
```

### 2️⃣ Setup Spotify
1. Go to: https://developer.spotify.com/dashboard
2. Create new app
3. Add redirect URI: `musicplayer://callback`
4. Copy your Client ID
5. Paste it in `constants/config.ts` (line 3)

### 3️⃣ Add Assets
Place these images in the `assets/` folder:
- `turntable.png` - Download any vinyl record image (800x800px)
- `placeholder-album.png` - Any square image (300x300px)
- `icon.png`, `splash.png`, etc. - Use placeholder images initially

### 4️⃣ Run the App
```bash
npm start
```

Scan QR code with Expo Go app on your phone!

---

## 📂 File Structure (Simplified)

```
app/
├── _layout.tsx          ← Authentication & root
└── (tabs)/
    ├── index.tsx        ← 🎵 Main player (turntable UI)
    ├── queue.tsx        ← 📋 Now playing queue
    ├── search.tsx       ← 🔍 Search tracks
    └── library.tsx      ← 📚 Your playlists

utils/
├── auth.ts              ← Spotify login
├── spotify.ts           ← API calls
└── player.ts            ← Audio control

constants/config.ts      ← ⚙️ YOUR CLIENT ID GOES HERE
```

---

## 🎯 What Each Screen Does

### 🎵 Player (index.tsx)
- Spinning vinyl record
- Play/pause/skip controls
- Volume & seek controls
- Shuffle & repeat

### 📋 Queue (queue.tsx)
- Shows all tracks in queue
- Tap to skip to any track
- Current track highlighted

### 🔍 Search (search.tsx)
- Search Spotify's catalog
- Tap result to play
- Real-time results

### 📚 Library (library.tsx)
- Your Spotify playlists
- Tap to play entire playlist

---

## 🔑 Key Files to Edit

### Add Your Spotify Client ID
📁 `constants/config.ts`
```typescript
clientId: 'PASTE_YOUR_CLIENT_ID_HERE',
```

### Customize Colors
📁 `constants/config.ts`
```typescript
accent: '#FF5500',  // Change the orange color
background: '#F2F0EC',  // Change background
```

### Modify Player UI
📁 `app/(tabs)/index.tsx`
- Line 50-80: Turntable layout
- Line 140-160: Control buttons
- Line 180-200: Volume slider

---

## 🚀 Building for Production

### Android APK
```bash
npm install -g eas-cli
eas build:configure
eas build --platform android --profile preview
```

### iOS IPA
```bash
eas build --platform ios --profile preview
```

Download from: https://expo.dev/

---

## ⚠️ Common Issues & Fixes

### "No access token available"
→ Add your Client ID in `constants/config.ts`

### "Cannot play tracks"
→ Spotify only gives 30s previews without SDK

### Fonts not loading
→ Clear cache: `expo start -c`

### App crashes on startup
→ Run: `rm -rf node_modules && npm install`

---

## 📱 Testing Checklist

- [ ] Login with Spotify works
- [ ] Can search for tracks
- [ ] Play button works
- [ ] Album art spins when playing
- [ ] Can pause and resume
- [ ] Dark mode switches correctly
- [ ] Volume slider works
- [ ] All tabs navigate properly

---

## 🎨 Design Features

- **Light Mode**: Warm gray (#F2F0EC)
- **Dark Mode**: Dark gray (#0E0E10)
- **Accent**: Orange (#FF5500)
- **Fonts**: Outfit (titles) + DM Mono (times)
- **Animation**: 10s vinyl rotation
- **Glow**: Orange shadow when playing

---

## 📚 Documentation Files

- `README.md` - Full documentation
- `SPOTIFY_SETUP.md` - Detailed Spotify guide
- `PROJECT_OVERVIEW.md` - Technical deep dive
- `SETUP_CHECKLIST.md` - Step-by-step checklist
- This file - Quick reference!

---

## 🎓 Learn More

- Expo Docs: https://docs.expo.dev/
- Spotify API: https://developer.spotify.com/documentation/
- React Native: https://reactnative.dev/

---

## 💡 Pro Tips

1. **Use Real Device**: Better than simulator
2. **Premium Account**: Needed for full playback
3. **Cache Images**: Faster loading
4. **Test Both Themes**: Light + dark mode
5. **Monitor API Calls**: Spotify has rate limits

---

## 🆘 Need Help?

1. Read `README.md` for detailed info
2. Check `SPOTIFY_SETUP.md` for auth issues
3. Review `PROJECT_OVERVIEW.md` for architecture
4. Search Expo docs for platform issues

---

**That's it! You're ready to rock! 🎸**

Start with: `npm start`
