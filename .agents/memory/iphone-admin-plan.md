---
name: iPhone admin app plan
description: Future mobile admin app for managing fagyi.com and palacsinta.com from iPhone
---

## What was requested
After both sites go live, build a mobile admin app (Expo/React Native) where:
- User opens the app and sees both site logos (fagyi.com + palacsinta.com)
- Taps a logo to select which site to administer
- Can then manage that site's content (banners, stores, recipes, etc.) from iPhone

## Key notes
- This is explicitly for iPhone use
- Must work for both fagyi.com and palacsinta.com
- Should be built AFTER both sites are live and stable
- The existing admin panel logic (BannersTab, StoresTab, RecipesTab) can be ported to mobile UI
- Auth is session-based (cookie), needs to be adapted for mobile (token-based or similar)

**Why deferred:** User explicitly said "ez majd ha minden kész lesz" (this is for when everything is ready).
