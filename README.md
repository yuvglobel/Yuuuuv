# yuuuuv v3 — All-India Edition (from yuvindia)

Complete updated package built in `yuuuuv-v2` (original `projects/yuuuuv/` untouched).

## What's New
- **5-Page Swipe Order:** `Home -> FLIQ -> Chats -> Search -> Profile` (exact order requested).
- **Latest Instagram-Style `+` Button:** Moved to the Home top header bar (`New Post`, `New FLIQ`, `New Story`, `India Hub`, `All-India Songs Library`).
- **Real Photorealistic Indian Photography + Animated Video-Style FLIQs:** 5 local high-res photos (`assets/media/*.jpg`) + Ken Burns pan/zoom motion, play/pause indicator, and live progress bar on FLIQs.
- **All-India Songs & Audio Engine (`js/music.js`):** 24 original playable regional tracks (Hindi, Punjabi, Tamil, Telugu, Malayalam, Kannada, Bengali, Assamese, Marathi, Rajasthani, Gujarati, Goan, Comedy, Classical) powered by Web Audio API — works 100% offline.
- **Realistic Post Counts:** Own profile (`isMe`) shows your exact real post count (no inflated `basePosts`), and `@yuuuuvsupport` starts at `0` inflated posts. Home shows the latest 14 curated posts cleanly.
- **1.28M+ Community Scale & Pan-India Creators:** 18 creators on `yuuuuv` + 14 on separate `Sparks`, comedy FLIQs & balanced civic/political Sparks with poster artwork.
- **Separate Inbuilt Sparks App (`js/sparks-store.js`, `js/views/sparks.js`)** with independent accounts, profiles, tabs (`For you | Civic | Comedy | Trends | Saved`).
- **Upgraded `@yuuuuvsupport` Handler Console** (password: `Yuuuuv@2026`) managing both `yuuuuv` and `Sparks` accounts.

## Files Added (copy these into your repo)
- `js/music.js`
- `js/sparks-store.js`
- `js/demo-sync.js`
- `js/views/demo.js`
- `assets/media/mumbai_sunset.jpg`
- `assets/media/jaipur_palace.jpg`
- `assets/media/kerala_backwaters.jpg`
- `assets/media/hyderabadi_biryani.jpg`
- `assets/media/comedy_stage.jpg`

## Files Changed (replace these in your repo)
- `index.html`
- `css/styles.css`
- `sw.js`
- `README.md`
- `js/app.js`
- `js/art.js`
- `js/icons.js`
- `js/store.js`
- `js/ui.js`
- `js/views/auth.js`
- `js/views/create.js`
- `js/views/explore.js`
- `js/views/handler.js`
- `js/views/home.js`
- `js/views/inbox.js`
- `js/views/profile.js`
- `js/views/reels.js`
- `js/views/settings.js`
- `js/views/sparks.js`
