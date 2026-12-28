package io.github.jonasoliveirabarbosa.fybro.reminders

import android.app.AlarmManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.SharedPreferences
import android.net.Uri
import android.os.Build
import android.os.PowerManager
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import org.json.JSONArray
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Locale

/**
 * The daily Reminder (see docs/mvp-decisions.md, "Reminders").
 *
 * One alarm is pending at a time. Each day's cycle starts at the Reminder time; every time it
 * fires it posts the notification and plans the next repeat 10 minutes later. Repeats stop at
 * start + 60 min (start + 90 min once snoozed), when "Not today" is pressed, or when today's
 * Check-in is saved (markDone). Then the next day's start is scheduled, so Reminders continue
 * without the app being opened, for up to 14 days (the day it was last opened counts as the first).
 * After that they pause until the app is opened again (onAppOpened).
 * Only inexact alarms are used: no exact-alarm permission.
 */
object ReminderEngine {
  const val ACTION_FIRE = "io.github.jonasoliveirabarbosa.fybro.reminders.FIRE"
  const val ACTION_SNOOZE = "io.github.jonasoliveirabarbosa.fybro.reminders.SNOOZE"
  const val ACTION_NOT_TODAY = "io.github.jonasoliveirabarbosa.fybro.reminders.NOT_TODAY"
  const val EXTRA_DAY = "day"

  private const val PREFS = "fybro_reminders"
  private const val CHANNEL_ID = "reminders"
  private const val NOTIFICATION_ID = 1001
  private const val MINUTE = 60_000L
  private const val REPEAT_MS = 10 * MINUTE
  private const val SNOOZE_MS = 30 * MINUTE
  private const val WINDOW_MS = 60 * MINUTE
  private const val SNOOZED_WINDOW_MS = 90 * MINUTE
  private const val MAX_DAYS_UNOPENED = 14
  private const val MAX_LOG = 300

  // ---- Public operations (called from the JS module and from receivers) ----

  @Synchronized
  fun configure(ctx: Context, enabled: Boolean, hour: Int, minute: Int, whileIdle: Boolean) {
    prefs(ctx).edit()
      .putBoolean("enabled", enabled)
      .putInt("hour", hour)
      .putInt("minute", minute)
      .putBoolean("whileIdle", whileIdle)
      .remove("overrideDay")
      .remove("pendingDay")
      .apply()
    log(ctx, "configure", null, "enabled=$enabled time=%02d:%02d whileIdle=$whileIdle".format(hour, minute))
    reschedule(ctx)
  }

  /** The app came to the foreground: restarts the 14-day limit and resumes paused Reminders. */
  @Synchronized
  fun onAppOpened(ctx: Context) {
    prefs(ctx).edit().putLong("lastOpenedAt", System.currentTimeMillis()).apply()
    // Re-arming an overdue alarm would only delay it further.
    if (!isOverdueAlarmStillSet(ctx)) reschedule(ctx)
  }

  @Synchronized
  fun setTexts(ctx: Context, texts: Map<String, String>) {
    val edit = prefs(ctx).edit()
    for (key in listOf("title", "body", "checkIn", "snooze", "notToday", "channel")) {
      texts[key]?.let { edit.putString("text_$key", it) }
    }
    edit.apply()
  }

  /** A Check-in was saved for [day] (YYYY-MM-DD). Stops that day's Reminders. */
  @Synchronized
  fun markDone(ctx: Context, day: String) {
    val p = prefs(ctx)
    if (day != dayKey(System.currentTimeMillis()) && day != p.getString("pendingDay", null)) return
    closeDay(ctx, day, "done")
  }

  /** Test helper: start today's cycle [delaySeconds] from now, ignoring the Reminder time. */
  @Synchronized
  fun startTest(ctx: Context, delaySeconds: Int) {
    val now = System.currentTimeMillis()
    val today = dayKey(now)
    val start = now + delaySeconds * 1000L
    val p = prefs(ctx)
    val edit = p.edit()
      .putBoolean("enabled", true)
      .putString("overrideDay", today)
      .putLong("overrideStart", start)
      .putString("pendingDay", today)
      .putLong("pendingAt", start)
      .remove("snoozedDay")
    if (p.getString("closedDay", null) == today) edit.remove("closedDay")
    edit.apply()
    log(ctx, "test", today, "cycle starts in ${delaySeconds}s")
    reschedule(ctx)
  }

  @Synchronized
  fun onAlarm(ctx: Context) {
    val p = prefs(ctx)
    val day = p.getString("pendingDay", null)
    if (day == null || !p.getBoolean("enabled", false) || p.getString("closedDay", null) == day) {
      reschedule(ctx)
      return
    }
    val now = System.currentTimeMillis()
    val planned = p.getLong("pendingAt", now)
    if (now > lateLimit(ctx, day)) {
      closeDay(ctx, day, "too late to fire")
      return
    }
    log(ctx, "fired", day, "late=${(now - planned) / 1000}s", planned)
    postNotification(ctx, day)

    val next = now + REPEAT_MS
    if (next <= deadline(ctx, day)) {
      p.edit().putLong("pendingAt", next).apply()
      reschedule(ctx)
    } else {
      closeDay(ctx, day, "window ended")
    }
  }

  @Synchronized
  fun onSnooze(ctx: Context, day: String) {
    val p = prefs(ctx)
    cancelNotification(ctx)
    if (p.getString("closedDay", null) == day) return
    p.edit().putString("snoozedDay", day).apply()
    val next = System.currentTimeMillis() + SNOOZE_MS
    if (next <= deadline(ctx, day)) {
      p.edit().putString("pendingDay", day).putLong("pendingAt", next).apply()
      log(ctx, "snooze", day, null, next)
      reschedule(ctx)
    } else {
      closeDay(ctx, day, "snooze past deadline")
    }
  }

  @Synchronized
  fun onNotToday(ctx: Context, day: String) = closeDay(ctx, day, "not today")

  /** Re-arms the single pending alarm from the saved state. Safe to call any time. */
  @Synchronized
  fun reschedule(ctx: Context) {
    val p = prefs(ctx)
    val alarm = alarmIntent(ctx)
    val am = ctx.getSystemService(Context.ALARM_SERVICE) as AlarmManager
    am.cancel(alarm)
    if (!p.getBoolean("enabled", false)) {
      p.edit().remove("pendingDay").apply()
      return
    }
    val now = System.currentTimeMillis()
    val closed = p.getString("closedDay", null)

    // Resume a cycle that is in progress (also after a reboot).
    val pendingDay = p.getString("pendingDay", null)
    if (pendingDay != null && pendingDay != closed) {
      val at = p.getLong("pendingAt", 0)
      val fireAt = if (at > now) at else now + 30_000L
      if (at <= deadline(ctx, pendingDay) && fireAt <= lateLimit(ctx, pendingDay)) {
        arm(ctx, am, alarm, fireAt, pendingDay)
        return
      }
    }

    // Otherwise the next day whose start is still ahead, unless the app has gone unopened too long.
    val pauseDay = pauseDay(ctx)
    for (offset in 0..2) {
      val day = dayKey(now + offset * 24 * 60 * MINUTE)
      if (day == closed) continue
      val start = startOf(ctx, day)
      if (start >= now) {
        if (day >= pauseDay) {
          p.edit().remove("pendingDay").apply()
          log(ctx, "paused", day, "app not opened for $MAX_DAYS_UNOPENED days")
          return
        }
        p.edit().putString("pendingDay", day).putLong("pendingAt", start).apply()
        arm(ctx, am, alarm, start, day)
        return
      }
    }
  }

  @Synchronized
  fun state(ctx: Context): Map<String, Any?> {
    val p = prefs(ctx)
    val power = ctx.getSystemService(Context.POWER_SERVICE) as PowerManager
    return mapOf(
      "enabled" to p.getBoolean("enabled", false),
      "hour" to p.getInt("hour", 20),
      "minute" to p.getInt("minute", 0),
      "whileIdle" to p.getBoolean("whileIdle", false),
      "pendingDay" to p.getString("pendingDay", null),
      "pendingAt" to if (p.contains("pendingDay")) p.getLong("pendingAt", 0).toDouble() else null,
      "closedDay" to p.getString("closedDay", null),
      "snoozedDay" to p.getString("snoozedDay", null),
      "pauseDay" to pauseDay(ctx),
      "notificationsEnabled" to NotificationManagerCompat.from(ctx).areNotificationsEnabled(),
      "ignoringBatteryOptimizations" to power.isIgnoringBatteryOptimizations(ctx.packageName),
      "log" to p.getString("log", "[]"),
    )
  }

  @Synchronized
  fun clearLog(ctx: Context) = prefs(ctx).edit().putString("log", "[]").apply()

  // ---- Internals ----

  private fun closeDay(ctx: Context, day: String, reason: String) {
    val p = prefs(ctx)
    val edit = p.edit().putString("closedDay", day)
    if (p.getString("pendingDay", null) == day) edit.remove("pendingDay")
    edit.apply()
    cancelNotification(ctx)
    log(ctx, "closed", day, reason)
    reschedule(ctx)
  }

  private fun arm(ctx: Context, am: AlarmManager, alarm: PendingIntent, at: Long, day: String) {
    if (prefs(ctx).getBoolean("whileIdle", false)) {
      am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, alarm)
    } else {
      am.set(AlarmManager.RTC_WAKEUP, at, alarm)
    }
    log(ctx, "armed", day, null, at)
  }

  private fun startOf(ctx: Context, day: String): Long {
    val p = prefs(ctx)
    if (p.getString("overrideDay", null) == day) return p.getLong("overrideStart", 0)
    val cal = Calendar.getInstance()
    cal.time = dayFormat().parse(day)!!
    cal.set(Calendar.HOUR_OF_DAY, p.getInt("hour", 20))
    cal.set(Calendar.MINUTE, p.getInt("minute", 0))
    cal.set(Calendar.SECOND, 0)
    cal.set(Calendar.MILLISECOND, 0)
    return cal.timeInMillis
  }

  /** First day without Reminders if the app is not opened again. YYYY-MM-DD, so it sorts as text. */
  private fun pauseDay(ctx: Context): String {
    val p = prefs(ctx)
    val now = System.currentTimeMillis()
    // Missing, or in the future because the phone's clock was wrong: count from now.
    if (p.getLong("lastOpenedAt", Long.MAX_VALUE) > now) {
      p.edit().putLong("lastOpenedAt", now).apply()
    }
    val cal = Calendar.getInstance()
    cal.timeInMillis = p.getLong("lastOpenedAt", 0)
    cal.add(Calendar.DAY_OF_YEAR, MAX_DAYS_UNOPENED)
    return dayKey(cal.timeInMillis)
  }

  private fun deadline(ctx: Context, day: String): Long {
    val snoozed = prefs(ctx).getString("snoozedDay", null) == day
    return startOf(ctx, day) + if (snoozed) SNOOZED_WINDOW_MS else WINDOW_MS
  }

  /** Nothing fires after this, however late Android delivers the alarm. */
  private fun lateLimit(ctx: Context, day: String): Long = startOf(ctx, day) + SNOOZED_WINDOW_MS

  /** The PendingIntent is gone after a reboot or force stop, and so is its alarm. */
  private fun isOverdueAlarmStillSet(ctx: Context): Boolean {
    val p = prefs(ctx)
    val day = p.getString("pendingDay", null) ?: return false
    if (!p.getBoolean("enabled", false) || p.getString("closedDay", null) == day) return false
    val now = System.currentTimeMillis()
    if (p.getLong("pendingAt", 0) > now || now > lateLimit(ctx, day)) return false
    val intent = Intent(ctx, ReminderReceiver::class.java).setAction(ACTION_FIRE)
    return PendingIntent.getBroadcast(
      ctx, 0, intent, PendingIntent.FLAG_NO_CREATE or PendingIntent.FLAG_IMMUTABLE
    ) != null
  }

  private fun postNotification(ctx: Context, day: String) {
    val nm = NotificationManagerCompat.from(ctx)
    if (!nm.areNotificationsEnabled()) {
      log(ctx, "blocked", day, "notifications are turned off for Fybro")
      return
    }
    val p = prefs(ctx)
    fun text(key: String, fallback: String) = p.getString("text_$key", null) ?: fallback

    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      val channel = NotificationChannel(
        CHANNEL_ID, text("channel", "Daily reminder"), NotificationManager.IMPORTANCE_DEFAULT
      )
      (ctx.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager)
        .createNotificationChannel(channel)
    }

    val open = openCheckInIntent(ctx)
    val notification = NotificationCompat.Builder(ctx, CHANNEL_ID)
      .setSmallIcon(android.R.drawable.ic_popup_reminder)
      .setContentTitle(text("title", "Time for today's check-in"))
      .setContentText(text("body", "It takes less than 30 seconds."))
      .setCategory(NotificationCompat.CATEGORY_REMINDER)
      .setPriority(NotificationCompat.PRIORITY_DEFAULT)
      .setContentIntent(open)
      .setAutoCancel(true)
      .setOnlyAlertOnce(false)
      .addAction(0, text("checkIn", "Check in now"), open)
      .addAction(0, text("snooze", "Snooze 30 min"), broadcast(ctx, ACTION_SNOOZE, day, 2))
      .addAction(0, text("notToday", "Not today"), broadcast(ctx, ACTION_NOT_TODAY, day, 3))
      .build()
    try {
      nm.notify(NOTIFICATION_ID, notification)
    } catch (e: SecurityException) {
      log(ctx, "blocked", day, "missing POST_NOTIFICATIONS permission")
    }
  }

  private fun cancelNotification(ctx: Context) =
    NotificationManagerCompat.from(ctx).cancel(NOTIFICATION_ID)

  private fun openCheckInIntent(ctx: Context): PendingIntent {
    val intent = Intent(Intent.ACTION_VIEW, Uri.parse("fybro://check-in"))
      .setPackage(ctx.packageName)
      .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    return PendingIntent.getActivity(ctx, 1, intent, PI_FLAGS)
  }

  private fun broadcast(ctx: Context, action: String, day: String, requestCode: Int): PendingIntent {
    val intent = Intent(ctx, ReminderReceiver::class.java).setAction(action).putExtra(EXTRA_DAY, day)
    return PendingIntent.getBroadcast(ctx, requestCode, intent, PI_FLAGS)
  }

  private fun alarmIntent(ctx: Context): PendingIntent {
    val intent = Intent(ctx, ReminderReceiver::class.java).setAction(ACTION_FIRE)
    return PendingIntent.getBroadcast(ctx, 0, intent, PI_FLAGS)
  }

  private const val PI_FLAGS = PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE

  private fun log(ctx: Context, event: String, day: String?, detail: String?, at: Long? = null) {
    val p = prefs(ctx)
    val arr = try { JSONArray(p.getString("log", "[]")) } catch (e: Exception) { JSONArray() }
    val entry = JSONObject().put("t", System.currentTimeMillis()).put("event", event)
    day?.let { entry.put("day", it) }
    detail?.let { entry.put("detail", it) }
    at?.let { entry.put("at", it) }
    arr.put(entry)
    while (arr.length() > MAX_LOG) arr.remove(0)
    p.edit().putString("log", arr.toString()).apply()
  }

  private fun prefs(ctx: Context): SharedPreferences =
    ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

  private fun dayFormat() = SimpleDateFormat("yyyy-MM-dd", Locale.US)

  private fun dayKey(ms: Long): String = dayFormat().format(ms)
}
