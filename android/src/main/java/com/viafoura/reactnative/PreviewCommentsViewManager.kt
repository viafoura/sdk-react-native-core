package com.viafoura.reactnative

import android.view.View
import com.facebook.react.bridge.ReadableArray
import com.facebook.react.uimanager.ThemedReactContext
import com.facebook.react.uimanager.ViewGroupManager
import com.facebook.react.uimanager.annotations.ReactProp

class PreviewCommentsViewManager : ViewGroupManager<PreviewCommentsView>() {
  override fun getName(): String = "PreviewComments"

  override fun createViewInstance(reactContext: ThemedReactContext) =
    PreviewCommentsView(reactContext)

  override fun onDropViewInstance(view: PreviewCommentsView) {
    view.dispose()
    super.onDropViewInstance(view)
  }

  override fun getExportedCustomDirectEventTypeConstants(): MutableMap<String, Any> =
    eventNamesToDirectEventTypes(
      "onHeightChanged",
      "onAuthNeeded",
      "onOpenProfile",
      "onNewComment",
      "onArticlePressed",
      "onAction",
      "onAdSlotRequested"
    )

  @ReactProp(name = "containerId")
  fun setContainerId(view: PreviewCommentsView, value: String?) {
    view.containerId = value
  }

  @ReactProp(name = "authorIds")
  fun setAuthorIds(view: PreviewCommentsView, value: ReadableArray?) {
    view.authorIds = value?.toArrayList()?.mapNotNull { it as? String } ?: emptyList()
  }

  @ReactProp(name = "articleUrl")
  fun setArticleUrl(view: PreviewCommentsView, value: String?) {
    view.articleUrl = value
  }

  @ReactProp(name = "articleTitle")
  fun setArticleTitle(view: PreviewCommentsView, value: String?) {
    view.articleTitle = value
  }

  @ReactProp(name = "articleSubtitle")
  fun setArticleSubtitle(view: PreviewCommentsView, value: String?) {
    view.articleSubtitle = value
  }

  @ReactProp(name = "articleThumbnailUrl")
  fun setArticleThumbnailUrl(view: PreviewCommentsView, value: String?) {
    view.articleThumbnailUrl = value
  }

  @ReactProp(name = "syndicationKey")
  fun setSyndicationKey(view: PreviewCommentsView, value: String?) {
    view.syndicationKey = value
  }

  @ReactProp(name = "focusedContentUUID")
  fun setFocusedContentUUID(view: PreviewCommentsView, value: String?) {
    view.focusedContentUUID = value
  }

  @ReactProp(name = "limit")
  fun setLimit(view: PreviewCommentsView, value: Int) {
    view.limit = if (value > 0) value else null
  }

  // -1 rather than 0 marks the prop as unset, because 0 is a valid replyLimit.
  @ReactProp(name = "replyLimit", defaultInt = -1)
  fun setReplyLimit(view: PreviewCommentsView, value: Int) {
    view.replyLimit = if (value >= 0) value else null
  }

  @ReactProp(name = "darkMode")
  fun setDarkMode(view: PreviewCommentsView, value: Boolean) {
    view.darkMode = value
  }

  @ReactProp(name = "theme")
  fun setTheme(view: PreviewCommentsView, value: String?) {
    view.theme = value
  }

  @ReactProp(name = "colors")
  fun setColors(view: PreviewCommentsView, value: com.facebook.react.bridge.ReadableMap?) {
    view.colors = value?.toHashMap()
  }

  @ReactProp(name = "fonts")
  fun setFonts(view: PreviewCommentsView, value: com.facebook.react.bridge.ReadableMap?) {
    view.fonts = value?.toHashMap()
  }

  @ReactProp(name = "adInterval", defaultInt = 0)
  fun setAdInterval(view: PreviewCommentsView, value: Int) {
    view.adInterval = value
  }

  @ReactProp(name = "firstAdPosition", defaultInt = 2)
  fun setFirstAdPosition(view: PreviewCommentsView, value: Int) {
    view.firstAdPosition = value
  }

  override fun addView(parent: PreviewCommentsView, child: View, index: Int) {
    parent.addReactChild(child, index)
  }

  override fun getChildCount(parent: PreviewCommentsView): Int = parent.reactChildCount

  override fun getChildAt(parent: PreviewCommentsView, index: Int): View? =
    parent.reactChildAt(index)

  override fun removeViewAt(parent: PreviewCommentsView, index: Int) {
    parent.removeReactChildAt(index)
  }
}
