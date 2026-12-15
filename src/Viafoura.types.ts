import type * as React from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

export type ViafouraLoginStatus = {
  isLoggedIn: boolean;
  userUUID?: string;
};

export type ViafouraAuthPromptType =
  | 'like'
  | 'dislike'
  | 'header'
  | 'postContent'
  | 'followConversation'
  | 'followUser'
  | 'muteUser'
  | 'flag'
  | 'bellPressed'
  | 'standaloneBellPressed';

export type ViafouraAuthNeededPayload = {
  requireLogin?: boolean;
  promptType?: ViafouraAuthPromptType;
};

export type ViafouraCommentCountsOptions = {
  /** Section to look the containers up in. Defaults to the site UUID passed to `initialize`. */
  sectionUUID?: string;
};

export type ViafouraTrendingOptions = {
  limit?: number;
  trendWindow?: number;
  daysPublished?: number;
};

export type ViafouraTrendingArticle = {
  containerId: string;
  contentContainerUUID: string;
  title: string;
  summary?: string;
  url: string;
  imageUrl?: string;
  commentCount: number;
  datePublished: number;
};

export type ViafouraNotificationStatus = 'new' | 'seen' | 'read';

export type ViafouraNotificationType =
  | 'reply'
  | 'follow'
  | 'like'
  | 'answer'
  | 'subscribed_page_content'
  | 'subscribed_user_content'
  | 'subscribed_page_announcement'
  | 'subscribed_page_answer'
  | 'host_question'
  | 'host_answer_reply'
  | 'broadcast_topic'
  | 'broadcast_site';

/** One actor's part in a grouped notification, e.g. one of several likes on the same comment. */
export type ViafouraNotificationEvent = {
  notificationUUID: string;
  actorUUID: string;
  actorType: string;
  /** The comment, reply or answer the event is about. */
  contentUUID: string;
  status: ViafouraNotificationStatus;
  /** Unix milliseconds. */
  time: number;
};

export type ViafouraNotification = {
  groupingKey: number;
  type: ViafouraNotificationType;
  serviceType: string;
  targetUUID: string;
  threadUUID: string;
  /** The article's container. The API does not send its title or URL. */
  contentContainerUUID: string;
  sectionUUID: string;
  /** Newest first, as the API sends them. Mark or remove by their `notificationUUID`s. */
  events: ViafouraNotificationEvent[];
};

export type ViafouraBroadcast = {
  notificationUUID: string;
  sectionUUID: string;
  actorUUID: string;
  type: ViafouraNotificationType;
  status: ViafouraNotificationStatus;
  /** Unix milliseconds. */
  time: number;
  title: string;
  description: string;
  url: string;
  imageUrl?: string;
  topicId: string;
};

export type ViafouraNotifications = {
  notifications: ViafouraNotification[];
  broadcasts: ViafouraBroadcast[];
};

export type ViafouraFollow = {
  userUUID: string;
  subscriptionUUID: string;
  /** Unix milliseconds. */
  dateCreated: number;
};

export type ViafouraFollowPage = {
  total: number;
  hasMore: boolean;
  users: ViafouraFollow[];
};

export type ViafouraUser = {
  userUUID: string;
  name: string;
  avatarUrl?: string;
  avatarSmallUrl?: string;
};

export type ViafouraUserCommentsOptions = {
  limit?: number;
  /** `nextCursor` from the previous page. */
  startingFrom?: string;
};

export type ViafouraUserComment = {
  contentUUID: string;
  contentContainerUUID: string;
  threadUUID: string;
  content: string;
  /** Unix milliseconds. */
  dateCreated: number;
  totalLikes: number;
  totalReplies: number;
};

export type ViafouraUserCommentsPage = {
  comments: ViafouraUserComment[];
  moreAvailable: boolean;
  /** Pass as `startingFrom` to fetch the next page. Absent when the page is empty. */
  nextCursor?: string;
};

export type ViafouraUserStats = {
  contentCreated: number;
  likesReceived: number;
  likesCreated: number;
  dislikesReceived: number;
  dislikesCreated: number;
};

export type ViafouraModuleEvents = {
  onChange: (params: ChangeEventPayload) => void;
};

export type ChangeEventPayload = {
  value: string;
};

export type PreviewCommentsEvents =
  | 'onHeightChanged'
  | 'onAuthNeeded'
  | 'onOpenProfile'
  | 'onNewComment'
  | 'onArticlePressed'
  | 'onAction'
  | 'onAdSlotRequested';

export type ViafouraColors = {
  colorPrimary?: string;
  colorPrimaryLight?: string;
  colorAvatars?: string[];
};

export type ViafouraFonts = {
  fontLight?: string;
  fontRegular?: string;
  fontMedium?: string;
  fontSemibold?: string;
  fontBold?: string;
};

export const CustomUIVisibility = {
  Visible: 'visible',
  Hidden: 'hidden',
} as const;
export type VFCustomUIVisibility = (typeof CustomUIVisibility)[keyof typeof CustomUIVisibility];

export const CustomUITheme = {
  Light: 'light',
  Dark: 'dark',
} as const;
export type VFCustomUITheme = (typeof CustomUITheme)[keyof typeof CustomUITheme];

export type VFCustomUIColor = `#${string}`;

export type VFCustomUIStyle = {
  visibility?: VFCustomUIVisibility;
  interactive?: boolean;
  text?: string;
  backgroundColor?: VFCustomUIColor;
  textColor?: VFCustomUIColor;
  tintColor?: VFCustomUIColor;
  fontFamily?: string;
  fontSize?: number;
  cornerRadius?: number;
  borderColor?: VFCustomUIColor;
  borderWidth?: number;
  opacity?: number;
};

export const IOSCustomUIViewType = {
  postButton: 'postButton',
  postTextView: 'postTextView',
  postCloseImage: 'postCloseImage',
  postUserImage: 'postUserImage',
  postUserAvatar: 'postUserAvatar',
  postMetadataTitle: 'postMetadataTitle',
  postMetadataImage: 'postMetadataImage',
  postMetadataDescription: 'postMetadataDescription',
  postHeaderDescription: 'postHeaderDescription',
  postPlaceholderLabel: 'postPlaceholderLabel',
  postImageSkeletonView: 'postImageSkeletonView',
  postTitleSkeletonView: 'postTitleSkeletonView',
  postDescriptionSkeletonView: 'postDescriptionSkeletonView',
  postBackgroundView: 'postBackgroundView',
  postReplyToUserImage: 'postReplyToUserImage',
  postReplyToUserAvatar: 'postReplyToUserAvatar',
  writeReplyUserImage: 'writeReplyUserImage',
  writeReplyUserAvatar: 'writeReplyUserAvatar',
  profileNameLabel: 'profileNameLabel',
  profileUserImage: 'profileUserImage',
  profileUserAvatar: 'profileUserAvatar',
  profileActivityLabel: 'profileActivityLabel',
  profileCommentsLabel: 'profileCommentsLabel',
  profileMuteView: 'profileMuteView',
  profileNotificationSettingsImage: 'profileNotificationSettingsImage',
  profileLogoutLabel: 'profileLogoutLabel',
  profileCloseImage: 'profileCloseImage',
  profileLikesLabel: 'profileLikesLabel',
  profileFollowersLabel: 'profileFollowersLabel',
  profileSegmentedControl: 'profileSegmentedControl',
  profileCommunityTabView: 'profileCommunityTabView',
  profileFollowView: 'profileFollowView',
  profileBackgroundView: 'profileBackgroundView',
  commentCellExpandRepliesLoading: 'commentCellExpandRepliesLoading',
  commentCellExpandRepliesImage: 'commentCellExpandRepliesImage',
  commentCellExpandRepliesLabel: 'commentCellExpandRepliesLabel',
  commentCellDateLabel: 'commentCellDateLabel',
  commentCellNameLabel: 'commentCellNameLabel',
  commentCellContentLabel: 'commentCellContentLabel',
  commentCellOptionsButton: 'commentCellOptionsButton',
  commentCellLikeImage: 'commentCellLikeImage',
  commentCellLikeLabel: 'commentCellLikeLabel',
  commentCellDislikeImage: 'commentCellDislikeImage',
  commentCellTrustedView: 'commentCellTrustedView',
  commentCellModeratorView: 'commentCellModeratorView',
  commentCellAuthorView: 'commentCellAuthorView',
  commentCellAuthorLabel: 'commentCellAuthorLabel',
  commentCellAuthorImage: 'commentCellAuthorImage',
  commentCellFollowView: 'commentCellFollowView',
  commentCellDislikeLabel: 'commentCellDislikeLabel',
  commentCellReplyLabel: 'commentCellReplyLabel',
  commentCellReplyImage: 'commentCellReplyImage',
  commentCellUserImage: 'commentCellUserImage',
  commentCellUserAvatar: 'commentCellUserAvatar',
  commentCellUserIndicator: 'commentCellUserIndicator',
  commentCellAwaitingModerationView: 'commentCellAwaitingModerationView',
  commentCellCustomBadge: 'commentCellCustomBadge',
  commentCellCustomBadgeLabel: 'commentCellCustomBadgeLabel',
  commentCellPinnedView: 'commentCellPinnedView',
  commentCellEditorPickView: 'commentCellEditorPickView',
  commentCellSeparator: 'commentCellSeparator',
  commentCellUrlPreviewContainer: 'commentCellUrlPreviewContainer',
  commentCellUrlPreviewTitleLabel: 'commentCellUrlPreviewTitleLabel',
  commentCellUrlPreviewDescriptionLabel: 'commentCellUrlPreviewDescriptionLabel',
  commentCellUrlPreviewSiteNameLabel: 'commentCellUrlPreviewSiteNameLabel',
  userCommentDescLabel: 'userCommentDescLabel',
  userCommentOriginalImage: 'userCommentOriginalImage',
  userCommentOriginalTitle: 'userCommentOriginalTitle',
  userCommentContentLabel: 'userCommentContentLabel',
  userCommentSeparator: 'userCommentSeparator',
  userCommentDateLabel: 'userCommentDateLabel',
  userCellImage: 'userCellImage',
  userCellAvatarView: 'userCellAvatarView',
  userCellNameLabel: 'userCellNameLabel',
  userCellActionDateLabel: 'userCellActionDateLabel',
  userCellBadgeLabel: 'userCellBadgeLabel',
  userCellBadgeView: 'userCellBadgeView',
  userCellSeparator: 'userCellSeparator',
  userCellFollowView: 'userCellFollowView',
  userCellMuteView: 'userCellMuteView',
  conversationStarterBackgroundView: 'conversationStarterBackgroundView',
  conversationStarterHeaderLabel: 'conversationStarterHeaderLabel',
  conversationStarterTitleLabel: 'conversationStarterTitleLabel',
  conversationStarterDescriptionLabel: 'conversationStarterDescriptionLabel',
  conversationStarterFeaturedCommentLabel: 'conversationStarterFeaturedCommentLabel',
  conversationStarterActionButton: 'conversationStarterActionButton',
  conversationStarterMenuButton: 'conversationStarterMenuButton',
  conversationStarterLikeButton: 'conversationStarterLikeButton',
  conversationStarterDislikeButton: 'conversationStarterDislikeButton',
  conversationStarterReplyButton: 'conversationStarterReplyButton',
  previewCommentsBottomSeparator: 'previewCommentsBottomSeparator',
  previewEmptyCommentsView: 'previewEmptyCommentsView',
  previewSeeMoreCommentsButton: 'previewSeeMoreCommentsButton',
  previewTitleLabel: 'previewTitleLabel',
  previewPrivacyLabel: 'previewPrivacyLabel',
  previewUserPromptLabel: 'previewUserPromptLabel',
  previewLoginLabel: 'previewLoginLabel',
  previewAuthOrLabel: 'previewAuthOrLabel',
  previewSignupLabel: 'previewSignupLabel',
  previewUserImage: 'previewUserImage',
  previewUserAvatar: 'previewUserAvatar',
  previewUserSomeoneWritingLabel: 'previewUserSomeoneWritingLabel',
  previewNewCommentsNotificationView: 'previewNewCommentsNotificationView',
  previewCommentPrompt: 'previewCommentPrompt',
  previewNotificationBellView: 'previewNotificationBellView',
  previewHeaderView: 'previewHeaderView',
  previewSortImage: 'previewSortImage',
  previewSortLabel: 'previewSortLabel',
  previewAllComments: 'previewAllComments',
  previewPoweredByView: 'previewPoweredByView',
  previewSkeletonView: 'previewSkeletonView',
  previewFollowView: 'previewFollowView',
  previewBackgroundView: 'previewBackgroundView',
  reportReasonOptionLabel: 'reportReasonOptionLabel',
  reportTitleLabel: 'reportTitleLabel',
  reportPickReasonLabel: 'reportPickReasonLabel',
  reportStartCloseLabel: 'reportStartCloseLabel',
  reportStartDescriptionLabel: 'reportStartDescriptionLabel',
  reportStartButton: 'reportStartButton',
  reportChosenTitleLabel: 'reportChosenTitleLabel',
  reportChosenDescriptionLabel: 'reportChosenDescriptionLabel',
  reportChosenCloseLabel: 'reportChosenCloseLabel',
  reportChosenButton: 'reportChosenButton',
  reportThanksLabel: 'reportThanksLabel',
  reportThanksButton: 'reportThanksButton',
  trendingVerticalBackgroundView: 'trendingVerticalBackgroundView',
  trendingVerticalTitleLabel: 'trendingVerticalTitleLabel',
  trendingVerticalFullImage: 'trendingVerticalFullImage',
  trendingVerticalFullImageIcon: 'trendingVerticalFullImageIcon',
  trendingVerticalFullTitle: 'trendingVerticalFullTitle',
  trendingVerticalFullCount: 'trendingVerticalFullCount',
  trendingVerticalViewMoreButton: 'trendingVerticalViewMoreButton',
  trendingVerticalCondensedTitle: 'trendingVerticalCondensedTitle',
  trendingVerticalCondensedCount: 'trendingVerticalCondensedCount',
  trendingCarouselTitle: 'trendingCarouselTitle',
  trendingCarouselImage: 'trendingCarouselImage',
  trendingCarouselCount: 'trendingCarouselCount',
  trendingCarouselBackgroundView: 'trendingCarouselBackgroundView',
  bottomPickerView: 'bottomPickerView',
  bottomPickerTitle: 'bottomPickerTitle',
  bottomPickerTitleLabel: 'bottomPickerTitleLabel',
  bottomPickerLabel: 'bottomPickerLabel',
  bottomPickerIcon: 'bottomPickerIcon',
  bottomPickerSeparator: 'bottomPickerSeparator',
  pollBackgroundView: 'pollBackgroundView',
  pollHeaderLabel: 'pollHeaderLabel',
  pollHeaderImage: 'pollHeaderImage',
  pollQuestionLabel: 'pollQuestionLabel',
  pollOptionContainerView: 'pollOptionContainerView',
  pollOptionFillView: 'pollOptionFillView',
  pollOptionLabel: 'pollOptionLabel',
  pollOptionPercentageLabel: 'pollOptionPercentageLabel',
  pollOptionRadioImage: 'pollOptionRadioImage',
  pollOptionVotedImage: 'pollOptionVotedImage',
  pollDeleteLabel: 'pollDeleteLabel',
  pollDeleteImage: 'pollDeleteImage',
  pollCloseLabel: 'pollCloseLabel',
  pollCloseImage: 'pollCloseImage',
  pollMenuButton: 'pollMenuButton',
  pollPrimaryButton: 'pollPrimaryButton',
  pollSecondaryButton: 'pollSecondaryButton',
  pollMessageTitleLabel: 'pollMessageTitleLabel',
  pollMessageTextLabel: 'pollMessageTextLabel',
  pollQuizVerdictLabel: 'pollQuizVerdictLabel',
  pollQuizVerdictImage: 'pollQuizVerdictImage',
  pollQuizExplanationLabel: 'pollQuizExplanationLabel',
  chatCellContentLabel: 'chatCellContentLabel',
  chatCellDateLabel: 'chatCellDateLabel',
  chatCellUserNameLabel: 'chatCellUserNameLabel',
  chatPostView: 'chatPostView',
  chatPostImage: 'chatPostImage',
  chatPostLoading: 'chatPostLoading',
  chatTextView: 'chatTextView',
  chatBackgroundView: 'chatBackgroundView',
  chatLoading: 'chatLoading',
  chatLoadingMore: 'chatLoadingMore',
  chatEmptyView: 'chatEmptyView',
  notificationContentImage: 'notificationContentImage',
  notificationRemoveImage: 'notificationRemoveImage',
  notificationTrendingCountImage: 'notificationTrendingCountImage',
  notificationTrendingImage: 'notificationTrendingImage',
  notificationTrendingIcon: 'notificationTrendingIcon',
  notificationGroupTitleLabel: 'notificationGroupTitleLabel',
  notificationAvatarView: 'notificationAvatarView',
  notificationContentLabel: 'notificationContentLabel',
  notificationDateLabel: 'notificationDateLabel',
  notificationBellText: 'notificationBellText',
  notificationBellIcon: 'notificationBellIcon',
  liveQuestionCellUserAvatar: 'liveQuestionCellUserAvatar',
  liveQuestionCellUserImage: 'liveQuestionCellUserImage',
  liveQuestionCellUserNameLabel: 'liveQuestionCellUserNameLabel',
  liveQuestionCellDateLabel: 'liveQuestionCellDateLabel',
  liveQuestionCellContentLabel: 'liveQuestionCellContentLabel',
  liveQuestionCellLikeButton: 'liveQuestionCellLikeButton',
  liveQuestionCellLikeLabel: 'liveQuestionCellLikeLabel',
  liveQuestionCellDislikeButton: 'liveQuestionCellDislikeButton',
  liveQuestionCellDislikeLabel: 'liveQuestionCellDislikeLabel',
  liveQuestionCellReplyButton: 'liveQuestionCellReplyButton',
  liveQuestionCellOptionsButton: 'liveQuestionCellOptionsButton',
  liveQuestionCellReplyingToLabel: 'liveQuestionCellReplyingToLabel',
  liveQuestionCellPinnedView: 'liveQuestionCellPinnedView',
  liveQuestionCellHostPillView: 'liveQuestionCellHostPillView',
  liveQuestionCellSeparator: 'liveQuestionCellSeparator',
  liveQuestionCellAnnouncementLabel: 'liveQuestionCellAnnouncementLabel',
  liveQuestionCellAnnouncementIcon: 'liveQuestionCellAnnouncementIcon',
  liveQuestionCellAnnouncementBackground: 'liveQuestionCellAnnouncementBackground',
  liveQuestionCellAnswerLabel: 'liveQuestionCellAnswerLabel',
  liveQuestionCellAnswerIcon: 'liveQuestionCellAnswerIcon',
  liveQuestionCellAnswerBackground: 'liveQuestionCellAnswerBackground',
  liveQuestionsHostCellNameLabel: 'liveQuestionsHostCellNameLabel',
  liveQuestionsHostCellBadgeLabel: 'liveQuestionsHostCellBadgeLabel',
  liveQuestionsHostCellBadgePillView: 'liveQuestionsHostCellBadgePillView',
  liveQuestionsHostCellContainerView: 'liveQuestionsHostCellContainerView',
  liveQuestionsHostsListBackgroundView: 'liveQuestionsHostsListBackgroundView',
  liveQuestionComposerUserAvatar: 'liveQuestionComposerUserAvatar',
  liveQuestionComposerUserImage: 'liveQuestionComposerUserImage',
  liveQuestionComposerHintLabel: 'liveQuestionComposerHintLabel',
  liveQuestionComposerPillView: 'liveQuestionComposerPillView',
  liveQuestionTitleLabel: 'liveQuestionTitleLabel',
  liveQuestionPoweredByView: 'liveQuestionPoweredByView',
  liveQuestionBackgroundView: 'liveQuestionBackgroundView',
  liveQuestionStatusChipView: 'liveQuestionStatusChipView',
  liveQuestionStatusDotView: 'liveQuestionStatusDotView',
  liveQuestionStatusLabel: 'liveQuestionStatusLabel',
} as const;

export type IOSCustomViewType = (typeof IOSCustomUIViewType)[keyof typeof IOSCustomUIViewType];

export const AndroidCustomUIViewType = {
  commentCellDislikeImage: 'commentCellDislikeImage',
  commentCellDislikeText: 'commentCellDislikeText',
  commentCellLikeImage: 'commentCellLikeImage',
  commentCellLikeText: 'commentCellLikeText',
  commentCellUserImage: 'commentCellUserImage',
  commentCellUserAvatar: 'commentCellUserAvatar',
  commentCellDateText: 'commentCellDateText',
  commentCellOptionsImage: 'commentCellOptionsImage',
  commentCellUserText: 'commentCellUserText',
  commentCellReplyImage: 'commentCellReplyImage',
  commentCellFollowView: 'commentCellFollowView',
  commentCellCommentText: 'commentCellCommentText',
  commentCellReplyText: 'commentCellReplyText',
  commentCellCustomBadgeView: 'commentCellCustomBadgeView',
  commentCellCustomBadgeText: 'commentCellCustomBadgeText',
  commentCellPinnedView: 'commentCellPinnedView',
  commentCellEditorPickView: 'commentCellEditorPickView',
  commentCellTrustedView: 'commentCellTrustedView',
  commentCellAuthorView: 'commentCellAuthorView',
  commentCellAuthorText: 'commentCellAuthorText',
  commentCellAuthorImage: 'commentCellAuthorImage',
  commentCellModeratorView: 'commentCellModeratorView',
  commentCellUserIndicatorHolder: 'commentCellUserIndicatorHolder',
  commentCellUserIndicatorImage: 'commentCellUserIndicatorImage',
  commentCellAwaitingModerationView: 'commentCellAwaitingModerationView',
  commentCellExpandRepliesLabel: 'commentCellExpandRepliesLabel',
  commentCellExpandRepliesImage: 'commentCellExpandRepliesImage',
  commentCellExpandRepliesLoading: 'commentCellExpandRepliesLoading',
  commentCellUrlPreviewContainer: 'commentCellUrlPreviewContainer',
  commentCellUrlPreviewTitle: 'commentCellUrlPreviewTitle',
  commentCellUrlPreviewDescription: 'commentCellUrlPreviewDescription',
  commentCellUrlPreviewSiteName: 'commentCellUrlPreviewSiteName',
  userCommentDescLabel: 'userCommentDescLabel',
  userCommentOriginalImage: 'userCommentOriginalImage',
  userCommentOriginalTitle: 'userCommentOriginalTitle',
  userCommentContentLabel: 'userCommentContentLabel',
  userCommentSeparator: 'userCommentSeparator',
  userCommentDateLabel: 'userCommentDateLabel',
  userCellImage: 'userCellImage',
  userCellAvatarView: 'userCellAvatarView',
  userCellNameLabel: 'userCellNameLabel',
  userCellActionDateLabel: 'userCellActionDateLabel',
  userCellBadgeLabel: 'userCellBadgeLabel',
  userCellBadgeView: 'userCellBadgeView',
  userCellSeparator: 'userCellSeparator',
  userCellFollowView: 'userCellFollowView',
  userCellMuteView: 'userCellMuteView',
  postButton: 'postButton',
  postEditText: 'postEditText',
  postBackgroundView: 'postBackgroundView',
  postHeaderDescription: 'postHeaderDescription',
  postMetadataTitle: 'postMetadataTitle',
  postMetadataImage: 'postMetadataImage',
  postUserAvatar: 'postUserAvatar',
  postUserImage: 'postUserImage',
  postReplyToUserAvatar: 'postReplyToUserAvatar',
  postReplyToUserImage: 'postReplyToUserImage',
  postMetadataDescription: 'postMetadataDescription',
  postLoadingView: 'postLoadingView',
  writeReplyUserAvatar: 'writeReplyUserAvatar',
  writeReplyUserImage: 'writeReplyUserImage',
  bottomPickerView: 'bottomPickerView',
  bottomPickerTitleLabel: 'bottomPickerTitleLabel',
  bottomPickerLabel: 'bottomPickerLabel',
  bottomPickerIcon: 'bottomPickerIcon',
  profileNameText: 'profileNameText',
  profileUserAvatar: 'profileUserAvatar',
  profileUserImage: 'profileUserImage',
  profileActivityText: 'profileActivityText',
  profileCommentsText: 'profileCommentsText',
  profileMuteView: 'profileMuteView',
  profileNotificationSettingsImage: 'profileNotificationSettingsImage',
  profileCommunityTabText: 'profileCommunityTabText',
  profileCommunityTabView: 'profileCommunityTabView',
  profileMainTabText: 'profileMainTabText',
  profileFeedTabText: 'profileFeedTabText',
  profileLogoutText: 'profileLogoutText',
  profileLikesText: 'profileLikesText',
  profileFollowersText: 'profileFollowersText',
  profileBackgroundView: 'profileBackgroundView',
  profileFollowView: 'profileFollowView',
  conversationStarterBackgroundView: 'conversationStarterBackgroundView',
  conversationStarterHeaderLabel: 'conversationStarterHeaderLabel',
  conversationStarterTitleLabel: 'conversationStarterTitleLabel',
  conversationStarterDescriptionLabel: 'conversationStarterDescriptionLabel',
  conversationStarterFeaturedCommentLabel: 'conversationStarterFeaturedCommentLabel',
  conversationStarterActionButton: 'conversationStarterActionButton',
  conversationStarterMenuButton: 'conversationStarterMenuButton',
  conversationStarterLikeButton: 'conversationStarterLikeButton',
  conversationStarterLikeImage: 'conversationStarterLikeImage',
  conversationStarterLikeLabel: 'conversationStarterLikeLabel',
  conversationStarterDislikeButton: 'conversationStarterDislikeButton',
  conversationStarterDislikeImage: 'conversationStarterDislikeImage',
  conversationStarterDislikeLabel: 'conversationStarterDislikeLabel',
  conversationStarterReplyButton: 'conversationStarterReplyButton',
  conversationStarterReplyImage: 'conversationStarterReplyImage',
  conversationStarterReplyLabel: 'conversationStarterReplyLabel',
  previewCommentsBottomSeparator: 'previewCommentsBottomSeparator',
  previewEmptyCommentsView: 'previewEmptyCommentsView',
  previewTitleText: 'previewTitleText',
  previewCounterText: 'previewCounterText',
  previewSkeletonView: 'previewSkeletonView',
  previewNewCommentView: 'previewNewCommentView',
  previewPoweredBy: 'previewPoweredBy',
  previewAllComments: 'previewAllComments',
  previewSortImage: 'previewSortImage',
  previewUserImage: 'previewUserImage',
  previewUserAvatar: 'previewUserAvatar',
  previewUserPromptText: 'previewUserPromptText',
  previewLoginText: 'previewLoginText',
  previewAuthOrText: 'previewAuthOrText',
  previewSignupText: 'previewSignupText',
  previewSortText: 'previewSortText',
  previewCommentPrompt: 'previewCommentPrompt',
  previewPrivacyText: 'previewPrivacyText',
  previewBackgroundView: 'previewBackgroundView',
  previewFollowView: 'previewFollowView',
  previewHeaderView: 'previewHeaderView',
  previewNotificationBellView: 'previewNotificationBellView',
  previewNewCommentsView: 'previewNewCommentsView',
  previewNewCommentsViewText: 'previewNewCommentsViewText',
  previewUserSomeoneWritingLabel: 'previewUserSomeoneWritingLabel',
  previewNewCommentsNotificationView: 'previewNewCommentsNotificationView',
  previewSeeMoreCommentsButton: 'previewSeeMoreCommentsButton',
  trendingCarouselTitle: 'trendingCarouselTitle',
  trendingCarouselImage: 'trendingCarouselImage',
  trendingCarouselCount: 'trendingCarouselCount',
  trendingCarouselBackground: 'trendingCarouselBackground',
  trendingVerticalBackground: 'trendingVerticalBackground',
  trendingVerticalTitleLabel: 'trendingVerticalTitleLabel',
  trendingVerticalFullImage: 'trendingVerticalFullImage',
  trendingVerticalFullTitle: 'trendingVerticalFullTitle',
  trendingVerticalFullCount: 'trendingVerticalFullCount',
  trendingVerticalFullImageIcon: 'trendingVerticalFullImageIcon',
  trendingVerticalViewMoreButton: 'trendingVerticalViewMoreButton',
  chatPostButton: 'chatPostButton',
  chatPostImage: 'chatPostImage',
  chatPostLoading: 'chatPostLoading',
  chatEditText: 'chatEditText',
  chatLoading: 'chatLoading',
  chatLoadingMore: 'chatLoadingMore',
  chatEmptyView: 'chatEmptyView',
  chatCellContentLabel: 'chatCellContentLabel',
  chatCellDateLabel: 'chatCellDateLabel',
  chatCellUserNameLabel: 'chatCellUserNameLabel',
  notificationBellIcon: 'notificationBellIcon',
  notificationBellText: 'notificationBellText',
  notificationBellTextHolder: 'notificationBellTextHolder',
  notificationAvatarView: 'notificationAvatarView',
  notificationContentText: 'notificationContentText',
  notificationDateText: 'notificationDateText',
  notificationContentImage: 'notificationContentImage',
  notificationRemoveImage: 'notificationRemoveImage',
  notificationTrendingCountImage: 'notificationTrendingCountImage',
  notificationTrendingImage: 'notificationTrendingImage',
  notificationTrendingIcon: 'notificationTrendingIcon',
  notificationTodayGroupTitleLabel: 'notificationTodayGroupTitleLabel',
  notificationYesterdayGroupTitleLabel: 'notificationYesterdayGroupTitleLabel',
  notificationOlderGroupTitleLabel: 'notificationOlderGroupTitleLabel',
  notificationActiveGroupTitleLabel: 'notificationActiveGroupTitleLabel',
  reportBackgroundView: 'reportBackgroundView',
  reportStartDescriptionLabel: 'reportStartDescriptionLabel',
  reportStartButton: 'reportStartButton',
  reportStartCancelLabel: 'reportStartCancelLabel',
  reportPickReasonLabel: 'reportPickReasonLabel',
  reportReasonOptionLabel: 'reportReasonOptionLabel',
  reportListCancelLabel: 'reportListCancelLabel',
  reportChosenTitleLabel: 'reportChosenTitleLabel',
  reportChosenDescriptionLabel: 'reportChosenDescriptionLabel',
  reportChosenCancelLabel: 'reportChosenCancelLabel',
  reportThanksLabel: 'reportThanksLabel',
  reportThanksButton: 'reportThanksButton',
  reportCloseImage: 'reportCloseImage',
  liveQuestionCellUserAvatar: 'liveQuestionCellUserAvatar',
  liveQuestionCellUserImage: 'liveQuestionCellUserImage',
  liveQuestionCellUserNameLabel: 'liveQuestionCellUserNameLabel',
  liveQuestionCellDateLabel: 'liveQuestionCellDateLabel',
  liveQuestionCellContentLabel: 'liveQuestionCellContentLabel',
  liveQuestionCellLikeButton: 'liveQuestionCellLikeButton',
  liveQuestionCellLikeLabel: 'liveQuestionCellLikeLabel',
  liveQuestionCellDislikeButton: 'liveQuestionCellDislikeButton',
  liveQuestionCellDislikeLabel: 'liveQuestionCellDislikeLabel',
  liveQuestionCellReplyButton: 'liveQuestionCellReplyButton',
  liveQuestionCellOptionsButton: 'liveQuestionCellOptionsButton',
  liveQuestionCellReplyingToLabel: 'liveQuestionCellReplyingToLabel',
  liveQuestionCellPinnedView: 'liveQuestionCellPinnedView',
  liveQuestionCellHostPillView: 'liveQuestionCellHostPillView',
  liveQuestionCellSeparator: 'liveQuestionCellSeparator',
  liveQuestionCellAnnouncementLabel: 'liveQuestionCellAnnouncementLabel',
  liveQuestionCellAnnouncementIcon: 'liveQuestionCellAnnouncementIcon',
  liveQuestionCellAnnouncementBackground: 'liveQuestionCellAnnouncementBackground',
  liveQuestionCellAnswerLabel: 'liveQuestionCellAnswerLabel',
  liveQuestionCellAnswerIcon: 'liveQuestionCellAnswerIcon',
  liveQuestionCellAnswerBackground: 'liveQuestionCellAnswerBackground',
  liveQuestionCellPendingReviewIcon: 'liveQuestionCellPendingReviewIcon',
  liveQuestionCellPendingReviewLabel: 'liveQuestionCellPendingReviewLabel',
  liveQuestionCellReplyingToIcon: 'liveQuestionCellReplyingToIcon',
  liveQuestionsHostCellNameLabel: 'liveQuestionsHostCellNameLabel',
  liveQuestionsHostCellBadgeLabel: 'liveQuestionsHostCellBadgeLabel',
  liveQuestionsHostCellContainerView: 'liveQuestionsHostCellContainerView',
  liveQuestionComposerUserAvatar: 'liveQuestionComposerUserAvatar',
  liveQuestionComposerUserImage: 'liveQuestionComposerUserImage',
  liveQuestionComposerHintLabel: 'liveQuestionComposerHintLabel',
  liveQuestionComposerPillView: 'liveQuestionComposerPillView',
  liveQuestionComposerTextInput: 'liveQuestionComposerTextInput',
  liveQuestionComposerPostButton: 'liveQuestionComposerPostButton',
  liveQuestionTitleLabel: 'liveQuestionTitleLabel',
  liveQuestionPoweredByView: 'liveQuestionPoweredByView',
  liveQuestionBackgroundView: 'liveQuestionBackgroundView',
  liveQuestionStatusChipView: 'liveQuestionStatusChipView',
  liveQuestionStatusDotView: 'liveQuestionStatusDotView',
  liveQuestionStatusLabel: 'liveQuestionStatusLabel',
  liveQuestionLoginButton: 'liveQuestionLoginButton',
  liveQuestionFilterButton: 'liveQuestionFilterButton',
  liveQuestionFilterSeparator: 'liveQuestionFilterSeparator',
  liveQuestionEmptyStateTitleLabel: 'liveQuestionEmptyStateTitleLabel',
  liveQuestionEmptyStateTextLabel: 'liveQuestionEmptyStateTextLabel',
  liveQuestionEmptyStateIcon: 'liveQuestionEmptyStateIcon',
  pollBackgroundView: 'pollBackgroundView',
  pollHeaderLabel: 'pollHeaderLabel',
  pollQuestionLabel: 'pollQuestionLabel',
  pollMenuButton: 'pollMenuButton',
  pollPrimaryButton: 'pollPrimaryButton',
  pollSecondaryButton: 'pollSecondaryButton',
  pollMessageTitleLabel: 'pollMessageTitleLabel',
  pollMessageTextLabel: 'pollMessageTextLabel',
  pollOptionLabel: 'pollOptionLabel',
  pollOptionPercentageLabel: 'pollOptionPercentageLabel',
  pollOptionVotedImage: 'pollOptionVotedImage',
  pollOptionRadioImage: 'pollOptionRadioImage',
  pollOptionFillView: 'pollOptionFillView',
  pollOptionContainerView: 'pollOptionContainerView',
  pollQuizVerdictLabel: 'pollQuizVerdictLabel',
  pollQuizVerdictImage: 'pollQuizVerdictImage',
  pollQuizExplanationLabel: 'pollQuizExplanationLabel',
} as const;

export type AndroidCustomViewType =
  (typeof AndroidCustomUIViewType)[keyof typeof AndroidCustomUIViewType];

export const CustomUIViewType = {
  ...IOSCustomUIViewType,
  ...AndroidCustomUIViewType,
} as const;

export type VFCustomUIViewType = (typeof CustomUIViewType)[keyof typeof CustomUIViewType];

export type ActionCallbackType =
  | 'writeNewCommentPressed'
  | 'trendingArticlePressed'
  | 'openProfilePressed'
  | 'seeMoreCommentsPressed'
  | 'notificationPressed'
  | 'commentPosted'
  | 'replyPosted'
  | 'authPressed'
  | 'closeNewCommentPressed'
  | 'closeProfilePressed'
  | 'commentLiked'
  | 'commentDisliked'
  | 'writeNewQuestionPressed'
  | 'bellPressed';

export type ActionCallbackPayload =
  | {
      type: 'writeNewCommentPressed';
      actionType?: 'create' | 'edit' | 'reply';
      content?: string;
    }
  | {
      type: 'trendingArticlePressed';
      containerId?: string;
      articleUrl?: string;
    }
  | {
      type: 'openProfilePressed';
      userUUID?: string;
      presentationType?: 'profile' | 'feed';
    }
  | {
      type: 'seeMoreCommentsPressed';
    }
  | {
      type: 'notificationPressed';
      presentationType?: 'profile' | 'content' | 'liveQuestions' | 'url';
      userUUID?: string;
      containerUUID?: string;
      contentUUID?: string;
      containerId?: string;
      articleUrl?: string;
      articleTitle?: string;
      url?: string;
    }
  | {
      type: 'commentPosted';
      content?: string;
    }
  | {
      type: 'replyPosted';
      content?: string;
    }
  | {
      type: 'authPressed';
      requireLogin?: boolean;
      promptType?: ViafouraAuthPromptType;
    }
  | {
      type: 'closeNewCommentPressed';
    }
  | {
      type: 'closeProfilePressed';
    }
  | {
      type: 'commentLiked';
      content?: string;
    }
  | {
      type: 'commentDisliked';
      content?: string;
    }
  | {
      type: 'writeNewQuestionPressed';
      actionType?: 'question' | 'reply' | 'answer';
      content?: string;
    }
  | {
      type: 'bellPressed';
      userUUID?: string;
    };

export type PreviewCommentsHeightChangedPayload = {
  newHeight: number;
  containerId: string;
};

export type PreviewCommentsAuthNeededPayload = ViafouraAuthNeededPayload;

export type PreviewCommentsOpenProfilePayload = {
  userUUID: string;
  presentationType?: string;
};

export type PreviewCommentsNewCommentPayload = {
  content?: string;
  actionType?: string;
};

export type PreviewCommentsArticlePressedPayload = {
  articleUrl: string;
  containerId: string;
};

export type PreviewCommentsAdSlotRequestedPayload = {
  position: number;
  containerId: string;
};

export type ViafouraAdSlotRenderInfo = {
  position: number;
};

export type ViafouraProfileStyle = 'legacy' | 'unity';

export type PreviewCommentsViewProps = {
  containerId: string;
  authorId?: string;
  authorIds?: string[];
  articleUrl: string;
  articleTitle: string;
  articleSubtitle?: string;
  articleThumbnailUrl: string;
  syndicationKey?: string;
  focusedContentUUID?: string;
  /** Comments fetched per page, and replies per "load more replies". Defaults to 10. Read once at creation. */
  limit?: number;
  /** Replies loaded under each comment with the page. `0` loads none. Defaults to 2. Read once at creation. */
  replyLimit?: number;
  darkMode?: boolean;
  theme?: VFCustomUITheme;
  colors?: ViafouraColors;
  fonts?: ViafouraFonts;
  profileStyle?: ViafouraProfileStyle;
  onHeightChanged?: (event: { nativeEvent: PreviewCommentsHeightChangedPayload }) => void;
  onAuthNeeded?: (event: { nativeEvent: PreviewCommentsAuthNeededPayload }) => void;
  onOpenProfile?: (event: { nativeEvent: PreviewCommentsOpenProfilePayload }) => void;
  onNewComment?: (event: { nativeEvent: PreviewCommentsNewCommentPayload }) => void;
  onArticlePressed?: (event: { nativeEvent: PreviewCommentsArticlePressedPayload }) => void;
  onAction?: (event: { nativeEvent: ActionCallbackPayload }) => void;
  adInterval?: number;
  firstAdPosition?: number;
  adHeight?: number;
  renderAd?: (info: ViafouraAdSlotRenderInfo) => React.ReactNode;
  onAdSlotRequested?: (event: { nativeEvent: PreviewCommentsAdSlotRequestedPayload }) => void;
  style?: StyleProp<ViewStyle>;
};

export type ProfileAuthNeededPayload = ViafouraAuthNeededPayload;

export type ProfileViewProps = {
  userUUID: string;
  presentationType?: 'profile' | 'feed';
  profileStyle?: ViafouraProfileStyle;
  darkMode?: boolean;
  theme?: VFCustomUITheme;
  colors?: ViafouraColors;
  fonts?: ViafouraFonts;
  onAuthNeeded?: (event: { nativeEvent: ProfileAuthNeededPayload }) => void;
  onCloseProfile?: (event: { nativeEvent: Record<string, never> }) => void;
  onAction?: (event: { nativeEvent: ActionCallbackPayload }) => void;
  style?: StyleProp<ViewStyle>;
};

export type NewCommentHeightChangedPayload = PreviewCommentsHeightChangedPayload;
export type NewCommentAuthNeededPayload = PreviewCommentsAuthNeededPayload;

export type NewCommentViewProps = {
  newCommentActionType: 'create' | 'edit' | 'reply';
  content?: string; // UUID as string
  containerId: string;
  syndicationKey?: string;
  articleTitle: string;
  articleSubtitle?: string;
  articleUrl: string;
  articleThumbnailUrl: string;
  darkMode?: boolean;
  theme?: VFCustomUITheme;
  colors?: ViafouraColors;
  fonts?: ViafouraFonts;
  onHeightChanged?: (event: { nativeEvent: NewCommentHeightChangedPayload }) => void;
  onAuthNeeded?: (event: { nativeEvent: NewCommentAuthNeededPayload }) => void;
  onCloseNewComment?: (event: { nativeEvent: Record<string, never> }) => void;
  onAction?: (event: { nativeEvent: ActionCallbackPayload }) => void;
  style?: StyleProp<ViewStyle>;
};

export type ConversationStarterHeightChangedPayload = PreviewCommentsHeightChangedPayload;
export type ConversationStarterAuthNeededPayload = PreviewCommentsAuthNeededPayload;
export type ConversationStarterOpenProfilePayload = PreviewCommentsOpenProfilePayload;
export type ConversationStarterNewCommentPayload = PreviewCommentsNewCommentPayload;

export type ConversationStarterViewProps = {
  containerId: string;
  articleUrl: string;
  articleTitle: string;
  articleSubtitle?: string;
  articleThumbnailUrl: string;
  syndicationKey?: string;
  title?: string;
  description?: string;
  minimumCommentCount?: number;
  darkMode?: boolean;
  theme?: VFCustomUITheme;
  colors?: ViafouraColors;
  fonts?: ViafouraFonts;
  profileStyle?: ViafouraProfileStyle;
  onHeightChanged?: (event: { nativeEvent: ConversationStarterHeightChangedPayload }) => void;
  onAuthNeeded?: (event: { nativeEvent: ConversationStarterAuthNeededPayload }) => void;
  onOpenProfile?: (event: { nativeEvent: ConversationStarterOpenProfilePayload }) => void;
  onNewComment?: (event: { nativeEvent: ConversationStarterNewCommentPayload }) => void;
  onSeeMoreComments?: (event: { nativeEvent: Record<string, never> }) => void;
  onAction?: (event: { nativeEvent: ActionCallbackPayload }) => void;
  style?: StyleProp<ViewStyle>;
};

export type LiveQuestionsHeightChangedPayload = {
  newHeight: number;
  containerId: string;
};

export type LiveQuestionsAuthNeededPayload = ViafouraAuthNeededPayload;

export type LiveQuestionsOpenProfilePayload = {
  userUUID: string;
  presentationType?: string;
};

export type LiveQuestionsViewProps = {
  containerId: string;
  articleUrl: string;
  articleTitle: string;
  articleSubtitle?: string;
  articleThumbnailUrl: string;
  title?: string;
  sectionUUID?: string;
  focusedContentUUID?: string;
  limit?: number;
  replyLimit?: number;
  darkMode?: boolean;
  theme?: VFCustomUITheme;
  colors?: ViafouraColors;
  fonts?: ViafouraFonts;
  profileStyle?: ViafouraProfileStyle;
  onHeightChanged?: (event: { nativeEvent: LiveQuestionsHeightChangedPayload }) => void;
  onAuthNeeded?: (event: { nativeEvent: LiveQuestionsAuthNeededPayload }) => void;
  onOpenProfile?: (event: { nativeEvent: LiveQuestionsOpenProfilePayload }) => void;
  onAction?: (event: { nativeEvent: ActionCallbackPayload }) => void;
  style?: StyleProp<ViewStyle>;
};

export type PollHeightChangedPayload = {
  newHeight: number;
  containerId: string;
};

export type PollAuthNeededPayload = ViafouraAuthNeededPayload;

export type PollTarget =
  | { containerId: string; contentContainerUUID?: undefined }
  | { contentContainerUUID: string; containerId?: undefined };

export type NotificationBellPressedPayload = {
  userUUID: string;
};

export type NotificationBellAuthNeededPayload = ViafouraAuthNeededPayload;

export type NotificationBellViewProps = {
  darkMode?: boolean;
  theme?: VFCustomUITheme;
  colors?: ViafouraColors;
  fonts?: ViafouraFonts;
  profileStyle?: ViafouraProfileStyle;
  elevationEnabled?: boolean;
  backgroundColorEnabled?: boolean;
  onBellPressed?: (event: { nativeEvent: NotificationBellPressedPayload }) => void;
  onAuthNeeded?: (event: { nativeEvent: NotificationBellAuthNeededPayload }) => void;
  onAction?: (event: { nativeEvent: ActionCallbackPayload }) => void;
  style?: StyleProp<ViewStyle>;
};

export type PollViewProps = PollTarget & {
  sectionUUID?: string;
  darkMode?: boolean;
  theme?: VFCustomUITheme;
  colors?: ViafouraColors;
  fonts?: ViafouraFonts;
  onHeightChanged?: (event: { nativeEvent: PollHeightChangedPayload }) => void;
  onAuthNeeded?: (event: { nativeEvent: PollAuthNeededPayload }) => void;
  onAction?: (event: { nativeEvent: ActionCallbackPayload }) => void;
  style?: StyleProp<ViewStyle>;
};
