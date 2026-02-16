# SETUP CHECKLIST

## Before Running the App

- [ ] Install Node.js (v18 or higher)
- [ ] Install dependencies: `npm install`
- [ ] Install Expo CLI: `npm install -g expo-cli`
- [ ] Install EAS CLI: `npm install -g eas-cli` (for builds)

## Spotify Setup

- [ ] Create Spotify Developer account
- [ ] Create new app in Spotify Dashboard
- [ ] Add redirect URI: `musicplayer://callback`
- [ ] Copy Client ID
- [ ] Paste Client ID in `constants/config.ts`

## Assets Setup

- [ ] Add `turntable.png` (800x800px)
- [ ] Add `placeholder-album.png` (300x300px)
- [ ] Add `icon.png` (1024x1024px)
- [ ] Add `splash.png` (1242x2436px)
- [ ] Add `adaptive-icon.png` (1024x1024px)
- [ ] Add `favicon.png` (48x48px)

## Additional Setup

- [ ] Install Slider: `npx expo install @react-native-community/slider`
- [ ] Test on device with: `npm start` then scan QR code

## Building (Optional)

- [ ] Configure EAS: `eas init && eas build:configure`
- [ ] Build Android: `eas build --platform android --profile preview`
- [ ] Build iOS: `eas build --platform ios --profile preview`

## Testing

- [ ] Login with Spotify works
- [ ] Can search for tracks
- [ ] Can play music
- [ ] Album art spins during playback
- [ ] Dark mode switches correctly
- [ ] All navigation tabs work
