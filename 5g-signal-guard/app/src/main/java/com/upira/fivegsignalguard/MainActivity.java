package com.upira.fivegsignalguard;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Bundle;
import android.os.Handler;
import android.provider.Settings;
import android.telephony.CellInfo;
import android.telephony.TelephonyCallback;
import android.telephony.TelephonyDisplayInfo;
import android.telephony.TelephonyManager;
import android.view.Gravity;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import java.util.List;
import java.util.Locale;

public class MainActivity extends Activity {
    private static final int REQ = 51;
    private TelephonyManager telephony;
    private TextView network, strength, advice, status;
    private boolean nrOverride = false;
    private NetworkCallback networkCallback;
    private final Handler handler = new Handler();
    private final Runnable refresher = new Runnable() {
        @Override public void run() { refresh(); handler.postDelayed(this, 5000); }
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
        buildUi();
        requestNeededPermissions();
    }

    private void requestNeededPermissions() {
        if (checkSelfPermission(Manifest.permission.READ_PHONE_STATE) != PackageManager.PERMISSION_GRANTED ||
            checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.READ_PHONE_STATE, Manifest.permission.ACCESS_FINE_LOCATION}, REQ);
        } else startMonitoring();
    }

    private void buildUi() {
        ScrollView scroll = new ScrollView(this);
        LinearLayout page = new LinearLayout(this);
        page.setOrientation(LinearLayout.VERTICAL);
        page.setPadding(36, 48, 36, 36);
        page.setBackgroundColor(0xFF101827);
        scroll.addView(page);

        TextView title = text("5G SIGNAL GUARD", 25, 0xFFFFFFFF);
        title.setGravity(Gravity.CENTER); page.addView(title);
        TextView subtitle = text("Vivo Y58 5G  •  Jio SIM", 14, 0xFF9FB3C8);
        subtitle.setGravity(Gravity.CENTER); page.addView(subtitle);

        network = text("Checking network…", 27, 0xFFFFFFFF);
        network.setGravity(Gravity.CENTER); network.setPadding(0, 44, 0, 12); page.addView(network);
        strength = text("Signal: waiting for permission", 19, 0xFF7DD3FC);
        strength.setGravity(Gravity.CENTER); page.addView(strength);
        status = text("Allow Phone and Location permissions to start monitoring.", 14, 0xFFE2E8F0);
        status.setPadding(0, 28, 0, 10); page.addView(status);
        advice = text("This app monitors network status. Android/Vivo controls the actual preferred network mode.", 15, 0xFFFFFFFF);
        advice.setPadding(0, 14, 0, 24); page.addView(advice);

        Button refresh = button("REFRESH NOW");
        refresh.setOnClickListener(v -> refresh()); page.addView(refresh);
        Button settings = button("OPEN MOBILE NETWORK SETTINGS");
        settings.setOnClickListener(v -> {
            try { startActivity(new Intent(Settings.ACTION_NETWORK_OPERATOR_SETTINGS)); }
            catch (Exception e) {
                try { startActivity(new Intent(Settings.ACTION_WIRELESS_SETTINGS)); }
                catch (Exception ignored) { status.setText("Open Settings > SIM card & mobile network manually."); }
            }
        });
        page.addView(settings);

        TextView note = text("Indoor test: compare readings near a window, in the centre of your home and outdoors. A less-negative dBm value generally means a stronger signal. 5G may fall back to 4G when indoor coverage is weak.", 13, 0xFF9FB3C8);
        note.setPadding(0, 28, 0, 0); page.addView(note);
        setContentView(scroll);
    }

    private TextView text(String value, int size, int color) {
        TextView t = new TextView(this); t.setText(value); t.setTextSize(size); t.setTextColor(color); return t;
    }
    private Button button(String label) { Button b = new Button(this); b.setText(label); return b; }

    private void startMonitoring() {
        try {
            if (android.os.Build.VERSION.SDK_INT >= 31) {
                networkCallback = new NetworkCallback();
                telephony.registerTelephonyCallback(getMainExecutor(), networkCallback);
            }
        } catch (Exception ignored) { }
        handler.removeCallbacks(refresher);
        handler.post(refresher);
        refresh();
    }

    private void refresh() {
        if (telephony == null || checkSelfPermission(Manifest.permission.READ_PHONE_STATE) != PackageManager.PERMISSION_GRANTED) return;
        try {
            int type = telephony.getDataNetworkType();
            boolean fiveG = type == TelephonyManager.NETWORK_TYPE_NR || nrOverride;
            network.setText(fiveG ? "5G DETECTED" : type == TelephonyManager.NETWORK_TYPE_LTE ? "4G LTE" : networkName(type));
            if (fiveG) {
                status.setText("Android reports 5G NR or a 5G NSA/advanced display indicator.");
                advice.setText("5G is available now. If it drops indoors, compare signal readings near windows and other rooms.");
            } else if (type == TelephonyManager.NETWORK_TYPE_LTE) {
                status.setText("4G LTE data connection detected. 5G may return when Jio coverage is suitable.");
                advice.setText("Open mobile network settings. If available, choose 5G/4G/3G/2G Auto or the closest 5G-preferred option.");
            } else {
                status.setText("Waiting for a supported mobile network. Current type: " + networkName(type));
            }
            showSignal();
        } catch (SecurityException e) {
            status.setText("Permission missing. Allow Phone and Location permissions.");
        } catch (Exception e) {
            status.setText("Unable to read network status on this firmware.");
        }
    }

    private void showSignal() {
        try {
            if (checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED) {
                List<CellInfo> cells = telephony.getAllCellInfo();
                if (cells != null && !cells.isEmpty()) {
                    int best = -999;
                    for (CellInfo cell : cells) if (cell.isRegistered()) {
                        int dbm = cell.getCellSignalStrength().getDbm();
                        if (dbm > best) best = dbm;
                    }
                    if (best > -999) {
                        strength.setText(String.format(Locale.US, "Registered cell signal: %d dBm", best));
                        return;
                    }
                }
            }
            strength.setText("Signal reading unavailable (check Location permission and device support)");
        } catch (Exception e) { strength.setText("Signal reading unavailable on this firmware"); }
    }

    private String networkName(int type) {
        switch (type) {
            case TelephonyManager.NETWORK_TYPE_NR: return "5G NR";
            case TelephonyManager.NETWORK_TYPE_LTE: return "4G LTE";
            case TelephonyManager.NETWORK_TYPE_HSPAP:
            case TelephonyManager.NETWORK_TYPE_HSPA:
            case TelephonyManager.NETWORK_TYPE_HSUPA:
            case TelephonyManager.NETWORK_TYPE_HSDPA: return "3G HSPA";
            case TelephonyManager.NETWORK_TYPE_EDGE: return "2G EDGE";
            case TelephonyManager.NETWORK_TYPE_GPRS: return "2G GPRS";
            default: return "Other / unknown network";
        }
    }

    @Override public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] results) {
        super.onRequestPermissionsResult(requestCode, permissions, results);
        if (requestCode == REQ) {
            if (checkSelfPermission(Manifest.permission.READ_PHONE_STATE) == PackageManager.PERMISSION_GRANTED) startMonitoring();
            else status.setText("Phone permission is required to read network type.");
        }
    }

    @Override protected void onResume() { super.onResume(); if (telephony != null && checkSelfPermission(Manifest.permission.READ_PHONE_STATE) == PackageManager.PERMISSION_GRANTED) handler.post(refresher); }
    @Override protected void onPause() { super.onPause(); handler.removeCallbacks(refresher); }
    @Override protected void onDestroy() {
        super.onDestroy(); handler.removeCallbacks(refresher);
        try { if (networkCallback != null) telephony.unregisterTelephonyCallback(networkCallback); } catch (Exception ignored) { }
    }
}
