# react-native-screens #5514 reproduction

Minimal reproduction for [software-mansion/react-native-screens#5514](https://github.com/software-mansion/react-native-screens/issues/5514): on iOS 26.1+ (the `UITab` path), the selected tab of native bottom tabs never gets its appearance callbacks, so its safe area stays `{0, 0, 0, 0}` and a `headerTransparent` native-stack header in it sits under the status bar.

## Versions

- Expo SDK 58 (`expo` 58.0.25), React Native 0.88.1 (New Architecture), React 19.3.0
- `react-native-screens` 4.30.1
- `@react-navigation/native` 7.5.2, `native-stack` 7.21.1, `bottom-tabs` 7.22.0 (`/unstable`), `stack` 7.12.2
- `react-native-safe-area-context` 5.11.1, `react-native-gesture-handler` 3.3.0
- Checked on an iPhone 17 simulator, iOS 26.5, Xcode 27.2

## What the app does

All of it is in [`App.tsx`](App.tsx):

1. A root native stack starts on `Gate`, a loading screen that calls `navigation.replace('Main')` after 300 ms.
2. `Main` (`headerShown: false`) renders a JS stack (`@react-navigation/stack`), which hosts its screens in a react-native-screens `ScreenContainer`.
3. The JS stack's screen renders `createNativeBottomTabNavigator` 150 ms later, while `Main`'s native-stack push is still running.
4. The first tab is a native stack whose root screen has `headerShown: true, headerTransparent: true`.

## Steps

```sh
npm install
npx expo prebuild -p ios
npx expo run:ios --configuration Release   # pick an iOS 26.1+ simulator
```

Cold-launch the app and look at the "First" header.

## Expected vs. actual

| Expected (`with-patch` branch) | Actual (`main`, 4.30.1) |
| --- | --- |
| ![Expected: the header sits below the status bar](screenshots/expected.png) | ![Actual: the header sits under the status bar](screenshots/actual.png) |

- **Actual:** the "First" title sits in the status bar row (its accessibility frame starts at y = 21.7 pt instead of 73.7 pt). It happened on every cold launch I tried.
- Switching to "Second" and back moves the header into place.
- It does not reproduce if the tabs mount immediately or more than about 500 ms after the push, without the JS stack, or with `animation: 'none'` on `Main`.

## The fix

The [`with-patch`](../../tree/with-patch) branch applies the proposed fix with patch-package ([`patches/react-native-screens+4.30.1.patch`](../../blob/with-patch/patches/react-native-screens%2B4.30.1.patch)). It does two things:

- The tabs host attaches its controller once its tabs are installed.
- The tab bar controller forwards the appearance to the selected tab when UIKit hasn't.

With it, the header sits below the status bar on every cold launch.
