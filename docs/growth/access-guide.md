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
| Search Console + Analytics | 30 Dec ko jure, 1 Jan ko Google ne ijazat khatam kar di. **Dobara jorein** (hissa 1, "Ijazat khatam ho jaye to") | 3 minute |
| Google Ads | Analytics se link (hissa 2). Koi key nahi | 5 minute |
| Meta (Facebook, Instagram) | **Pixel laga hua hai (30 Dec 2026)** | - |
| Bing | **Jur gaya, sitemap bhi de diya (30 Dec 2026)** | - |
| TikTok | Account muft videos ke liye. Pixel sirf tab jab ads ki ijazat mile (hissa 4) | - |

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

### Ijazat khatam ho jaye to ("Token has been expired or revoked")

1. <https://console.cloud.google.com/auth/audience> par "Publishing status" dekhein.
   **Testing** likha ho to **Publish app** dabayein, warna ijazat har 7 din baad khatam
   hogi ([Google](https://developers.google.com/identity/protocols/oauth2)).
2. **Admin → Growth → Connect again** → wahi Google account → **dono box tick**. Google
   poochhe ke ijazat kitne waqt ke liye hai, to baghair muddat wali chunein.
3. Google ki security email aaye ("new access to your account") to us mein ijazat
   **remove na karein**: yeh aap ki apni site hai.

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

## 3. Meta: Facebook aur Instagram (10 minute, muft)

**Pixel kya karta hai:** sirf ginta hai ke Meta ke ads se kitni enquiries aayin,
taake Meta wahi log dhoonde jo waqai enquiry karte hain. Pixel khud koi student
nahi lata. Is ka faida tab hai jab Meta par paid ads chalein.

Site ka hissa pehle se tayyar hai. **Koi code copy nahi karna, sirf number.**

1. <https://business.facebook.com/events_manager2> kholein. Upar wahi business
   chunein jis mein Tibyaan ka Facebook page aur Instagram hain. Business na ho to
   pehle <https://business.facebook.com> par banayein aur page aur Instagram us
   mein shamil karein.
2. **Connect data** → **Web** → **Create new dataset** → naam `Tibyaan Academy` →
   **Create**. Meta ab pixel ko "dataset" kehta hai, cheez wahi hai. Agar pehle se
   ek bana hua hai to naya na banayein.
3. Agay jo "install code" ya "partner" ke safhe aayein unhein band kar dein.
4. Us dataset ka **Settings** tab → **Dataset ID** (sirf hindse, 15 ya 16) copy
   karein. Ad account ka number alag hota hai, woh nahi.
5. Usi Settings mein yeh dono **OFF** rakhein:
   - **Automatic Advanced Matching**: yeh form se email aur phone number utha kar
     Meta ko deta hai. Hamari privacy policy mein likha hai ke hum yeh nahi dete.
   - **Automatic events**: site khud batati hai ke enquiry aayi.
6. Vercel (Production): `NEXT_PUBLIC_META_PIXEL_ID` = woh number. Phir **deploy**.
7. Jaanch: Admin → Growth par "Meta Pixel: set up". Phir:
   1. Events Manager → dataset → **Test events** kholein, website ke khane mein
      `https://tibyaanacademy.com/en` likh kar **Open website** dabayein.
   2. Site ke neeche footer mein **Cookie settings** → **Accept**. Pehle kabhi mana
      kiya ho to pixel band rehta hai, chahe site kitni bhi dafa kholein.
   3. Safha dobara load karein. "PageView" chand second mein Test events mein aata hai.
      Woh tab khula rakhein. Jaanch "Overview" se na karein, woh live nahi hota
      ([tafseel](https://pixelpro.world/posts/meta-pixel-test-events-tool/)).

   Kuch na aaye to ad blocker ya Brave ya Safari ki rok dekhein. Admin, teacher aur
   student ke safhon par pixel jaan boojh kar band hai. Enquiry bhejne par "Lead" aata hai.
   Dataset ke saath laal nishan ho to **Diagnostics** tab mein us ki wajah likhi hoti hai.

Domain pehle hi **Verified** hai. Pixel sirf un logon par chalta hai jo cookie
banner par "Accept" karein. Is liye Meta ki ginti hamesha asal se kam hogi. Sahi
ginti Admin → Enrollment Requests mein "Came from" se dekhein.

*Meta ke buttons ke naam doosri companies ki guides se liye gaye hain
([Shopline](https://help.shopline.com/hc/en-001/articles/61119001183385-Creating-a-Meta-Dataset-Pixel-and-Getting-the-Pixel-ID),
[Meta: get started](https://developers.facebook.com/documentation/meta-pixel/get-started)),
Meta ka apna safha yahan se nahi khulta. Naam thora mukhtalif ho sakta hai.*

**Baad mein, jab Meta ke ads chal rahe hon:** Meta ka apna Claude connector hai
(`https://mcp.facebook.com/ads`), jis se Claude ads ke numbers seedhe dekh sakta
hai. Us se ads badle bhi ja sakte hain, is liye jorte waqt sirf Tibyaan ka ad
account chunein aur badalne wale kaam par "hamesha poochein" rakhein. Yeh maloomat
doosri sites se hai, humne chala kar nahi dekha.

## 4. TikTok (baad mein)

**"USA ka account" Pakistan se:** TikTok account ka mulk SIM aur internet se
[khud tay karta hai](https://www.tiktok.com/support/faq_detail?id=7543896418571033093).
VPN ya kisi aur mulk ki SIM se asal jagah chhupane ko TikTok
[dhokay wala tareeqa](https://www.tiktok.com/safety/en/transparency/tc-blog-3) ginta
hai, aur account band ho sakta hai. Khareeda hua account bhi na lein. Sahi raste:

- Aam account Pakistan se, videos **English** mein, USA aur UK ke waqt par.
- Ya USA/UK mein rehne wala aap ka bharosemand rishtedar ya teacher apne phone se
  account banaye aur **khud chalaye**.

**Account banayein, magar muft videos ke liye.** TikTok ki
[policy](https://ads.tiktok.com/help/article/tiktok-ads-policy-politics-religion-and-culture?lang=en)
mein likha hai ke mazhabi content wale paid ads ki ijazat nahi. Pixel sirf paid
ads ginta hai, is liye pehle TikTok support se likhit mein poochein. "Haan" aaye to:

1. TikTok Ads Manager → **Tools → Events Manager** → **Connect data source** →
   **Web** → site ka pata → **Manual setup** → naam `Tibyaan Academy`.
2. Code copy nahi karna. Pixel ke naam ke neeche **Pixel ID** hai (bare huroof aur
   hindse). **Automatic Advanced Matching OFF**, wajah wahi jo Meta mein hai.
3. Vercel (Production): `NEXT_PUBLIC_TIKTOK_PIXEL_ID` = woh ID. Phir deploy.

## 5. Bing Webmaster Tools (5 minute, muft)

<https://www.bing.com/webmasters> → "Import your sites from GSC" → **Import** →
site par tick → neeche dobara **Import**. Ho jane par "Welcome" ki jagah site ka
dashboard khulta hai.

Phir **Sitemaps → Submit sitemap** mein `https://tibyaanacademy.com/sitemap.xml`,
agar fehrist khaali ho. Search Console mein bhi yahi ek dafa dekh lein: **Sitemaps**.

Naye mazameen Bing ko khud bata diye jate hain, yahan sirf nateeja nazar aata hai.

---

## Ads se pehle

| Kaam | Kyun |
|---|---|
| Fees online lene ka tareeqa tayyar ho aur ek dafa test ho | Warna ads se aaya hua student fees nahi de sakega |
| Enquiry ka jawab 24 ghante mein | Yeh waada landing page aur ads dono par likha hai |
| Site par likhi har tadaad aur rating ka record paas ho | Google aur Meta landing page bhi dekhte hain |
