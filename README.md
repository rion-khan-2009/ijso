# সেটআপ গাইড
**গুরুত্বপূর্ণ:** GitHub-এ শুধু `website` ফোল্ডারের ভেতরের ফাইল আপলোড করুন। `apps-script` ফোল্ডার আপলোড করবেন না, এতে প্রশ্নের উত্তর আছে।
Apps Script-এ দুটি ফাইল লাগবে: Code.gs ও Seed.gs। Script Properties দেওয়ার পর `seed` একবার Run করুন (setup-ও এতে চলে)। পুরনো প্রশ্ন ও লেভেল ম্যাপ শিটে চলে যাবে। তারপর New version হিসেবে Deploy করুন। privacy.html-এ CONTACT_EMAIL_HERE বদলান।
## ১. Google Sheet ও Apps Script
1. sheets.google.com → Blank → নাম দিন IJSO DB।
2. Extensions → Apps Script। Code.gs-এর সব মুছে apps-script/Code.gs পেস্ট করে Save।
3. বাম পাশের Project Settings (গিয়ার) → Script Properties → ADMIN_EMAIL ও ADMIN_PASSWORD যোগ করুন।
4. Editor-এ ফিরে function তালিকা থেকে setup → Run → Review permissions → Allow। শিটগুলো নিজে তৈরি হবে। Spreadsheet ID লাগবে না।
5. Deploy → New deployment → গিয়ার → Web app → Execute as: Me, Who has access: Anyone → Deploy → /exec URL কপি করুন।
## ২. config.js
PASTE_APPS_SCRIPT_WEB_APP_URL মুছে ওই URL বসান।
## ৩. GitHub
github.com → New repository → uploading an existing file → zip খুলে ভেতরের সব ফাইল ও ফোল্ডার টেনে দিন → Commit changes।
## ৪. Netlify
app.netlify.com → Add new project → Import an existing project → GitHub → repo বাছুন → Build command খালি, Publish directory `.` → Deploy।
## ৫. পরীক্ষা
- সাইটে Sign Up করুন: শিটে সারি ও ইমেইল আসে কিনা দেখুন।
- /system-3212/admin-panel/login এ ঢুকে Bulk import দিয়ে প্রশ্ন দিন, তারপর সাইট রিফ্রেশ করুন।
- নতুন অ্যাডমিন: Admins → Add new। role: super, question, student বা email।
- Content ট্যাবে type: theory বা formula, status: published।
- কোড বদলালে Deploy → Manage deployments → Edit → New version।

## ৬. আগের ভার্সন থেকে আপডেট
Code.gs পুরোটা বদলান → setup আবার Run → Allow → Deploy → Manage deployments → Edit → New version। config.js-এ আগের URL আবার বসান।
## ৭. Google Sign-In (ঐচ্ছিক)
console.cloud.google.com → New project → Google Auth Platform (consent screen) সেট করুন → Clients → Create client → Web application → Authorized JavaScript origins-এ সাইটের ঠিকানা (যেমন https://name.netlify.app) দিন। Client ID বসান config.js-এ এবং Script Properties-এ GOOGLE_CLIENT_ID নামে।
## ৮. Leaderboard প্রকাশ
অ্যাডমিন → Settings → Add new → key: leaderboard, value: published
## ৯. GitHub Pages (Netlify ক্রেডিট ছাড়া)
Public repo → Settings → Pages → Deploy from a branch → main, / (root) → Save।
