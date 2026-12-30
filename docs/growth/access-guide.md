# Kaunsi access chahiye, aur kaise dein

Yeh fehrist tarteeb se hai: upar wali cheez sab se zyada farq dalti hai.

**Zaroori baat:** koi key, password ya JSON file chat mein **kabhi** paste na
karein. Har key seedhi Vercel mein jati hai:
**Vercel → tibyaan-academy → Settings → Environment Variables → Production**.
Key dalne ke baad ek naya deploy zaroori hai, warna site ko nazar nahi aati.

Kya jur gaya aur kya baqi hai, yeh hamesha **Admin → Growth** par nazar aata hai.

> **30 December 2026: hissa 1 aur 2 abhi shuru na karein.** Google naye "service
> account" ka email Search Console aur Analytics mein qabool nahi kar raha ("email
> not found"). Yeh Google ki taraf ki kharabi hai. Is ki jagah ek asaan rasta ban
> raha hai jo aap ke pehle se bane hue Google project se chalega.

---

## 1. Search Console (15 minute, muft)

**Faida:** system dekh sakega ke log Google par kya likh kar aap tak aate hain,
aur unhi alfaz par naye mazameen khud plan karega. Is ke baghair AI sirf mera
banaya hua plan follow karta hai.

1. <https://console.cloud.google.com> → naya project, naam `tibyaan-seo`.
2. **APIs & Services → Library** → "Google Search Console API" → **Enable**.
3. **IAM & Admin → Service Accounts → Create service account** → naam
   `search-reader` → koi role na dein → **Done**.
4. Us account par click → **Keys → Add key → Create new key → JSON**. Ek file
   download hogi. Yeh file chaabi hai, kisi ko na bhejein.
5. Usi page se account ka email copy karein (`search-reader@….iam.gserviceaccount.com`).
6. <https://search.google.com/search-console> → **Settings → Users and
   permissions → Add user** → woh email → permission **Restricted**. (Restricted
   sirf parh sakta hai, badal kuch nahi sakta.)
7. Vercel mein:
   - `GOOGLE_SERVICE_ACCOUNT_JSON` = JSON file ka poora matan
   - `GOOGLE_SEARCH_CONSOLE_PROPERTY` = `sc-domain:tibyaanacademy.com`.
     Agar Search Console mein property URL ki shakal mein hai to wahi poora URL
     likhein, akhir ke `/` ke saath.

**Test:** Vercel → **Cron Jobs** → `/api/seo/weekly` → **Run**. Do minute mein
Admin → Growth par report aa jayegi. Ghalti ho to wahin surkh dabbe mein likhi hogi.

## 2. Google Analytics (5 minute, muft)

`enrollment_submit` ko aap pehle hi **key event** bana chuke hain, shukriya.
Yahi asal enquiry ki ginti hai. Chahein to `sign_up` aur `whatsapp_click` ko bhi
nishan laga dein.

**Ab hafta-war report mein Analytics jorein**, taake nazar aaye ke kaunsi jagah
(Google, Facebook, ads) se enquiry aati hai:

1. <https://console.cloud.google.com> → wahi project `tibyaan-seo` → **APIs &
   Services → Library** → "Google Analytics Data API" → **Enable**.
2. <https://analytics.google.com> → **Admin → Property access management → +** →
   service account ka wahi email → role **Viewer** (sirf dekh sakta hai).
3. **Admin → Property details** → upar daayein **Property ID** (sirf number,
   `G-` wala nahi) → Vercel mein `GA4_PROPERTY_ID`.

## 3. Google Ads (30 minute, paisa yahin lagta hai)

Account **aap ke naam par** banega aur card **aap ka** lagega. Main paise wasool
ya kharch nahi kar sakta. Qadam: [ads-plan.md](./ads-plan.md).

1. <https://ads.google.com> → account banate waqt "Switch to Expert Mode" →
   "Create an account without a campaign".
2. **Admin → Linked accounts → Google Analytics (GA4)** → link.
3. **Goals → Conversions → Import → GA4** → `enrollment_submit` = **Primary**,
   `sign_up` aur `whatsapp_click` = **Secondary**.

## 4. Meta: Facebook aur Instagram (30 minute)

1. <https://business.facebook.com> → Business portfolio.
2. **Events Manager → Connect data → Web** → pixel → ID copy.
3. Vercel: `NEXT_PUBLIC_META_PIXEL_ID` = woh number.
4. **Brand safety → Domains** → `tibyaanacademy.com` → **Verify**. Tasdeeq ka tag
   site par pehle se laga hua hai.

Pixel sirf un logon par chalta hai jo cookie banner par "Accept" karein. Is liye
Meta ki ginti hamesha asal se kam hogi. Sahi ginti Admin → Enrollment Requests
mein "Came from" se dekhein.

## 5. TikTok (baad mein)

`NEXT_PUBLIC_TIKTOK_PIXEL_ID`. Pehle ads-plan.md ka TikTok hissa parhein:
mazhabi ads par unki policy saaf nahi.

## 6. Bing Webmaster Tools (5 minute, muft)

<https://www.bing.com/webmasters> → "Import from Google Search Console". Naye
mazameen Bing ko khud bata diye jate hain, yahan sirf nateeja nazar aata hai.

---

## Ads se pehle

| Kaam | Kyun |
|---|---|
| Fees online lene ka tareeqa tayyar ho aur ek dafa test ho | Warna ads se aaya hua student fees nahi de sakega |
| Enquiry ka jawab 24 ghante mein | Yeh waada landing page aur ads dono par likha hai |
| Site par likhi har tadaad aur rating ka record paas ho | Google aur Meta landing page bhi dekhte hain |
| DMARC record (`docs/HANDOFF.md`, hissa 6) | Us ke baghair hamari emails spam mein jati hain |
