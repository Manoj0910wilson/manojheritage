// Central settings for the whole website. Edit here, then run `npm run build`.

export const site = {
  name: 'Senvora Spices',
  tagline: 'Pure Cardamom. Rooted in Idukki.',

  // The public address of the site WITHOUT a trailing slash.
  // Today it is the free GitHub address. When you buy a custom domain, change this
  // (or build with SITE_URL=https://yourdomain.com) and add a CNAME file in /public.
  url: (process.env.SITE_URL || 'https://senvoraspices.com').replace(/\/$/, ''),

  email: 'senvoraspices@gmail.com',
  phoneDisplay: '+91 89395 35151',
  phoneTel: '+918939535151',
  whatsapp: '918939535151', // country code + number, no "+" or spaces

  // Add real profiles when you have them, e.g. { label: 'Instagram', url: 'https://instagram.com/yourhandle' }
  // Extra profile URLs for Organization sameAs only (not shown as footer icons)
  sameAsExtra: ['https://share.google/FvcUB2EEHsjBq1ntA'],
  social: [
    { label: 'Instagram', url: 'https://www.instagram.com/senvora_spices/' },
    { label: 'LinkedIn', url: 'https://www.linkedin.com/company/senvoraspices/' },
    { label: 'Facebook', url: 'https://www.facebook.com/profile.php?id=61596794153649' },
  ],

  // Paste your Google Analytics 4 measurement ID here (looks like G-XXXXXXXXXX) to start tracking visits.
  analyticsId: 'G-WEL55YYFTG',
  // Paste the token from Google Search Console's "HTML tag" verification method (just the content value).
  searchConsoleVerification: 'ul4R6kRw_oZKRV_dZuPleUFOYtcORsr647OhKYoblAA',

  // Dates used in article markup and the sitemap.
  published: '2026-11-06',
  contentModified: '2026-12-08',
  // Shown as the writer on journal articles (first name only). Change here to rename everywhere.
  author: { name: 'Manoj', title: 'Founder, Senvora Spices' },
};
