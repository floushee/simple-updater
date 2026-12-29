package floushee.apkinstaller

import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.PackageInstaller
import android.content.pm.PackageManager
import android.os.Build
import androidx.core.content.ContextCompat
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest
import kotlin.coroutines.resume
import kotlin.coroutines.resumeWithException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withContext

private const val PROGRESS_EVENT = "onProgress"
private const val TIMEOUT_MS = 30_000
private const val BUFFER_SIZE = 64 * 1024

/** Thin bridge to Android's PackageInstaller. All other logic lives in TypeScript. */
class ApkInstallerModule : Module() {
  private val context: Context
    get() = appContext.reactContext?.applicationContext ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {
    Name("ApkInstaller")
    Events(PROGRESS_EVENT)

    // The installed version like "1.2.3", or null when the app is not installed.
    AsyncFunction("getInstalledVersion") Coroutine { packageName: String ->
      try {
        context.packageManager.getPackageInfo(packageName, 0).versionName
      } catch (_: PackageManager.NameNotFoundException) {
        null
      }
    }

    // Resolves once the app is installed. Android may ask the user to confirm.
    AsyncFunction("install") Coroutine { packageName: String, url: String, sha256: String? ->
      withContext(Dispatchers.IO) { install(packageName, url, sha256) }
    }
  }

  private suspend fun install(packageName: String, url: String, sha256: String?) {
    val installer = context.packageManager.packageInstaller
    // Remove downloads of earlier attempts that never finished.
    installer.mySessions.forEach { runCatching { installer.abandonSession(it.sessionId) } }

    val params = PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL)
    // Android rejects the APK if it contains a different app.
    params.setAppPackageName(packageName)
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
      params.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED)
    }

    val sessionId = installer.createSession(params)
    try {
      installer.openSession(sessionId).use { session ->
        download(session, packageName, url, sha256)
        commit(session, sessionId)
      }
    } catch (e: IOException) {
      runCatching { installer.abandonSession(sessionId) }
      throw CodedException("ERR_DOWNLOAD", e.message, e)
    } catch (e: Exception) {
      runCatching { installer.abandonSession(sessionId) }
      throw e
    }
  }

  /** Streams the APK straight into the install session, so no file is left behind. */
  private fun download(
    session: PackageInstaller.Session,
    packageName: String,
    url: String,
    sha256: String?
  ) {
    val connection = URL(url).openConnection() as HttpURLConnection
    connection.connectTimeout = TIMEOUT_MS
    connection.readTimeout = TIMEOUT_MS
    try {
      if (connection.responseCode != HttpURLConnection.HTTP_OK) {
        throw IOException("HTTP ${connection.responseCode}")
      }
      val total = connection.contentLength.toLong()
      val digest = MessageDigest.getInstance("SHA-256")
      var written = 0L
      var lastPercent = -1

      connection.inputStream.use { input ->
        session.openWrite("base.apk", 0, total).use { output ->
          val buffer = ByteArray(BUFFER_SIZE)
          while (true) {
            val count = input.read(buffer)
            if (count < 0) break
            output.write(buffer, 0, count)
            digest.update(buffer, 0, count)
            written += count
            val percent = if (total > 0) (written * 100 / total).toInt() else 0
            if (percent != lastPercent) {
              lastPercent = percent
              sendEvent(PROGRESS_EVENT, mapOf("packageName" to packageName, "percent" to percent))
            }
          }
          session.fsync(output)
        }
      }

      if (total > 0 && written != total) throw IOException("Download is incomplete")
      val actual = digest.digest().joinToString("") { "%02x".format(it) }
      if (sha256 != null && !sha256.equals(actual, ignoreCase = true)) {
        throw CodedException("ERR_CHECKSUM", "The download does not match its checksum", null)
      }
    } finally {
      connection.disconnect()
    }
  }

  private suspend fun commit(session: PackageInstaller.Session, sessionId: Int) {
    val context = context
    val action = "${context.packageName}.INSTALL_STATUS.$sessionId"

    suspendCancellableCoroutine<Unit> { continuation ->
      val receiver = object : BroadcastReceiver() {
        override fun onReceive(receiverContext: Context, intent: Intent) {
          val status = intent.getIntExtra(
            PackageInstaller.EXTRA_STATUS,
            PackageInstaller.STATUS_FAILURE
          )
          if (status == PackageInstaller.STATUS_PENDING_USER_ACTION) {
            showConfirmation(intent)
            return
          }
          context.unregisterReceiver(this)
          if (!continuation.isActive) return
          if (status == PackageInstaller.STATUS_SUCCESS) {
            continuation.resume(Unit)
          } else {
            val message = intent.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE)
            continuation.resumeWithException(CodedException(errorCode(status), message, null))
          }
        }
      }
      ContextCompat.registerReceiver(
        context,
        receiver,
        IntentFilter(action),
        ContextCompat.RECEIVER_NOT_EXPORTED
      )

      // Mutable, because Android adds the result to the intent.
      val mutable = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) PendingIntent.FLAG_MUTABLE else 0
      val statusIntent = PendingIntent.getBroadcast(
        context,
        sessionId,
        Intent(action).setPackage(context.packageName),
        PendingIntent.FLAG_UPDATE_CURRENT or mutable
      )
      session.commit(statusIntent.intentSender)
    }
  }

  /** Android's own dialog. It also leads to the "install unknown apps" setting if needed. */
  private fun showConfirmation(intent: Intent) {
    @Suppress("DEPRECATION")
    val confirmation = intent.getParcelableExtra<Intent>(Intent.EXTRA_INTENT) ?: return
    confirmation.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    context.startActivity(confirmation)
  }

  private fun errorCode(status: Int): String = when (status) {
    PackageInstaller.STATUS_FAILURE_ABORTED -> "ERR_CANCELLED"
    PackageInstaller.STATUS_FAILURE_CONFLICT -> "ERR_CONFLICT"
    PackageInstaller.STATUS_FAILURE_STORAGE -> "ERR_STORAGE"
    else -> "ERR_INSTALL"
  }
}
