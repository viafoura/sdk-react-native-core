# @viafoura/sdk-react-native

The Viafoura SDK for React Native. It wraps the native iOS and Android SDKs as
React Native views and modules, so there are no native files to copy into your
app.

| Bundled native SDK | Version |
| --- | --- |
| iOS `ViafouraSDK.xcframework` | 1.3.22 |
| Android `com.viafoura:android` | 2.1.29 |

## Contents

- [Requirements](#requirements)
- [Install](#install)
- [Quick start](#quick-start)
- [Platform support](#platform-support)
- [Authentication](#authentication)
- [Data tracking and consent](#data-tracking-and-consent)
- [Comment count](#comment-count)
- [Trending articles](#trending-articles)
- [Notifications](#notifications)
- [Follows](#follows)
- [Reader profiles](#reader-profiles)
- [Views](#views)
  - [Shared props](#shared-props)
  - [PreviewCommentsView](#previewcommentsview)
  - [ConversationStarterView](#conversationstarterview)
  - [LiveQuestionsView](#livequestionsview)
  - [PollView](#pollview)
  - [NotificationBellView](#notificationbellview)
  - [ProfileView](#profileview-android-only)
  - [NewCommentView](#newcommentview-android-only)
- [Action events](#action-events)
- [Theming](#theming)
- [Custom UI](#custom-ui)
- [Ads](#ads)
- [Sample apps](#sample-apps)
- [Development](#development)

## Requirements

| | |
| --- | --- |
| React Native | 0.81+ (verified on 0.81.5) |
| Architecture | New architecture (Fabric, through the interop layer) and the legacy bridge |
| iOS | 13.0+, Xcode 16+ |
| Android | minSdk 24, compileSdk 35 |

Expo Go is not supported: the package contains native code, so it needs a
development build.

## Install

This is a standard React Native module. It autolinks in **bare React Native apps**
and in **Expo apps that run prebuild**. There is one package and one integration
path for both.

```
npm install @viafoura/sdk-react-native
```

### Bare React Native

```
cd ios && RCT_USE_RN_DEP=1 pod install
```

`RCT_USE_RN_DEP=1` makes CocoaPods use React Native's prebuilt dependency
artifacts. Without it, CocoaPods compiles `fmt` 11.0.2 (pinned by `RCT-Folly`)
from source, which fails under Xcode 26. You can put it in your `Podfile`
instead so nobody has to remember it:

```ruby
ENV['RCT_USE_RN_DEP'] ||= '1'
```

Android needs nothing beyond `npm install`. Gradle autolinking registers
`ViafouraPackage` for you.

### Expo

```
npx expo prebuild
```

Prebuild already uses the prebuilt dependency artifacts, so no extra flag is
needed. No config plugin is required, and nothing goes in `app.json`.

### Removing a direct ViafouraCore dependency

If your `Podfile` has `pod 'ViafouraCore'`, delete it. This package vendors the
same `ViafouraSDK.xcframework`, and CocoaPods refuses to install both:

```
[!] The '<YourApp>' target has frameworks with conflicting names: viafourasdk.xcframework.
```

## Quick start

Initialize once at startup, then render a view. Every view reports its own
height through `onHeightChanged`, so the usual pattern is to keep the height in
state and place the view inside your article's `ScrollView`:

```tsx
import { useEffect, useState } from 'react';
import { ScrollView } from 'react-native';
import Viafoura, { PreviewCommentsView } from '@viafoura/sdk-react-native';

export function Article() {
  const [height, setHeight] = useState(400);

  useEffect(() => {
    Viafoura.initialize('SITE_UUID', 'your.domain.com', __DEV__).catch(console.warn);
  }, []);

  return (
    <ScrollView>
      <PreviewCommentsView
        containerId="YOUR_CONTAINER_ID"
        articleUrl="https://example.com/article"
        articleTitle="Title"
        articleThumbnailUrl="https://example.com/thumb.jpg"
        style={{ height }}
        onHeightChanged={({ nativeEvent }) => setHeight(nativeEvent.newHeight)}
        onAuthNeeded={() => navigation.navigate('Login')}
      />
    </ScrollView>
  );
}
```

`initialize` is idempotent for the same site. Calling it again with a different
`siteUUID`/`siteDomain` rejects.

## Platform support

| Export | iOS | Android |
| --- | --- | --- |
| `Viafoura` (initialize, auth) | yes | yes |
| `Viafoura` (notifications, follows, reader profiles) | yes | yes |
| `PreviewCommentsView` | yes | yes |
| `ConversationStarterView` | yes | yes |
| `LiveQuestionsView` | yes | yes |
| `PollView` | yes | yes |
| `NotificationBellView` | yes | yes |
| `ViafouraAdSlot` | yes | yes |
| `ViafouraCustomUI` | yes | yes |
| `ProfileView` | renders empty | yes |
| `NewCommentView` | renders empty | yes |

### Profiles and the comment composer differ per platform

When a user taps an avatar or "write a comment", the two platforms behave
differently, and your navigation code has to account for it:

- **iOS** presents the profile and the comment composer itself, as native modals
  on top of the current screen. It still emits `onOpenProfile` and
  `onNewComment` so you can track them, but if you also navigate on those events
  you will show the screen twice.
- **Android** only emits the events. Your app navigates to a screen that renders
  `ProfileView` or `NewCommentView`.

`NotificationBellView` follows the same split: iOS opens the user's notifications
itself, Android emits `onBellPressed` for you to navigate to a `ProfileView` with
`presentationType="feed"`. Tapping a notification is an `onAction` event on both
platforms; see [Opening a notification](#opening-a-notification).

```tsx
import { Platform } from 'react-native';

<PreviewCommentsView
  {...articleProps}
  onOpenProfile={({ nativeEvent }) => {
    if (Platform.OS !== 'android') return;
    navigation.navigate('Profile', {
      userUUID: nativeEvent.userUUID,
      presentationType: nativeEvent.presentationType ?? 'profile',
    });
  }}
  onNewComment={({ nativeEvent }) => {
    if (Platform.OS !== 'android') return;
    navigation.navigate('NewComment', {
      newCommentActionType: nativeEvent.actionType ?? 'create',
      content: nativeEvent.content,
    });
  }}
/>
```

Login is the exception: neither platform ships a login screen. `onAuthNeeded`
fires on both and your app shows its own UI backed by the [auth API](#authentication).

#### Profile style

Both native SDKs ship two profile layouts, selected with `profileStyle`:

| Value | Layout |
| --- | --- |
| `legacy` | The full-screen profile with Feed, Profile and Community segments. |
| `unity` | The profile tray that matches the Viafoura web experience: a menu switches between Notifications, Community and Profile, other users open on their own member screen, and the logged-in user can edit their profile in place. |

Because of the split above, the prop lives in two places. On iOS pass it to the
view that opens the profile (`PreviewCommentsView`, `ConversationStarterView`,
`LiveQuestionsView`, `NotificationBellView`), since the SDK presents the profile
from there. On Android pass it to `ProfileView`. Setting it on both costs nothing: each platform ignores
the one it does not use.

```tsx
<PreviewCommentsView {...articleProps} profileStyle="unity" onOpenProfile={openProfile} />

<ProfileView userUUID={userUUID} profileStyle="unity" style={{ flex: 1 }} />
```

`profileStyle` is read when the profile is created, so it applies to the next
profile opened. Changing it on a mounted Android `ProfileView` has no effect
until the view remounts.

## Authentication

All methods return a promise and reject with an `Error` on failure.

```ts
import Viafoura from '@viafoura/sdk-react-native';

await Viafoura.initialize(siteUUID, siteDomain, enableLogging?);
await Viafoura.login(email, password);
await Viafoura.signup(name, email, password);
await Viafoura.socialLogin(token, provider?);
await Viafoura.loginRadiusLogin(token, provider?);
await Viafoura.openIdLogin(token);
await Viafoura.cookieLogin(token);
await Viafoura.resetPassword(email);
await Viafoura.logout();
const { isLoggedIn, userUUID } = await Viafoura.getUserLoginStatus();
```

`getUserLoginStatus` reports the session the native SDK currently holds.
`userUUID` is only present when `isLoggedIn` is true.

A minimal login screen, as used by both sample apps:

```tsx
const [error, setError] = useState<string | null>(null);

async function submit() {
  try {
    await Viafoura.login(email, password);
    navigation.goBack();
  } catch (err) {
    setError(err instanceof Error ? err.message : String(err));
  }
}
```

The session lives in the native SDK, so there is no token to pass to the views.
Both sample apps simply navigate back once `login` resolves.

## Data tracking and consent

```ts
await Viafoura.setDataTrackingEnabled(false);
```

Turns the SDK's analytics events on or off on both platforms. While disabled,
no page view, engagement, interaction or ad-tracking event is sent, and on iOS
the advertising identifier is not read. The API calls that load and post
comments and authenticate users are unaffected.

The setting defaults to `true` and lives in memory only. Apply it on every
launch, and call it **before** `initialize`: initialization starts lifecycle
tracking, and the first engagement event fires when the app next comes to the
foreground. Calling it later still takes effect immediately for every event
after that.

With a consent manager, read the consent state first and re-apply the setting
whenever it changes:

```ts
async function applyConsent(analyticsAllowed: boolean) {
  await Viafoura.setDataTrackingEnabled(analyticsAllowed);
}

await applyConsent(await consent.isAllowed('analytics'));
await Viafoura.initialize(siteUUID, siteDomain);
consent.onChange('analytics', applyConsent);
```

## Comment count

```ts
const count = await Viafoura.getCommentCount(containerId, syndicationKey?);
```

Returns the number of visible comments on an article's container without
rendering a view, for article lists, teasers and badges. `containerId` is the
same value you pass to the views, and `syndicationKey` is only needed for
syndicated containers. Call it after `initialize`.

A container that has no comments yet resolves to `0`. The promise rejects when
the container id is empty, the SDK is not initialized, or on Android when the
request fails. iOS resolves to `0` when the request fails.

### Several containers at once

```ts
const counts = await Viafoura.getCommentCounts(containerIds, { sectionUUID? });
// { 'article-1': 12, 'article-2': 0 }
```

Fetches the visible comment counts for a whole list in one request instead of
one `getCommentCount` call per article. It resolves to an object keyed by
container id. Every id you pass is a key, and a container Viafoura has never
seen comes back as `0`. Duplicate ids are sent once, and an empty array
resolves to `{}` without a request. `sectionUUID` defaults to the site UUID
passed to `initialize`.

Unlike `getCommentCount`, this method does not accept a `syndicationKey`,
because neither native SDK sends one on the bulk request.

The promise rejects when an id is empty, `sectionUUID` is not a UUID, the SDK is
not initialized, or on Android when the device cannot reach the server. **A
failed request does not always reject:** iOS resolves every container to `0` on
any failure, and Android does the same when the server answers with an error
status. A list where every count is `0` can therefore also mean the request
failed. That is a limitation of the native SDKs this method calls.

## Trending articles

```ts
const articles = await Viafoura.getTrendingArticles({
  limit: 5,
  trendWindow: 3,
  daysPublished: 7,
});
```

Returns the site's most-commented articles, sorted by comment count, for a
"most discussed" list or recirculation module. Each entry has `containerId`,
`contentContainerUUID`, `title`, `url`, `commentCount` and `datePublished`
(Unix milliseconds), plus `summary` and `imageUrl` when the article has them.
`containerId` can be passed straight to the views or to `getCommentCount`.

All options are optional and default to the values shown, which match the web
trending component. `trendWindow` is the number of hours of comment activity
to rank on, between 1 and 48. `daysPublished` only considers articles published
within that many days; pass `0` to rank articles of any age. The promise rejects
when the SDK is not initialized or the request fails.

## Notifications

These read the signed-in reader's notifications for your own inbox, badge or
digest UI. `NotificationBellView` already shows a count and opens the SDK's
list; use these when you want to draw it yourself. Call them after
`initialize`, once the reader is signed in.

```ts
const unread = await Viafoura.getNewNotificationCount();

const { notifications, broadcasts } = await Viafoura.getNotifications();
const ids = notifications.flatMap((n) => n.events.map((e) => e.notificationUUID));
await Viafoura.markNotificationsSeen(ids);
await Viafoura.markNotificationsRead([ids[0]]);
await Viafoura.removeNotifications([ids[0]]);
```

| Method | Resolves to |
| --- | --- |
| `getNewNotificationCount()` | `number`, the unread count `NotificationBellView` shows |
| `getNotifications()` | `{ notifications, broadcasts }` |
| `markNotificationsSeen(notificationUUIDs)` | `void` |
| `markNotificationsRead(notificationUUIDs)` | `void` |
| `removeNotifications(notificationUUIDs)` | `void` |

A `ViafouraNotification` is a group: several likes on one comment arrive as one
entry of `type: 'like'` with one item in `events` per actor. Each event has the
`notificationUUID` to mark or remove, the `actorUUID` (pass it to `getUserInfo`
for a name and avatar), the `contentUUID` of the comment it is about, its
`status` (`new`, `seen` or `read`) and `time`. The group carries the article's
`contentContainerUUID`; the API does not send the article's title or URL, so
map it to your own article data. A `ViafouraBroadcast` is a site or topic
announcement and does carry its `title`, `description`, `url` and `imageUrl`.

The list matches what the SDK's own notification list shows: removal records
(`reply_removed`, `answer_removed`, `reply_deleted`) and types this SDK
version does not recognise are dropped, and a reply or answer whose content was
later removed loses that event. All times are Unix milliseconds.

## Follows

```ts
const followers = await Viafoura.getFollowers();      // page 1
const following = await Viafoura.getFollowing(2);     // page 2
const count = await Viafoura.getFollowerCount(userUUID);
if (!(await Viafoura.isFollowingUser(userUUID))) {
  await Viafoura.followUser(userUUID);
}
await Viafoura.unfollowUser(userUUID);
```

`getFollowers` and `getFollowing` list the signed-in reader's followers and the
people they follow, a page at a time. Each page is `{ total, hasMore, users }`
and each user is `{ userUUID, subscriptionUUID, dateCreated }`; resolve names
and avatars with `getUserInfo`. `getFollowerCount` works for any member.
`followUser` and `unfollowUser` need a signed-in reader.

## Reader profiles

```ts
const user = await Viafoura.getUserInfo(userUUID);
const stats = await Viafoura.getUserStats(userUUID);

let page = await Viafoura.getUserComments(userUUID, { limit: 10 });
if (page.moreAvailable && page.nextCursor) {
  page = await Viafoura.getUserComments(userUUID, { limit: 10, startingFrom: page.nextCursor });
}
```

| Method | Resolves to |
| --- | --- |
| `getUserInfo(userUUID)` | `{ userUUID, name, avatarUrl?, avatarSmallUrl? }` |
| `getUserStats(userUUID)` | `{ contentCreated, likesReceived, likesCreated, dislikesReceived, dislikesCreated }` |
| `getUserComments(userUUID, { limit?, startingFrom? })` | `{ comments, moreAvailable, nextCursor? }` |

Pass the signed-in reader's `userUUID` from `getUserLoginStatus` for their own
profile, or any member's from a notification or follow list. Each comment has
`contentUUID`, `contentContainerUUID`, `threadUUID`, `content`, `dateCreated`,
`totalLikes` and `totalReplies`. `limit` defaults to 10. `getUserStats` and
`getUserComments` reject when the SDK is not initialized.

UUIDs are accepted in either case, but the case they come back in differs
between platforms (iOS returns them upper case), so compare them
case-insensitively. Every method in these three
sections rejects on an invalid UUID or a failed request.

On iOS, ViafouraSDK 1.3.20 keeps the fields of the notification, follower,
profile-stats and comment responses internal. The bridge reads them by
reflection, keyed by the API's field names. If a future SDK renames one of
those fields, the value comes back empty (`""` or `0`) rather than failing, so
check these methods after bumping `iosSdkVersion`.

## Views

### Shared props

Every view takes these. Article metadata identifies the page the comments belong
to and is required wherever it appears. `PollView` is the exception: a poll is
tied to its container rather than to an article, so it takes no article
metadata and no `syndicationKey`.

| Prop | Type | Meaning |
| --- | --- | --- |
| `containerId` | `string` | Required. The Viafoura container. |
| `articleUrl`, `articleTitle`, `articleThumbnailUrl` | `string` | Required article metadata. |
| `articleSubtitle` | `string` | Optional article metadata. |
| `syndicationKey` | `string` | Shares one conversation across several articles. Not on `LiveQuestionsView`. |
| `darkMode` | `boolean` | Legacy theme switch. `theme` wins when both are set. |
| `theme` | `'light' \| 'dark'` | See [Theming](#theming). Applies live. |
| `colors` | `ViafouraColors` | Primary colours. See [Colors](#colors). |
| `fonts` | `ViafouraFonts` | Font family per weight. See [Fonts](#fonts). |
| `style` | `ViewStyle` | Give the view a `height`; see `onHeightChanged`. |
| `onHeightChanged` | event | `{ newHeight, containerId }`. Fires whenever the native content height changes. |
| `onAuthNeeded` | event | `{ requireLogin, promptType? }`. The user tried something that needs an account. See [Sign-in prompts](#sign-in-prompts). |
| `onAction` | event | Every native action as one stream. See [Action events](#action-events). |

Props that configure the native session (`containerId`, article metadata,
`syndicationKey`, `colors`, `fonts`, `limit`, `adInterval` and the like) are
read once when the native view is created. Changing them later has no effect
until the view remounts; give the view a `key` if you need to swap containers.
`theme` and `darkMode` are the exception and apply live.

On the native side every event is registered under a Viafoura-specific name:
`onHeightChanged` travels as `topViafouraHeightChanged` with registration name
`onViafouraHeightChanged`, and so on for the rest. React Native keeps a single
process-wide map of view-manager event names, so a generic `topHeightChanged`
would be overwritten by any other linked library that exports the same name and
whichever registered first would silently stop receiving events. The wrappers in
`src/` translate the public prop names, so this only matters if you render the
native components yourself through `requireNativeComponent`: pass the
`onViafoura*` props there.

### PreviewCommentsView

The comment list for an article: header, sort control, comment cells with
replies, "see more" and the trending carousel. Both platforms.

On Android the list keeps its loaded comments while another screen is
pushed over it; it is torn down and refetched only when the component unmounts.

```tsx
import { PreviewCommentsView } from '@viafoura/sdk-react-native';

<PreviewCommentsView
  containerId="YOUR_CONTAINER_ID"
  articleUrl="https://example.com/article"
  articleTitle="Title"
  articleSubtitle="Subtitle"
  articleThumbnailUrl="https://example.com/thumb.jpg"
  authorIds={["AUTHOR_ID", "CO_AUTHOR_ID"]}
  theme="light"
  colors={{ colorPrimary: '#1D5EFF', colorPrimaryLight: '#E8F0FF' }}
  style={{ height }}
  onHeightChanged={({ nativeEvent }) => setHeight(nativeEvent.newHeight)}
  onAuthNeeded={() => navigation.navigate('Login')}
  onOpenProfile={openProfile}
  onNewComment={openNewComment}
  onArticlePressed={({ nativeEvent }) => openArticle(nativeEvent.articleUrl)}
  onAction={({ nativeEvent }) => console.log(nativeEvent)}
/>
```

| Prop | Default | Meaning |
| --- | --- | --- |
| `authorId` | — | Marks comments by this user with the author badge. Shorthand for a one-element `authorIds`. |
| `authorIds` | `[]` | Marks comments by any of these users with the author badge. Merged with `authorId`. Values are Viafoura user ids; Android also accepts a social login id or email. |
| `focusedContentUUID` | — | Opens scrolled to this comment or reply, loading its thread if it is not on the first page. Must be a UUID; anything else is ignored and the list opens normally. Read once at creation, so give the view a `key` (for example the UUID itself) to focus a different comment on a screen that is already mounted. |
| `limit` | `10` | Comments fetched per page, and replies fetched each time "load more replies" is tapped. Values below 1 use the default. Read once at creation. |
| `replyLimit` | `2` | Replies loaded under each comment along with the page; `0` loads none. Read once at creation. |
| `adInterval`, `firstAdPosition`, `adHeight`, `renderAd`, `onAdSlotRequested` | ads off | See [Ads](#ads). |
| `profileStyle` | `legacy` | iOS only. Layout of the profile the SDK presents on `onOpenProfile`. See [Profile style](#profile-style). |

| Event | Payload | Fires when |
| --- | --- | --- |
| `onOpenProfile` | `{ userUUID, presentationType }` | An avatar or name is tapped. `presentationType` is `profile` or `feed`. |
| `onNewComment` | `{ actionType, content }` | Android: the composer should open; `actionType` is `create`, `edit` or `reply` and `content` the UUID being edited or replied to. iOS: a comment was posted; `content` is the new comment's UUID. |
| `onArticlePressed` | `{ articleUrl, containerId }` | A trending article is tapped. |

### ConversationStarterView

A compact engagement prompt: a headline, a featured comment and a call to
action. Place it above the article body or wherever you want to pull readers
into the conversation. Both platforms.

```tsx
import { ConversationStarterView } from '@viafoura/sdk-react-native';

<ConversationStarterView
  containerId="YOUR_CONTAINER_ID"
  articleUrl="https://example.com/article"
  articleTitle="Title"
  articleThumbnailUrl="https://example.com/thumb.jpg"
  title="Join the conversation"
  description="Tell us what you think."
  minimumCommentCount={3}
  style={{ height }}
  onHeightChanged={({ nativeEvent }) => setHeight(nativeEvent.newHeight)}
  onSeeMoreComments={() => scrollToComments()}
  onAuthNeeded={() => navigation.navigate('Login')}
  onOpenProfile={openProfile}
  onNewComment={openNewComment}
/>
```

| Prop | Default | Meaning |
| --- | --- | --- |
| `title` | SDK default | Headline. |
| `description` | SDK default | Body text under the headline. |
| `minimumCommentCount` | SDK default | Hide the featured comment until the container has this many comments. |
| `profileStyle` | `legacy` | iOS only. Layout of the profile the SDK presents on `onOpenProfile`. See [Profile style](#profile-style). |

Events: `onSeeMoreComments` (the call to action), `onOpenProfile`,
`onNewComment` and `onAction`. Start it at `height: 0` and let `onHeightChanged`
grow it, so the starter takes no space until it has content.

### LiveQuestionsView

A live question-and-answer session for a container. Both platforms.

```tsx
import { LiveQuestionsView } from '@viafoura/sdk-react-native';

<LiveQuestionsView
  containerId="YOUR_CONTAINER_ID"
  articleUrl="https://example.com/article"
  articleTitle="Title"
  articleThumbnailUrl="https://example.com/thumb.jpg"
  title="Live Q&A"
  style={{ height }}
  onHeightChanged={({ nativeEvent }) => setHeight(nativeEvent.newHeight)}
  onAuthNeeded={() => navigateToLogin()}
  onOpenProfile={({ nativeEvent }) => openProfile(nativeEvent.userUUID)}
  onAction={({ nativeEvent }) => console.log(nativeEvent)}
/>
```

| Prop | Default | Meaning |
| --- | --- | --- |
| `title` | SDK default | Heading shown above the session. |
| `sectionUUID` | — | Scopes the session to a section. Must be a UUID. |
| `focusedContentUUID` | — | Opens with this question focused. Must be a UUID. |
| `limit` | `10` | Questions fetched per page. |
| `replyLimit` | `2` | Replies fetched per question. |
| `profileStyle` | `legacy` | iOS only. Layout of the profile the SDK presents on `onOpenProfile`. See [Profile style](#profile-style). |

Events: `onHeightChanged`, `onAuthNeeded`, `onOpenProfile`, and `onAction`.

#### Composer

Asking a question, replying, or answering opens the SDK's Live Q&A composer. The
view presents it natively on both platforms (a modal on iOS, a bottom sheet on
Android) using the same `colors`, `fonts`, `theme`, and `sectionUUID` as the
session, so there is nothing to wire up. There is no separate composer component.

Before the composer opens, `onAction` fires with `type: 'writeNewQuestionPressed'`
and an `actionType` of `question`, `reply`, or `answer`. For replies and answers
`content` carries the UUID of the question being responded to. Actions the
composer reports while open, such as `authPressed` when a guest tries to post,
are forwarded through the same `onAction` and `onAuthNeeded` callbacks. When a
post succeeds, `onAction` fires with `type: 'commentPosted'` for a new question
or `type: 'replyPosted'` for a reply or answer, and `content` carries the UUID of
the posted content on both platforms.

### PollView

A standalone poll, the mobile counterpart of the `vf-poll` web widget. Both
platforms.

```tsx
import { PollView } from '@viafoura/sdk-react-native';

<PollView
  containerId="YOUR_POLL_CONTAINER_ID"
  style={{ height }}
  onHeightChanged={({ nativeEvent }) => setHeight(nativeEvent.newHeight)}
  onAuthNeeded={() => navigateToLogin()}
  onAction={({ nativeEvent }) => console.log(nativeEvent)}
/>
```

| Prop | Default | Meaning |
| --- | --- | --- |
| `containerId` | — | The poll's container id, the same value the `vf-poll` web widget takes. Required unless `contentContainerUUID` is set. |
| `contentContainerUUID` | — | Opens a poll by its content container UUID instead of resolving it from a container id. Required unless `containerId` is set. Pass exactly one of the two; the `PollViewProps` type rejects both. |
| `sectionUUID` | — | Scopes the poll to a section. Must be a UUID. |

Events: `onHeightChanged`, `onAuthNeeded`, and `onAction`.

Until a poll exists for the container the view reports a height of `0` to
readers, so it takes no space on the page. Moderators see a create prompt
instead, and creating, editing, closing and deleting the poll all happen inside
the view, which resizes through `onHeightChanged` as each state renders. Voting
as a guest fires `onAuthNeeded` and an `onAction` with `type: 'authPressed'`.
The poll has no profile or composer of its own, so there is nothing else to
present.

### NotificationBellView

The notification bell: a bell icon with an unread count that updates live while
the user is logged in. Both platforms. Put it in a header or toolbar and give it
a size; the bell fills whatever frame it gets and reports no height of its own.

```tsx
import { NotificationBellView } from '@viafoura/sdk-react-native';

<NotificationBellView
  style={{ width: 40, height: 40 }}
  colors={{ colorPrimary: '#1D5EFF', colorPrimaryLight: '#E8F0FF' }}
  profileStyle="unity"
  onBellPressed={({ nativeEvent }) => {
    if (Platform.OS !== 'android') return;
    navigation.navigate('Profile', { userUUID: nativeEvent.userUUID, presentationType: 'feed' });
  }}
  onAuthNeeded={() => navigation.navigate('Login')}
  onAction={({ nativeEvent }) => {
    if (nativeEvent.type === 'notificationPressed') openNotification(nativeEvent);
  }}
/>
```

| Prop | Default | Meaning |
| --- | --- | --- |
| `elevationEnabled` | `false` | Draws a shadow under the bell. |
| `backgroundColorEnabled` | `true` | Fills the bell's circle with the theme background. Turn off to draw only the icon and count. |
| `profileStyle` | `legacy` | iOS only. Layout of the profile the SDK presents on tap. See [Profile style](#profile-style). |

| Event | Payload | Fires when |
| --- | --- | --- |
| `onBellPressed` | `{ userUUID }` | A logged-in user taps the bell. iOS also opens that user's notifications; Android leaves navigation to you, so render a `ProfileView` with `presentationType="feed"`. |
| `onAuthNeeded` | `{ requireLogin, promptType? }` | A guest taps the bell. |
| `onAction` | see [Action events](#action-events) | `bellPressed` and `authPressed` on both platforms; on iOS also `notificationPressed` and `trendingArticlePressed` from the notifications it opened. See [Opening a notification](#opening-a-notification). |

The bell takes no article metadata or `containerId`. It needs the SDK
initialized and reads the session. The native SDKs load the unread count when
the bell is created, and again after a notification is deleted; they do not yet
refresh it on login or when a new notification arrives. Mount the bell once the
user is logged in, or give it a `key` tied to the login state so it remounts,
and the count is current when the screen opens. Both samples do the latter:
`authState.ts` holds the login state, the login and sign-up screens set it, and
`HeaderBell` keys the bell on it.

### ProfileView (Android only)

The user profile and activity feed. On iOS this component renders nothing,
because the iOS SDK presents the profile itself (see
[Profiles and the comment composer](#profiles-and-the-comment-composer-differ-per-platform)).

```tsx
import { ProfileView } from '@viafoura/sdk-react-native';

<ProfileView
  style={{ flex: 1 }}
  userUUID={route.params.userUUID}
  presentationType={route.params.presentationType}
  onCloseProfile={() => navigation.goBack()}
  onAuthNeeded={() => navigation.navigate('Login')}
/>
```

| Prop | Default | Meaning |
| --- | --- | --- |
| `userUUID` | — | Required. The user to show. Read when the view is created; to show another user, push a new screen rather than changing the prop. |
| `presentationType` | `profile` | `profile` or `feed`. `feed` opens on the notifications, which is what the bell should navigate to. Read when the view is created. |
| `profileStyle` | `legacy` | `legacy` or `unity`. See [Profile style](#profile-style). |

Events: `onCloseProfile`, `onAuthNeeded`, `onAction`. The view fills whatever
height you give it; it does not report its own. `onAction` is where
`notificationPressed` and `trendingArticlePressed` arrive on Android; see
[Opening a notification](#opening-a-notification).

### NewCommentView (Android only)

The comment composer. On iOS this component renders nothing, because the iOS SDK
presents the composer itself.

```tsx
import { NewCommentView } from '@viafoura/sdk-react-native';

<NewCommentView
  style={{ flex: 1 }}
  containerId={article.containerId}
  articleUrl={article.articleUrl}
  articleTitle={article.articleTitle}
  articleThumbnailUrl={article.articleThumbnailUrl}
  newCommentActionType={route.params.newCommentActionType}
  content={route.params.content}
  onCloseNewComment={() => navigation.goBack()}
  onAuthNeeded={() => navigation.navigate('Login')}
/>
```

| Prop | Default | Meaning |
| --- | --- | --- |
| `newCommentActionType` | — | Required. `create`, `edit` or `reply`, straight from `onNewComment`. |
| `content` | — | UUID of the comment being edited or replied to. |

Events: `onCloseNewComment`, `onHeightChanged`, `onAuthNeeded`, `onAction`.
`onAction` fires with `commentPosted` or `replyPosted` when the user posts.

## Action events

`onAction` is the raw stream of everything the native SDK reports. The dedicated
callbacks (`onOpenProfile`, `onNewComment`, …) are conveniences layered on top of
it; use `onAction` for analytics or for the events that have no dedicated
callback. `nativeEvent.type` discriminates the payload (`ActionCallbackPayload`
in TypeScript):

| `type` | Extra fields | Meaning |
| --- | --- | --- |
| `writeNewCommentPressed` | `actionType` (`create`/`edit`/`reply`), `content` | Comment composer requested. |
| `writeNewQuestionPressed` | `actionType` (`question`/`reply`/`answer`), `content` | Live Q&A composer requested. |
| `openProfilePressed` | `userUUID`, `presentationType` | Profile requested. |
| `seeMoreCommentsPressed` | — | "See more comments" tapped. |
| `trendingArticlePressed` | `containerId`, `articleUrl` | Trending article tapped. |
| `notificationPressed` | `presentationType` (`profile`/`content`/`liveQuestions`/`url`) and the fields for that type, see [Opening a notification](#opening-a-notification) | A notification was tapped inside the profile. |
| `commentPosted`, `replyPosted` | `content` (new UUID) | Posted from a composer. |
| `commentLiked`, `commentDisliked` | `content` | Reaction in the conversation starter. |
| `authPressed` | `requireLogin`, `promptType` | Login or signup needed. Also fires `onAuthNeeded`. See [Sign-in prompts](#sign-in-prompts). |
| `bellPressed` | `userUUID` | The notification bell was tapped by a logged-in user. Also fires `onBellPressed`. |
| `closeNewCommentPressed`, `closeProfilePressed` | — | Android: the user closed the composer or profile. |

### Sign-in prompts

`onAuthNeeded` and the `authPressed` action carry a `promptType` naming the control
the guest tapped, so analytics can attribute sign-ups to the feature that drove them
(`ViafouraAuthPromptType` in TypeScript):

| `promptType` | The guest tapped |
| --- | --- |
| `header` | The sign-in or sign-up button at the top of a list. |
| `postContent` | Post, reply or the comment/question composer. |
| `like`, `dislike` | A reaction on a comment or answer. |
| `flag` | Report a comment. |
| `followConversation` | Follow this conversation. |
| `followUser`, `muteUser` | Follow or mute from a profile. |
| `bellPressed` | The notification bell inside a comment list. |
| `standaloneBellPressed` | `NotificationBellView`. |

```tsx
<PreviewCommentsView
  {...articleProps}
  onAuthNeeded={({ nativeEvent }) => {
    analytics.track('sign_in_prompt', { source: nativeEvent.promptType ?? 'unknown' });
    navigation.navigate('Login');
  }}
/>
```

`promptType` is absent for the few native paths that ask for sign-in without naming a
control, so treat it as optional.

### Opening a notification

A notification is a reply, a like, a new follower, a Live Q&A answer or a
broadcast. The SDK works out what it points at and reports it as a
`notificationPressed` action, but it does not know your screens, so the app
maps the `containerId` back to the article or Live Q&A it belongs to and
navigates. `presentationType` says what to open:

| `presentationType` | Fields | Open |
| --- | --- | --- |
| `content` | `containerId`, `articleUrl`, `articleTitle`, `containerUUID`, `contentUUID` | The article's conversation. `contentUUID` is the comment the notification is about; pass it to `PreviewCommentsView` as `focusedContentUUID` to open on that comment. |
| `liveQuestions` | `containerId`, `articleUrl`, `articleTitle`, `containerUUID`, `contentUUID` | The Live Q&A for that container. Pass `contentUUID` as `focusedContentUUID` to open on the answer. |
| `profile` | `userUUID` | That member's profile. iOS stacks it on the open profile itself; Android pushes a new `ProfileView` screen, since the one emitting the event reads `userUUID` only when created. |
| `url` | `url` | A broadcast link. Open it in the browser or your own deep-link handler. |

Where the event arrives follows the platform split: on iOS the SDK presents the
profile, so listen on the `onAction` of the view that opened it
(`NotificationBellView`, `PreviewCommentsView`, `ConversationStarterView`,
`LiveQuestionsView`). The SDK dismisses the whole profile stack first and fires
the event once that dismissal has finished, so you can present or navigate
from the handler straight away. On Android the profile is your own `ProfileView`
screen, so listen on its `onAction`. One handler covers both:

```tsx
import { Linking, Platform } from 'react-native';
import type { ActionCallbackPayload } from '@viafoura/sdk-react-native';

const openNotification = (event: ActionCallbackPayload) => {
  if (event.type !== 'notificationPressed') return;
  switch (event.presentationType) {
    case 'content': {
      const article = findArticleByContainerId(event.containerId);
      if (article) navigation.navigate('Article', { ...article, focusedContentUUID: event.contentUUID });
      return;
    }
    case 'liveQuestions': {
      const session = findLiveQuestionsByContainerId(event.containerId);
      if (session) navigation.navigate('LiveQuestions', { ...session, focusedContentUUID: event.contentUUID });
      return;
    }
    case 'profile':
      if (Platform.OS === 'android' && event.userUUID) {
        navigation.push('Profile', { userUUID: event.userUUID, presentationType: 'profile' });
      }
      return;
    case 'url':
      if (event.url) Linking.openURL(event.url);
      return;
  }
};
```

Both sample apps do this in their `HeaderBell` component and `ProfileScreen`.
If two Live Q&As run at once, each has its own `containerId`, so the lookup
sends the user to the right one.

## Theming

### Light and dark

Pass `theme="light"` or `theme="dark"`. `darkMode` is the older boolean form;
`theme` wins when both are set. Both apply live without a remount, so you can
bind them to `useColorScheme()`:

```tsx
import { useColorScheme } from 'react-native';

const theme = useColorScheme() === 'dark' ? 'dark' : 'light';
<PreviewCommentsView {...articleProps} theme={theme} />
```

### Colors

`colors` sets the accent colours the SDK uses everywhere: buttons, links, active
states and the avatar palette. Keys you leave out keep the SDK defaults.

```tsx
<PreviewCommentsView
  {...articleProps}
  colors={{
    colorPrimary: '#1D5EFF',
    colorPrimaryLight: '#E8F0FF',
    colorAvatars: sixteenHexColours,
  }}
/>
```

| Key | Meaning |
| --- | --- |
| `colorPrimary` | Main accent. |
| `colorPrimaryLight` | Tint used for highlights and selected backgrounds. |
| `colorAvatars` | Background colours for generated avatars. Must contain exactly as many entries as the SDK's default palette (16), otherwise it is ignored. |

Colours are `#RRGGBB` or `#AARRGGBB` strings. `colors` is read when the native
view is created.

### Fonts

Every view accepts a `fonts` prop. Each key names the font the SDK uses for that
weight; keys you leave out keep the SDK's bundled Inter fonts.

```tsx
<PreviewCommentsView
  {...articleProps}
  fonts={{
    fontLight: 'Lora-Regular',
    fontRegular: 'Lora-Regular',
    fontMedium: 'Lora-Medium',
    fontSemibold: 'Lora-SemiBold',
    fontBold: 'Lora-Bold',
  }}
/>
```

Values follow the same convention as React Native's own `fontFamily`: the
PostScript name on iOS, and the file name under `assets/fonts/` (`.ttf` or
`.otf`) on Android. Fonts are bundled by the host app, not by this package.
Bare React Native apps list the directory in `react-native.config.js` under
`assets` and run `npx react-native-asset`; Expo apps use the `expo-font` config
plugin. Both sample apps bundle Lora this way; Lora is licensed under the SIL
Open Font License and its `OFL.txt` sits next to the font files.

Fonts control the family per weight only. Text sizes stay as the SDK defines
them for each label; use [Custom UI](#custom-ui) to change the size of a specific
label. A name that does not resolve at runtime falls back to the SDK default for
that weight. Like `colors`, `fonts` is read when the native view is created.

## Custom UI

`ViafouraCustomUI` restyles or hides individual native views inside the SDK's
screens: the "powered by" footer, a separator, the author's name label, the host
pill in Live Q&A, and so on. It is global state: set a style once at startup and
every view created afterwards picks it up.

```ts
import { CustomUITheme, CustomUIViewType, ViafouraCustomUI } from '@viafoura/sdk-react-native';

ViafouraCustomUI.setCustomUIStyle(viewType, style, theme?);
ViafouraCustomUI.clearCustomUIStyle(viewType, theme?);
```

### Style properties

| Property | Type | Applies to | Notes |
| --- | --- | --- | --- |
| `visibility` | `'visible' \| 'hidden'` | any view | `GONE` on Android, so the view leaves the layout. `isHidden` on iOS, which keeps the view's frame unless it sits in a stack view, so a hidden view can leave blank space. |
| `interactive` | `boolean` | any view | `false` stops the view responding to taps while leaving it on screen; `true` re-enables it. `isEnabled` / `isClickable` on Android, `isUserInteractionEnabled` on iOS. The SDK's own tap handler is kept, so `true` restores it. |
| `text` | `string` | labels, buttons | Replaces the SDK's copy, including its translation. Not applied to text inputs. |
| `backgroundColor` | `#RRGGBB` / `#AARRGGBB` | any view | |
| `textColor` | colour | labels, text inputs, buttons | |
| `tintColor` | colour | image views | Icons are recoloured. On iOS it also sets `tintColor` on any view. |
| `fontFamily` | `string` | labels, text inputs, buttons | Same naming as [Fonts](#fonts). Keeps the current size unless `fontSize` is also set. |
| `fontSize` | `number` | labels, text inputs, buttons | Points on iOS, sp on Android. |
| `cornerRadius` | `number` | any view | Points / dp. Clips the view's content. |
| `borderColor` | colour | any view | |
| `borderWidth` | `number` | any view | Points / dp. Defaults to 1 when only `borderColor` is set. |
| `opacity` | `number` | any view | `0` to `1`. |

On Android, `cornerRadius`, `borderColor` and `borderWidth` replace the view's
background with a shape drawable. A solid background colour the SDK had set is
kept; a custom drawable is not, so pass `backgroundColor` alongside them when
the result matters.

### Examples

Hide the "powered by" footers. The comments footer has a different name per
platform, so set both; `CustomUIViewType` contains the union:

```ts
ViafouraCustomUI.setCustomUIStyle(CustomUIViewType.previewPoweredByView, { visibility: 'hidden' });
ViafouraCustomUI.setCustomUIStyle(CustomUIViewType.previewPoweredBy, { visibility: 'hidden' });
ViafouraCustomUI.setCustomUIStyle(CustomUIViewType.liveQuestionPoweredByView, { visibility: 'hidden' });
```

Keep the "powered by" footers but stop them opening viafoura.com when tapped:

```ts
ViafouraCustomUI.setCustomUIStyle(CustomUIViewType.previewPoweredByView, { interactive: false });
ViafouraCustomUI.setCustomUIStyle(CustomUIViewType.previewPoweredBy, { interactive: false });
ViafouraCustomUI.setCustomUIStyle(CustomUIViewType.liveQuestionPoweredByView, { interactive: false });
```

Round the conversation starter's button and give it an outline:

```ts
ViafouraCustomUI.setCustomUIStyle(CustomUIViewType.conversationStarterActionButton, {
  cornerRadius: 20,
  borderWidth: 1,
  borderColor: '#1D5EFF',
});
```

Change the Live Q&A heading's font and size, and recolour the host pill:

```ts
ViafouraCustomUI.setCustomUIStyle(CustomUIViewType.liveQuestionTitleLabel, {
  fontFamily: 'Lora-Bold',
  fontSize: 22,
});
ViafouraCustomUI.setCustomUIStyle(CustomUIViewType.liveQuestionCellHostPillView, {
  backgroundColor: '#1D5EFF',
  cornerRadius: 10,
});
```

Different text colour per theme. A style set with a theme applies only to views
rendered in that theme; a style set without one is the fallback for both:

```ts
ViafouraCustomUI.setCustomUIStyle(CustomUIViewType.commentCellNameLabel, { textColor: '#1D5EFF' }, CustomUITheme.Light);
ViafouraCustomUI.setCustomUIStyle(CustomUIViewType.commentCellNameLabel, { textColor: '#8AB4FF' }, CustomUITheme.Dark);
```

#### Author badge

The badge on comments posted by the article's authors (see `authorIds` on
`PreviewCommentsView`) has three parts: the container, the label and the person
icon. Style each one; iOS and Android name the label differently, so set both:

```ts
const authorLabel = {
  text: 'Reporter',
  textColor: '#FFFFFF',
  fontFamily: 'Georgia-Bold',
  fontSize: 12,
} as const;

ViafouraCustomUI.setCustomUIStyle(CustomUIViewType.commentCellAuthorLabel, authorLabel);
ViafouraCustomUI.setCustomUIStyle(CustomUIViewType.commentCellAuthorText, authorLabel);
ViafouraCustomUI.setCustomUIStyle(CustomUIViewType.commentCellAuthorImage, { tintColor: '#FFFFFF' });
ViafouraCustomUI.setCustomUIStyle(CustomUIViewType.commentCellAuthorView, {
  backgroundColor: '#1D5EFF',
  cornerRadius: 4,
});
```

The small dot on the author's avatar uses the badge colour too. Recolour it with
`tintColor` on `commentCellUserIndicator` (iOS) and
`commentCellUserIndicatorImage` (Android). Without any of these styles the badge
keeps the SDK's default look and the translated "Author" label.

#### Custom badges

Custom badges are the labels a publisher assigns to users in Viafoura's admin,
such as "Subscriber". The container takes background and border styles; the
label inside it takes the font and text colour:

```ts
ViafouraCustomUI.setCustomUIStyle(CustomUIViewType.commentCellCustomBadge, { backgroundColor: '#FFF4D6' });
ViafouraCustomUI.setCustomUIStyle(CustomUIViewType.commentCellCustomBadgeView, { backgroundColor: '#FFF4D6' });

const customBadgeLabel = { textColor: '#8A5A00', fontFamily: 'Georgia-Bold', fontSize: 12 } as const;
ViafouraCustomUI.setCustomUIStyle(CustomUIViewType.commentCellCustomBadgeLabel, customBadgeLabel);
ViafouraCustomUI.setCustomUIStyle(CustomUIViewType.commentCellCustomBadgeText, customBadgeLabel);
```

Don't set `text` on the custom badge label. Each badge's wording comes from
the admin and a commenter can show two, so `text` would give every custom
badge the same label. Rename badges in the admin instead.

### How styles are applied

- **Timing.** The SDK asks for a view's style when it creates or binds that view.
  Call `setCustomUIStyle` before the first Viafoura view mounts, at module scope
  or in your app bootstrap. A style set later applies to views created after
  that point (new cells as the user scrolls, or a remounted view), not to views
  already on screen.
- **Merging.** Calling `setCustomUIStyle` again for the same view type and theme
  merges the new properties over the old ones. Use `clearCustomUIStyle` to
  remove a style entirely.
- **Themes.** The lookup is `viewType + theme` first, then `viewType` without a
  theme. `clearCustomUIStyle(viewType)` clears only the unthemed entry; pass the
  theme to clear a themed one.
- **Scope.** Styles apply inside every Viafoura view in the app, including the
  profile and comment composer the iOS SDK presents on its own.

### View types

`CustomUIViewType` lists every customizable view in the bundled SDKs, grouped by
prefix:

| Prefix | Area |
| --- | --- |
| `preview*`, `commentCell*` | `PreviewCommentsView`: header, sort control, comment cells, URL previews, separators, footer |
| `conversationStarter*` | `ConversationStarterView` |
| `liveQuestion*`, `liveQuestions*` | `LiveQuestionsView`: question cells, host list, inline prompt, header, status chip |
| `post*`, `writeReply*` | Comment composer |
| `profile*`, `userCell*`, `userComment*` | Profile and its activity lists |
| `report*`, `bottomPicker*` | Report flow and the bottom sheet picker |
| `trending*` | Trending carousel and vertical list |
| `notification*` | Notification bell and list |
| `poll*` | `PollView`: card, question, options, header, menu and confirmation views |
| `chat*` | Live chat |

iOS and Android name some views differently. Labels usually end in `Label` on
iOS and `Text` on Android (`commentCellNameLabel` vs `commentCellUserText`,
`previewTitleLabel` vs `previewTitleText`), and a few views exist on one platform
only (`liveQuestionsHostCellBadgePillView` and
`liveQuestionsHostsListBackgroundView` are iOS only; `previewCounterText` and
`profileMainTabText` are Android only). `IOSCustomUIViewType` and
`AndroidCustomUIViewType` list each platform on its own; `CustomUIViewType` is
their union. Setting a name the current platform does not use is a no-op, so
setting both names is the simplest way to stay portable.

On iOS, the Live Q&A composer sheet cannot be customized this way, because the
native SDK exposes no customization hook for it. On Android, only its text input
and post button can (`liveQuestionComposerTextInput`,
`liveQuestionComposerPostButton`). On both platforms it follows `colors`, `fonts`
and `theme`.

## Ads

`PreviewCommentsView` can interleave ads into the comment list. Ads are rendered by React,
so you can use any ad component you already have: `react-native-google-mobile-ads`, a house
ad, or anything else.

Pass `renderAd` plus an `adInterval`:

```tsx
import { PreviewCommentsView } from '@viafoura/sdk-react-native';
import { BannerAd, BannerAdSize } from 'react-native-google-mobile-ads';

<PreviewCommentsView
  containerId="YOUR_CONTAINER_ID"
  articleUrl="https://example.com/article"
  articleTitle="Title"
  articleThumbnailUrl="https://example.com/thumb.jpg"
  adInterval={5}
  firstAdPosition={3}
  adHeight={250}
  renderAd={({ position }) => (
    <BannerAd unitId={MY_AD_UNIT} size={BannerAdSize.MEDIUM_RECTANGLE} />
  )}
/>
```

| Prop | Default | Meaning |
| --- | --- | --- |
| `adInterval` | `0` | Comments between ads. `0` disables ads entirely. |
| `firstAdPosition` | `2` | How many comments to show before the first ad. |
| `adHeight` | `250` | Height in dp/points reserved for each ad. |
| `renderAd` | — | Returns the React element for a given slot. Ads are off unless this is set. |
| `onAdSlotRequested` | — | Fires when the native list opens a new ad slot. |

`adInterval` and `firstAdPosition` are read once when the comment list is created, so changing
them later has no effect until the view remounts.

Each ad is requested by the native list, which emits `onAdSlotRequested` and then hosts the
React element you return from `renderAd`. Because the element is mounted after the native row
exists, the row starts at zero height and grows to `adHeight` once your ad is attached. Set
`adHeight` to your ad's real height to avoid a visible reflow.

Ad impressions are reported through the Viafoura analytics already built into the native SDKs.
Both sample apps render a house ad this way (`HouseAd.tsx`).

## Sample apps

Two sample apps live in this repository and consume the package from source.
Run `npm install` at the repository root first, then follow the README in the
sample's directory.

| | |
| --- | --- |
| [`examples/bare`](examples/bare) | Bare React Native app (React Native CLI) |
| [`examples/expo`](examples/expo) | Expo app using prebuild |

Both cover the same surface: `PreviewCommentsView` with ads, colours, fonts and a
dark-mode switch; `ConversationStarterView`; `LiveQuestionsView` with the native
composer; `PollView`; `ProfileView` and `NewCommentView` on Android; login,
signup and password reset; and a `customUI.ts` that exercises `ViafouraCustomUI`.

## Development

```
npm install        # builds build/ and fetches the iOS xcframework
npm run build      # tsc
npm run lint       # eslint src
npm test           # node:test unit tests in src/__tests__, compiled to build-test/
```

Unit tests cover JavaScript-only logic that does not import `react-native`, such as
`src/commentCounts.ts`; keep such logic in its own module so it can be tested without
a native runtime. CI (`.github/workflows/build.yml`) lints, tests and builds the TypeScript, then packs the module and installs the tarball
into both sample apps and compiles each for Android and iOS, so the published
artifact is what gets smoke-tested.

Native SDK APIs should be checked against the shipped binaries rather than older
code: `javap` on the Android AAR in the Gradle cache, and the `.swiftinterface`
inside `ios/ViafouraSDK.xcframework`. The custom UI view type lists in
`src/Viafoura.types.ts` and the switch in `ios/CustomUIViewResolver.swift` mirror
those binaries exactly and need updating when the native SDK versions change.
