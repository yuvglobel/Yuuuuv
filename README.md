# yuuuuv — from yuvindia

Social app with posts, **FLIQ** reels, inbuilt **Sparks** (Threads/Twitter-style), stories, QR profile sharing, multi-account switcher, 20+ filters & AR lenses, custom per-chat themes, pure Dark/Light UI theme (full-color posts & profile pictures), and the **`yuuuuvsupport`** verification Handler Console.

---

## Build & Download `yuuuuv.apk` Directly Inside GitHub (No Other Website Needed!)

This repo already includes a GitHub Actions workflow (`.github/workflows/build-apk.yml`) that compiles the native **Android APK** automatically inside GitHub.

### Steps:
1. Go to [github.com/new](https://github.com/new) and create a repository named **`yuuuuv`** (Public).
2. Unzip `yuuuuv-github-ready.zip` and upload **all files inside it** to the repo root — **including `.github/workflows/build-apk.yml`** and `package.json`.
   > **Tip on phone/web upload:** GitHub's web uploader sometimes skips hidden folders starting with `.` (like `.github`). If you upload via the web UI, either:
   > - Use **git** / **GitHub Desktop**, OR
   > - After uploading the regular files, tap **Add file → Create new file**, type `.github/workflows/build-apk.yml` as the file name, and paste the contents of `build-apk.yml`.
3. Open the **Actions** tab in your GitHub repo.
   - Wait ~2–4 minutes for **Build Android APK** to finish (green checkmark ✅).
   - You can also trigger it anytime manually by clicking **Build Android APK → Run workflow**.
4. **Download your APK:**
   - Open your repo's **Releases** page → **yuuuuv Android APK (Latest)** → tap **`yuuuuv.apk`** to download!
   - *(It is also available under **Actions → latest run → Artifacts → `yuuuuv-apk`**.)*
5. Tap `yuuuuv.apk` on your Android phone, allow *Install unknown apps* if asked, and install!

---

## Optional: Also Host Live on GitHub Pages
1. Go to **Settings → Pages → Source → GitHub Actions**.
2. `.github/workflows/pages.yml` automatically deploys your live web/PWA link at:
   `https://<your-github-username>.github.io/yuuuuv/`

---

## Notes
- **Theme:** Pure Dark or Light app chrome, with **full-color** posts, FLIQs, stories, and profile pictures. Only chats have selectable color themes (12 themes).
- **Data:** Currently stored locally on-device (`localStorage`). To sync accounts across phones, connect a shared backend (e.g., Supabase/Firebase) in a future update.
- **Handler account:** `yuuuuvsupport` *(change password anytime in Settings → Change password)*.
