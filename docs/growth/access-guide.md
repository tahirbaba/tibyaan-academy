# Kaunsi access chahiye, aur kaise dein

Yeh fehrist tarteeb se hai: upar wali cheez sab se zyada farq dalti hai.

**Zaroori baat:** koi key, password ya JSON file chat mein **kabhi** paste na
karein. Har key seedhi Vercel mein jati hai:
**Vercel → tibyaan-academy → Settings → Environment Variables → Production**.
Key dalne ke baad ek naya deploy zaroori hai, warna site ko nazar nahi aati.

Kya jur gaya aur kya baqi hai, yeh hamesha **Admin → Growth** par nazar aata hai.

**Naya account kuch nahi banana.** Aap ke maujooda Google, Google Ads aur Meta
accounts hi chalenge. Unhein sirf site se jorna hai:

| Aap ka account | Site ko kya chahiye | Waqt |
|---|---|---|
| Search Console + Analytics | "Connect Google" ka button (hissa 1) | 10 minute, ek dafa |
| Google Ads | Analytics se link (hissa 2). Koi key nahi | 5 minute |
| Meta (Facebook, Instagram) | Pixel ka number (hissa 3) | 3 minute |
| Bing | Search Console se import (hissa 5) | 5 minute |
| TikTok | Abhi kuch nahi (hissa 4) | - |

**Tarteeb:** pehle hissa 1 ke qadam 1 se 3 aur hissa 3, taake sab values ek hi
deploy mein chali jayein. Phir deploy, phir button.

---

## 1. Search Console aur Analytics (10 minute, muft)

**Faida:** system dekh sakega ke log Google par kya likh kar aap tak aate hain
aur kaunsi jagah se enquiry aati hai, aur naye mazameen usi par plan karega.
Is ke baghair AI sirf pehle se bana hua plan follow karta hai.

**Kya de rahe hain:** sirf parhne ki ijazat. Site in accounts mein kuch badal
nahi sakti. Wapas lena ho to <https://myaccount.google.com/connections>.

1. **Teen APIs on karein.** Har link kholein, upar wahi Google project chunein
   jis se site ka "Sign in with Google" chalta hai, phir **Enable**:
   - <https://console.cloud.google.com/apis/library/searchconsole.googleapis.com>
   - <https://console.cloud.google.com/apis/library/analyticsdata.googleapis.com>
   - <https://console.cloud.google.com/apis/library/analyticsadmin.googleapis.com>
2. **Ek naya client banayein:** <https://console.cloud.google.com/auth/clients> →
   **Create client** → Application type **Web application** → naam
   `tibyaan-growth` → **Authorized redirect URIs → Add URI** mein yeh poora pata:

   ```
   https://tibyaanacademy.com/api/admin/growth/google/callback
   ```

   → **Create**. Jo client pehle se bana hai woh login ka hai: usay na chhedein.
3. Google do cheezein dikhayega. Dono seedhi Vercel mein (Production):
   - Client ID → `GOOGLE_OAUTH_CLIENT_ID`
   - Client secret → `GOOGLE_OAUTH_CLIENT_SECRET` (secret baad mein dobara nazar
     nahi aata, is liye usi waqt copy karein)
4. **Deploy.**
5. **Admin → Growth → Connect Google** → woh Google account chunein jis se Search
   Console aur Analytics khulte hain → **dono box tick** → Continue.
   - "Google hasn't verified this app" aaye to **Advanced → Go to…**. Yeh aap ki
     apni app hai aur yeh safha sirf aap ko nazar aata hai.
   - Dono alag Google accounts mein hon to button do dafa dabayein, har account
     ke liye ek dafa.

Usi page par foran likha aa jata hai ke kya jur gaya. Kuch reh gaya ho to wajah
surkh mein, seedhi Google ke alfaz mein. Report har Jumma ko banti hai; abhi
dekhni ho to Vercel → **Cron Jobs** → `/api/seo/weekly` → **Run**.

*Purani guide mein "service account" ka tareeqa tha. April 2026 se Google naye
service account Search Console aur Analytics mein qabool nahi kar raha ("email not
found"), is liye woh hata diya.*

## 2. Google Ads (5 minute; paisa sirf campaign on karne par)

Mujhe is ki koi key nahi chahiye. Account aap ka, card aap ka, aur koi campaign
aap ke on kiye baghair nahi chalta. Sirf yeh do cheezein dekh lein:

1. **Admin → Linked accounts → Google Analytics (GA4)** → link.
2. **Goals → Conversions → Import → GA4** → `enrollment_submit` = **Primary**,
   `sign_up` aur `whatsapp_click` = **Secondary**.

Is ke baad ads se aane wali enquiries hafta-war report mein "Paid Search" ke naam
se khud nazar aayengi. Campaign lagane ke qadam: [ads-plan.md](./ads-plan.md).

## 3. Meta: Facebook aur Instagram (3 minute)

1. <https://business.facebook.com/events_manager2> → **Data sources / Datasets** →
   apna pixel → us ke naam ke neeche lamba number copy karein. (Ad account ka
   number alag hota hai, woh nahi.) Pixel na ho to **Connect data → Web**.
2. Vercel (Production): `NEXT_PUBLIC_META_PIXEL_ID` = woh number.

Domain pehle hi **Verified** hai. Pixel sirf un logon par chalta hai jo cookie
banner par "Accept" karein. Is liye Meta ki ginti hamesha asal se kam hogi. Sahi
ginti Admin → Enrollment Requests mein "Came from" se dekhein.

**Baad mein, jab Meta ke ads chal rahe hon:** Meta ka apna Claude connector hai
(`https://mcp.facebook.com/ads`), jis se Claude ads ke numbers seedhe dekh sakta
hai. Us se ads badle bhi ja sakte hain, is liye jorte waqt sirf Tibyaan ka ad
account chunein aur badalne wale kaam par "hamesha poochein" rakhein. Yeh maloomat
doosri sites se hai, humne chala kar nahi dekha.

## 4. TikTok (baad mein)

`NEXT_PUBLIC_TIKTOK_PIXEL_ID`. Pehle ads-plan.md ka TikTok hissa parhein:
mazhabi ads par unki policy saaf nahi.

## 5. Bing Webmaster Tools (5 minute, muft)

<https://www.bing.com/webmasters> → "Import from Google Search Console". Naye
mazameen Bing ko khud bata diye jate hain, yahan sirf nateeja nazar aata hai.

---

## Ads se pehle

| Kaam | Kyun |
|---|---|
| Fees online lene ka tareeqa tayyar ho aur ek dafa test ho | Warna ads se aaya hua student fees nahi de sakega |
| Enquiry ka jawab 24 ghante mein | Yeh waada landing page aur ads dono par likha hai |
| Site par likhi har tadaad aur rating ka record paas ho | Google aur Meta landing page bhi dekhte hain |
