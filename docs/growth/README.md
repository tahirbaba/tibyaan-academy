# Growth system

| File | Kya hai |
|---|---|
| [access-guide.md](./access-guide.md) | Kaunsi access chahiye aur kaise dein |
| [ads-plan.md](./ads-plan.md) | Budget, tarteeb, Google, Meta aur video ads |
| [articles-and-links.md](./articles-and-links.md) | Dars aur mazmoon ka farq, achay links kahan se, kaun kya kare |
| [outreach-kit.md](./outreach-kit.md) | Masajid, schools aur teachers ki videos: tayyar paighamat, bhejna aap ka kaam |
| [google-ads/](./google-ads/) | Google Ads Editor ki files (`scripts/build-google-ads.mjs` se banti hain) |

## Har hafte khud kya hota hai

| Kab (UTC) | Kya | Code |
|---|---|---|
| Peer, Budh, Jumma 06:00 | AI ek mazmoon likhta hai → review queue | `/api/blog/generate` |
| Mangal, Jumeraat 05:00 | Ek dars → review queue (hafte mein 2) | `/api/dars/generate` |
| Jumma 04:00 | Report: Google, enquiries, site ki jaanch, AI ka mashwara → email aur Admin → Growth | `/api/seo/weekly` |
| Har enquiry par | Fori email, aur kahan se aaya | `src/lib/enquiries/notify.ts` |
| Har approval par | Bing ko khabar | `src/lib/seo/indexnow.ts` |

## Aap ka kaam: hafte mein ~20 minute

**Admin → Content Review.** Har mazmoon ke upar likha hota hai kaunsi ayat ya
hadith check karni hai, aur English mein khulasa. Approve, ya note likh kar
**Revise**: AI us note par dobara likhta hai. Jab 5 mazameen jama ho jayein to AI
ruk jata hai jab tak aap faisla na karein. Dars ke liye yeh hadd 4 hai.

**Admin → Reviews.** Sirf enrolled student review likh sakta hai (Student → My
Courses → Write a Review). Aap approve karein to review home, course, mulk aur
free-trial page par khud aa jata hai. Reject karein to kahin nahi aata.

Kuch bhi aap ki manzoori ke baghair shaya nahi hota. Yeh jaan boojh kar hai:
deen ke mamle mein AI ghalti kar sakta hai, aur Google baghair nazar daale
chhape hue AI mazameen ko spam ginta hai.

Topics: `src/lib/seo/article-plan.ts` (58). **Ramadan ke 11 mazameen** Ramadan se
teen mahine pehle khud sab se aage aa jate hain, kyun ke Google ko naya page
dikhane mein hafte lagte hain. 2027 ka Ramadan taqreeban 8 February ko hai, is
liye inhein **15 January tak approve** karna faidemand hoga.
