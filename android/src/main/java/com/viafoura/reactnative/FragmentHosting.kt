package com.viafoura.reactnative

import android.view.View
import androidx.fragment.app.Fragment
import androidx.fragment.app.FragmentActivity
import androidx.fragment.app.FragmentContainerView

internal fun View.repost(action: Runnable?) {
  if (action == null) return
  removeCallbacks(action)
  post(action)
}

internal fun FragmentContainerView.removeHostedFragment(activity: FragmentActivity?, hosted: Fragment?) {
  // The view can be dropped after its activity is gone (the React context outlives it), so
  // fall back to the manager the fragment is actually attached to, and skip a destroyed one:
  // committing to it throws.
  val manager = activity?.supportFragmentManager?.takeUnless { it.isDestroyed }
    ?: hosted?.takeIf { it.isAdded }?.parentFragmentManager?.takeUnless { it.isDestroyed }
  val frag = manager?.findFragmentByTag(id.toString()) ?: hosted
  if (manager != null && frag != null && frag.isAdded) {
    try {
      manager.beginTransaction().remove(frag).commitNowAllowingStateLoss()
    } catch (_: IllegalStateException) {
      manager.beginTransaction().remove(frag).commitAllowingStateLoss()
    }
  }
  removeAllViews()
}
