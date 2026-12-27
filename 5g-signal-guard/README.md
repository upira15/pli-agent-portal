# 5G Signal Guard

Android monitoring app starter for Vivo Y58 5G + Jio. Shows the current data network, detects Android's 5G NR / NSA display indication where exposed, and reads registered-cell signal in dBm when Android permits.

## Build
The repository workflow builds a debug APK automatically when this project folder changes, or can be run manually from Actions. Download the `5G-Signal-Guard-debug` artifact from the completed run.

## Install
Extract the downloaded artifact ZIP and install `app-debug.apk` on the Vivo phone. Allow installation from the browser/file manager when prompted. Grant Phone and Location permissions. Location services may need to be enabled for cell information.

## 5G preference
Use the app's network-settings shortcut. If Vivo exposes a preferred network option, select `5G/4G/3G/2G Auto` or the closest equivalent. The app cannot override protected modem settings, boost radio power, or create coverage.

## Limitations
- Monitoring runs while the app is open; this starter does not run a persistent background service.
- Some carrier/firmware combinations restrict cell readings or report LTE as the data type while 5G NSA is active. The app also checks Android's NR display override when available.
- Debug APK is for testing; a production release should be signed with a private release key.
