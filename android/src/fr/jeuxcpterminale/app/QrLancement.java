package fr.jeuxcpterminale.app;

import com.google.android.gms.tasks.OnCanceledListener;
import com.google.android.gms.tasks.OnFailureListener;
import com.google.android.gms.tasks.OnSuccessListener;
import com.google.mlkit.vision.barcode.common.Barcode;
import com.google.mlkit.vision.codescanner.GmsBarcodeScannerOptions;
import com.google.mlkit.vision.codescanner.GmsBarcodeScanning;

/** Lance le scan (fil de l'interface) et renvoie le texte du QR code à la page. */
public final class QrLancement implements Runnable, OnSuccessListener<Barcode>, OnFailureListener, OnCanceledListener {
    private final MainActivity a;
    private final String id;

    QrLancement(MainActivity a, String id) { this.a = a; this.id = id; }

    @Override public void run() {
        try {
            GmsBarcodeScannerOptions o = new GmsBarcodeScannerOptions.Builder().setBarcodeFormats(Barcode.FORMAT_QR_CODE).build();
            GmsBarcodeScanning.getClient(a, o).startScan().addOnSuccessListener(this).addOnFailureListener(this).addOnCanceledListener(this);
        } catch (Throwable t) { a.qrFini(id, null, "scanner indisponible"); }
    }

    @Override public void onSuccess(Barcode b) { a.qrFini(id, b.getRawValue(), null); }
    @Override public void onFailure(Exception e) { a.qrFini(id, null, "scanner indisponible"); }
    @Override public void onCanceled() { a.qrFini(id, null, "annulé"); }
}
