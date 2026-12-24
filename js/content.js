/* ============================================================
   NXMN SITE KA SAARA CONTENT YAHIN HAI
   - Text badalna ho to "quotes" ke andar wala text badlo.
   - Video lagana ho to file ko usi naam se videos folder mein daalo.
     Jaise "videos/showreel.mp4". Code badalne ki zaroorat nahi.
   - Jis video ki file nahi milti, wahan sample drawing dikhti hai.
   - Saare videos daal diye? showSamples ko false kar do. Phir bina
     video wale cards site par nahi dikhenge.
   ============================================================ */
const SITE = {
  showSamples: true,
  whatsapp: '917008515835',
  phone: '7008515835',
  email: 'namanprajapati75@gmail.com',
  instagram: 'naman4_5_3',

  showreel: { video: 'videos/showreel.mp4', art: 'cam', title: 'Showreel', info: 'Naman Prajapati, nxmn', user: 'naman4_5_3', cap: 'Showreel. Sound on karke dekho.' },

  /* Pehli screen ke 4 letters: N X M N. Har letter ke andar ek chhota clip (5 se 8 second, bina sound).
     video: letter ka apna clip.  also: wo na mile to ye chalega.  open: click karne par kaunsa video khulega */
  hero: [
    { name: 'Weddings',  video: 'videos/hero-1.mp4', also: 'videos/work-wedding.mp4',       open: ['work', 2] },
    { name: 'Events',    video: 'videos/hero-2.mp4', also: 'videos/work-half-marathon.mp4', open: ['work', 1] },
    { name: 'Brands',    video: 'videos/hero-3.mp4', also: 'videos/work-zaare-plywood.mp4', open: ['work', 3] },
    { name: 'AI videos', video: 'videos/hero-4.mp4', also: 'videos/ai-lab-final.mp4',       open: ['ailab', 1] }
  ],

  clients: ['Smith Singh', 'Zaare Plywood', 'Rourkela Half Marathon', 'OMC Puri Marathon', 'The Spectrum Stories'],

  /* type: brands, events ya reels.  wide: true matlab horizontal (16:9) video */
  work: [
    { video: 'videos/work-smith-singh.mp4', art: 'medal', title: 'Smith Singh', info: '2x World Record Holder. Client edit', type: 'brands', user: 'naman4_5_3', cap: 'Edit for Smith Singh, 2x World Record Holder.', service: 'Reels & Social' },
    { video: 'videos/work-half-marathon.mp4', art: 'runw', wide: true, title: 'Rourkela Half Marathon', info: 'SAIL, Rourkela Steel Plant. Event coverage', type: 'events', user: 'naman4_5_3', cap: 'Rourkela Half Marathon, organised by Rourkela Steel Plant.', service: 'Wedding & Events' },
    { video: 'videos/work-wedding.mp4', art: 'wed', title: 'Wedding reel', info: '@cinematic_wla. Shoot and edit', type: 'reels', user: 'cinematic_wla', cap: 'Shaadi ka sabse pyaara second.', service: 'Wedding & Events' },
    { video: 'videos/work-zaare-plywood.mp4', art: 'ply', title: 'Zaare Plywood', info: 'Brand content', type: 'brands', user: 'naman4_5_3', cap: 'Brand content for Zaare Plywood.', service: 'Brand Content' },
    { video: 'videos/work-puri-marathon.mp4', art: 'puriw', wide: true, title: 'OMC Puri Marathon', info: 'Promo run, Rourkela. Event promo', type: 'events', user: 'naman4_5_3', cap: 'OMC Puri Marathon promo run, Rourkela.', service: 'Wedding & Events' },
    { video: 'videos/work-spectrum-stories.mp4', art: 'book', title: 'The Spectrum Stories', info: 'Past work. Promotional content', type: 'brands', user: 'naman4_5_3', cap: 'Promotional content for The Spectrum Stories.', service: 'Brand Content' }
  ],

  /* Raw vs final: ek hi frame ki do photos */
  compare: { raw: 'images/raw.jpg', final: 'images/final.jpg', art: 'puriw', caption: 'Puri bula raha hai' },

  aiLab: {
    prompt: 'A *friendly robot* watering a *tiny garden on the moon*, flat cut-paper style, deep blue sky, *slow push-in*, 9:16',
    raw:   { video: 'videos/ai-lab-raw.mp4',   art: 'ai', title: 'AI output', info: 'Straight from the prompt', user: 'naman4_5_3', cap: 'AI ne ye diya. Abhi edit baaki hai.' },
    final: { video: 'videos/ai-lab-final.mp4', art: 'ai', title: 'Finished video', info: 'Edited, with sound and text', user: 'naman4_5_3', cap: 'Prompt, edit, sound, text. Sab ek jagah.' }
  },

  /* Edit ke peeche: har layer kyun hai */
  layers: [
    { id: 'text',  name: 'Text',    why: 'The hook line comes in the first second. Captions keep people watching with the sound off.' },
    { id: 'fx',    name: 'Effects', why: 'A whoosh or a hit goes only where the picture changes. Har jagah nahi.' },
    { id: 'video', name: 'Video',   why: 'The strongest shot comes first. Cuts get shorter as the energy builds up.' },
    { id: 'voice', name: 'Voice',   why: 'Voice carries the story, so the other sounds drop whenever someone speaks.' },
    { id: 'music', name: 'Music',   why: 'The best moment and the beat drop land on the same frame.' }
  ],

  /* Reels page. handle khaali hai to link main Instagram par jaata hai */
  pages: {
    ai: { name: 'AI Videos', short: 'AI-made videos, with the prompt behind each one.', intro: 'AI-made videos. Open one and tap "See prompt" to copy how it was made.', handle: '', arts: ['ai', 'meme'],
      reels: [1, 2, 3, 4, 5, 6, 7, 8].map((n, i) => ({ video: `videos/ai-${n}.mp4`, art: ['ai', 'steel', 'car', 'book', 'meme', 'cam', 'wed', 'run'][i], title: `AI video ${n}`, info: 'Made with AI, finished in the edit', cap: 'Prompt se video tak.', prompt: 'Yahan is video ka prompt aayega. Sample: a paper city waking up at sunrise, flat colours, slow camera push-in, 9:16' })) },
    rourkela: { name: 'Rourkela', short: 'City updates from @themesofrourkela.', intro: 'City updates and local stories from Themes of Rourkela.', handle: 'themesofrourkela', arts: ['steel', 'run'],
      reels: [1, 2, 3, 4, 5, 6, 7, 8].map((n, i) => ({ video: `videos/rourkela-${n}.mp4`, art: ['steel', 'run', 'cam', 'puri', 'car', 'medal', 'book', 'wed'][i], title: `Rourkela reel ${n}`, info: 'Themes of Rourkela', cap: 'Apna sheher, apni khabar.' })) },
    edits: { name: 'Edits', short: 'Car, freelance, cinematic and trending edits.', intro: 'Car, freelance, cinematic and trending edits.', handle: '', arts: ['car', 'wed'],
      reels: [['Car edit', 'car'], ['Cinematic edit', 'wed'], ['Freelance edit', 'medal'], ['Trending edit', 'meme'], ['Car edit', 'car'], ['Cinematic edit', 'puri'], ['Freelance edit', 'ply'], ['Trending edit', 'run'], ['Car edit', 'car'], ['Freelance edit', 'cam']].map((e, i) => ({ video: `videos/edit-${i + 1}.mp4`, art: e[1], title: e[0], info: 'Selected edit', cap: `${e[0]}. Sound on.` })) },
    memes: { name: 'Memes', short: 'Quick cuts. Bas hasi ke liye.', intro: 'Quick meme cuts. Bas hasi ke liye.', handle: '', arts: ['meme', 'cam'],
      reels: [1, 2, 3, 4, 5, 6, 7, 8].map((n, i) => ({ video: `videos/meme-${n}.mp4`, art: ['meme', 'cam', 'car', 'ai', 'ply', 'medal', 'steel', 'book'][i], title: `Meme ${n}`, info: 'Meme edit', cap: 'Bas hasi ke liye.' })) }
  },

  services: [
    { name: 'Reels & Social', prop: 'phone', text: 'Short videos for Instagram: hook, captions, sound and trending formats.' },
    { name: 'Wedding & Events', prop: 'garland', text: 'Shoot and edit for weddings, birthdays and events, from reels to full films.' },
    { name: 'Brand Content', prop: 'clapper', text: 'Promos and brand videos, with AI-made shots where they help.' }
  ]
};
