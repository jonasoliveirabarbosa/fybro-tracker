package io.github.jonasoliveirabarbosa.fybro.reminders

import android.app.Activity
import android.app.KeyguardManager
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.os.Build
import android.os.Bundle
import android.view.Gravity
import android.view.ViewGroup.LayoutParams.MATCH_PARENT
import android.view.ViewGroup.LayoutParams.WRAP_CONTENT
import android.view.WindowManager
import android.widget.Button
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import java.lang.ref.WeakReference

/**
 * The full-screen Reminder: turns the screen on and shows over the lock screen. It holds only the
 * Reminder text and buttons, never health data. "Check in now" asks to unlock before opening the app.
 */
class ReminderActivity : Activity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    current = WeakReference(this)
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
      setShowWhenLocked(true)
      setTurnScreenOn(true)
    } else {
      @Suppress("DEPRECATION")
      window.addFlags(
        WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED or WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON
      )
    }
    setContentView(buildView())
  }

  override fun onNewIntent(intent: Intent) {
    super.onNewIntent(intent)
    setIntent(intent)
  }

  override fun onDestroy() {
    if (current?.get() === this) current = null
    super.onDestroy()
  }

  private fun buildView(): ScrollView {
    val column = LinearLayout(this).apply {
      orientation = LinearLayout.VERTICAL
      gravity = Gravity.CENTER
      setPadding(dp(24), dp(24), dp(24), dp(24))
    }
    fun label(key: String, size: Float) = column.addView(
      TextView(this).apply {
        text = ReminderEngine.text(this@ReminderActivity, key)
        textSize = size
        gravity = Gravity.CENTER
        setTextColor(Color.WHITE)
      },
      LinearLayout.LayoutParams(MATCH_PARENT, WRAP_CONTENT).apply { bottomMargin = dp(16) },
    )
    fun button(key: String, onClick: () -> Unit) = column.addView(
      Button(this).apply {
        text = ReminderEngine.text(this@ReminderActivity, key)
        textSize = 20f
        isAllCaps = false
        minHeight = dp(64)
        setOnClickListener { onClick() }
      },
      LinearLayout.LayoutParams(MATCH_PARENT, WRAP_CONTENT).apply { topMargin = dp(12) },
    )
    label("title", 32f)
    label("body", 20f)
    button("checkIn") { openCheckIn() }
    button("snooze") {
      day()?.let { ReminderEngine.onSnooze(applicationContext, it) }
      finish()
    }
    button("notToday") {
      day()?.let { ReminderEngine.onNotToday(applicationContext, it) }
      finish()
    }
    return ScrollView(this).apply {
      setBackgroundColor(Color.BLACK)
      isFillViewport = true
      fitsSystemWindows = true
      addView(column, MATCH_PARENT, WRAP_CONTENT)
    }
  }

  private fun day(): String? = intent.getStringExtra(ReminderEngine.EXTRA_DAY)

  private fun openCheckIn() {
    val keyguard = getSystemService(Context.KEYGUARD_SERVICE) as KeyguardManager
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O || !keyguard.isKeyguardLocked) {
      startCheckIn()
      return
    }
    keyguard.requestDismissKeyguard(this, object : KeyguardManager.KeyguardDismissCallback() {
      override fun onDismissSucceeded() = startCheckIn()
    })
  }

  private fun startCheckIn() {
    startActivity(ReminderEngine.checkInIntent(this))
    finish()
  }

  private fun dp(value: Int): Int = (value * resources.displayMetrics.density).toInt()

  companion object {
    @Volatile private var current: WeakReference<ReminderActivity>? = null

    /** The Reminder was handled elsewhere, for example from the notification. */
    fun closeIfOpen() {
      current?.get()?.let { it.runOnUiThread { it.finish() } }
    }
  }
}
