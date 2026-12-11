package io.github.toxageek.lampavoice;

import android.accessibilityservice.AccessibilityService;
import android.content.ActivityNotFoundException;
import android.content.BroadcastReceiver;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.provider.Settings;
import android.view.KeyEvent;
import android.view.accessibility.AccessibilityEvent;
import android.widget.Toast;

import java.util.List;

/**
 * Перехват кнопок пульта:
 * - Микрофон — для прошивок, где её обрабатывает не роль ассистента, а сам Google
 *   (лаунчер / katniss). Пример: Xiaomi Google TV отдаёт микрофон как keyCode 186 со scanCode 217.
 * - Prime Video (KEYCODE_BUTTON_7 / 194 на пультах Xiaomi Google TV) — открывает Lampa.
 * - Возврат со стандартного Google TV Home на сторонний лаунчер (например AT4K) после выхода из сна,
 *   не затрагивая панель настроек (DashboardActivity), и пересоздание окна лаунчера после SCREEN_ON,
 *   чтобы аппаратный видеооверлей MediaTek/MStar не оставался чёрным после STR-сна.
 * Включается в «Специальных возможностях» или через adb (см. README).
 *
 * Ещё служба помнит приложение на экране (только пакет, не содержимое): из YouTube или Twitch
 * фраза уходит сразу в их поиск, а не в Lampa.
 */
public final class KeyService extends AccessibilityService {

    /** Linux KEY_SEARCH: так приходит кнопка микрофона с BLE-пультов, как бы её ни перекодировала прошивка. */
    private static final int SCAN_SEARCH = 217;

    /** Кнопка Prime Video на пультах Xiaomi Google TV (GlobalKeyReceiver: 194 -> startPrimeVideo). */
    private static final int KEYCODE_PRIME_VIDEO = KeyEvent.KEYCODE_BUTTON_7;

    /** Главный экран стандартного Google TV — перенаправляем на сторонний лаунчер (Dashboard не трогаем). */
    private static final String STOCK_HOME_PKG = "com.google.android.apps.tv.launcherx";
    private static final String STOCK_HOME_CLS = "com.google.android.apps.tv.launcherx.home.HomeActivity";
    private static final String STOCK_DASHBOARD_CLS = "com.google.android.apps.tv.launcherx.dashboard.DashboardActivity";
    private static final long HOME_REDIRECT_DEBOUNCE_MS = 400L;
    /** Пауза после SCREEN_ON: ждём, пока MI_DISP и DispatchActivity закончат пробуждение. */
    private static final long WAKE_REFRESH_DELAY_MS = 1200L;

    private final Handler handler = new Handler(Looper.getMainLooper());
    private boolean screenReceiverRegistered;

    /** Пакет и класс активити на переднем плане; {@code null} — ещё не знаем. */
    private String foreground;
    private String foregroundClass;
    private long lastHomeRedirectMs;

    private final Runnable refreshLauncherOnWake = new Runnable() {
        @Override
        public void run() {
            ComponentName home = findCustomLauncher();
            if (home == null) return;
            // Пересоздаём только если на экране сторонний лаунчер или незавершённый wake-экран launcherx
            // (не Lampa/YouTube и не панель настроек DashboardActivity).
            boolean isCustomHome = home.getPackageName().equals(foreground);
            boolean isStockWake = STOCK_HOME_PKG.equals(foreground) && !STOCK_DASHBOARD_CLS.equals(foregroundClass);
            if (!isCustomHome && !isStockWake) return;
            launchLauncher(home, true);
        }
    };

    private final BroadcastReceiver screenReceiver = new BroadcastReceiver() {
        @Override
        public void onReceive(Context context, Intent intent) {
            if (intent == null || !Intent.ACTION_SCREEN_ON.equals(intent.getAction())) return;
            handler.removeCallbacks(refreshLauncherOnWake);
            handler.postDelayed(refreshLauncherOnWake, WAKE_REFRESH_DELAY_MS);
        }
    };

    @Override
    protected void onServiceConnected() {
        super.onServiceConnected();
        if (!screenReceiverRegistered) {
            IntentFilter filter = new IntentFilter(Intent.ACTION_SCREEN_ON);
            if (Build.VERSION.SDK_INT >= 33) {
                registerReceiver(screenReceiver, filter, Context.RECEIVER_NOT_EXPORTED);
            } else {
                registerReceiver(screenReceiver, filter);
            }
            screenReceiverRegistered = true;
        }
    }

    @Override
    public void onDestroy() {
        handler.removeCallbacks(refreshLauncherOnWake);
        if (screenReceiverRegistered) {
            try {
                unregisterReceiver(screenReceiver);
            } catch (IllegalArgumentException ignored) {
            }
            screenReceiverRegistered = false;
        }
        super.onDestroy();
    }

    @Override
    public void onAccessibilityEvent(AccessibilityEvent event) {
        if (event.getEventType() != AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED) return;
        CharSequence pkg = event.getPackageName();
        CharSequence cls = event.getClassName();
        if (pkg == null || cls == null || pkg.toString().equals(getPackageName())) return;
        String pkgName = pkg.toString();
        String clsName = cls.toString();
        if (STOCK_HOME_PKG.equals(pkgName) && STOCK_HOME_CLS.equals(clsName)) {
            if (redirectToCustomLauncher()) return;
        }
        // Только активити: клавиатура, тосты и диалоги поверх приложения его не подменяют.
        try {
            getPackageManager().getActivityInfo(new ComponentName(pkgName, clsName), 0);
            foreground = pkgName;
            foregroundClass = clsName;
        } catch (PackageManager.NameNotFoundException ignored) {
        }
    }

    private boolean redirectToCustomLauncher() {
        long now = SystemClock.uptimeMillis();
        if (now - lastHomeRedirectMs < HOME_REDIRECT_DEBOUNCE_MS) return true;

        ComponentName home = findCustomLauncher();
        if (home == null) return false;

        lastHomeRedirectMs = now;
        return launchLauncher(home, false);
    }

    private ComponentName findCustomLauncher() {
        Intent query = new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME);
        List<ResolveInfo> homes = getPackageManager().queryIntentActivities(query, 0);
        for (ResolveInfo info : homes) {
            if (info.activityInfo == null) continue;
            String p = info.activityInfo.packageName;
            if (p.equals(STOCK_HOME_PKG)
                    || p.equals("com.google.android.tvlauncher")
                    || p.equals("com.google.android.leanbacklauncher")
                    || p.equals("com.android.tv.settings")
                    || p.equals(getPackageName())) {
                continue;
            }
            return new ComponentName(p, info.activityInfo.name);
        }
        return null;
    }

    private boolean launchLauncher(ComponentName home, boolean recreateTask) {
        Intent launch = new Intent(Intent.ACTION_MAIN)
                .addCategory(Intent.CATEGORY_HOME)
                .setComponent(home);
        if (recreateTask) {
            launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK
                    | Intent.FLAG_ACTIVITY_CLEAR_TASK
                    | Intent.FLAG_ACTIVITY_NO_ANIMATION);
        } else {
            launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK
                    | Intent.FLAG_ACTIVITY_SINGLE_TOP
                    | Intent.FLAG_ACTIVITY_CLEAR_TOP
                    | Intent.FLAG_ACTIVITY_REORDER_TO_FRONT
                    | Intent.FLAG_ACTIVITY_NO_ANIMATION);
        }
        try {
            startActivity(launch);
            foreground = home.getPackageName();
            foregroundClass = home.getClassName();
            return true;
        } catch (ActivityNotFoundException | SecurityException ignored) {
            return false;
        }
    }

    @Override
    protected boolean onKeyEvent(KeyEvent event) {
        if (isVoiceKey(event)) {
            if (event.getAction() == KeyEvent.ACTION_DOWN && event.getRepeatCount() == 0) {
                startActivity(new Intent(this, VoiceActivity.class)
                        .putExtra(VoiceActivity.EXTRA_SOURCE, foreground)
                        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
            }
            // Съедаем и DOWN, и UP: иначе система получит половину нажатия.
            return true;
        }
        if (event.getKeyCode() == KEYCODE_PRIME_VIDEO && Prefs.of(this).primeToLampa()) {
            if (event.getAction() == KeyEvent.ACTION_DOWN && event.getRepeatCount() == 0) {
                openLampa();
            }
            return true;
        }
        return false;
    }

    private void openLampa() {
        String pkg = Targets.lampaPackage(this);
        if (pkg == null) {
            Toast.makeText(getApplicationContext(), R.string.err_no_lampa, Toast.LENGTH_LONG).show();
            return;
        }
        if (!Targets.openLampa(this, pkg)) {
            Toast.makeText(getApplicationContext(), getString(R.string.err_open_failed, pkg), Toast.LENGTH_LONG).show();
        }
    }

    private static boolean isVoiceKey(KeyEvent event) {
        switch (event.getKeyCode()) {
            case KeyEvent.KEYCODE_ASSIST:
            case KeyEvent.KEYCODE_VOICE_ASSIST:
            case KeyEvent.KEYCODE_SEARCH:
                return true;
            default:
                // Не по keyCode 186: на других пультах это синяя кнопка.
                return event.getScanCode() == SCAN_SEARCH;
        }
    }

    /** Включена ли служба в системных настройках. */
    static boolean isEnabled(Context context) {
        String enabled = Settings.Secure.getString(context.getContentResolver(),
                Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES);
        return enabled != null && enabled.contains(context.getPackageName() + "/");
    }

    @Override
    public void onInterrupt() {
    }
}
