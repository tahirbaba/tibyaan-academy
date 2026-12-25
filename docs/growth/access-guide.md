# Kaunsi access chahiye, aur kaise dein

Yeh fehrist tarteeb se hai: upar wali cheez sab se zyada farq dalti hai.

**Zaroori baat:** koi key, password ya JSON file chat mein **kabhi** paste na
karein. Har key seedhi Vercel mein jati hai:
**Vercel → tibyaan-academy → Settings → Environment Variables → Production**.
Key dalne ke baad ek naya deploy zaroori hai, warna site ko nazar nahi aati.

Kya jur gaya aur kya baqi hai, yeh hamesha **Admin → Growth** par nazar aata hai.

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

`NEXT_PUBLIC_GA_ID` pehle se laga hai to sirf yeh karein:

1. Naya deploy hone ke baad site par ek test enquiry bhejein.
2. Agle din: **Admin → Events** (ya Key events) → `generate_lead`, `sign_up` aur
   `whatsapp_click` ko **key event** ka nishan lagayein.

Is ke baghair Google Ads ko pata nahi chalta ke kaunsa click student laya.

## 3. Google Ads (30 minute, paisa yahin lagta hai)

Account **aap ke naam par** banega aur card **aap ka** lagega. Main paise wasool
ya kharch nahi kar sakta. Qadam: [ads-plan.md](./ads-plan.md).

1. <https://ads.google.com> → account banate waqt "Switch to Expert Mode" →
   "Create an account without a campaign".
2. **Admin → Linked accounts → Google Analytics (GA4)** → link.
3. **Goals → Conversions → Import → GA4** → `generate_lead` = **Primary**,
   `sign_up` aur `whatsapp_click` = **Secondary**.

## 4. Meta: Facebook aur Instagram (30 minute)

1. <https://business.facebook.com> → Business portfolio.
2. **Events Manager → Connect data → Web** → pixel → ID copy.
3. Vercel: `NEXT_PUBLIC_META_PIXEL_ID` = woh number.
4. **Brand safety → Domains** → `tibyaanacademy.com` verify karein (DNS record).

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

## Jo sirf aap kar sakte hain, aur ads se pehle zaroori hai

| Kaam | Kyun |
|---|---|
| Supabase → Authentication → Emails → SMTP → sender `noreply@tibyaanacademy.com` | 6 December ki jaanch mein password reset ki email students tak nahi pohanchti thi |
| Fees lene ka tareeqa tay karein | Usi jaanch mein Stripe band tha. Ads se student aa jaye aur fees na de sake to kharcha zaya |
| Enquiry ka jawab 24 ghante mein | Yeh waada landing page aur ads dono par likha hai |
| Reviews aur tadaad ki tasdeeq | Neeche dekhein |

### Site par likhe hue daawe

Ads chalane se pehle yeh theek hone chahiyen. Google aur Meta landing page bhi
dekhte hain, aur UK aur USA mein ghair sabit daawa qanoonan bhi masla hai.

- "500+ students, 15+ countries, 5,000+ classes, 50+ huffaz" (home, about aur
  mulkon wale pages; ek hi jagah se aate hain: `src/lib/site-stats.ts`).
- Mulkon wale pages par "4.9★ Average Rating".
- UK page: "hundreds of Muslim families across London, Birmingham…" aur us ke
  Arabic hisse mein "500 se zyada Musalman". USA page par bhi "hundreds".
- About page aur courses page: "Join hundreds of students".
- 6 December ki jaanch mein database mein **18 users** the, jin mein 8 teachers
  hain. Agar yeh tadaad platform se pehle ke students mila kar hai to us ka
  record sambhal kar rakhein. Warna asli tadaad likh dein.
- Testimonials: kai naam stock photo photographers jaise lagte hain. Agar asli
  hain to ijazat ka saboot rakhein, warna hata dein.

`/free-trial` page aur tamam ads mein in mein se **koi daawa nahi hai**.
