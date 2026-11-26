package fr.jeuxcpterminale.app;

import android.content.Context;

import androidx.annotation.NonNull;
import androidx.concurrent.futures.CallbackToFutureAdapter;
import androidx.work.Constraints;
import androidx.work.ExistingPeriodicWorkPolicy;
import androidx.work.ListenableWorker;
import androidx.work.NetworkType;
import androidx.work.PeriodicWorkRequest;
import androidx.work.WorkManager;
import androidx.work.WorkerParameters;

import com.google.common.util.concurrent.ListenableFuture;

import java.util.Calendar;
import java.util.concurrent.TimeUnit;

/**
 * Synchronisation Pronote en arrière-plan (WorkManager) : environ toutes les 90 minutes, seulement avec une connexion,
 * jamais entre 22 h et 6 h. Elle ouvre la page de l'appli dans une WebView invisible (index.html#sync) : c'est le même
 * code que l'onglet École (Pawnote-LTS) qui met à jour les données, envoie les alertes et recalcule les rappels.
 */
public final class SyncWorker extends ListenableWorker {
    static final String NOM = "ecole-synchro";

    public SyncWorker(@NonNull Context c, @NonNull WorkerParameters p) { super(c, p); }

    static void programmer(Context c, boolean active) {
        WorkManager wm = WorkManager.getInstance(c);
        if (!active) { wm.cancelUniqueWork(NOM); return; }
        PeriodicWorkRequest r = new PeriodicWorkRequest.Builder(SyncWorker.class, 90, TimeUnit.MINUTES, 30, TimeUnit.MINUTES)
            .setConstraints(new Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).setRequiresBatteryNotLow(true).build()).build();
        wm.enqueueUniquePeriodicWork(NOM, ExistingPeriodicWorkPolicy.KEEP, r);
    }

    @NonNull @Override
    public ListenableFuture<Result> startWork() {
        return CallbackToFutureAdapter.getFuture(new SyncDemarrage(getApplicationContext()));
    }

    static boolean nuit() { int h = Calendar.getInstance().get(Calendar.HOUR_OF_DAY); return h >= 22 || h < 6; }
}
