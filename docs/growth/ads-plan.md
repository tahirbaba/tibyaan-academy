# Ads ka plan

Ads ke paise seedhe Google ya Meta ko **aap ke card** se jate hain. Neeche ke
tamam campaigns "Paused" bante hain: jab tak aap khud on na karein, ek paisa
nahi lagta.

## Pehle hisaab: ek student par kitna kharch karna munasib hai

70% fees teacher ko jati hai, 30% academy ke paas rehti hai (`src/lib/pricing.ts`).

| Plan | Fees / mahina | Academy ka hissa / mahina | 6 mahine mein |
|---|---|---|---|
| Teacher, 3 din | $55 | $16.50 | $99 |
| Teacher, 5 din | $69 | $20.70 | $124 |
| Hifz | $89 | $26.70 | $160 |

Yani agar student ausatan 6 mahine rehta hai to ek **fees dene wala** student
**$99 se mehnga** pare to nuqsan hai. Agar har 4 enquiries mein se 1 student bane
to ek enquiry **$25 se zyada** ki nahi honi chahiye.

"6 mahine" aur "4 mein se 1" mera andaza hai. Aap ke asal numbers aate hi yeh
hadd dobara nikalein: `academy ka hissa × ausat mahine × enquiry se student ki shareh`.

## Kis tarteeb se

| Marhala | Kya | Kab aage barhein |
|---|---|---|
| 1. Do hafte | Sirf **Google Search, sirf UK**, $10 rozana (≈ $140) | Enquiry ≤ $25 aur jawab 24 ghante mein ja raha hai |
| 2. Do hafte | USA ka campaign bhi, $10 rozana | Dono mulkon mein hadd ke andar |
| 3. | Canada, Australia, UAE, aik aik kar ke | Jo mulk hadd se upar jaye us ko band |
| 4. | Meta (Facebook/Instagram), $10 rozana | 3 asli videos tayyar hon |

Google Search pehle is liye ke wahan log **khud** "online quran teacher" likh kar
dhoond rahe hote hain. Facebook par log kuch aur dekh rahe hote hain, is liye
wahan enquiry aam taur par sasti magar kachi hoti hai.

**Click ka kharcha mujhe maloom nahi.** Quran classes ka koi bharosemand
number nahi mila. Google Ads → **Tools → Keyword Planner** aap ke account mein
asal andaza dikhata hai: campaign on karne se pehle wahan "online quran classes"
UK ke liye dekh lein. Agar ek click $3 se upar ho to $140 mein ~45 log hi
aayenge, aur nateeja nikalne ke liye zyada din chahiye honge.

### Band karne ke usool

- **$75 kharch aur ek bhi enquiry nahi** → campaign rok dein, "Search terms" dekhein.
- Do hafte baad enquiry $25 se mehngi → us ad group ko band karein, sab ko nahi.
- Budget ek dafa mein 20% se zyada na barhayein.

---

## Google Search: files kaise lagayein

Files: [`google-ads/`](./google-ads/) mein `uk.csv`, `usa.csv`, `canada.csv`,
`australia.csv`, `uae.csv`. Har ek mein 4 ads, 52 se 56 keywords aur 35 negative
keywords hain.

1. **Google Ads Editor** (muft program) download karein aur account kholein.
2. **Account → Import → From file** → `uk.csv`. Column pehchane na jayein to
   Editor khud poochta hai: naam milta julta chun lein.
3. Import ke baad campaign ki settings mein **yeh char cheezein haath se** dekhein.
   Google ki madad wali site yahan se band thi, is liye main in ke column ki
   tasdeeq nahi kar saka:
   - **Networks:** sirf Google Search. "Search partners" aur "Display" band.
   - **Location options:** "Presence: People in…". Warna Pakistan aur India se
     "UK quran classes" likhne wale bhi aap ka paisa lagayenge.
   - **Max CPC limit:** $2 se shuru.
   - **EU political ads:** "No".
4. **Post** → campaign Paused aayega → sab dekh kar **Enable**.
5. Goals mein `generate_lead` primary ho. ~15 enquiries ke baad bidding
   "Maximize conversions" par le jayein, us se pehle nahi.

Har Peer ko **Insights → Search terms**: jo fazool talaash nazar aaye usay
negative mein dalein. Pehle mahine mein yeh sab se zyada paisa bachata hai.

Matan badalna ho to CSV mein nahi, `scripts/build-google-ads.mjs` mein badlein
aur `node scripts/build-google-ads.mjs` chalayein. Yeh lambai aur ghair sabit
daawon ko khud pakarta hai.

### Google ka mazhabi usool

Google mazhab ko hassas samajhta hai. Is liye **yeh nahi ho sakta:** remarketing
(site par aane walon ka peecha), customer email list, "lookalike". Keywords +
mulk ki ijazat hai, aur yeh plan sirf wahi istemal karta hai.
([usool](https://support.google.com/adspolicy/answer/16701958?hl=en))

---

## Meta (Facebook aur Instagram)

**Objective:** Leads → Website → event **Lead**. **Mulk:** ek waqt mein ek.
**Umar:** 25 se 54. **Zaban:** English; Urdu ad ke liye Urdu. **Interests:**
khali, Advantage+ audience. Meta ne mazhab par targeting 2022 mein hata di thi.

**Sakht usool:** ad parhne wale ke mazhab ka zikr nahi kar sakta. "Are you
Muslim?" ya "Muslim parents, …" likha to ad radd.
([usool](https://transparency.meta.com/policies/ad-standards/objectionable-content/personal-attributes))
Neeche ke matan is ke mutabiq hain.

Link (har ad ke liye `utm_content` badlein):

```
https://tibyaanacademy.com/en/free-trial?course=nazra&country=uk&utm_source=facebook&utm_medium=paid_social&utm_campaign=uk-nazra&utm_content=video1
```

### Ad 1: after school

> **Matan:** School finishes. Homework is done. Twenty minutes later, a Quran
> lesson has started at the kitchen table, with a live teacher on Zoom.
> One student, one teacher, at a time you choose. Try 5 days free, no card.
>
> **Headline:** Quran lessons after school, at home
> **Button:** Sign Up

### Ad 2: adults

> **Matan:** It is not too late to learn to read the Quran properly.
> Start from the first letters, one to one, with a patient teacher and nobody
> else in the room. Try 5 days free, no card.
>
> **Headline:** Learn to read the Quran as an adult
> **Button:** Sign Up

### Ad 3: hifz

> **Matan:** New lesson, recent revision, old revision. Hifz works when someone
> listens every day. Our Hifz students read to their own teacher five days a
> week on Zoom. Try 5 days free, no card.
>
> **Headline:** Hifz with a teacher who listens daily
> **Button:** Sign Up

### Ad 4: Urdu

> **Matan:** بچہ اسکول سے آیا، کھانا کھایا، اور گھر بیٹھے قرآن کا سبق شروع۔
> ایک طالب علم، ایک استاد، زوم پر، اُس وقت جو آپ کو آسان ہو۔ 5 دن مفت، کارڈ کی
> ضرورت نہیں۔
>
> **Headline:** گھر بیٹھے لائیو استاد سے قرآن
> **Link:** `…/ur/free-trial?course=nazra&country=uk&…`

---

## Video ads: Reels, YouTube Shorts, TikTok

Phone se, khari (9:16), 20 se 30 second, likhai (captions) lazmi. **Asli teacher
aur asli sabaq.** Bachay ka chehra sirf walidain ki **likhi hui ijazat** se.
AI se bane hue "students" ya farzi reviews hargiz nahi.

**Video 1: ek ghalati, ek hal** (teacher bolta hai)
1. (0–3s) "Most children read this letter wrong." Screen par **ح** aur **ه**.
2. (3–15s) Teacher dono awaazein do do dafa sahi parhta hai.
3. (15–22s) "In a one-to-one lesson the teacher hears this and fixes it the same minute."
4. (22–27s) "Try 5 days free. Link below."

**Video 2: sabaq kaisa hota hai** (screen recording, ijazat ke sath)
1. (0–3s) "This is what an online Quran lesson looks like."
2. (3–18s) Asli Zoom sabaq: parhna, rukna, theek karna, shabash.
3. (18–25s) "One student, one teacher. You choose the time. 5 days free."

**Video 3: teacher ka ta'aruf**
1. (0–3s) "Assalamu alaikum, I teach Quran online. Here is my first question to every new student."
2. (3–18s) "Read me anything you already know. Even one letter. We start from there."
3. (18–25s) "Your first 5 days are free."

Yahi videos pehle **muft** YouTube Shorts, Instagram aur TikTok par dalein.
Jo khud chal jaye, sirf usi par paisa lagayein.

### TikTok

TikTok ki policy mazhabi ads par saaf nahi. Ek safha kehta hai mazhab ki
tauheen mana hai, doosra kehta hai mazhabi content wale ads ki ijazat hi nahi.
Is liye wahan **muft** videos dalein, aur paid ad se pehle TikTok support se
poochein. ([policy](https://ads.tiktok.com/help/article/tiktok-ads-policy-politics-religion-and-culture?lang=en))

---

## Muft raste jo ads ke barabar hain

1. **28 purane sign-up:** 6 December ki jaanch mein 28 log account bana kar form
   par ruk gaye the. Pehla message in ko, ads se pehle.
2. **Referral:** jo khandan khush hai us se ek khandan ka taaruf.
3. **UK aur USA ki masajid aur Islamic weekend schools** ko seedha message: "hum
   aap ke bachon ko ghar par revision karwa sakte hain".
4. **Google Business Profile** sirf tab banayein jab aap customers se mil kar kaam
   karte hon. Sirf online karobar ki Google ijazat nahi deta.

## Yeh waada koi nahi kar sakta

- Google par pehla number, ya "itne din mein itne students".
- SEO ka asar aam taur par **3 se 6 mahine** mein dikhta hai. Ads usi din.
