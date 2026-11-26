package fr.jeuxcpterminale.app;

import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Matrix;
import android.os.Build;
import android.util.Base64;
import android.webkit.JavascriptInterface;

import com.google.mlkit.vision.common.InputImage;
import com.google.mlkit.vision.text.TextRecognition;
import com.google.mlkit.vision.text.TextRecognizer;
import com.google.mlkit.vision.text.latin.TextRecognizerOptions;

import java.io.ByteArrayInputStream;

/**
 * Objet « AndroidOcr » : lit le texte d'une image sur le téléphone avec ML Kit (modèle intégré à l'APK,
 * aucune connexion, aucune image envoyée). Construit seulement par Gradle (dépendance ML Kit).
 */
public final class OcrBridge {
    private final MainActivity a;
    private TextRecognizer rec;

    public OcrBridge(MainActivity activity) { a = activity; }

    @JavascriptInterface
    public void lire(String id, String base64) {
        try {
            byte[] b = Base64.decode(base64, Base64.DEFAULT);
            BitmapFactory.Options o = new BitmapFactory.Options();
            o.inJustDecodeBounds = true;
            BitmapFactory.decodeByteArray(b, 0, b.length, o);
            int s = 1;
            while (Math.max(o.outWidth, o.outHeight) / s > 2400) s *= 2;   // limite la mémoire
            o = new BitmapFactory.Options();
            o.inSampleSize = s;
            Bitmap bmp = BitmapFactory.decodeByteArray(b, 0, b.length, o);
            if (bmp == null) { a.ocrFini(id, "", "image illisible"); return; }
            int rot = rotation(b);
            if (rot != 0) {
                Matrix m = new Matrix();
                m.postRotate(rot);
                bmp = Bitmap.createBitmap(bmp, 0, 0, bmp.getWidth(), bmp.getHeight(), m, true);
            }
            if (rec == null) rec = TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS);
            OcrResult r = new OcrResult(a, id);
            rec.process(InputImage.fromBitmap(bmp, 0)).addOnSuccessListener(r).addOnFailureListener(r);
        } catch (Throwable t) {
            a.ocrFini(id, "", "erreur de lecture");
        }
    }

    /** Orientation EXIF d'une photo (Android 7+), sinon 0. */
    private static int rotation(byte[] b) {
        if (Build.VERSION.SDK_INT < 24) return 0;
        try {
            android.media.ExifInterface e = new android.media.ExifInterface(new ByteArrayInputStream(b));
            int v = e.getAttributeInt(android.media.ExifInterface.TAG_ORIENTATION, android.media.ExifInterface.ORIENTATION_NORMAL);
            return v == android.media.ExifInterface.ORIENTATION_ROTATE_90 ? 90 : v == android.media.ExifInterface.ORIENTATION_ROTATE_180 ? 180
                : v == android.media.ExifInterface.ORIENTATION_ROTATE_270 ? 270 : 0;
        } catch (Exception x) { return 0; }
    }
}
