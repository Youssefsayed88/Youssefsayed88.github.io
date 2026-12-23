// The same scene in all three mockups: the real name, summary, Games shelf,
// the robot standing on LU RUN with its speech bubble, the project panel and
// the front door. Only the stylesheet differs between a-, b- and c-.
//
// View: #door | #play | #panel in the URL (the comparison page sets it).

const IMG = '../public/images/'
const SECTIONS = ['About', 'Games', 'XR & Digital Twins', 'Prototypes', 'Experience', 'Education', 'Skills']
const CURRENT = 1
const GAMES = [
  { img: 'football-is-life.webp', title: 'Football is Life', found: true },
  { img: 'lu-run.webp', title: 'LU RUN', target: true, found: true },
  { img: 'sinai-heroes.webp', title: 'Sinai Heroes', found: true },
  { img: 'robotics.webp', title: 'Robotics' },
  { img: 'harvest-haulers.webp', title: 'Harvest Haulers' },
  { img: 'headball.webp', title: 'Head Ball' },
]

const ICON = {
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  sound: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-8 8H5l-2 2V12a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8z"/></svg>',
  down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
  star: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5l2.9 6.2 6.6.8-4.9 4.6 1.3 6.6L12 17.4l-5.9 3.3 1.3-6.6L2.5 9.5l6.6-.8z"/></svg>',
}

const pad = (n) => String(n).padStart(2, '0')

// How many platforms each section holds, for a minimap; true = a shelf of thumbnails.
const MAP = [[4], [6, true], [3, true], [5, true], [8], [3], [8]]
const sections = SECTIONS.map((s, i) =>
  `<li class="${i === CURRENT ? 'is-current' : ''}${i < CURRENT ? ' is-done' : ''}"><a href="#"><span class="sections__n">${pad(i + 1)}</span><span class="sections__dot"></span><span class="sections__label">${s}</span><span class="sections__map${MAP[i][1] ? ' is-shelf' : ''}">${Array.from({ length: MAP[i][0] }, (_, k) => `<i${i === CURRENT && k === 1 ? ' class="is-here"' : ''}></i>`).join('')}</span></a></li>`).join('')

const bubble = `
  <div class="bubble">
    <p class="bubble__eyebrow">Games &middot; Appsinnovate</p>
    <p class="bubble__title">LU RUN</p>
    <p class="bubble__detail">Revived a Unity 5-era codebase, upgrading the project to a modern Unity version and refactoring it as part of the migration.</p>
    <button class="bubble__open" type="button"><span class="bubble__dwell"></span><span class="bubble__verb">Open</span><kbd>E</kbd></button>
    <span class="bubble__tail"></span>
  </div>`

const thumbs = GAMES.map((g, i) => `
  <div class="thumb${g.target ? ' is-target' : ''}${g.found ? ' is-found' : ''}" data-n="${pad(i + 1)}" data-title="${g.title}" data-id="project-${g.img.split('.')[0]}">
    <img src="${IMG}${g.img}" alt="">
    <span class="thumb__plate"><b>${pad(i + 1)}</b> ${g.title}</span>
    <span class="thumb__badge">${ICON.star}</span>
    <span class="thumb__pin"></span>
    ${g.target ? `<img class="avatar" src="robot.png" alt="">${bubble}` : ''}
  </div>`).join('')

document.body.insertAdjacentHTML('afterbegin', `
<div class="app">
  <header class="top">
    <div class="brand"><span class="brand__mark"></span><span class="brand__name">Youssef Mohamed</span><span class="brand__role">Senior Unity Developer</span></div>
    <nav class="sections"><p class="sections__title">Sections</p><ol>${sections}</ol></nav>
    <div class="found"><span class="found__icon">${ICON.star}</span><span class="found__count"><b>3</b><i>/</i>14</span><span class="found__label">projects found</span><span class="found__bar"><i></i></span></div>
    <div class="tools">
      <button class="tool tool--icon" type="button" title="Theme">${ICON.sun}<span>Theme</span></button>
      <button class="tool tool--icon" type="button" title="Sound">${ICON.sound}<span>Sound</span></button>
      <button class="tool tool--chat" type="button">${ICON.chat}<span>Ask the robot</span></button>
      <a class="tool tool--cv" href="#">${ICON.down}<span>CV</span></a>
      <a class="tool tool--exit" href="#"><span>Basic Portfolio</span></a>
    </div>
  </header>

  <main class="level">
    <h1 class="line name" data-id="hero">Youssef Mohamed</h1>
    <p class="line role" data-id="role">Senior Unity Developer &middot; Cairo, Egypt</p>
    <div class="summary">
      <p class="line" data-id="summary-0">Unity Developer with 3+ years of experience in multiplayer systems and VR development.</p>
      <p class="line" data-id="summary-1">Proven track record of optimizing performance and delivering scalable prototypes, with a solid foundation in computer science and data science.</p>
    </div>
    <h2 class="line heading" data-id="wing-games"><span class="heading__n">02</span>Games<small>6 projects</small></h2>
    <div class="shelf">${thumbs}</div>
  </main>

  <footer class="bottom">
    <div class="where"><span class="where__state">Playing</span><span class="where__section">Games</span><span class="where__sep">›</span><span class="where__on">LU RUN</span></div>
    <ul class="hints">
      <li><kbd>←</kbd><kbd>→</kbd><span>run</span></li>
      <li><kbd class="wide">Shift</kbd><span>sprint</span></li>
      <li><kbd class="wide">Space</kbd><span>jump</span></li>
      <li><kbd>↓</kbd><span>drop</span></li>
      <li><kbd>E</kbd><span>open</span></li>
    </ul>
    <div class="coords"><span>x 412</span><span>y 1280</span><span>60 fps</span></div>
  </footer>

  <div class="touch">
    <div class="touch__stick"><i></i></div>
    <button class="touch__btn touch__btn--open" type="button">Open</button>
    <button class="touch__btn touch__btn--jump" type="button">Jump</button>
  </div>

  <div class="scrim"></div>
  <aside class="panel">
    <div class="panel__head"><span class="panel__kicker">Games &middot; 2 of 6</span><span class="panel__headtitle">LU RUN</span><button class="panel__close" type="button" aria-label="Close">&times;</button></div>
    <div class="panel__media"><img src="${IMG}lu-run.webp" alt=""><span class="panel__play">${ICON.play}</span><span class="panel__time"><i></i></span></div>
    <div class="panel__body">
      <p class="panel__eyebrow">Games &middot; Appsinnovate</p>
      <h2 class="panel__title">LU RUN</h2>
      <dl class="panel__fields">
        <div class="field field--role"><dt>What I built</dt><dd>Revived a Unity 5-era codebase, upgrading the project to a modern Unity version and refactoring it as part of the migration.</dd></div>
        <div class="field field--blurb"><dt>The game</dt><dd>Endless runner: secret agent Lu chases an escaped lab monster through a collapsing city.</dd></div>
        <div class="field field--team"><dt>Team</dt><dd>Small team: Youssef and at most one other developer.</dd></div>
        <div class="field field--tech"><dt>Stack</dt><dd><ul class="chips"><li>Unity</li><li>C#</li></ul></dd></div>
      </dl>
      <div class="panel__links"><a href="#">Play Store</a></div>
    </div>
    <div class="panel__nav"><a href="#">&larr; Football is Life</a><a href="#">Sinai Heroes &rarr;</a></div>
  </aside>

  <section class="door">
    <div class="door__inner">
      <div class="door__titlebar"><span></span>youssef-mohamed.portfolio</div>
      <img class="door__robot" src="robot.png" alt="">
      <p class="door__name">Youssef Mohamed</p>
      <p class="door__role">Senior Unity Developer &middot; Cairo, Egypt</p>
      <p class="door__lede">Two ways in. The same work either way.</p>
      <div class="door__choices">
        <button class="door__card door__card--play" type="button">
          <span class="door__tag">Play</span>
          <span class="door__title">Interactive Portfolio<span class="door__arrow">&rarr;</span></span>
          <span class="door__desc">Play through it as a platformer. A robot jumps down the page, and tells you about each project it lands on.</span>
          <span class="door__meta">Keyboard, touch or gamepad &middot; a few seconds to load</span>
        </button>
        <a class="door__card door__card--read" href="#">
          <span class="door__tag">Read</span>
          <span class="door__title">Basic Portfolio<span class="door__arrow">&rarr;</span></span>
          <span class="door__desc">Every project on one readable page, with the experience, skills and CV alongside.</span>
          <span class="door__meta">Loads instantly &middot; works anywhere &middot; prints</span>
        </a>
      </div>
    </div>
  </section>
</div>`)

const setView = () => { document.body.dataset.view = (location.hash.slice(1) || 'play') }
addEventListener('hashchange', setView)
setView()
