#!/bin/bash

# Quick Setup Script for MusicPlayer
echo "🎵 MusicPlayer Setup Script"
echo "=========================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null
then
    echo "❌ Node.js is not installed. Please install Node.js v18 or higher."
    exit 1
fi

echo "✅ Node.js version: $(node -v)"
echo ""

# Check if npm is installed
if ! command -v npm &> /dev/null
then
    echo "❌ npm is not installed."
    exit 1
fi

echo "✅ npm version: $(npm -v)"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo "✅ Dependencies installed successfully"
echo ""

# Check if Expo CLI is installed
if ! command -v expo &> /dev/null
then
    echo "⚠️  Expo CLI is not installed globally."
    echo "   You can install it with: npm install -g expo-cli"
    echo "   Or run the project with: npx expo start"
else
    echo "✅ Expo CLI is installed: $(expo --version)"
fi

echo ""
echo "📋 Next Steps:"
echo "=============="
echo ""
echo "1. Create a Spotify Developer account at:"
echo "   https://developer.spotify.com/dashboard"
echo ""
echo "2. Create a new app and add redirect URI:"
echo "   musicplayer://callback"
echo ""
echo "3. Copy your Client ID and paste it in:"
echo "   constants/config.ts"
echo ""
echo "4. Add required images to the assets/ folder:"
echo "   - turntable.png (800x800px)"
echo "   - placeholder-album.png (300x300px)"
echo "   - icon.png (1024x1024px)"
echo "   - splash.png (1242x2436px)"
echo "   - adaptive-icon.png (1024x1024px)"
echo "   - favicon.png (48x48px)"
echo ""
echo "5. Start the development server:"
echo "   npm start"
echo ""
echo "📖 For detailed instructions, see README.md"
echo "✅ Setup complete! Happy coding! 🎉"
