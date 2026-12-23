// SINGLE SOURCE OF TRUTH — the platformer, classic.html and the chatbot all
// answer from this.
//
// AFTER EDITING THIS FILE, redeploy the chatbot as well as the site:
//
//   git push                            # the site: GitHub Actions rebuilds it
//   cd worker && npx wrangler deploy    # the chatbot: it does NOT redeploy itself
//
// The chatbot's knowledge is this data, bundled into the Cloudflare Worker at
// deploy time (src/chat/context.js). Push without the second step and the site
// shows the new content while the robot still answers from the old.
//
// STATUS OF THE `role` FIELD — the original 14 filled; the first 13 on 2026-08-30,
// Football is Life on 2026-09-04.
// Written from Youssef's own answers in a project-by-project interview, NOT
// inferred from the CV. `cvHint` is kept as provenance: where a hint pointed at
// something he did not claim, the claim was left out. Three cases worth knowing:
//   - robotics    — cvHint suggested Mirror/PUN networking; he named only the
//                   kart, weapon, power-up and UI work, so no networking claimed.
//   - digito      — cvHint suggested the GraphQL/REST layer; he named only camera
//                   movement and navigation.
//   - biohazard   — cvHint guessed Mirror/PUN; the real stack was the PlayFab SDK.
// Anything added here later should come from him the same way. Do not fill a gap
// from an employer-level CV bullet: that is inventing attribution.
//
// `notes` (optional, 2026-09-24): context from his own answers — team size,
// what was hard, how it did. Shown on the plain page and given to the chatbot,
// but it is NOT a claim of what he built; `role` stays the only one.
//
// `stats` (optional, 2026-12-23): figures for a released game, each
// `{ value, label }`, with `statsAsOf` the day they were read. Ratings and
// download counts are off the public store or portal page; plays, playtime and
// the share of visitors who start playing are off his CrazyGames developer
// dashboard (all time, data through 2026-12-21), which the public page does
// not show. Nothing estimated, nothing from memory. Revenue is on the
// dashboard too and is deliberately NOT published. Shown in the project panel, on the plain
// page and given to the chatbot. They go stale, so re-read the pages and move
// the date when updating; `formatAsOf` below is how the date is displayed.
//
// `videoSource` = the file ID the footage was originally pulled from.
// `video` is a path under public/, self-hosted: 68MB total after re-encoding,
// which GitHub Pages carries comfortably and which avoids Drive's iframe,
// its branding and its "too many requests" quota wall. To move to YouTube or
// Drive later, swap the path for the embed URL — Modal.js already renders a
// bare .mp4/.webm inline and anything else as an iframe.

export const OWNER = {
  // The deployed origin, no trailing slash. Share cards need ABSOLUTE urls —
  // LinkedIn, Twitter/X, Slack and WhatsApp all refuse a relative og:image — and
  // the sitemap spec requires absolute <loc>. Everything absolute is derived
  // from this one line, so a move is a one-line change.
  //
  // CHANGE THIS if the site is deployed anywhere other than the user Pages site.
  site: 'https://youssefsayed88.github.io',
  name: 'Youssef Mohamed',
  title: 'Senior Unity Developer',
  // Served from public/, so the path is relative to the site root. Renamed on
  // the way in: the file in the repo root is still called "MidLevelUnityDev",
  // which a recruiter would read as the headline contradicting itself. The CV's
  // BODY lists Senior Unity Developer at Appsinnovate, so the name was the only
  // thing that was stale.
  cv: 'YoussefMohamed_Unity_Engineer.pdf',
  tagline: 'Multiplayer systems and VR, shipped on mobile and WebGL.',
  email: 'youssefsayed88@gmail.com',
  phone: '+201227248910',
  location: 'Cairo, Egypt',
  linkedin: 'https://www.linkedin.com/in/youssef-mohamed-759380204/',
  github: 'https://github.com/Youssefsayed88',
  itch: 'https://mr34.itch.io/',
}

// '2026-12-23' -> '23 Dec 2026'. Pure, and no Date: a date-only string parsed
// as a Date shifts a day in timezones behind UTC.
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export function formatAsOf(iso) {
  const [y, m, d] = String(iso ?? '').split('-').map(Number)
  return y && m && d ? `${d} ${MONTHS[m - 1]} ${y}` : ''
}

// The share card, and the one place its size is written down.
//
// scripts/capture-og.mjs renders at `logical` and screenshots at `scale`, so the
// file on disk is the PRODUCT of the two — while og:image:width/height have to
// declare those actual pixels. Keeping the two halves in separate files is how
// the tags came to advertise 1200x630 for a 2400x1260 image; now the capture and
// the tags are computed from the same three numbers.
const OG_LOGICAL = { width: 1200, height: 630 }
const OG_SCALE = 2

export const OG_IMAGE = {
  path: 'og.jpg',
  logical: OG_LOGICAL,
  scale: OG_SCALE,
  width: OG_LOGICAL.width * OG_SCALE,
  height: OG_LOGICAL.height * OG_SCALE,
}

// Rebalanced to 3 wings after the Digito and VR-Connect merges left two rooms
// holding a single project each. Adding a wing back is one entry here.
export const WINGS = [
  { id: 'games', label: 'Games' },
  { id: 'xr', label: 'XR & Digital Twins' },
  { id: 'prototypes', label: 'Prototypes' },
]

export const projects = [
  // ===== GAMES ===========================================================
  {
    id: 'football-is-life',
    wing: 'games',
    title: 'Football is Life',
    blurb: 'First-person striker game: swipe to set aim, power and curl on free kicks, penalties and one-on-ones through a nineteen-match league season.',
    // Extended 2026-12-23 from the Published Games section of his CV.
    role: 'Designed, built and shipped the entire game: a one-swipe shooting system where a single gesture sets aim, power and curl, a 20-club league career with a 50-striker Golden Boot race and stats that grow from on-pitch play, and the CrazyGames SDK ads.',
    // Was "basic launch reached 20k plays and an 8.7 rating; the full launch is
    // still to come" until 2026-12-23, by when the full launch had happened.
    notes: 'Designed the swipe shooting with Score! Hero in mind. Passed its Basic Launch on CrazyGames and went to Full Launch in October 2026.',
    stats: [
      { value: '1.15M', label: 'plays on CrazyGames' },
      { value: '8.8 / 10', label: 'player rating, from 22K votes' },
      { value: '8 min 46 s', label: 'average playtime' },
    ],
    statsAsOf: '2026-12-23',
    // No cvHint: this postdates the CV, and the attribution came from Youssef
    // directly rather than being matched to a bullet on it.
    cvHint: null,
    company: null,
    image: 'images/football-is-life.webp',
    video: 'videos/football-is-life.mp4',
    // Encoded from a local capture, not pulled from Drive like the six above,
    // so there is no source file id to record.
    videoSource: null,
    links: [{ label: 'Play on CrazyGames', url: 'https://www.crazygames.com/game/football-is-life' }],
    tech: ['Unity 6', 'C#', 'WebGL', 'CrazyGames SDK'],
  },
  {
    id: 'i-am-the-manager',
    wing: 'games',
    title: 'I Am The Manager',
    blurb: "Football management sim: pick the eleven, set the tactics, buy, sell and train players, and watch every match live in 3D from the touchline.",
    // His CV of December 2026 lists it under "Self-published on CrazyGames as
    // Joe's workshop". That is as far as his own words go for this game: the CV
    // says "designed, built and shipped" of Football is Life only.
    role: "Self-published on CrazyGames as Joe's workshop.",
    notes: 'Released on CrazyGames in December 2026 and in Full Launch.',
    stats: [
      { value: '40K+', label: 'plays on CrazyGames' },
      { value: '9.1 / 10', label: 'player rating on CrazyGames' },
      { value: '14 min', label: 'average playtime' },
    ],
    statsAsOf: '2026-12-23',
    cvHint: null,
    company: null,
    image: 'images/i-am-the-manager.webp',
    // CrazyGames' own landscape preview of the game, re-encoded to 720p.
    video: 'videos/i-am-the-manager.mp4',
    videoSource: null,
    links: [{ label: 'Play on CrazyGames', url: 'https://www.crazygames.com/game/i-am-the-manager' }],
    tech: ['HTML5'],
  },
  {
    id: 'my-football-hero',
    wing: 'games',
    title: 'My Football Hero',
    blurb: "Football career played in its deciding moments: draw a line from the ball to pass, shoot or curl it, and climb from a small club to the national team.",
    // His CV of December 2026 lists it under "Self-published on CrazyGames as
    // Joe's workshop". That is as far as his own words go for this game: the CV
    // says "designed, built and shipped" of Football is Life only.
    role: "Self-published on CrazyGames as Joe's workshop.",
    notes: 'In Basic Launch on CrazyGames since 3 December 2026, and approved for Full Launch.',
    stats: [
      { value: '13.9K', label: 'plays on CrazyGames' },
      { value: '8.4 / 10', label: 'player rating on CrazyGames' },
      { value: '64%', label: 'of visitors start playing' },
    ],
    statsAsOf: '2026-12-23',
    cvHint: null,
    company: null,
    image: 'images/my-football-hero.webp',
    // CrazyGames' own landscape preview of the game, re-encoded to 720p.
    video: 'videos/my-football-hero.mp4',
    videoSource: null,
    links: [{ label: 'Play on CrazyGames', url: 'https://www.crazygames.com/game/my-football-hero' }],
    tech: [],
  },
  {
    id: 'table-tennis-champions',
    wing: 'games',
    title: 'Table Tennis Champions',
    blurb: "First-person table tennis: time the hit, aim and spin it with a drag, and learn each opponent's shot on the way from a park table to the world tour.",
    // His CV of December 2026 lists it under "Self-published on CrazyGames as
    // Joe's workshop". That is as far as his own words go for this game: the CV
    // says "designed, built and shipped" of Football is Life only.
    role: "Self-published on CrazyGames as Joe's workshop.",
    notes: 'In Basic Launch on CrazyGames since 18 December 2026.',
    stats: [
      { value: '2.4K', label: 'plays in its first four days' },
      { value: '8.3 / 10', label: 'player rating on CrazyGames' },
    ],
    statsAsOf: '2026-12-23',
    cvHint: null,
    company: null,
    image: 'images/table-tennis-champions.webp',
    // CrazyGames' own landscape preview of the game, re-encoded to 720p.
    video: 'videos/table-tennis-champions.mp4',
    videoSource: null,
    links: [{ label: 'Play on CrazyGames', url: 'https://www.crazygames.com/game/table-tennis-champions' }],
    tech: [],
  },
  {
    id: 'shapefront',
    wing: 'games',
    title: 'ShapeFront',
    blurb: "Medieval battle strategy: paint spearmen, archers, cavalry and mortars onto the field, then watch thousands of individually simulated soldiers fight it out.",
    // His CV of December 2026 lists it under "Self-published on CrazyGames as
    // Joe's workshop". That is as far as his own words go for this game: the CV
    // says "designed, built and shipped" of Football is Life only.
    role: "Self-published on CrazyGames as Joe's workshop.",
    notes: 'In Basic Launch on CrazyGames since 1 December 2026, and approved for Full Launch.',
    stats: [
      { value: '8.8 / 10', label: 'early player rating on CrazyGames' },
      { value: '9 min 46 s', label: 'average playtime' },
    ],
    statsAsOf: '2026-12-23',
    cvHint: null,
    company: null,
    image: 'images/shapefront.webp',
    // CrazyGames' own landscape preview of the game, re-encoded to 720p.
    video: 'videos/shapefront.mp4',
    videoSource: null,
    links: [{ label: 'Play on CrazyGames', url: 'https://www.crazygames.com/game/shapefront' }],
    tech: [],
  },
  {
    id: 'lu-run',
    wing: 'games',
    title: 'LU RUN',
    blurb: 'Endless runner: secret agent Lu chases an escaped lab monster through a collapsing city.',
    role: 'Revived a Unity 5-era codebase, upgrading the project to a modern Unity version and refactoring it as part of the migration.',
    notes: 'Small team: Youssef and at most one other developer.',
    cvHint: 'Appsinnovate — "Added features and optimized multiplayer games"',
    company: 'Appsinnovate',
    image: 'images/lu-run.webp',
    video: 'videos/lu-run.mp4',
    videoSource: '1jJS54oP1i5j09zQVxZW4ZQ0cwj7-Oljh',
    links: [{ label: 'Play Store', url: 'https://play.google.com/store/apps/details?id=com.appsinnovate.lurun' }],
    tech: ['Unity', 'C#'],
  },
  {
    id: 'sinai-heroes',
    wing: 'games',
    title: 'Sinai Heroes',
    blurb: 'First-person shooter with 100K+ downloads, casting the player as an Egyptian army hero in historical Sinai operations.',
    role: 'Built the team deathmatch mode and the mission 3 artillery barrage system, fixed the tank combat in mission 4, and drove much of the profiling and optimisation.',
    notes: 'Built in a team of one to three developers.',
    stats: [
      { value: '100K+', label: 'downloads on Google Play' },
      { value: '4.2 / 5', label: 'from 818 Google Play reviews' },
    ],
    statsAsOf: '2026-12-23',
    cvHint: 'Listed under your own Technical Projects. Genesis Creations era — SDK integration, PlayFab matchmaking, Profiler/logcat debugging.',
    company: 'Genesis Creations',
    image: 'images/sinai-heroes.webp',
    video: 'videos/sinai-heroes.mp4',
    videoSource: '15xyE3T_DzzRp_Wt69PhqHCvWntsOTyFU',
    links: [
      { label: 'Play Store', url: 'https://play.google.com/store/apps/details?id=com.GenesisCreations.sinaiheroes' },
      { label: 'App Store', url: 'https://apps.apple.com/us/app/sinai-heroes/id6467144418' },
    ],
    tech: ['Unity', 'C#', 'PlayFab'],
  },
  {
    id: 'robotics',
    wing: 'games',
    title: 'Robotics',
    blurb: 'Multiplayer educational game teaching robotics through kart building — bodies, tyres and weapons.',
    role: 'Built the kart customisation system, kart movement, weapon aiming and power-ups, along with the visual effects and UI improvements.',
    notes: 'Small team: Youssef and at most one other developer.',
    cvHint: 'Multiplayer prototypes with Mirror/PUN; "Developed learning experiences and mini games"',
    company: 'Appsinnovate',
    image: 'images/robotics.webp',
    video: 'videos/robotics.mp4',
    videoSource: '1QNK3hpy1AStBzry5usKmo-jAtabFyUcE',
    links: [],
    tech: ['Unity', 'Multiplayer'],
  },
  {
    id: 'harvest-haulers',
    wing: 'games',
    title: 'Harvest Haulers',
    blurb: 'Idle clicker: harvest resources, upgrade the fleet, automate the farm.',
    role: 'Built the upgrade system and its UI, and fixed bugs across the game.',
    notes: 'Small team: Youssef and at most one other developer.',
    cvHint: 'Appsinnovate — "Developed learning experiences and mini games", "Maintained published webgl projects"',
    company: 'Appsinnovate',
    image: 'images/harvest-haulers.webp',
    video: null,
    videoSource: null,
    links: [{ label: 'Play', url: 'https://playgama.com/game/harvest-haulers' }],
    tech: ['Unity', 'WebGL'],
  },
  {
    id: 'head-ball',
    wing: 'games',
    title: 'Head Ball',
    blurb: 'World Cup 2026 mini game — Egypt vs Argentina in a fast head-ball showdown.',
    role: "Built the game's entire gameplay, end to end.",
    notes: 'Small team: Youssef and at most one other developer.',
    cvHint: 'Appsinnovate — "mini games for e-content team", "Maintained published webgl projects"',
    company: 'Appsinnovate',
    image: 'images/headball.webp',
    video: null,
    videoSource: null,
    links: [{ label: 'Play', url: 'https://appsinnovate.com/en/products/headball' }],
    tech: ['Unity', 'WebGL'],
  },

  // ===== XR & DIGITAL TWINS ==============================================
  {
    id: 'vr-connect',
    wing: 'xr',
    // VR-Connect is the actual product name, so it leads.
    title: 'VR-Connect',
    blurb: 'VR training simulator that guides and evaluates medical staff on cleaning procedures and compliance with medical standards.',
    role: 'Contributed to the interaction layer, and built the multithreaded pixel-based cleaning system, a point-cloud system that evaluated poses over time, full-body movement integration and the session-management endpoints.',
    notes: 'His hardest technical problem. The simulator teaches staff to wash their hands in the correct hygienic sequence, and recognising hand gestures in real time in VR was a nightmare. His answer was to capture hand poses as a point cloud of hand-joint positions and rotations, and to match them as a sequence over time. The cleaning system and the pose evaluation both feed that sequence system; the hard parts were optimising it and making it hold to the real-life procedure.',
    cvHint: 'Genesis Creations — "Developed and Maintained VR Solutions and Training Development". Also one of your own listed Technical Projects.',
    company: 'Genesis Creations',
    // This shot is from inside the experience itself, so it stays.
    image: 'images/vr-simulation.webp',
    video: 'videos/vr-connect.mp4',
    videoSource: '1xJIepycbbY_BFpPrHi5mcYXEel8KtL9J',
    links: [],
    tech: ['Unity', 'VR', 'URP'],
  },
  {
    id: 'ar-rewards-hunt',
    wing: 'xr',
    title: 'AR Rewards Hunt',
    // Not "scan your surroundings" — that described a plane-detection game this
    // never was, and contradicted the role line directly under it. The items are
    // anchored to real-world coordinates and found by travelling to them.
    blurb: 'AR summer campaign: beach-themed collectibles anchored to real-world locations, found by travelling to them and redeemed for a reward.',
    role: 'Integrated PlayFab for inventory and player management, handing out items by rarity, and improved the geolocation accuracy behind placing objects at real-world locations.',
    notes: 'Small team: Youssef and at most one other developer. The main challenge was geolocation: WebAR positioning is inaccurate, and much of the work went into improving it.',
    cvHint: 'Appsinnovate — "Developed AR experiences using ARFoundation and WebAR". Strongest direct match on the CV.',
    company: 'Appsinnovate',
    image: 'images/ar-rewards-hunt.webp',
    video: 'videos/ar-rewards-hunt.mp4',
    videoSource: '15Z2_ij_KXJ3Cme3_dwrJaRfKCWGEIiOR',
    links: [],
    tech: ['Unity', 'AR Foundation', 'WebAR'],
  },
  {
    id: 'digito',
    wing: 'xr',
    title: 'Digito',
    blurb: 'Digital twin of a real restaurant — view and interact with the space virtually, backed by live data from the real venue.',
    role: 'Built the camera movement and navigation through the virtual space.',
    cvHint: 'Your own listed Technical Project. "Wrote Graphql and REST API calls" likely applies.',
    company: 'Genesis Creations',
    image: 'images/Digital-Twin.webp',
    video: 'videos/digito.mp4',
    videoSource: '1ivv3SsybwivDc-QBTiKNSkA1nfF5S40e',
    links: [],
    tech: ['Unity', 'GraphQL', 'IoT'],
  },

  // ===== PROTOTYPES ======================================================
  {
    id: 'biohazard-breakout',
    wing: 'prototypes',
    title: 'Biohazard Breakout',
    blurb: 'Co-operative survival shooter with a hidden-impostor mechanic.',
    role: 'Built server creation and matchmaking on the PlayFab SDK, proximity voice chat with Vivox, and the weapon-holding animation IK, integrating those weapons into the weapon system.',
    notes: "A bigger team than most of his projects (more than three). Vivox voice chat is unavailable in Egypt, so the team tested it over a VPN. The project taught him how much a team's passion for the game it is making matters.",
    cvHint: 'Your own project. "Designed 2+ multiplayer prototypes using Mirror/PUN" almost certainly covers this.',
    company: 'Genesis Creations',
    image: 'images/biohazard-breakout.webp',
    video: null,
    videoSource: null,
    links: [],
    tech: ['Unity', 'Mirror/PUN'],
  },
  {
    id: 'ballpop',
    wing: 'prototypes',
    title: 'Ballpop!',
    blurb: 'Arcade game where the player keeps the screen from filling up by popping balls and chaining combos. Published to the Play Store.',
    role: 'Built the whole game solo and shipped it to the Play Store.',
    cvHint: 'Your own project, published on itch.io and the Play Store.',
    company: null,
    // 280x500 from the itch.io page; itch does not expose a full-res original.
    // Replace with your source capture if you still have it.
    image: 'images/ballpop.png',
    video: null,
    videoSource: null,
    links: [{ label: 'itch.io', url: 'https://mr34.itch.io/ballpop' }],
    tech: ['Unity', 'C#'],
  },
  {
    id: 'tower-of-hanoi',
    wing: 'prototypes',
    title: 'Tower of Hanoi',
    blurb: 'A browser build of the classic puzzle, written to exercise recursion alongside architectural and design patterns.',
    role: 'Built solo as an exercise in recursion and architecture, structured around the state and command patterns.',
    cvHint: 'Your own project. Explicitly a patterns/recursion demonstration.',
    company: null,
    image: 'images/tower-of-hanoi.jpg',
    video: null,
    videoSource: null,
    links: [{ label: 'Play (HTML5)', url: 'https://mr34.itch.io/towerofhanoi' }],
    tech: ['Unity', 'C#', 'WebGL'],
  },
  {
    id: 'whack-a-hole',
    wing: 'prototypes',
    title: 'Whack a Hole To Whack a Mole',
    blurb: 'Game jam entry inverting whack-a-mole: open the hole before the mole appears, and you only get three misses.',
    role: 'Designed and built solo for a game jam.',
    cvHint: 'Your own project, and your first published game.',
    company: null,
    image: 'images/whack-a-hole.png',
    video: null,
    videoSource: null,
    links: [{ label: 'itch.io', url: 'https://mr34.itch.io/holemoled' }],
    tech: ['Unity', 'C#'],
  },
  {
    id: 'novel-viz',
    wing: 'prototypes',
    title: 'Visualising Novels with Generative AI',
    blurb: 'Graduation project: generative models turning novel scenes into visual representations.',
    role: 'Fine-tuned Stable Diffusion 1.5 and built it into a pipeline with a GPT-2 prompt auto-completion model trained on well-formed Stable Diffusion prompts, plus an upscaling stage.',
    notes: 'The results were reasonable for the time. A live demo ran for a short while and was taken down because of hosting costs.',
    cvHint: 'B.Sc. Computers & AI, Cairo University. Python + generative AI libraries.',
    company: 'Cairo University',
    // A 2x2 of the pipeline's own output, so the thumbnail shows what the model
    // produced rather than a screenshot of the notebook that produced it.
    image: 'images/novel-visualisation.webp',
    video: null,
    videoSource: null,
    links: [],
    tech: ['Python', 'PyTorch', 'Generative AI'],
  },
]

export const byWing = (wingId) => projects.filter((p) => p.wing === wingId)

// Videos still awaiting re-host, for scripts/fetch-videos.mjs.
export const pendingVideos = projects
  .filter((p) => p.videoSource && !p.video)
  .map((p) => ({ id: p.id, title: p.title, fileId: p.videoSource }))
