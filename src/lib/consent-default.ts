/**
 * Runs in <head>, before Google's tag, so Google starts with the right answer.
 *
 * Advertising storage is off everywhere until the visitor accepts. Analytics
 * storage is off until then in the EEA, the UK and Switzerland, where the law
 * asks for it; elsewhere it stays as it was before this existed.
 */
const ASK_FIRST = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT",
  "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE", "IS", "LI", "NO",
  "GB", "CH",
];

export const CONSENT_DEFAULT_SCRIPT = `
window.dataLayer=window.dataLayer||[];
function gtag(){dataLayer.push(arguments);}
gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',region:${JSON.stringify(ASK_FIRST)}});
gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'});
try{var c=localStorage.getItem('tibyaan_consent');if(c==='granted'||c==='denied')gtag('consent','update',{ad_storage:c,ad_user_data:c,analytics_storage:c});}catch(e){}
`;
