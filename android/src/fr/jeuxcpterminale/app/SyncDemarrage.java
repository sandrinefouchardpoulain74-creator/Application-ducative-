package fr.jeuxcpterminale.app;

import android.content.Context;
import android.os.Handler;
import android.os.Looper;

import androidx.concurrent.futures.CallbackToFutureAdapter;
import androidx.work.ListenableWorker;

/** Lance la page invisible sur le fil principal ; la termine à la fin de la synchronisation (ou au bout de 3 minutes). */
public final class SyncDemarrage implements CallbackToFutureAdapter.Resolver<ListenableWorker.Result> {
    private final Context c;

    SyncDemarrage(Context c) { this.c = c; }

    @Override
    public Object attachCompleter(CallbackToFutureAdapter.Completer<ListenableWorker.Result> fin) {
        if (SyncWorker.nuit() || Coffre.lire(c, "compte").isEmpty()) { fin.set(ListenableWorker.Result.success()); return "rien"; }
        Handler h = new Handler(Looper.getMainLooper());
        SyncHote hote = new SyncHote(c, fin, h);
        h.post(hote);
        h.postDelayed(new SyncFin(hote), 180000);
        return "synchro École";
    }
}
