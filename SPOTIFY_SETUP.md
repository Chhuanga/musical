# Spotify Configuration Guide

## Step 1: Create Spotify Developer Account

1. Go to [https://developer.spotify.com/dashboard](https://developer.spotify.com/dashboard)
2. Log in with your Spotify account (or create one if needed)
3. Accept the Terms of Service

## Step 2: Create Your App

1. Click the **"Create an App"** button
2. Fill in the app details:
   - **App name**: `MusicPlayer` (or any name you prefer)
   - **App description**: `A React Native music player for iOS and Android`
   - **Redirect URI**: Leave blank for now (we'll add it next)
   - **Website**: Optional
   - **Which API/SDKs are you planning to use?**: Check "Web API"

3. Click **"Create"**

## Step 3: Configure Redirect URI

1. In your app dashboard, click **"Edit Settings"**
2. Scroll down to **"Redirect URIs"**
3. Add: `musicplayer://callback`
4. Click **"Add"**
5. Scroll down and click **"Save"**

## Step 4: Get Your Client ID

1. On your app's dashboard, you'll see:
   - **Client ID**: A long string of characters (e.g., `a1b2c3d4e5f6...`)
   - **Client Secret**: You DON'T need this for mobile apps using PKCE

2. Click **"Show Client Secret"** is NOT necessary - we only need the Client ID

3. Copy your **Client ID**

## Step 5: Update Your App Configuration

1. Open the file: `constants/config.ts`
2. Find this line:
   ```typescript
   clientId: 'YOUR_SPOTIFY_CLIENT_ID',
   ```
3. Replace `YOUR_SPOTIFY_CLIENT_ID` with your actual Client ID:
   ```typescript
   clientId: 'a1b2c3d4e5f6g7h8i9j0',
   ```

## Step 6: Verify Redirect URI

Make sure the redirect URI in your code matches what you added to Spotify:

In `constants/config.ts`:
```typescript
redirectUri: 'musicplayer://callback',
```

This should match exactly what you added in Step 3.

## Important Notes

### PKCE Flow (Proof Key for Code Exchange)

This app uses PKCE authentication which is:
- ✅ Secure for mobile apps
- ✅ Doesn't require client secret
- ✅ Recommended by Spotify for native apps
- ✅ Works without a backend server

### Scopes Requested

The app requests these Spotify permissions:
- `user-read-email` - Read your email address
- `user-read-private` - Access your private info
- `user-read-playback-state` - Read your current playback
- `user-modify-playback-state` - Control your playback
- `user-read-currently-playing` - See what's currently playing
- `user-read-recently-played` - View your recently played tracks
- `user-library-read` - Access your saved tracks
- `playlist-read-private` - Read your private playlists
- `playlist-read-collaborative` - Read collaborative playlists
- `streaming` - Play music (requires Premium)

### Premium Account Required

⚠️ **Important**: Full music playback requires a Spotify Premium account.

Free accounts can:
- ✅ Login and authenticate
- ✅ Search for tracks
- ✅ View playlists and library
- ✅ Play 30-second previews

Premium accounts can:
- ✅ Everything above, plus:
- ✅ Play full tracks (when using Spotify SDK)

### Preview URLs vs Full Playback

This demo app uses **preview URLs** which are:
- 30 seconds long
- Available for most tracks
- Don't require Premium

For full track playback, you would need to integrate the **Spotify SDK**, which requires:
- Premium account
- Additional native code
- More complex setup

## Troubleshooting

### "Invalid Client ID"
- Double-check you copied the entire Client ID
- Make sure there are no extra spaces
- Verify it matches exactly what's in your Spotify dashboard

### "Redirect URI Mismatch"
- Ensure `musicplayer://callback` is added to your Spotify app settings
- Check for typos in both the dashboard and your code
- Make sure there are no trailing slashes

### "403 Forbidden"
- Your app might not be in "Development Mode"
- Go to your app dashboard and ensure it's not in "Quota Extension Mode"

### "Login doesn't work on device"
- Make sure your scheme is properly configured in `app.json`
- For iOS, you may need to add URL schemes in Info.plist
- For Android, deep linking should work automatically with Expo

## Testing Authentication

1. Start your app: `npm start`
2. Open on device using Expo Go
3. Tap "Connect with Spotify"
4. You should be redirected to Spotify's login page
5. Log in and approve permissions
6. You should be redirected back to the app
7. You should now see the main player screen

## Rate Limits

Spotify API has rate limits:
- **Regular**: Up to 180 requests per minute
- **Premium**: Higher limits
- **Quotas**: 25,000 API calls per day for development apps

If you exceed limits:
- Wait a few minutes and try again
- Consider caching responses
- Use efficient API calls (batch requests when possible)

## Production Deployment

When deploying to production:

1. **Switch to Extended Quota Mode**:
   - Go to your Spotify app dashboard
   - Request quota extension
   - Provide details about your app
   - Wait for approval (can take several days)

2. **Add Production Redirect URIs**:
   - Add any additional URIs for your production app
   - Include both custom scheme and HTTPS URLs if needed

3. **User Management**:
   - In development mode, only whitelisted users can access your app
   - Add users in the "Users and Access" section of your dashboard
   - After quota extension approval, any Spotify user can use your app

## Additional Resources

- [Spotify Web API Documentation](https://developer.spotify.com/documentation/web-api)
- [Authorization Guide](https://developer.spotify.com/documentation/general/guides/authorization/)
- [PKCE Flow Details](https://developer.spotify.com/documentation/general/guides/authorization/code-flow/)
- [API Reference](https://developer.spotify.com/documentation/web-api/reference/)

## Support

If you encounter issues:
1. Check the [Spotify Community](https://community.spotify.com/t5/Spotify-for-Developers/bd-p/Spotify_Developer)
2. Review the [Spotify API Status](https://developer.spotify.com/status/)
3. Check this app's README.md for troubleshooting
