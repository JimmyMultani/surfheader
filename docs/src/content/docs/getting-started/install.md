---
title: Install
description: Install SurfHeader in Firefox or Chrome.
---

SurfHeader isn't listed in the Firefox or Chrome stores. Builds are attached to each [GitHub release](https://github.com/surfheader/surfheader/releases/latest).

## Firefox

1. Download `surfheader-<version>.xpi` from the latest release.
2. Open the file in Firefox and confirm the install.

Builds are signed by Mozilla as an unlisted add-on, and Firefox checks for updates on its own. That update check is made by Firefox itself, not by the extension.

SurfHeader needs Firefox 140 or later (142 or later on Android).

## Chrome

1. Download `surfheader-<version>-chrome.zip` from the latest release and unzip it.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Choose **Load unpacked** and select the unzipped folder.

Chrome doesn't update unpacked extensions, so repeat these steps to upgrade.

## Grant site access

Header changes only apply once the browser lets SurfHeader act on websites. If it hasn't been granted yet, SurfHeader shows a **SurfHeader needs access to websites** banner and the toolbar badge shows an orange **!**. Choose **Grant access** and accept the browser's prompt.

![The site access banner at the top of SurfHeader, with a Grant access button](../../../assets/screenshots/site-access.png)

SurfHeader only uses this access to change headers. It never reads page content or your traffic.

## Next steps

- [Create a profile](/surfheader/guides/profiles/) to group your header changes.
- [Edit request and response headers](/surfheader/guides/headers/) in that profile.
