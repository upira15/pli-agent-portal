package com.upira.fivegsignalguard;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.SystemClock;
import android.provider.Settings;
import android.telephony.CellInfo;
import android.telephony.CellInfoLte;
import android.telephony.CellInfoNr;
import android.telephony.TelephonyCallback;
import android.telephony.TelephonyDisplayInfo;
import android.telephony.TelephonyManager;
import android.view.Gravity;
import android.view.View;
import android.widget.ArrayAdapter;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.Spinner;
import android.widget.TextView;
import android.widget.Toast;

import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.List;
import java.util.Locale;

public class MainActivity extends Activity {
    private static final int REQ = 51;
    private static final int CREATE_CSV = 52;
    private static final String PREFS = "signal_guard_v11";
    private static final long POLL_MS = 2000L;

    private TelephonyManager telephony;
    private SharedPreferences prefs;
    private TextView network, lteSignal, nrSignal, genericSignal, status, transitionText,
            stabilityText, timerText, locationSummary;
    private Spinner locationSpinner, durationSpinner;
    private Button startButton, stopButton;
    private boolean nrOverride = false;
    private boolean lastFiveGKnown = false;
    private boolean lastFiveG = false;
    private int to4gCount = 0;
    private int to5gCount = 0;
    private long lastPollAt = 0L;
    private long observedMs = 0L;
    private long fiveGMs = 0L;
    private boolean testRunning = false;
    private long testStartAt = 0L;
    private long testDurationMs = 600000L;
    private int testTransitions = 0;
    private String testStartNetwork = "Unknown";
    private String testLocation = "Not selected";
    private NetworkCallback networkCallback;

    private final Handler handler = new Handler();
    private final Runnable poller = new Runnable() {
        @Override public void run() {
            refresh();
            handler.postDelayed(this, POLL_MS);
        }
    };

    private final Runnable testClock = new Runnable() {
        @Override public void run() {
            updateTestClock();
            if (testRunning) handler.postDelayed(this, 500L);
        }
    };

    private class NetworkCallback extends TelephonyCallback implements TelephonyCallback.DisplayInfoListener {
        @Override public void onDisplayInfoChanged(TelephonyDisplayInfo info) {
            int override = info.getOverrideNetworkType();
            nrOverride = override == TelephonyDisplayInfo.OVERRIDE_NETWORK_TYPE_NR_NSA
                    || override == TelephonyDisplayInfo.OVERRIDE_NETWORK_TYPE_NR_ADVANCED;
            refresh();
        }
    }

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        telephony = (TelephonyManager) getSystemService(TELEPHONY_SERVICE);
        prefs = getSharedPreferences(PREFS, MODE_PRIVATE);
        buildUi();
        requestNeededPermissions();
    }

    private void buildUi() {
        ScrollView scroll = new ScrollView(this);
        LinearLayout page = new LinearLayout(this);
        page.setOrientation(LinearLayout.VERTICAL);
        page.setPadding(34, 38, 34, 34);
        page.setBackgroundColor(0xFF101827);
        scroll.addView(page);

        TextView title = text("5G SIGNAL GUARD", 25, 0xFFFFFFFF);
        title.setGravity(Gravity.CENTER);
        page.addView(title);
        TextView subtitle = text("V1.1  •  Vivo Y58 5G  •  Jio", 14, 0xFF9FB3C8);
        subtitle.setGravity(Gravity.CENTER);
        page.addView(subtitle);

        network = text("Checking network…", 28, 0xFFFFFFFF);
        network.setGravity(Gravity.CENTER);
        network.setPadding(0, 30, 0, 8);
        page.addView(network);

        genericSignal = text("Registered cell: waiting for permission", 17, 0xFF7DD3FC);
        genericSignal.setGravity(Gravity.CENTER);
        page.addView(genericSignal);
        lteSignal = text("LTE signal: checking…", 15, 0xFFCBD5E1);
        page.addView(lteSignal);
        nrSignal = text("NR signal: checking…", 15, 0xFFCBD5E1);
        page.addView(nrSignal);

        status = text("Allow Phone and Location permissions to start monitoring.", 14, 0xFFE2E8F0);
        status.setPadding(0, 16, 0, 10);
        page.addView(status);

        transitionText = text("5G → 4G: 0    •    4G → 5G: 0", 16, 0xFFFFFFFF);
        transitionText.setPadding(0, 12, 0, 6);
        page.addView(transitionText);
        stabilityText = text("Observed 5G time: not started", 14, 0xFF9FB3C8);
        page.addView(stabilityText);

        addSection(page, "STABILITY TEST");
        locationSpinner = new Spinner(this);
        String[] locations = {"Window", "Doorway", "Balcony interior", "Outer balcony edge", "Outdoor", "Other"};
        locationSpinner.setAdapter(new ArrayAdapter<>(this, android.R.layout.simple_spinner_dropdown_item, locations));
        page.addView(locationSpinner);

        durationSpinner = new Spinner(this);
        String[] durations = {"5 minutes", "10 minutes", "15 minutes"};
        durationSpinner.setAdapter(new ArrayAdapter<>(this, android.R.layout.simple_spinner_dropdown_item, durations));
        durationSpinner.setSelection(1);
        page.addView(durationSpinner);

        timerText = text("No stability test running.", 16, 0xFFFFFFFF);
        timerText.setPadding(0, 12, 0, 8);
        page.addView(timerText);

        startButton = button("START STABILITY TEST");
        startButton.setOnClickListener(v -> startTest());
        page.addView(startButton);

        stopButton = button("STOP TEST");
        stopButton.setEnabled(false);
        stopButton.setOnClickListener(v -> finishTest("Stopped by user"));
        page.addView(stopButton);

        Button refresh = button("REFRESH NOW");
        refresh.setOnClickListener(v -> refresh());
        page.addView(refresh);

        Button export = button("EXPORT TEST HISTORY (CSV)");
        export.setOnClickListener(v -> exportCsv());
        page.addView(export);

        Button settings = button("OPEN MOBILE NETWORK SETTINGS");
        settings.setOnClickListener(v -> openNetworkSettings());
        page.addView(settings);

        locationSummary = text("Saved test history stays on this phone. LTE and NR readings are shown separately only when Android exposes them.", 13, 0xFF9FB3C8);
        locationSummary.setPadding(0, 20, 0, 0);
        page.addView(locationSummary);

        setContentView(scroll);
    }

    private void addSection(LinearLayout page, String label) {
        TextView heading = text(label, 18, 0xFF7DD3FC);
        heading.setPadding(0, 24, 0, 8);
        page.addView(heading);
    }

    private TextView text(String value, int size, int color) {
        TextView t = new TextView(this);
        t.setText(value);
        t.setTextSize(size);
        t.setTextColor(color);
        return t;
    }

    private Button button(String label) {
        Button b = new Button(this);
        b.setText(label);
        return b;
    }

    private void requestNeededPermissions() {
        if (checkSelfPermission(Manifest.permission.READ_PHONE_STATE) != PackageManager.PERMISSION_GRANTED
                || checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.READ_PHONE_STATE, Manifest.permission.ACCESS_FINE_LOCATION}, REQ);
        } else {
            startMonitoring();
        }
    }

    private void startMonitoring() {
        try {
            if (Build.VERSION.SDK_INT >= 31 && networkCallback == null) {
                networkCallback = new NetworkCallback();
                telephony.registerTelephonyCallback(getMainExecutor(), networkCallback);
            }
        } catch (Exception ignored) { }
        handler.removeCallbacks(poller);
        handler.post(poller);
        refresh();
    }

    private boolean isFiveG(int type) {
        return type == TelephonyManager.NETWORK_TYPE_NR || nrOverride;
    }

    private String currentNetworkName() {
        int type = telephony.getDataNetworkType();
        if (isFiveG(type)) return nrOverride && type != TelephonyManager.NETWORK_TYPE_NR ? "5G NSA / 5G+" : "5G NR";
        if (type == TelephonyManager.NETWORK_TYPE_LTE) return "4G LTE";
        if (type == TelephonyManager.NETWORK_TYPE_HSPAP || type == TelephonyManager.NETWORK_TYPE_HSPA
                || type == TelephonyManager.NETWORK_TYPE_HSUPA || type == TelephonyManager.NETWORK_TYPE_HSDPA) return "3G HSPA";
        if (type == TelephonyManager.NETWORK_TYPE_EDGE || type == TelephonyManager.NETWORK_TYPE_GPRS) return "2G";
        return "Other / unknown";
    }

    private void refresh() {
        if (telephony == null || checkSelfPermission(Manifest.permission.READ_PHONE_STATE) != PackageManager.PERMISSION_GRANTED) return;
        try {
            int type = telephony.getDataNetworkType();
            boolean fiveG = isFiveG(type);
            String label = currentNetworkName();
            network.setText(label);
            network.setTextColor(fiveG ? 0xFF4ADE80 : 0xFFFFFFFF);
            long now = SystemClock.elapsedRealtime();
            if (lastPollAt > 0L) {
                long delta = Math.max(0L, Math.min(5000L, now - lastPollAt));
                observedMs += delta;
                if (lastFiveG) fiveGMs += delta;
            }
            lastPollAt = now;

            if (lastFiveGKnown && fiveG != lastFiveG) {
                if (lastFiveG) to4gCount++; else to5gCount++;
                if (testRunning) testTransitions++;
            }
            lastFiveG = fiveG;
            lastFiveGKnown = true;
            transitionText.setText("5G → 4G: " + to4gCount + "    •    4G → 5G: " + to5gCount);
            int percent = observedMs > 0 ? (int) Math.round((fiveGMs * 100.0) / observedMs) : 0;
            stabilityText.setText("Observed 5G time: " + (observedMs > 0 ? percent + "%" : "collecting…"));

            status.setText(fiveG
                    ? "Android reports 5G NR or a 5G NSA/advanced display indicator."
                    : "Current data connection: " + label + ". Monitoring continues while this screen is open.");
            showSignalReadings();
            if (testRunning) updateTestClock();
        } catch (SecurityException e) {
            status.setText("Permission missing. Allow Phone and Location permissions.");
        } catch (Exception e) {
            status.setText("Unable to read network status on this phone firmware.");
        }
    }

    private void showSignalReadings() {
        try {
            if (checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) != PackageManager.PERMISSION_GRANTED) {
                genericSignal.setText("Registered cell: Location permission required");
                lteSignal.setText("LTE signal: unavailable");
                nrSignal.setText("NR signal: unavailable");
                return;
            }
            List<CellInfo> cells = telephony.getAllCellInfo();
            int registeredDbm = Integer.MIN_VALUE;
            int lteDbm = Integer.MIN_VALUE;
            int nrDbm = Integer.MIN_VALUE;
            if (cells != null) {
                for (CellInfo cell : cells) {
                    if (!cell.isRegistered()) continue;
                    int dbm = cell.getCellSignalStrength().getDbm();
                    if (dbm > registeredDbm) registeredDbm = dbm;
                    if (cell instanceof CellInfoLte) {
                        if (dbm > lteDbm) lteDbm = dbm;
                    }
                    if (Build.VERSION.SDK_INT >= 29 && cell instanceof CellInfoNr) {
                        if (dbm > nrDbm) nrDbm = dbm;
                    }
                }
            }
            genericSignal.setText(registeredDbm == Integer.MIN_VALUE
                    ? "Registered cell: unavailable" : "Registered cell: " + registeredDbm + " dBm");
            lteSignal.setText(lteDbm == Integer.MIN_VALUE ? "LTE signal: unavailable" : "LTE signal: " + lteDbm + " dBm");
            nrSignal.setText(nrDbm == Integer.MIN_VALUE
                    ? "NR signal: unavailable (not exposed by Android)" : "NR signal: " + nrDbm + " dBm");
        } catch (Exception e) {
            genericSignal.setText("Registered cell: unavailable on this firmware");
            lteSignal.setText("LTE signal: unavailable");
            nrSignal.setText("NR signal: unavailable");
        }
    }

    private void startTest() {
        if (checkSelfPermission(Manifest.permission.READ_PHONE_STATE) != PackageManager.PERMISSION_GRANTED) {
            requestNeededPermissions();
            return;
        }
        testLocation = String.valueOf(locationSpinner.getSelectedItem());
        int selected = durationSpinner.getSelectedItemPosition();
        testDurationMs = (selected == 0 ? 5L : selected == 2 ? 15L : 10L) * 60L * 1000L;
        testStartAt = SystemClock.elapsedRealtime();
        testTransitions = 0;
        testStartNetwork = safeNetworkName();
        testRunning = true;
        startButton.setEnabled(false);
        stopButton.setEnabled(true);
        timerText.setText("Test running at " + testLocation + "…");
        handler.removeCallbacks(testClock);
        handler.post(testClock);
    }

    private String safeNetworkName() {
        try { return currentNetworkName(); } catch (Exception e) { return "Unknown"; }
    }

    private void updateTestClock() {
        if (!testRunning) return;
        long elapsed = SystemClock.elapsedRealtime() - testStartAt;
        long remaining = Math.max(0L, testDurationMs - elapsed);
        long seconds = remaining / 1000L;
        timerText.setText(String.format(Locale.US, "Testing %s  •  %02d:%02d remaining  •  %d switches",
                testLocation, seconds / 60L, seconds % 60L, testTransitions));
        if (remaining == 0L) finishTest("Completed");
    }

    private void finishTest(String outcome) {
        if (!testRunning) return;
        long elapsed = Math.max(0L, SystemClock.elapsedRealtime() - testStartAt);
        testRunning = false;
        handler.removeCallbacks(testClock);
        startButton.setEnabled(true);
        stopButton.setEnabled(false);
        String endNetwork = safeNetworkName();
        int mins = (int) Math.max(1L, Math.round(elapsed / 60000.0));
        String timestamp = new SimpleDateFormat("yyyy-MM-dd HH:mm:ss", Locale.US).format(new Date());
        String row = csv(timestamp) + "," + csv(testLocation) + "," + mins + "," + testTransitions + ","
                + csv(testStartNetwork) + "," + csv(endNetwork) + "," + csv(outcome);
        String history = prefs.getString("history", "");
        prefs.edit().putString("history", history + row + "\n").apply();
        timerText.setText(outcome + " — " + testLocation + " — " + testTransitions + " network transitions.");
        Toast.makeText(this, "Test saved on this phone", Toast.LENGTH_SHORT).show();
    }

    private String csv(String value) {
        return "\"" + value.replace("\"", "\"\"") + "\"";
    }

    private void exportCsv() {
        String history = prefs.getString("history", "");
        if (history.isEmpty()) {
            Toast.makeText(this, "No completed tests to export yet", Toast.LENGTH_SHORT).show();
            return;
        }
        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("text/csv");
        intent.putExtra(Intent.EXTRA_TITLE, "5G-Signal-Guard-report.csv");
        startActivityForResult(intent, CREATE_CSV);
    }

    private void openNetworkSettings() {
        try { startActivity(new Intent(Settings.ACTION_NETWORK_OPERATOR_SETTINGS)); }
        catch (Exception e) {
            try { startActivity(new Intent(Settings.ACTION_WIRELESS_SETTINGS)); }
            catch (Exception ignored) { status.setText("Open Settings > SIM card & mobile network manually."); }
        }
    }

    @Override protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == CREATE_CSV && resultCode == RESULT_OK && data != null && data.getData() != null) {
            Uri uri = data.getData();
            String content = "Timestamp,Location,DurationMinutes,Transitions,StartNetwork,EndNetwork,Outcome\n"
                    + prefs.getString("history", "");
            try (OutputStream out = getContentResolver().openOutputStream(uri)) {
                if (out != null) {
                    out.write(content.getBytes(StandardCharsets.UTF_8));
                    Toast.makeText(this, "CSV report exported", Toast.LENGTH_LONG).show();
                }
            } catch (Exception e) {
                Toast.makeText(this, "Could not export report", Toast.LENGTH_LONG).show();
            }
        }
    }

    @Override public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] results) {
        super.onRequestPermissionsResult(requestCode, permissions, results);
        if (requestCode == REQ) {
            if (checkSelfPermission(Manifest.permission.READ_PHONE_STATE) == PackageManager.PERMISSION_GRANTED) startMonitoring();
            else status.setText("Phone permission is required to read network type.");
        }
    }

    @Override protected void onResume() {
        super.onResume();
        if (telephony != null && checkSelfPermission(Manifest.permission.READ_PHONE_STATE) == PackageManager.PERMISSION_GRANTED) {
            handler.removeCallbacks(poller);
            handler.post(poller);
        }
    }

    @Override protected void onPause() {
        super.onPause();
        handler.removeCallbacks(poller);
        if (testRunning) finishTest("Interrupted: app left foreground");
        // Monitoring and stability tests do not continue invisibly in the background.
    }

    @Override protected void onDestroy() {
        super.onDestroy();
        handler.removeCallbacks(poller);
        handler.removeCallbacks(testClock);
        try {
            if (networkCallback != null && Build.VERSION.SDK_INT >= 31) telephony.unregisterTelephonyCallback(networkCallback);
        } catch (Exception ignored) { }
    }
}
