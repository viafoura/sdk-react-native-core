package com.viafoura.reactnative

import android.content.Context
import com.facebook.react.bridge.ReactContext
import com.facebook.react.views.view.ReactViewGroup

class AdSlotView(context: Context) : ReactViewGroup(context) {
  var position: Int = 0

  var adHeight: Int = 0
    set(value) {
      if (field == value) return
      field = value
      onContentSizeChange?.invoke()
    }

  var onContentSizeChange: (() -> Unit)? = null


  override fun onMeasure(widthMeasureSpec: Int, heightMeasureSpec: Int) {
    val width = MeasureSpec.getSize(widthMeasureSpec)
    // The SDK's ad row re-adds the container as WRAP_CONTENT, which offers no height; fall back to the ad's own.
    val height = when (MeasureSpec.getMode(heightMeasureSpec)) {
      MeasureSpec.EXACTLY -> MeasureSpec.getSize(heightMeasureSpec)
      MeasureSpec.AT_MOST -> minOf(contentHeightPx, MeasureSpec.getSize(heightMeasureSpec))
      else -> contentHeightPx
    }
    setMeasuredDimension(width, height)
  }

  // React lays out the ad's views; stretching each to the slot stacks them, and an opaque last one hides the ad.
  override fun onLayout(changed: Boolean, l: Int, t: Int, r: Int, b: Int) = Unit

  val contentHeightPx: Int
    get() = if (adHeight > 0) {
      (adHeight * resources.displayMetrics.density).toInt()
    } else {
      0
    }
}
