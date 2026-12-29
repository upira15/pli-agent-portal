# 5G Signal Guard

Android network-monitoring app for Vivo Y58 5G + Jio.

## V1.1 features
- Live mobile data-network status and 5G NSA/NR display indication where Android exposes it.
- Separate registered LTE and NR cell signal readings when the handset firmware exposes those cells.
- 5G-to-4G and 4G-to-5G transition counters while the app is in the foreground.
- 5-, 10-, and 15-minute stability tests with selectable test locations.
- Local test history and CSV export.
- Monitoring stops when the app is not in the foreground; an active test is marked interrupted if the app leaves the foreground.

## Build
The GitHub Actions workflow builds a debug APK when this project folder changes, or can be run manually from Actions. Download the `5G-Signal-Guard-debug` artifact from the completed run.

## Install
Extract the downloaded artifact ZIP and install `app-debug.apk` on the Vivo phone. Allow installation from the browser/file manager when prompted. Grant Phone and Location permissions. Location services may need to be enabled for cell information.

## Important signal-reading limitations
- The registered-cell dBm value is not automatically a 5G NR reading.
- LTE and NR readings are shown separately only when Android and the phone firmware expose the corresponding registered cell information.
- On some Jio 5G NSA configurations, LTE may remain the registered data anchor while the phone displays 5G+.
- If NR is unavailable, the app reports it as unavailable instead of substituting LTE dBm.
- The transition counters observe changes while the app is active; they are not a complete carrier-side handover log.

## Network settings and safety
Use the app's network-settings shortcut. If Vivo exposes a preferred network option, select 5G Preferred or the closest equivalent. The app cannot override protected modem settings, boost radio power, or create coverage.

## Privacy
Test history is stored locally on the phone. CSV export is initiated by the user. The app does not upload signal readings to a server.
