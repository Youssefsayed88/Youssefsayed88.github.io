// CV content for classic.html, the level and the chatbot. Transcribed from
// his CV of December 2026 (public/YoussefMohamed_Unity_Engineer.pdf, which is
// the file the CV link downloads): the summary, the experience bullets, the
// education lines and the skills are its wording. Nothing here is inferred.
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
// The level stands the robot on this text: the summary is one platform per
// sentence (split where a full stop is followed by a capital), and every
// bullet is one. After a change, `npm run verify` re-audits the jumps.

export const summary =
  'Senior Unity Developer with 3+ years of professional experience shipping multiplayer games, ' +
  'VR/AR applications and WebGL titles from prototype to live release. ' +
  'Builds networked systems with Mirror, Photon and PlayFab, and tunes runtime performance ' +
  'across mobile, browser and VR. ' +
  'As an independent developer, has self-published browser games with 1.2M+ combined plays, ' +
  'led by Football is Life (1.15M+ plays, 8.8/10 from 22K+ player ratings). ' +
  'Backed by a B.Sc. in Computers & AI and hands-on machine learning experience.'

export const experience = [
  {
    company: 'Thaka International',
    location: 'Cairo, Egypt',
    roles: [{ title: 'Senior Unity Developer', period: 'Oct 2026 – Present' }],
    points: [
      'Developed and shipped ZERO1 Launcher V3 (01 Skills) in Unity, taking it through to public launch.',
    ],
  },
  {
    company: 'Appsinnovate',
    location: 'Cairo, Egypt',
    roles: [{ title: 'Senior Unity Developer', period: 'Dec 2025 – Oct 2026' }],
    points: [
      'Shipped new features and performance work on live multiplayer titles, improving synchronization stability and cutting load and frame-time overhead.',
      'Kept published WebGL projects healthy after launch, resolving connectivity, performance and browser-compatibility issues.',
      'Built AR experiences with AR Foundation and WebAR, delivered on both mobile and the browser.',
      'Designed learning experiences and mini-games with the e-content team, turning instructional goals into interactive gameplay.',
    ],
  },
  {
    company: 'Genesis Creations',
    location: 'Cairo, Egypt',
    roles: [
      { title: 'Mid-Level Unity Developer', period: 'Jan 2024 – Dec 2025' },
      { title: 'Junior Unity Developer', period: 'Nov 2023 – Dec 2023' },
    ],
    points: [
      'Designed and built multiplayer prototypes with Mirror and Photon PUN, implementing client-server communication, object ownership, RPCs and state synchronization across clients.',
      'Implemented matchmaking, lobby flow and server allocation on PlayFab, covering session setup and player connectivity.',
      'Tracked down latency, sync and stability problems with the Unity Profiler and Logcat, and fixed the underlying networking and runtime performance issues.',
      'Connected multiplayer gameplay systems to backend data through GraphQL and REST API integrations.',
      'Developed and maintained VR training simulations used for staff onboarding and compliance.',
      'Created custom Shader Graph shaders to meet project-specific visual requirements.',
      'Built Unreal Engine proofs of concept to test feature feasibility across engines.',
    ],
  },
]

export const education = [
  { title: 'B.Sc. in Computers & Artificial Intelligence', org: 'Cairo University', detail: 'GPA 3.21', year: '2023' },
  { title: 'Machine Learning Specialization', org: 'Stanford University (Coursera)', detail: null, year: '2022' },
  { title: 'Game Development with C# and Unity', org: 'University of Colorado (Coursera)', detail: null, year: '2020' },
]

// The CV's groups and items. Addressables, Meta Quest, PC and Basic CI/CD are
// from his earlier CV and were kept; the December 2026 one does not list them.
export const skills = [
  { group: 'Multiplayer & Networking', items: ['Mirror', 'Photon PUN', 'Photon Fusion', 'Netcode for GameObjects', 'PlayFab matchmaking', 'Client-server architecture', 'GraphQL / REST'] },
  { group: 'Game Development', items: ['Unity 6', 'Unreal Engine', 'C#', 'C++', 'Shader Graph', 'URP', 'Animator', 'Unity Profiler', 'Addressables'] },
  { group: 'Platforms', items: ['WebGL / HTML5', 'Android', 'iOS', 'VR', 'Meta Quest', 'AR Foundation', 'WebAR', 'PC'] },
  { group: 'Web Games & Monetization', items: ['JavaScript', 'TypeScript', 'CrazyGames SDK', 'Rewarded, midgame & banner ads', 'Portrait & landscape layouts'] },
  { group: 'AI / ML', items: ['Python', 'PyTorch', 'TensorFlow', 'NumPy', 'Pandas'] },
  { group: 'Tools', items: ['Git', 'Basic CI/CD', 'Firebase', 'PlayFab', 'ClickUp', 'SQL'] },
  { group: 'Ways of working', items: ['Agile development', 'Mentoring', 'Technical documentation', 'Cross-team collaboration'] },
]

// Who he is beyond the CV, from his own answers on 2026-09-24. In the first
// person, as he would say it. Not shown on either page: only the chatbot gets
// it, as context, and retells it in the third person.
export const aboutMe = [
  { label: "Who I am", text: "I'm a gamer at heart with a lot of attention to detail, self-aware, and always looking for the next technology to learn." },
  { label: "How I got here", text: 'I wanted to make games from a young age and started tinkering at around 15. What got me properly into it was entering the Ludum Dare game jam with a friend.' },
  { label: "What I enjoy most", text: 'VR and AR, mastering game feel, and shaders.' },
  { label: "Strengths", text: "I'm most confident building VR/AR experiences and multiplayer. Shaders are what I'm working on getting better at now." },
  { label: "Shipped on", text: 'Android, iOS, WebGL, Meta Quest and PC, on Unity versions from 2022 to Unity 6.' },
  { label: "What I'm looking for", text: "A new challenge: mentoring young talent and working on a large indie game. I'm open to any kind of company, remote or on-site, and to relocating." },
  { label: "Long term", text: 'My own studio: a couple of small projects bringing in steady income while we work on the next hit.' },
  { label: "How I work", text: 'Clear communication with the team, sharing my perspective cleanly, and reviewing work and giving feedback.' },
  { label: "Optimisation", text: 'I reach for the Profiler and let the numbers answer: find the bottleneck, fix the small problems, and let the improvements add up.' },
  { label: "Mentoring", text: "I mentored interns at Genesis Creations for a while, without being above them in the hierarchy. I enjoy it, and I want more practice at it." },
  { label: "Hardest problem so far", text: 'Real-time hand-washing recognition in VR-Connect: I captured hand poses as point clouds of joint positions and rotations and matched them as a sequence.' },
  { label: "A lesson learned", text: 'Biohazard Breakout taught me how much passion for the game matters to a team.' },
  { label: "Outside work", text: "Sports and the gym. I play competitive games like Valorant and single-player ones like Dead Cells and Stardew Valley." },
  { label: "Languages", text: 'Arabic (native), English, and a little French.' },
  { label: "Not on this page", text: 'More game-jam games on my itch.io, and Unreal projects and cinematics in Unity and Unreal that are under NDA.' },
]
