package br.com.dupla4.keyboardinsets

import android.content.Context
import android.os.Build
import android.view.ViewTreeObserver
import android.view.WindowInsets
import androidx.annotation.RequiresApi
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.viewevent.EventDispatcher
import expo.modules.kotlin.views.ExpoView

class LoginKeyboardInsetsModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("LoginKeyboardInsets")

    View(LoginKeyboardInsetsView::class) {
      Events("onImeOverlapChange")
    }
  }
}

class LoginKeyboardInsetsView(context: Context, appContext: AppContext) :
  ExpoView(context, appContext), ViewTreeObserver.OnPreDrawListener {
  private val onImeOverlapChange by EventDispatcher()
  private val location = IntArray(2)
  private var lastOverlap = 0

  override fun onAttachedToWindow() {
    super.onAttachedToWindow()
    viewTreeObserver.addOnPreDrawListener(this)
  }

  override fun onDetachedFromWindow() {
    viewTreeObserver.removeOnPreDrawListener(this)
    super.onDetachedFromWindow()
  }

  override fun onPreDraw(): Boolean {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) updateImeOverlap()
    return true
  }

  @RequiresApi(Build.VERSION_CODES.R)
  private fun updateImeOverlap() {
    val activity = appContext.currentActivity ?: return
    val inset = rootWindowInsets?.getInsets(WindowInsets.Type.ime())?.bottom ?: return
    getLocationInWindow(location)
    val imeTop = activity.windowManager.currentWindowMetrics.bounds.height() - inset
    val overlap = if (inset == 0) 0 else (location[1] + height - imeTop).coerceAtLeast(0)
    if (overlap == lastOverlap) return
    lastOverlap = overlap
    onImeOverlapChange(mapOf("overlap" to overlap / resources.displayMetrics.density))
  }
}
