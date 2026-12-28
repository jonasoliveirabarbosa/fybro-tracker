package io.github.jonasoliveirabarbosa.fybro.reminders

import android.content.Context
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class FybroRemindersModule : Module() {
  private val context: Context
    get() = appContext.reactContext?.applicationContext ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {
    Name("FybroReminders")

    OnActivityEntersForeground { ReminderEngine.onAppOpened(context) }

    Function("configure") { enabled: Boolean, hour: Int, minute: Int, whileIdle: Boolean ->
      ReminderEngine.configure(context, enabled, hour, minute, whileIdle)
    }
    Function("setTexts") { texts: Map<String, String> -> ReminderEngine.setTexts(context, texts) }
    Function("markDone") { day: String -> ReminderEngine.markDone(context, day) }
    Function("startTest") { delaySeconds: Int -> ReminderEngine.startTest(context, delaySeconds) }
    Function("reschedule") { ReminderEngine.reschedule(context) }
    Function("getState") { ReminderEngine.state(context) }
    Function("openFullScreenSettings") { ReminderEngine.openFullScreenSettings(context) }
    Function("clearLog") { ReminderEngine.clearLog(context) }
  }
}
