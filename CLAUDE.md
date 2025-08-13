# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

### Basic Commands
- `npm start` - Start Expo development server
- `npm run android` - Run on Android device/emulator
- `npm run ios` - Run on iOS simulator
- `npm run web` - Run in web browser
- `npm run lint` - Run ESLint for code quality checks

### Development Workflow
1. Use `npm start` to launch Expo dev server
2. Press `a` for Android, `i` for iOS simulator, `w` for web
3. Scan QR code with Expo Go app for physical device testing
4. Always run `npm run lint` before committing changes

## Project Architecture

### Tech Stack
- **React Native** with **Expo** (~53.0.20)
- **TypeScript** with strict mode enabled
- **Expo Router** (v5) for file-based navigation
- **React Navigation** for tab navigation

### Application Structure

#### Routing Architecture
Uses Expo Router with file-based routing:
- `app/_layout.tsx` - Root layout with Stack navigation
- `app/(tabs)/_layout.tsx` - Tab bar layout for main screens
- `app/(tabs)/` - Main tab screens (Dashboard, Lokasi, Pelanggaran)
- Additional screens: `detail-pelanggaran.tsx`, `laporkan-insiden.tsx`, `razia-detail.tsx`

#### Key Directories
- `app/` - All screen components using Expo Router
- `components/` - Reusable UI components with theme support
- `constants/Colors.ts` - App-wide color definitions
- `hooks/` - Custom hooks including color scheme management

### Theming System
- Uses `@react-navigation/native` ThemeProvider
- Automatic dark/light theme switching via `useColorScheme` hook
- Custom color constants in `constants/Colors.ts`
- Path aliases configured: `@/*` points to project root

### Component Patterns
- All screens use `SafeAreaView` from `react-native-safe-area-context`
- Consistent styling with `StyleSheet.create()`
- Custom haptic feedback for tab interactions via `HapticTab` component
- Icon system using `IconSymbol` component with SF Symbols support

### Navigation Flow
1. Root Stack contains `(tabs)` group and standalone screens
2. Tab navigator has 3 main tabs: Dashboard (`index`), Lokasi (`explore`), Pelanggaran (`violations`)
3. Navigation between screens uses `useRouter()` from expo-router
4. Deep linking supported through file-based routing structure

### State Management
Currently uses local component state with React hooks. No global state management library implemented yet.

### Platform Considerations
- iOS-specific tab bar styling with blur effects
- Platform-specific icon handling via `IconSymbol` component
- Responsive design that works on both mobile and web platforms