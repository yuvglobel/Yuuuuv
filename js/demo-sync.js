/* yuuuuv — Pan-India Feed Sync Engine (Comedy FLIQs, Regional Posts & Civic/Comedy Sparks) */
(function () {
  'use strict';

  const SYNC_KEY = 'yuuuuv.sync.v4';

  // Original pan-India creator roster (18 accounts with realistic multi-million / K scale)
  const INDIA_IG_CREATORS = [
    { username: 'chai.banter', name: 'Chai Banter', verified: 'gold', category: 'Comedy', region: 'Mumbai, IN', bio: 'Daily chai-time comedy FLIQs & family chaos.\n3.9M+ laughing across India.', link: 'chaibanter.in', online: true, note: 'New Monday reel 😂', baseFollowers: 3920000, baseFollowing: 184, basePosts: 412 },
    { username: 'desi.punchline', name: 'Desi Punchline', verified: 'blue', category: 'Comedy', region: 'Delhi, IN', bio: 'Relatable standup clips, office skits & desi mom dialogues.', link: 'desipunchline.in', online: true, note: 'Standup clip dropped', baseFollowers: 4410000, baseFollowing: 142, basePosts: 528 },
    { username: 'mumbai.standup', name: 'Mumbai Standup Club', verified: 'gold', category: 'Comedy', region: 'Mumbai, IN', bio: 'Open-mic highlights, crowd work & late-night laughs from Bandra.', link: 'mumbaistandup.in', online: true, baseFollowers: 2740000, baseFollowing: 260, basePosts: 334 },
    { username: 'punekar.memes', name: 'Punekar Banter', verified: 'blue', category: 'Comedy', region: 'Pune, IN', bio: 'Afternoon nap culture, sharp sarcasm & Pune traffic reels.', online: false, baseFollowers: 1680000, baseFollowing: 210, basePosts: 289 },
    { username: 'office.jugaad', name: 'Office Jugaad', verified: 'blue', category: 'Comedy', region: 'Bengaluru, IN', bio: 'Corporate calls, "quick syncs" & Friday deadline comedy.', online: true, note: 'Appraisal season 😭', baseFollowers: 2140000, baseFollowing: 195, basePosts: 267 },
    { username: 'dilli.roast', name: 'Dilli Roast Room', verified: 'blue', category: 'Comedy', region: 'New Delhi, IN', bio: 'Metro stories, street banter & winter wedding humor.', online: true, baseFollowers: 3120000, baseFollowing: 164, basePosts: 391 },
    { username: 'bharat.frames', name: 'Bharat Frames', verified: 'partner', category: 'India Travel', region: 'Pan-India', bio: '28 states & 8 UTs in vertical cinema. Sunsets, ghats & highways.', link: 'bharatframes.in', online: true, note: 'Kerala reel live', baseFollowers: 5240000, baseFollowing: 98, basePosts: 684 },
    { username: 'cricket.pulse', name: 'Cricket Pulse IN', verified: 'gold', category: 'Sports', region: 'India', bio: 'Stadium energy, gully cricket comedy & matchday frames.', online: true, baseFollowers: 6180000, baseFollowing: 112, basePosts: 742 },
    { username: 'cinema.masala', name: 'Cinema Masala', verified: 'gold', category: 'Cinema', region: 'Hyderabad, IN', bio: 'Blockbuster edits, classic dialogues & pan-India film love.', online: false, baseFollowers: 4820000, baseFollowing: 224, basePosts: 560 },
    { username: 'punjabi.beats', name: 'Punjabi Beats', verified: 'blue', category: 'Music & Dance', region: 'Chandigarh, IN', bio: 'Bhangra hooks, roadtrip playlists & wedding floor energy.', online: true, baseFollowers: 3640000, baseFollowing: 240, basePosts: 405 },
    { username: 'hyderabad.spice', name: 'Hyderabad Spice', verified: 'blue', category: 'Food', region: 'Hyderabad, IN', bio: 'Late-night biryani pours, Irani chai & Charminar food walks.', online: true, baseFollowers: 2910000, baseFollowing: 188, basePosts: 378 },
    { username: 'jaipur.gold', name: 'Jaipur Golden', verified: 'blue', category: 'Heritage', region: 'Jaipur, IN', bio: 'Pink City mornings, stepwells, music & royal architecture.', online: false, baseFollowers: 2430000, baseFollowing: 175, basePosts: 312 },
    { username: 'chennai.filter', name: 'Chennai Filter', verified: 'blue', category: 'Culture', region: 'Chennai, IN', bio: 'Filter coffee mornings, Marina breeze & South cinema pride.', online: true, baseFollowers: 1940000, baseFollowing: 214, basePosts: 295 },
    { username: 'kolkata.adda', name: 'Kolkata Adda', verified: 'blue', category: 'Culture', region: 'Kolkata, IN', bio: 'Tram lines, Howrah dusk, adda jokes & mishti moments.', online: false, baseFollowers: 1480000, baseFollowing: 230, basePosts: 268 },
    { username: 'kochi.waves', name: 'Kochi Waves', verified: 'blue', category: 'Travel', region: 'Kochi, IN', bio: 'Backwaters, monsoon rain & slow coastal evenings.', online: true, baseFollowers: 1290000, baseFollowing: 162, basePosts: 219 },
    { username: 'indore.bites', name: 'Indore Bites', verified: 'blue', category: 'Food', region: 'Indore, IN', bio: 'Sarafa night street food, poha debates & spice humor.', online: true, baseFollowers: 1560000, baseFollowing: 190, basePosts: 304 },
    { username: 'guwahati.mist', name: 'Guwahati Mist', verified: 'blue', category: 'North-East', region: 'Assam, IN', bio: 'Tea gardens, river ferries & hidden gems of the North-East.', online: false, baseFollowers: 984000, baseFollowing: 144, basePosts: 187 },
    { username: 'bangalore.dev', name: 'Bangalore Builders', verified: 'partner', category: 'Tech', region: 'Bengaluru, IN', bio: 'Startup life, Silk Board jokes & clean app builds.', online: true, baseFollowers: 1750000, baseFollowing: 205, basePosts: 256 }
  ];

  // Additional regional Sparks creators
  const INDIA_SPARKS_CREATORS = [
    { username: 'youth.vote', name: 'Youth Vote India', verified: 'blue', category: 'Civic', location: 'Pan-India', bio: 'Voter guides, first-time voter explainers & civic Q&As.', baseFollowers: 1120000 },
    { username: 'econ.chai', name: 'Economy on Chai', verified: 'blue', category: 'Economy', location: 'Mumbai, IN', bio: 'Inflation, UPI, jobs & GDP explained in 3-line threads.', baseFollowers: 965000 },
    { username: 'design_notes', name: 'Design Notes IN', verified: 'partner', category: 'Design', location: 'Pune, IN', bio: 'Minimal UI critiques, typography & clean craft.', baseFollowers: 820000 },
    { username: 'startup_chai', name: 'Startup Chai', verified: 'blue', category: 'Startups', location: 'Bengaluru, IN', bio: 'Founders, launches & real product lessons across India.', baseFollowers: 1410000 }
  ];

  // Vibrant Comedy & All-India FLIQ Pool (with poster graphics!)
  const FLIQ_POOL = [
    { u: 'chai.banter', kind: 'fliq', cat: 'Comedy', mediaSrc: './assets/media/comedy_stage.jpg', artKind: 'comedy', artTag: 'COMEDY FLIQ', artTitle: 'Mom Checking Your Marks vs Neighbour’s Kid', artSub: 'Wait till the final 3 seconds 😭', cap: 'Every single board exam season in India hits the same plot twist 😂 #Comedy #India #FLIQ #Relatable', loc: 'Mumbai, IN', audio: 'Standup Stage Bounce · Chai Banter' },
    { u: 'desi.punchline', kind: 'fliq', cat: 'Comedy', mediaSrc: './assets/media/comedy_stage.jpg', artKind: 'comedy', artTag: 'DESI COMEDY', artTitle: 'When Relatives Ask: “Beta, Package Kitna Hai?”', artSub: 'Emergency exit plan activated', cap: 'Just say "enough for extra cheese" and walk away fast 😅 #Comedy #FamilyHumor #FLIQ', loc: 'New Delhi, IN', audio: 'Desi Chaos Pizzicato · Office Jugaad' },
    { u: 'office.jugaad', kind: 'fliq', cat: 'Comedy', artKind: 'comedy', artTag: 'OFFICE COMEDY', artTitle: 'Joining Friday 5:58 PM Meeting on Mute', artSub: '“Sorry, I had a network glitch”', cap: 'Corporate survival handbook, chapter 1 😂 Tag your office buddy! #OfficeHumor #Comedy #FLIQ', loc: 'Bengaluru, IN', audio: 'Desi Chaos Pizzicato · Office Jugaad' },
    { u: 'mumbai.standup', kind: 'fliq', cat: 'Comedy', mediaSrc: './assets/media/mumbai_sunset.jpg', artKind: 'comedy', artTag: 'STANDUP LIVE', artTitle: 'Front Row Mistake: Making Eye Contact', artSub: '“What do you do for a living, bro?”', cap: 'Crowd work from last night’s Bandra show. Never sit in row 1! #Standup #Mumbai #Comedy #FLIQ', loc: 'Bandra, Mumbai', audio: 'Marine Drive Midnight · Kabir' },
    { u: 'dilli.roast', kind: 'fliq', cat: 'Comedy', mediaSrc: './assets/media/comedy_stage.jpg', artKind: 'comedy', artTag: 'METRO COMEDY', artTitle: 'Finding an Empty Seat in Delhi Metro', artSub: 'Olympic-level reflexes required', cap: 'Yellow line at 6:30 PM builds stronger focus than meditation 😂 #Delhi #Metro #Comedy #FLIQ', loc: 'New Delhi, IN', audio: 'Diwali Lights Pulse · Rohan' },
    { u: 'punekar.memes', kind: 'fliq', cat: 'Comedy', artKind: 'comedy', artTag: 'PUNE HUMOR', artTitle: 'Shop Closed: 1 PM to 4 PM Sharp', artSub: 'Respect the sacred afternoon nap', cap: 'If you try buying anything in Pune at 2:15 PM, that’s on you 😄 #Pune #Comedy #FLIQ', loc: 'Pune, IN', audio: 'Pune Dhol Energy · Om' },
    { u: 'bharat.frames', kind: 'fliq', cat: 'India', mediaSrc: './assets/media/kerala_backwaters.jpg', artKind: 'india', artTag: 'ALL INDIA', artTitle: 'Monsoon Train Passing Through Western Ghats', artSub: 'Window seat • Hot chai • Pure peace', cap: 'One train ride across India heals everything #India #Travel #WesternGhats #FLIQ', loc: 'Maharashtra, IN', audio: 'Western Ghats Train · Bharat Frames' },
    { u: 'cricket.pulse', kind: 'fliq', cat: 'Sports', artKind: 'india', artTag: 'CRICKET INDIA', artTitle: 'Last Ball: 6 Runs Needed on Gully Pitch', artSub: 'Rule: Hit the auntie’s gate = OUT', cap: 'Bigger pressure than any World Cup final right here 😂🏏 #Cricket #India #Comedy #FLIQ', loc: 'India', audio: 'Stadium Floodlights · Cricket Pulse' },
    { u: 'hyderabad.spice', kind: 'fliq', cat: 'Food', mediaSrc: './assets/media/hyderabadi_biryani.jpg', artKind: 'india', artTag: 'FOOD INDIA', artTitle: 'Opening a Fresh Dum Biryani Handi at Midnight', artSub: 'Instant happiness in 10 seconds', cap: 'If your phone could smell this reel, it would crash 🤤 #Hyderabad #Biryani #Food #FLIQ', loc: 'Hyderabad, IN', audio: 'Charminar Neon Synth · Vamsi' },
    { u: 'jaipur.gold', kind: 'fliq', cat: 'India', mediaSrc: './assets/media/jaipur_palace.jpg', artKind: 'india', artTag: 'HERITAGE INDIA', artTitle: '6 AM Sunrise Over Amer Fort & Pink City', artSub: 'Zero crowd • Pure golden glow', cap: 'Rajasthan mornings look straight out of a painting ✨ #Jaipur #India #Heritage #FLIQ', loc: 'Jaipur, IN', audio: 'Jaipur Golden Dunes · Maya' },
    { u: 'punjabi.beats', kind: 'fliq', cat: 'Music', artKind: 'india', artTag: 'PUNJAB VIBES', artTitle: 'Highway Night Drive With Full Bass Loop', artSub: 'Turn volume up to 100%', cap: 'No roadtrip across North India starts without this drop 🔥 #Punjab #Music #FLIQ', loc: 'Chandigarh, IN', audio: 'Highway Bhangra Drop · Sid' },
    { u: 'chennai.filter', kind: 'fliq', cat: 'India', artKind: 'india', artTag: 'SOUTH INDIA', artTitle: 'Degree Filter Coffee Pour at Marina Dusk', artSub: 'Froth perfection level: 100', cap: 'Morning ritual sorted before the city wakes up ☕ #Chennai #Coffee #India #FLIQ', loc: 'Chennai, IN', audio: 'Filter Coffee Dawn · Ananya' },
    { u: 'kolkata.adda', kind: 'fliq', cat: 'Comedy', artKind: 'comedy', artTag: 'ADDA HUMOR', artTitle: 'Solving World Politics Over One ₹10 Chai', artSub: 'Every evening corner table ever', cap: 'Two sips of chai and suddenly everyone is chief economist 😂 #Kolkata #Comedy #India #FLIQ', loc: 'Kolkata, IN', audio: 'Howrah Tram Adda · Tara' },
    { u: 'kochi.waves', kind: 'fliq', cat: 'India', mediaSrc: './assets/media/kerala_backwaters.jpg', artKind: 'india', artTag: 'KERALA', artTitle: 'Slow Ferry Through Misty Alleppey Backwaters', artSub: 'Zero horns • Pure green calm', cap: 'Saving this calm corner of India for your timeline 🌿 #Kerala #Kochi #India #FLIQ', loc: 'Kochi, IN', audio: 'Alleppey Backwater Flute · Dev' },
    { u: 'indore.bites', kind: 'post', cat: 'Food', artKind: 'india', artTag: 'STREET FOOD', artTitle: 'Sarafa Night Bazaar at 11:30 PM', artSub: 'Jalebi • Bhutte ka Kees • Poha love', cap: 'India’s happiest late-night food street ✨ #Indore #StreetFood #India', loc: 'Indore, IN' },
    { u: 'guwahati.mist', kind: 'fliq', cat: 'India', artKind: 'india', artTag: 'NORTH-EAST', artTitle: 'Cloud-Covered Tea Estates of Assam', artSub: 'First light across endless green hills', cap: 'India’s North-East deserves way more love on your feed 🌄 #Assam #NorthEast #India #FLIQ', loc: 'Guwahati, IN', audio: 'Hill Mist · Original' },
    { u: 'cinema.masala', kind: 'post', cat: 'Cinema', artKind: 'india', artTag: 'INDIAN CINEMA', artTitle: 'Interval Blocks That Made Theatres Explode', artSub: 'Comment your all-time #1 moment', cap: 'Nothing matches Indian theatre crowd energy on opening day 🎬 #Cinema #India', loc: 'India' },
    { u: 'bangalore.dev', kind: 'post', cat: 'Tech', artKind: 'india', artTag: 'TECH INDIA', artTitle: 'Building From Bengaluru Coffee Shops', artSub: 'Traffic: 90 min • Code shipped: 2 hrs', cap: 'Shipping clean apps while waiting for Silk Board to move 🚀 #Bengaluru #Tech #India', loc: 'Bengaluru, IN' }
  ];

  // Rich Political/Civic + Comedy Sparks Pool (ALL with crisp images!)
  const SPARK_POOL = [
    {
      u: 'bharat.civic', cat: 'Civic', artKind: 'civic', artTag: 'CIVIC PULSE',
      artTitle: 'Public Transit vs New Flyovers: What Fixes Traffic?',
      artSub: 'Urban mobility debate across Indian metros',
      text: 'Major Indian cities are debating whether the next ₹10,000 Cr goes toward wider flyovers or denser metro + electric bus networks. What actually helps your daily commute more? #India #Civic #Policy #Transit',
      poll: ['Metro & Electric Buses', 'Wider Flyovers & Roads']
    },
    {
      u: 'comedy.thread', cat: 'Comedy', artKind: 'comedy', artTag: 'COMEDY SPARK',
      artTitle: 'Me: Saving Money This Month',
      artSub: 'Also me: ₹199 delivery fee on ₹140 chai',
      text: 'Financial advisors fear me because I calculate EMI carefully for a phone, then spend ₹600 on midnight snacks with zero hesitation. #Comedy #India #Relatable'
    },
    {
      u: 'policy.brief', cat: 'Civic', artKind: 'civic', artTag: 'POLICY BRIEF',
      artTitle: 'One Nation, Cleaner Rivers: 5-Year Action Check',
      artSub: 'Sewage treatment • Industrial monitoring • Citizen data',
      text: 'Policy note: Water experts say river cleanups succeed fastest when municipal sewage treatment plants publish live daily purity dashboards publicly. #Environment #Policy #India'
    },
    {
      u: 'parliament.watch', cat: 'Civic', artKind: 'civic', artTag: 'PUBLIC AFFAIRS',
      artTitle: 'Youth Representation & Local Governance',
      artSub: 'Should more under-35 leaders contest city polls?',
      text: 'Over half of India is under 30, yet civic councils rarely mirror that age mix. What’s the biggest barrier keeping young citizens out of local politics? #Youth #Democracy #India',
      poll: ['Campaign costs', 'Lack of awareness']
    },
    {
      u: 'desimemes.in', cat: 'Comedy', artKind: 'comedy', artTag: 'WEEKEND HUMOR',
      artTitle: '“Bro, Just 5 Minutes Away”',
      artSub: 'Still hasn’t entered the shower yet',
      text: 'IST (Indian Stretchable Time) should honestly be listed as an official timezone on every calendar app. Agree? 😂 #Comedy #India #Friends'
    },
    {
      u: 'urban.india', cat: 'Civic', artKind: 'civic', artTag: 'SMART CITIES',
      artTitle: 'Footpaths & Heat Action Plans for 2027 Summers',
      artSub: 'Shaded streets • Cooling centers • Urban trees',
      text: 'With hotter Indian summers, city planners are pushing shaded bus stops, cool-roof paints, and more street trees. How walkable is your neighborhood right now? #Cities #Climate #India'
    },
    {
      u: 'youth.vote', cat: 'Civic', artKind: 'civic', artTag: 'VOTER GUIDE',
      artTitle: 'Top Issues Young Voters Rank #1 This Year',
      artSub: 'Jobs • Education • Transit • Digital privacy',
      text: 'Across campus polls nationwide, quality jobs, affordable higher education, reliable public transport, and digital safety top young voters’ checklists. Which one is #1 for you? #India #Civic #Youth',
      poll: ['Jobs & Skills', 'Transit & Clean Air']
    },
    {
      u: 'econ.chai', cat: 'Civic', artKind: 'civic', artTag: 'ECONOMY NOTE',
      artTitle: 'UPI Goes Global: Next Stop for India’s Exports',
      artSub: 'Cross-border payments & small merchant reach',
      text: 'Quick explainer: Digital payment links make cross-border shopping & tourism smoother for Indian families and small businesses alike. Big win for everyday ease. #Economy #UPI #India'
    },
    {
      u: 'comedy.thread', cat: 'Comedy', artKind: 'comedy', artTag: 'CRICKET COMEDY',
      artTitle: 'When You Turn Off TV Because Team Is Losing',
      artSub: 'Suddenly they hit 3 sixes in a row',
      text: 'Scientific fact: 90% of Indian cricket fans genuinely believe sitting in a slightly different sofa angle changes match outcomes. #Cricket #Comedy #India'
    },
    {
      u: 'techpulse_in', cat: 'Tech', artKind: 'india', artTag: 'TECH INDIA',
      artTitle: 'India’s Regional Language AI Wave Is Taking Off',
      artSub: 'Voice tools in Hindi, Tamil, Telugu, Bengali & more',
      text: 'Voice-first regional apps are bringing millions of new Indian users online effortlessly. The next billion users won’t just type in English. #Tech #India #AI'
    },
    {
      u: 'cinema_talk', cat: 'Cinema', artKind: 'india', artTag: 'CINEMA TALK',
      artTitle: 'Pan-India Cinema: Stories Winning Across Languages',
      artSub: 'Strong regional roots • Universal emotions',
      text: 'Malayalam thrillers, Tamil dramas, Telugu spectacles, Marathi gems, Hindi classics — Indian cinema has never felt more united or exciting. Drop your latest 10/10 pick! #Cinema #India'
    },
    {
      u: 'space_brief', cat: 'Science', artKind: 'india', artTag: 'SPACE INDIA',
      artTitle: 'Next Milestone Missions on India’s Space Calendar',
      artSub: 'Science • Satellites • Youth inspiration',
      text: 'Every launch livestream pulls millions of Indian students to watch together. Science communication has never been brighter across the country. #Space #India #Science'
    }
  ];

  let state = null;

  function load() {
    try {
      const raw = localStorage.getItem(SYNC_KEY);
      state = raw ? JSON.parse(raw) : { autoDaily: true, lastSyncDay: '', lastSyncTs: 0, cursorIg: 0, cursorX: 0, history: [] };
    } catch (_) {
      state = { autoDaily: true, lastSyncDay: '', lastSyncTs: 0, cursorIg: 0, cursorX: 0, history: [] };
    }
    if (typeof state.autoDaily !== 'boolean') state.autoDaily = true;
    if (!Array.isArray(state.history)) state.history = [];
    if (typeof state.cursorIg !== 'number') state.cursorIg = 0;
    if (typeof state.cursorX !== 'number') state.cursorX = 0;
  }

  function save() {
    try { localStorage.setItem(SYNC_KEY, JSON.stringify(state)); } catch (_) {}
  }

  function todayStr() {
    return new Date().toISOString().slice(0, 10);
  }

  function ensureAccounts() {
    INDIA_IG_CREATORS.forEach(a => Store.ensureDemoUser(a));
    if (window.SparksStore) {
      INDIA_SPARKS_CREATORS.forEach(a => SparksStore.ensureDemoUser(a));
    }
  }

  function syncBatch(opts) {
    opts = opts || {};
    const igCount = typeof opts.igCount === 'number' ? opts.igCount : 6;
    const xCount = typeof opts.xCount === 'number' ? opts.xCount : 6;
    const reason = opts.reason || 'Feed refresh';
    const day = todayStr();

    ensureAccounts();

    const igUsers = Store.data().users;
    const xUsers = window.SparksStore ? SparksStore.data().users : [];
    const addedIg = [];
    const addedX = [];

    for (let i = 0; i < igCount; i++) {
      const tpl = FLIQ_POOL[(state.cursorIg + i) % FLIQ_POOL.length];
      const author = Store.getByUsername(tpl.u);
      if (!author) continue;
      const seedKey = `${tpl.artKind || 'in'}_${day}_${state.cursorIg + i}_${Math.random().toString(36).slice(2, 5)}`;
      const likes = igUsers.filter((u, idx) => u.id !== author.id && (idx + i) % 3 === 0).slice(0, 5).map(u => u.id);
      const reposts = i % 2 === 0 ? [igUsers[(i + 2) % igUsers.length].id].filter(id => id !== author.id) : [];
      const post = Store.addDemoPost({
        userId: author.id,
        kind: tpl.kind,
        category: tpl.cat || 'India',
        mediaSrc: tpl.mediaS
