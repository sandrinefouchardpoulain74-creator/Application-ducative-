package fr.jeuxcpterminale.app;

import com.google.android.gms.tasks.OnFailureListener;
import com.google.android.gms.tasks.OnSuccessListener;
import com.google.mlkit.vision.text.Text;

/** Résultat de la lecture ML Kit, renvoyé à la page. */
public final class OcrResult implements OnSuccessListener<Text>, OnFailureListener {
    private final MainActivity a;
    private final String id;

    public OcrResult(MainActivity activity, String id) { a = activity; this.id = id; }

    @Override public void onSuccess(Text t) { a.ocrFini(id, t.getText(), null); }

    @Override public void onFailure(Exception e) { a.ocrFini(id, "", "lecture impossible"); }
}
