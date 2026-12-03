package com.viafoura.reactnative

import android.content.Context
import com.facebook.react.bridge.ReactContext
import com.facebook.react.views.view.ReactViewGroup
import android.view.View
import android.view.ViewGroup
import android.widget.FrameLayout
import androidx.core.view.ViewCompat
import androidx.fragment.app.FragmentActivity
import androidx.fragment.app.FragmentContainerView
import androidx.recyclerview.widget.RecyclerView

// Viafoura SDK imports
import com.viafourasdk.src.fragments.base.VFFragment
import com.viafourasdk.src.fragments.previewcomments.VFPreviewCommentsFragment
import com.viafourasdk.src.fragments.previewcomments.VFPreviewCommentsFragmentBuilder
import com.viafourasdk.src.interfaces.VFActionsInterface
import com.viafourasdk.src.interfaces.VFAdInterface
import com.viafourasdk.src.interfaces.VFCustomUIInterface
import com.viafourasdk.src.interfaces.VFLayoutInterface
import com.viafourasdk.src.model.local.VFActionData
import com.viafourasdk.src.model.local.VFActionType
import com.viafourasdk.src.model.local.VFArticleMetadata
import com.viafourasdk.src.model.local.VFSettings
import com.viafourasdk.src.model.local.VFTheme
import java.net.URL

class PreviewCommentsView(context: Context) :
  ReactViewGroup(context), VFCustomUIInterface, VFActionsInterface, VFLayoutInterface, VFAdInterface {

  // Props
  var containerId: String? = null
  var authorIds: List<String> = emptyList()
  var articleUrl: String? = null
  var articleTitle: String? = null
  var articleSubtitle: String? = null
  var articleThumbnailUrl: String? = null
  var syndicationKey: String? = null
  var focusedContentUUID: String? = null
  var limit: Int? = null
  var replyLimit: Int? = null
  var darkMode: Boolean = false
    set(value) {
      field = value
      applyThemeIfReady()
    }
  var theme: String? = null
    set(value) {
      field = value
      applyThemeIfReady()
    }
  var colors: Map<String, Any?>? = null
  var fonts: Map<String, Any?>? = null
  var adInterval: Int = 0
  var firstAdPosition: Int = 2

  // Events
  private val onHeightChanged by viafouraEvent()
  private val onAuthNeeded by viafouraEvent()
  private val onOpenProfile by viafouraEvent()
  private val onNewComment by viafouraEvent()
  private val onArticlePressed by viafouraEvent()
  private val onAction by viafouraEvent()
  private val onAdSlotRequested by viafouraEvent()

  // Internals
  // FragmentContainerView (not a plain FrameLayout) is required to host a fragment:
  // replace()-ing into a plain FrameLayout can run the fragment lifecycle without ever
  // attaching its view, leaving the host blank.
  private val container = FragmentContainerView(context).also {
    it.layoutParams = LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT)
    it.id = ViewCompat.generateViewId()
    addView(it)
  }

  private var fragment: VFPreviewCommentsFragment? = null

  private val adContainers = mutableMapOf<Int, FrameLayout>()
  private val adSlots = mutableMapOf<Int, AdSlotView>()
  private val reactChildren = mutableListOf<View>()

  // On the new architecture (Fabric), native child views added imperatively to an
  // interop views are never measured/laid out by React's layout system, so the hosted
  // fragment renders at 0x0 and appears blank. Force a manual measure+layout pass.
  private val measureAndLayout = Runnable {
    if (!isAttachedToWindow || width <= 0 || height <= 0) return@Runnable
    measure(
      MeasureSpec.makeMeasureSpec(width, MeasureSpec.EXACTLY),
      MeasureSpec.makeMeasureSpec(height, MeasureSpec.EXACTLY)
    )
    layout(left, top, right, bottom)
    container.measure(
      MeasureSpec.makeMeasureSpec(width, MeasureSpec.EXACTLY),
      MeasureSpec.makeMeasureSpec(height, MeasureSpec.EXACTLY)
    )
    container.layout(0, 0, width, height)
  }

  override fun requestLayout() {
    super.requestLayout()
    repost(measureAndLayout)
  }

  override fun onSizeChanged(w: Int, h: Int, oldw: Int, oldh: Int) {
    super.onSizeChanged(w, h, oldw, oldh)
    repost(measureAndLayout)
  }

  override fun onAttachedToWindow() {
    super.onAttachedToWindow()
    // Defer to after any in-flight FragmentManager transaction. When this view is reached
    // via navigation, react-native-screens is mid-transaction committing the screen push as
    // we attach; committing synchronously here throws "FragmentManager is already executing
    // transactions". Posting runs our transaction once the FM is idle.
    post { ensureFragment() }
    repost(measureAndLayout)
  }

  // Detaching is not unmounting: react-native-screens takes this screen off the window
  // when another screen is pushed over it and re-attaches it on back. Destroying here made
  // every back navigation rebuild the list and refetch from scratch, so the fragment lives
  // until the view manager drops the view (see PreviewCommentsViewManager.onDropViewInstance).
  override fun onDetachedFromWindow() {
    super.onDetachedFromWindow()
    removeCallbacks(measureAndLayout)
  }

  fun dispose() {
    destroyFragment()
  }

  private fun currentActivity(): FragmentActivity? =
    reactActivity() as? FragmentActivity

  private fun ensureFragment() {
    // The activity's FragmentManager may have destroyed the fragment while this view was
    // detached (e.g. activity recreation); rebuild rather than keep a dead reference.
    fragment?.let { existing ->
      if (existing.isAdded && existing.view?.parent === container) return
      destroyFragment()
    }
    if (!isAttachedToWindow) return
    val activity = currentActivity() ?: return

    try {
      val resolvedTheme = resolveTheme()
      val meta = VFArticleMetadata(
        URL(requireNotNull(articleUrl)),
        requireNotNull(articleTitle),
        articleSubtitle ?: "",
        URL(requireNotNull(articleThumbnailUrl))
      )
      val settings = VFSettings(
        resolveVFColors(colors, resolvedTheme),
        resolveVFFonts(context, fonts)
      )

      val builder = VFPreviewCommentsFragmentBuilder(requireNotNull(containerId), meta, settings)
      syndicationKey?.let { builder.syndicationKey(it) }
      focusedContentUUID?.let { if (it.isNotEmpty()) builder.focusedContentUUID(it) }
      limit?.let { builder.paginationSize(it) }
      replyLimit?.let { builder.replySize(it) }
      val frag = builder.build()
      frag.setActionCallback(this)
      frag.setLayoutCallback(this)
      frag.setCustomUICallback(this)
      frag.setAdInterface(this)
      frag.setTheme(resolvedTheme)
      if (authorIds.isNotEmpty()) frag.setAuthorIds(authorIds)

      // Add the fragment "headless" (no container view id). When a container id is
      // supplied, the FragmentManager — running under the React/Fabric view host — resolves
      // the wrong container and attaches the fragment's view to the React root surface
      // instead of ours, leaving this view blank. Adding headless lets us own the view
      // attachment and place it into our container explicitly.
      activity.supportFragmentManager
        .beginTransaction()
        .add(frag, container.id.toString())
        .commitNow()

      fragment = frag

      val fragView = frag.view
      if (fragView != null) {
        (fragView.parent as? ViewGroup)?.removeView(fragView)
        container.addView(
          fragView,
          ViewGroup.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            ViewGroup.LayoutParams.MATCH_PARENT
          )
        )
      }
    } catch (_: Exception) {
      // Swallow; invalid input
    }
  }

  private fun destroyFragment() {
    removeCallbacks(measureAndLayout)
    releaseLists(container)
    container.removeHostedFragment(currentActivity(), fragment)
    fragment = null
  }

  // Without this, onDestroyView recycles attached rows and crashes the app on close.
  private fun releaseLists(view: View?) {
    if (view is RecyclerView) {
      try {
        view.swapAdapter(null, false)
        view.removeAllViews()
      } catch (_: Exception) {}
      return
    }
    if (view is ViewGroup) {
      for (index in 0 until view.childCount) releaseLists(view.getChildAt(index))
    }
  }

  // VFCustomUIInterface
  override fun customizeView(
    theme: com.viafourasdk.src.model.local.VFTheme?,
    customViewType: com.viafourasdk.src.model.local.VFCustomViewType?,
    view: android.view.View?
  ) {
    if (customViewType == null || view == null) return
    val themeName = theme?.name?.lowercase()
    val viewTypeName = customViewType.name
    val style = CustomUIViewRegistry.getStyle(viewTypeName, themeName) ?: return
    CustomUIViewRegistry.applyStyle(view, style)
  }

  // VFActionsInterface
  override fun onNewAction(actionType: VFActionType, action: VFActionData?) {
    val actionPayload = mutableMapOf<String, Any>("type" to actionType.toString())
    when (actionType) {
      VFActionType.writeNewCommentPressed -> {
        val payload = mutableMapOf<String, Any>()
        action?.newCommentAction?.content?.toString()?.let { payload["content"] = it }
        action?.newCommentAction?.type?.toString()?.let { payload["actionType"] = it }
        actionPayload.putAll(payload)
        onNewComment(payload)
      }
      VFActionType.openProfilePressed -> {
        val payload = mutableMapOf<String, Any>()
        action?.openProfileAction?.presentationType?.toString()?.let { payload["presentationType"] = it }
        action?.openProfileAction?.userUUID?.toString()?.let { payload["userUUID"] = it }
        actionPayload.putAll(payload)
        onOpenProfile(payload)
      }
      VFActionType.trendingArticlePressed -> {
        val url = action?.trendingPressedAction?.articleMetadata?.url?.toString()
        val containerId = action?.trendingPressedAction?.containerId ?: ""
        url?.let { actionPayload["articleUrl"] = it }
        actionPayload["containerId"] = containerId
        if (url != null) {
          onArticlePressed(mapOf("articleUrl" to url, "containerId" to containerId))
        }
      }
      VFActionType.authPressed -> {
        val payload = authNeededPayload(action)
        actionPayload.putAll(payload)
        onAuthNeeded(payload)
      }
      else -> {}
    }
    onAction(actionPayload)
  }

  // VFLayoutInterface
  override fun containerHeightUpdated(fragment: VFFragment, containerId: String, height: Int) {
    onHeightChanged(mapOf("newHeight" to height, "containerId" to containerId))
  }

  // VFAdInterface
  override fun getAdInterval(fragment: VFFragment?): Int = adInterval

  override fun getFirstAdPosition(fragment: VFFragment?): Int = firstAdPosition

  override fun generateAd(fragment: VFFragment?, adPosition: Int): ViewGroup? {
    if (adInterval <= 0) return null

    adContainers[adPosition]?.let { return it }

    val adContainer = FrameLayout(context).also {
      it.layoutParams = ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0)
    }
    adContainers[adPosition] = adContainer

    val slot = adSlots[adPosition]
    if (slot != null) {
      attachSlot(slot, adContainer)
    } else {
      onAdSlotRequested(mapOf("position" to adPosition, "containerId" to (containerId ?: "")))
    }

    return adContainer
  }

  // Ad slots
  val reactChildCount: Int
    get() = reactChildren.size

  fun reactChildAt(index: Int): View? = reactChildren.getOrNull(index)

  fun addReactChild(child: View, index: Int) {
    reactChildren.add(index.coerceIn(0, reactChildren.size), child)
    if (child is AdSlotView) {
      registerAdSlot(child)
    }
  }

  fun removeReactChildAt(index: Int) {
    reactChildren.getOrNull(index)?.let { removeReactChild(it) }
  }

  fun removeReactChild(child: View) {
    reactChildren.remove(child)
    if (child is AdSlotView) {
      unregisterAdSlot(child)
    }
  }

  private fun registerAdSlot(slot: AdSlotView) {
    adSlots[slot.position] = slot
    slot.onContentSizeChange = {
      adContainers[slot.position]?.let { updateContainerHeight(slot, it) }
    }
    adContainers[slot.position]?.let { attachSlot(slot, it) }
  }

  private fun unregisterAdSlot(slot: AdSlotView) {
    slot.onContentSizeChange = null
    if (adSlots[slot.position] === slot) {
      adSlots.remove(slot.position)
    }
    (slot.parent as? ViewGroup)?.removeView(slot)
    adContainers[slot.position]?.let { container ->
      val params = container.layoutParams ?: return@let
      params.height = 0
      container.layoutParams = params
      container.requestLayout()
    }
  }

  private fun attachSlot(slot: AdSlotView, adContainer: FrameLayout) {
    if (slot.parent !== adContainer) {
      (slot.parent as? ViewGroup)?.removeView(slot)
      adContainer.addView(
        slot,
        FrameLayout.LayoutParams(
          FrameLayout.LayoutParams.MATCH_PARENT,
          FrameLayout.LayoutParams.MATCH_PARENT
        )
      )
    }
    updateContainerHeight(slot, adContainer)
  }

  private fun updateContainerHeight(slot: AdSlotView, adContainer: FrameLayout) {
    val height = slot.contentHeightPx
    val params = adContainer.layoutParams
      ?: ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, height)
    if (params.height == height) return
    params.height = height
    adContainer.layoutParams = params
    adContainer.requestLayout()
  }

  private fun resolveTheme(): VFTheme {
    return when (theme?.lowercase()) {
      "dark" -> VFTheme.dark
      "light" -> VFTheme.light
      else -> if (darkMode) VFTheme.dark else VFTheme.light
    }
  }

  private fun applyThemeIfReady() {
    fragment?.setTheme(resolveTheme())
  }
}
