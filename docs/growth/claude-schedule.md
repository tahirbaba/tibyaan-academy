# Claude ka schedule: kaun kya karta hai

Claude khud apne waqt par aata hai, likhta hai aur jaanchta hai. **Faisla hamesha
aap ka hai**: manzoori ke baghair kuch bhi site par nahi jata, kisi ko paighamat
nahi jate, aur paisa kharch nahi hota.

| Kab (Pakistan) | Claude kya karta hai | Aap ko kya milta hai |
|---|---|---|
| Peer, Budh, Jumma 10:37 | Ek mazmoon likhta hai; hafte mein do dafa ek dars bhi. Aap ne note likha ho to pehle wahi dobara likhta hai | Har cheez par email, seedha usi cheez ka link |
| Hafta 10:38 | Report parhta hai, live site jaanchta hai, dekhta hai log kya talash kar rahe hain, naye topics jorta hai, bhejne ke paighamat tayyar karta hai | Ek email: kya hua, kya aap ka faisla chahiye |
| Roz 08:20 (site khud) | Jo cheez 1, 3, 7 din se ruki ho us ki yaad dehani | Email, sirf jab kuch ruka ho |

## Aap ka kaam

1. Email ka button dabayein. Woh cheez khul jaye gi.
2. **Approve**, **Revise** (ek line likh dein) ya **Reject**.
3. Approve ke baad share ke button aate hain: WhatsApp, Facebook, Telegram, X,
   LinkedIn. Paigham likha hua milta hai. Instagram ke liye "Copy".

## Kharcha

- Likhne ka kaam Claude ke us plan par hota hai jo aap le chuke hain. Site ki AI
  key ka kharcha nahi lagta.
- Site ka apna AI likhne wala band nahi hua, sirf ruka hua hai. Agar Claude 5 din
  kuch na de to woh khud kaam sambhal leta hai, aur aap ko email aati hai.
- Email, share ke button, Bing ko khabar: muft.

## Chabi (key)

Admin → Growth → **Claude on a schedule** → *Make the key*. Sirf ek dafa nazar
aati hai. Ise chat mein na likhein. Yahan save karein: Claude mein session
"Tibyaan: KEY YAHAN DAALEIN" → upar cloud environment ka menu → **tibyaan-growth**
→ Edit → **Network secrets** → host `tibyaanacademy.com`, type Bearer.

Is chabi se Claude: likhne ka plan parh sakta hai, draft queue mein rakh sakta
hai, academy ko email kar sakta hai (din mein 3). **Nahi kar sakta:** publish,
delete, students ka data dekhna. Shak ho to *Remove the key*: usi waqt band.

## Agar rokna ho

Claude app → Scheduled → is kaam ko pause karein. Site apna AI likhne wala 5 din
baad khud chala de gi; use bhi rokna ho to batayein.

## Code

`/api/growth/agent` (`src/app/api/growth/agent/route.ts`): GET brief, POST
`article`, `dars`, `topics` ya `message`. Qawaid aur jaanch wahi hain jo site ke
apne AI par lagte hain: `src/lib/content/article-draft.ts`, `dars-draft.ts`,
`src/lib/seo/article-check.ts`.
