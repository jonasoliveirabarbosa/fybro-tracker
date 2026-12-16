package io.github.jonasoliveirabarbosa.fybro.reminders

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

/** Handles the Reminder alarm and the notification's Snooze and Not today buttons, even when the app is closed. */
class ReminderReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    val day = intent.getStringExtra(ReminderEngine.EXTRA_DAY)
    when (intent.action) {
      ReminderEngine.ACTION_FIRE -> ReminderEngine.onAlarm(context)
      ReminderEngine.ACTION_SNOOZE -> day?.let { ReminderEngine.onSnooze(context, it) }
      ReminderEngine.ACTION_NOT_TODAY -> day?.let { ReminderEngine.onNotToday(context, it) }
    }
  }
}
