// Generates classic.html from the same data the platformer is built from.
//
//   node scripts/build-classic.mjs
//
// Runs via npm predev/prebuild, so the page can never drift from projects.js.
// CSS is inlined on purpose: this is the page someone lands on when they are in
// a hurry or want to print, so it should cost exactly one request. The one
// script it loads (src/classic.js, the video dialog) is small and deferred, and
// only fetches the player when a video is opened.

import fs from 'node:fs'
import { OWNER, OG_IMAGE, WINGS, projects, byWing, formatAsOf } from '../src/data/projects.js'
import { PROJECT_PARAM, PLAY_PARAM, ROUTE_NAMES } from '../src/core/params.js'
import { summary, experience, education, skills } from '../src/data/profile.js'
import { railMarkup, contactEvent, socialMarkup, copyrightMarkup, attribution } from '../src/level/markup.js'
import { testimonials } from '../src/data/testimonials.js'
import { ICONS } from '../src/ui/icons.js'
import { analyticsTag, trackAttrs } from '../src/core/analytics.js'
import { CHAT_URL, chatMeta } from '../src/chat/config.js'
import { chatPanelMarkup } from '../src/chat/markup.js'

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
))

// No trailing slash, so `${SITE}/${OG_IMAGE.path}` never doubles up.
const SITE = String(OWNER.site ?? '').replace(/\/+$/, '')

// The palette and theme handling shared by the two pages this script writes,
// classic.html and 404.html. The same tokens as :root in src/style.css, dark
// variant included; each page is one request, so they are copied rather than
// linked. A theme picked on any page is under the same storage key.
const TOKENS = `:root{color-scheme:light;--bg:#fbf9f1;--surface:#fff;--ink:#1e2b48;--muted:#47516e;--faint:#68708a;
  --rule:#cfd6e0;--accent:#d5412c;--ink-hover:#33426a;--surface-hover:#f3f0e4;--hl:#ffe45c;
  --grid:#d6e4ec;--grid-2:#b9cfdc;--shadow:rgba(30,43,72,.16);--on-accent:#fff;--tab-mix:100%;
  --tape:rgba(255,222,120,.74);--tape-2:rgba(190,226,205,.82);
  --hand:Kalam,"Segoe Print","Bradley Hand","Comic Sans MS",cursive;--wonky:14px 5px 12px 6px / 6px 12px 5px 14px}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){color-scheme:dark;--bg:#162031;--surface:#202d47;
  --ink:#e9edf6;--muted:#bcc5da;--faint:#8f9ab5;--rule:#35445f;--accent:#ff8571;--ink-hover:#cfd6e6;--surface-hover:#2a3955;--hl:#7b6510;
  --grid:#1e2a41;--grid-2:#27375a;--shadow:rgba(0,0,0,.42);--on-accent:#162031;--tab-mix:26%;--tape:rgba(255,222,120,.5);--tape-2:rgba(150,214,180,.5)}}
:root[data-theme="dark"]{color-scheme:dark;--bg:#162031;--surface:#202d47;
  --ink:#e9edf6;--muted:#bcc5da;--faint:#8f9ab5;--rule:#35445f;--accent:#ff8571;--ink-hover:#cfd6e6;--surface-hover:#2a3955;--hl:#7b6510;
  --grid:#1e2a41;--grid-2:#27375a;--shadow:rgba(0,0,0,.42);--on-accent:#162031;--tab-mix:26%;--tape:rgba(255,222,120,.5);--tape-2:rgba(150,214,180,.5)}
*,*::before,*::after{box-sizing:border-box}
a:focus-visible,button:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.skip-link{position:absolute;top:.6rem;left:.6rem;z-index:50;padding:.5rem .95rem;border-radius:var(--wonky);
  background:var(--ink);color:var(--bg);font-size:.9rem;font-weight:600;text-decoration:none;
  transform:translateY(calc(-100% - 1rem))}
.skip-link:focus{transform:none}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.001ms!important;
  animation-iteration-count:1!important;transition-duration:.001ms!important}html{scroll-behavior:auto!important}}`

// Applies a stored pick before first paint; goes in the head.
const THEME_EARLY = `<script>try{var t=localStorage.getItem('theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}</script>`

const THEME_ICONS = `<svg class="theme-toggle__moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a7 7 0 0 0 11 11z"/></svg><svg class="theme-toggle__sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>`

// The toggle's wiring, inline: src/ui/theme.js without modules.
const THEME_TOGGLE = `(function () {
  var button = document.getElementById('theme')
  if (!button) return
  var root = document.documentElement
  var system = matchMedia('(prefers-color-scheme: dark)')
  function current() { return root.dataset.theme || (system.matches ? 'dark' : 'light') }
  function render() {
    var theme = current()
    button.dataset.current = theme
    button.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme')
  }
  button.addEventListener('click', function () {
    var next = current() === 'dark' ? 'light' : 'dark'
    root.dataset.theme = next
    try { localStorage.setItem('theme', next) } catch (e) {}
    render()
  })
  system.addEventListener('change', render)
  render()
  button.hidden = false
})()`

// The chatbot's panel down the side, when the build has one: the pieces both
// pages share (src/chat/chat.css), then this page's own layout. On a wide
// screen the page makes room for it, so it sits beside the work rather than on
// top of it; on a phone it is a sheet up from the bottom.
const CHAT_CSS = CHAT_URL ? `${fs.readFileSync('src/chat/chat.css', 'utf8')}
.sr-only{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
.chat-fab{position:fixed;z-index:8;right:max(1.25rem,env(safe-area-inset-right));bottom:max(1.25rem,env(safe-area-inset-bottom));
  display:inline-flex;align-items:center;gap:.55rem;padding:.7rem 1.15rem;border:0;border-radius:999px;cursor:pointer;
  font:inherit;font-size:.92rem;font-weight:600;background:var(--ink);color:var(--surface);
  box-shadow:0 8px 24px rgba(31,31,36,.22);transition:background-color .15s ease}
.chat-fab:hover,.chat-fab:focus-visible{background:var(--ink-hover)}
.chat-fab__dot{width:.6rem;height:.6rem;border-radius:50%;background:var(--accent);animation:fab-pulse 2.4s ease-in-out infinite}
@keyframes fab-pulse{0%,100%{box-shadow:0 0 0 0 color-mix(in srgb,var(--accent) 55%,transparent)}50%{box-shadow:0 0 0 6px transparent}}
.chat-panel{position:fixed;z-index:9;top:0;right:0;bottom:0;width:min(24rem,100%);display:flex;flex-direction:column;
  background:var(--surface);border-left:1px solid var(--rule);box-shadow:-12px 0 32px rgba(31,31,36,.12);animation:panel-side .22s ease-out}
@keyframes panel-side{from{transform:translateX(24px);opacity:0}}
.chat-panel__head{display:flex;justify-content:space-between;align-items:center;padding:.85rem 1rem;border-bottom:1px solid var(--rule)}
.chat-panel__title{margin:0;font-weight:700}
.chat-panel__log{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:1rem;display:flex;flex-direction:column;gap:.7rem}
.chat-msg{max-width:88%;padding:.6rem .85rem;border-radius:16px;font-size:.9rem;line-height:1.5}
.chat-msg p{margin:0}
.chat-msg--bot{align-self:flex-start;background:var(--bg);border:1px solid var(--rule);border-bottom-left-radius:5px}
.chat-msg--bot.chat__reply p{margin:0 0 .45rem}
.chat-msg--user{align-self:flex-end;background:var(--ink);color:var(--surface);border-bottom-right-radius:5px;overflow-wrap:anywhere}
.chat-panel>.chat__error{margin:0 1rem .6rem}
.chat-panel__foot{padding:.75rem 1rem max(.75rem,env(safe-area-inset-bottom));border-top:1px solid var(--rule)}
.chat-typing{display:flex;gap:5px;padding:.25rem .1rem}
.chat-typing i{width:7px;height:7px;border-radius:50%;background:var(--faint);animation:chat-dot .9s ease-in-out infinite}
.chat-typing i:nth-child(2){animation-delay:.15s}.chat-typing i:nth-child(3){animation-delay:.3s}
@keyframes chat-dot{0%,60%,100%{transform:none;opacity:.5}30%{transform:translateY(-4px);opacity:1}}
html.is-chatting .chat-fab,html.is-chatting .chat-nudge{display:none}
.chat-fab{background:var(--accent);color:#fff;box-shadow:0 8px 24px color-mix(in srgb,var(--accent) 40%,transparent)}
.chat-fab:hover,.chat-fab:focus-visible{background:color-mix(in srgb,var(--accent) 85%,#000)}
.chat-fab .chat-fab__dot{background:#fff;animation-name:fab-pulse-w}
@keyframes fab-pulse-w{0%,100%{box-shadow:0 0 0 0 rgba(255,255,255,.7)}50%{box-shadow:0 0 0 6px rgba(255,255,255,0)}}
.chat-nudge{position:fixed;right:max(1.25rem,env(safe-area-inset-right));bottom:calc(max(1.25rem,env(safe-area-inset-bottom)) + 4rem);
  width:min(17rem,calc(100vw - 2.5rem));transform-origin:bottom right}
.chat-nudge::after{right:2rem;bottom:-8px;rotate:45deg}
.ask-robot{appearance:none;font:inherit;cursor:pointer;display:inline-flex;align-items:center;gap:.45rem;margin:0 0 1.25rem;
  padding:.5rem 1rem;border:1.5px solid var(--accent);border-radius:999px;background:transparent;color:var(--ink);font-size:.92rem;font-weight:600}
.ask-robot:hover,.ask-robot:focus-visible{background:var(--accent);color:#fff}
.ask-robot[hidden]{display:none}
@media (min-width:1200px){html.is-chatting body{padding-right:24rem}html.is-chatting .rail{right:calc(24rem + .9rem)}}
@media (max-width:560px){.chat-panel{top:auto;height:min(88vh,40rem);border-left:0;border-top:1px solid var(--rule);
  border-radius:20px 20px 0 0;box-shadow:0 -12px 32px rgba(31,31,36,.18);animation-name:panel-up}}
@keyframes panel-up{from{transform:translateY(24px);opacity:0}}
@media print{.chat-fab,.chat-panel,.chat-nudge,.ask-robot{display:none!important}html.is-chatting body{padding-right:0}}` : ''

function projectCard(p) {
  const media = p.image
    ? `<img src="${esc(p.image)}" alt="${esc(p.title)}" loading="lazy" width="480" height="270">`
    : `<div class="card__placeholder">Capture pending</div>`

  const links = [
    ...(p.links ?? []),
    p.video && { label: 'Watch video', url: p.video, video: true },
  ].filter(Boolean)

  // A hosted file opens in the page's own player (src/classic.js), as it does
  // in the platformer's panel; the href is the fallback with JavaScript off.
  // Anything else (YouTube, Drive) keeps its host's page. A hosted video counts
  // as `play-video` once it plays (src/classic.js); every other link counts as
  // it is followed.
  const link = (l) => {
    const hosted = l.video && /\.(mp4|webm)$/i.test(l.url)
    const data = hosted
      ? ` data-video data-project="${esc(p.id)}" data-title="${esc(p.title)}"${p.image ? ` data-poster="${esc(p.image)}"` : ''}`
      : ` ${trackAttrs('project-link', { project: p.id, link: l.label })}`
    return `<a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer"${data}>${esc(l.label)}</a>`
  }

  // Same id the platformer answers `?project=` with, so one shared link resolves
  // on either route. See the deep-link script at the foot of this page.
  return `
      <article class="card" id="project-${esc(p.id)}">
        <div class="card__media">${media}</div>
        <div class="card__body">
          ${p.company ? `<p class="card__eyebrow">${esc(p.company)}</p>` : ''}
          <h3>${esc(p.title)}</h3>
          ${p.role ? `<p class="card__role">${esc(p.role)}</p>` : ''}
          <p class="card__blurb">${esc(p.blurb)}</p>
          ${p.stats?.length ? `<ul class="card__stats"${p.statsAsOf ? ` title="From the game's store page and developer dashboard, read ${esc(formatAsOf(p.statsAsOf))}"` : ''}>${p.stats.map((s) => `<li><strong>${esc(s.value)}</strong> ${esc(s.label)}</li>`).join('')}</ul>` : ''}
          ${p.notes ? `<p class="card__notes">${esc(p.notes)}</p>` : ''}
          ${p.tech?.length ? `<ul class="card__tech">${p.tech.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
          ${links.length ? `<p class="card__links">${links.map(link).join('')}</p>` : ''}
        </div>
      </article>`
}

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(OWNER.name)} — ${esc(OWNER.title)}</title>
<meta name="description" content="${esc(summary)}">
<link rel="icon" href="./favicon.svg" type="image/svg+xml">
<link rel="preload" href="./fonts/kalam-700.woff2" as="font" type="font/woff2" crossorigin>
<meta property="og:title" content="${esc(OWNER.name)} — ${esc(OWNER.title)}">
<meta property="og:description" content="${esc(summary)}">
<meta property="og:type" content="profile">
<meta property="og:url" content="${esc(SITE)}/classic.html">
<meta property="og:image" content="${esc(SITE)}/${OG_IMAGE.path}">
<meta property="og:image:width" content="${OG_IMAGE.width}">
<meta property="og:image:height" content="${OG_IMAGE.height}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${esc(SITE)}/${OG_IMAGE.path}">
${THEME_EARLY}
${analyticsTag()}
${chatMeta()}
<style>
/* The level's drawing, so the two routes read as one site: graph paper, ink,
   a red pencil and a highlighter, with headings in the same handwriting. The
   words themselves stay in an ordinary face, and nothing here moves: this is
   the page for reading. */
@font-face{font-family:Kalam;font-weight:400;font-display:swap;src:url(./fonts/kalam-400.woff2) format("woff2")}
@font-face{font-family:Kalam;font-weight:700;font-display:swap;src:url(./fonts/kalam-700.woff2) format("woff2")}
${TOKENS}
html{scroll-behavior:smooth}
body{margin:0;color:var(--ink);
  background:linear-gradient(var(--grid-2) 1px,transparent 1px) 0 0/120px 120px,
    linear-gradient(90deg,var(--grid-2) 1px,transparent 1px) 0 0/120px 120px,
    linear-gradient(var(--grid) 1px,transparent 1px) 0 0/24px 24px,
    linear-gradient(90deg,var(--grid) 1px,transparent 1px) 0 0/24px 24px,var(--bg);
  font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;line-height:1.6;
  -webkit-font-smoothing:antialiased}
a{color:inherit}
.wrap{max-width:960px;margin:0 auto;padding:0 1.25rem}
/* A phone has no margin for the tabs, so the page leaves them one. */
@media (max-width:560px){main.wrap{padding-right:2.6rem}}
.bar{position:sticky;top:0;z-index:5;background:color-mix(in srgb,var(--bg) 94%,transparent);border-bottom:1.5px dashed var(--faint)}
.bar .wrap{display:flex;justify-content:space-between;align-items:center;gap:1rem;padding-block:.55rem}
.bar strong{font-family:var(--hand);font-size:1.25rem;line-height:1.2}
.bar__actions{display:flex;align-items:center;gap:.5rem}
.bar strong,.bar a{white-space:nowrap}
@media (max-width:420px){.bar strong{font-size:1.05rem}.bar a{font-size:.8rem;padding:.3rem .65rem}}
.bar a,.theme-toggle{font:inherit;font-size:.88rem;text-decoration:none;color:var(--ink);background:var(--surface);
  border:1.5px solid var(--ink);border-radius:var(--wonky);padding:.3rem .9rem;cursor:pointer;
  transition:background-color .15s ease,color .15s ease,border-color .15s ease}
/* The way in to the game: highlighted, as its card is on the front door. */
.bar a{background:var(--hl);font-weight:700}
.bar a:hover,.bar a:focus-visible{background:var(--ink);color:var(--bg)}
.theme-toggle{display:grid;place-items:center;width:2.1rem;height:2.1rem;padding:0;border-radius:50% 46% 52% 48% / 48% 52% 46% 50%}
.theme-toggle[hidden]{display:none}
.theme-toggle:hover,.theme-toggle:focus-visible{background:var(--surface-hover)}
.theme-toggle svg{width:1rem;height:1rem}
.theme-toggle[data-current="dark"] .theme-toggle__moon,.theme-toggle:not([data-current="dark"]) .theme-toggle__sun{display:none}
header{padding:3.5rem 0 2.5rem}
h1{margin:0 0 .2rem;font-family:var(--hand);font-size:clamp(2.4rem,7vw,3.9rem);font-weight:700;line-height:1.05}
.role{margin:0 0 1rem;color:var(--faint);font-size:1.05rem}
.summary{margin:0 0 1.5rem;color:var(--muted);max-width:66ch}
section{padding:2.25rem 0;border-top:1.5px dashed var(--faint)}
/* A heading is written by hand and run over with the highlighter. */
h2{width:fit-content;margin:0 0 .1rem;padding:0 .15em;margin-left:-.15em;font-family:var(--hand);font-size:2rem;font-weight:700;line-height:1.2;
  background:linear-gradient(transparent 58%,var(--hl) 58% 94%,transparent 0)}
.wing-note{margin:0 0 1.5rem;font-family:var(--hand);color:var(--faint);font-size:1.05rem;line-height:1.3}
.grid{display:grid;gap:1.6rem 1.3rem;grid-template-columns:repeat(auto-fill,minmax(280px,1fr))}
/* A project is an index card with its screenshot taped on: the level's photo
   and the panel's card in one. */
.card{position:relative;background:var(--surface);border:2px solid var(--ink);
  border-radius:16px 9px 14px 10px / 10px 14px 9px 16px;box-shadow:4px 5px 0 var(--shadow);
  display:flex;flex-direction:column;
  /* The bar is sticky, so an anchored card would otherwise land underneath it. */
  scroll-margin-top:4.5rem}
.card::before{content:"";position:absolute;z-index:1;left:-20px;top:8px;width:58px;height:18px;background:var(--tape);rotate:-38deg;pointer-events:none}
.card:nth-child(2n)::before{left:auto;right:-20px;rotate:36deg;background:var(--tape-2)}
@media (max-width:700px){.card::before{left:-10px;width:44px;height:15px}.card:nth-child(2n)::before{right:-10px}}
/* A deep-linked card says so, briefly. Without it, arriving via ?project= just
   scrolls somewhere and leaves you to guess which of the three cards on screen
   was meant. The outline is the one the platformer puts round the thumbnail
   the robot is standing on. */
.card.is-target{outline:2.5px dashed var(--accent);outline-offset:5px}
/* aspect-ratio goes on the img, not the container: inside a flex column the
   container's height resolves from the image's intrinsic size and the ratio is
   ignored, which leaves the grid rows ragged. */
.card__media{background:var(--rule);overflow:hidden;flex:none;border-bottom:2px solid var(--ink);border-radius:13px 7px 0 0 / 8px 12px 0 0}
/* Loading: a shimmer until the image decodes, then a fade. Only once the
   script at the foot of the page has marked what was already loaded, so with
   JavaScript off nothing is hidden. */
@keyframes shimmer{from{background-position:100% 0}to{background-position:-100% 0}}
.fades-images .card__media:has(img:not(.is-loaded)){
  background:linear-gradient(100deg,var(--rule) 40%,var(--surface-hover) 50%,var(--rule) 60%) 0 0/200% 100%;
  animation:shimmer 1.3s linear infinite}
.fades-images .card__media img{opacity:0;transition:opacity .35s ease}
.fades-images .card__media img.is-loaded{opacity:1}
/* height:auto, or the img's height attribute (there so the box is reserved
   before the file arrives) wins over the ratio and crops the cover's sides. */
.card__media img,.card__placeholder{width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;display:block}
.card__placeholder{display:grid;place-items:center;color:var(--faint);font-size:.8rem;background:var(--rule)}
.card__body{padding:1rem 1.1rem 1.15rem;display:flex;flex-direction:column;gap:.5rem;flex:1}
.card__eyebrow{margin:0;font-family:var(--hand);font-size:1rem;line-height:1.2;color:var(--accent)}
.card h3{margin:0;font-family:var(--hand);font-size:1.5rem;font-weight:700;line-height:1.2}
.card__role{margin:0;padding-left:.7rem;border-left:3px solid var(--accent);font-size:.9rem}
.card__blurb{margin:0;color:var(--muted);font-size:.9rem}
.card__stats{display:flex;flex-wrap:wrap;gap:.2rem 1.1rem;margin:0;padding:0;list-style:none;font-size:.84rem;color:var(--muted)}
.card__stats strong{color:var(--ink);font-family:var(--hand);font-size:1.3rem;line-height:1.2;background:linear-gradient(transparent 60%,var(--hl) 60% 95%,transparent 0);padding:0 .15em}
.card__notes{margin:0;color:var(--muted);font-size:.84rem;padding-top:.45rem;border-top:1.5px dashed var(--rule)}
.card__tech{display:flex;flex-wrap:wrap;gap:.3rem;margin:.15rem 0 0;padding:0;list-style:none}
.card__tech li{padding:.05rem .55rem;border:1.5px solid var(--ink);border-radius:var(--wonky);
  font-size:.74rem;color:var(--ink)}
.card__links{margin:auto 0 0;padding-top:.6rem;display:flex;flex-wrap:wrap;gap:.45rem}
.card__links a{padding:.25rem .75rem;background:var(--hl);border:1.5px solid var(--ink);border-radius:var(--wonky);
  font-size:.84rem;font-weight:700;text-decoration:none;transition:box-shadow .15s ease,filter .15s ease}
.card__links a:hover,.card__links a:focus-visible{filter:brightness(1.06);box-shadow:2px 3px 0 var(--shadow)}
.job{margin-bottom:1.8rem}
.job h3{margin:0;font-family:var(--hand);font-size:1.45rem;font-weight:700;line-height:1.25}
.job .meta{margin:0 0 .55rem;color:var(--faint);font-size:.88rem}
.job ul{margin:0;padding-left:1.1rem;color:var(--muted);font-size:.94rem;max-width:74ch}
.job li{margin-bottom:.3rem}
.job li::marker{color:var(--accent)}
.edu{margin:0;padding:0;list-style:none}
.edu li{margin-bottom:.7rem;font-size:.94rem}
.edu span{color:var(--faint);font-size:.85rem}
.skills{display:grid;gap:1.4rem 1.6rem;grid-template-columns:repeat(auto-fit,minmax(250px,1fr))}
.skills h3{margin:0 0 .45rem;font-family:var(--hand);font-size:1.2rem;font-weight:700;line-height:1.2}
.skills ul{display:flex;flex-wrap:wrap;gap:.4rem;margin:0;padding:0;list-style:none}
.skills li{padding:.15rem .65rem;background:var(--surface);border:1.5px solid var(--ink);border-radius:var(--wonky);font-size:.82rem}
/* The rail: the level's index tabs, from src/style.css. Here a click scrolls
   smoothly, and the current tab follows the scroll position. */
section,header{scroll-margin-top:3.3rem}
.rail{--rail-row:2.5rem;position:fixed;z-index:6;top:50%;translate:0 -50%;pointer-events:none;right:0}
.rail__track,.rail__dot{display:none}
.rail__list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;align-items:flex-end;gap:3px}
.rail__list li{--tab:#e9e6da;animation:rail-in .5s cubic-bezier(.2,.7,.2,1) both;animation-delay:calc(.15s + var(--i) * 55ms)}
.rail__list li:nth-child(7n+1){--tab:#ffd9a8}.rail__list li:nth-child(7n+2){--tab:#ffe45c}.rail__list li:nth-child(7n+3){--tab:#c6ead0}
.rail__list li:nth-child(7n+4){--tab:#c5defa}.rail__list li:nth-child(7n+5){--tab:#e2d0fb}.rail__list li:nth-child(7n+6){--tab:#ffcfcf}
@keyframes rail-in{from{opacity:0;translate:1.2rem 0}}
.rail__item{display:flex;align-items:center;gap:.45rem;height:calc(var(--rail-row) - 3px);padding:0 .55rem 0 .6rem;
  background:color-mix(in srgb,var(--tab) var(--tab-mix),var(--surface));color:var(--ink);
  border:1.5px solid var(--ink);border-right:0;border-radius:9px 0 0 7px;
  font-family:var(--hand);font-size:1.05rem;line-height:1;text-decoration:none;white-space:nowrap;
  pointer-events:auto;cursor:pointer;transition:padding .18s ease;-webkit-tap-highlight-color:transparent}
.rail__n{color:var(--muted);font-size:.9rem}
.rail__item.is-active{padding-right:1rem;font-weight:700;box-shadow:-3px 3px 0 var(--shadow)}
.rail__item.is-active .rail__n{color:var(--accent)}
.rail__item:hover{padding-right:1rem}
.rail__item:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.rail__label{display:none}
.rail:hover .rail__label,.rail:focus-within .rail__label,.rail.is-announcing .is-active .rail__label{display:inline}
@media (min-width:1280px){.rail .is-active .rail__label{display:inline}}
@media (max-height:640px){.rail{--rail-row:2.1rem}}
@media (max-width:560px){.rail{--rail-row:2.15rem}.rail__item{padding:0 .35rem 0 .45rem;font-size:.95rem}
  .rail__item.is-active,.rail__item:hover{padding-right:.6rem}}
@media (max-height:520px){.rail{display:none}}
/* The video dialog: the platformer's panel (.modal in src/style.css), media only. */
.video{width:min(860px,calc(100% - 1.5rem));max-width:none;max-height:none;padding:0;border:2px solid var(--ink);
  border-radius:16px 9px 14px 10px / 10px 14px 9px 16px;
  overflow:hidden;background:#111114;box-shadow:6px 8px 0 var(--shadow);
  --plyr-color-main:#d5412c;--plyr-video-background:#111114;--plyr-font-family:inherit}
.video[open]{animation:panel-in .2s ease-out}
.video::backdrop{background:color-mix(in srgb,var(--bg) 76%,transparent)}
@keyframes panel-in{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.video__close{position:absolute;top:.75rem;right:.75rem;z-index:5;width:2rem;height:2rem;display:grid;place-items:center;
  background:var(--surface);color:var(--ink);border:1.5px solid var(--ink);border-radius:50%;
  font:inherit;font-size:1.2rem;line-height:1;cursor:pointer}
.video__close:hover,.video__close:focus-visible{background:var(--ink);color:var(--bg)}
.video__el{display:block;width:100%;aspect-ratio:16/9;max-height:min(80vh,484px);border:0;object-fit:contain;background:#111114}
@media (max-width:620px){.video .plyr__volume input[type="range"],.video .plyr__controls [data-plyr="pip"]{display:none}}
footer{padding:2.5rem 0 3.5rem;border-top:1.5px dashed var(--faint);color:var(--faint);font-size:.85rem}
footer a{transition:color .15s ease}
footer a:not(.social__link):hover{color:var(--accent)}
footer p{margin:0 0 .5rem}
.footer__name{color:var(--ink);font-family:var(--hand);font-weight:700;font-size:1.5rem;line-height:1.2}
footer{text-align:center}
.social{display:flex;flex-wrap:wrap;justify-content:center;gap:.6rem;margin:.6rem 0 1.1rem;padding:0;list-style:none}
.social__link{display:grid;place-items:center;width:2.6rem;height:2.6rem;border-radius:50%;background:var(--surface);
  border:1.5px solid var(--ink);color:var(--ink);transition:background-color .15s ease,border-color .15s ease,color .15s ease,transform .15s ease}
.social__link .icon{width:1.05rem;height:1.05rem}
.social__link:hover,.social__link:focus-visible{background:var(--accent);border-color:var(--accent);color:var(--on-accent);transform:translateY(-2px)}
.copyright{margin:1.25rem 0 0!important;padding-top:1rem;border-top:1.5px dashed var(--faint);font-size:.8rem}
.quotes{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,19rem),1fr));gap:1rem}
.quote{position:relative;margin:0;display:flex;flex-direction:column;gap:1rem;padding:1.5rem 1.4rem 1.2rem;
  background:var(--surface);border:1px solid var(--rule);border-top:3px solid var(--accent);border-radius:10px}
.quote::before{content:"\\201C";position:absolute;top:.35rem;right:1rem;font:700 3.5rem/1 Georgia,serif;color:var(--accent);opacity:.25}
.quote blockquote{margin:0;flex:1}
.quote blockquote p{margin:0;font-size:.95rem;line-height:1.65;font-style:italic;color:var(--ink)}
.quote figcaption{display:flex;align-items:center;gap:.75rem;padding-top:.9rem;border-top:1px solid var(--rule)}
.quote__avatar{flex:none;display:grid;place-items:center;width:2.4rem;height:2.4rem;border-radius:50%;
  background:color-mix(in srgb,var(--accent) 18%,transparent);color:var(--accent);font-weight:700;font-size:.85rem}
.quote__who{display:flex;flex-direction:column;line-height:1.35;min-width:0;flex:1}
.quote__who strong{font-size:.92rem}
.quote__who span{font-size:.8rem;color:var(--faint)}
.quote__link{flex:none;display:grid;place-items:center;width:2rem;height:2rem;border-radius:50%;color:var(--muted)}
.quote__link .icon{width:.95rem;height:.95rem}
.quote__link:hover,.quote__link:focus-visible{color:var(--accent)}
main:focus{outline:none}
${CHAT_CSS}
@media print{
  :root,:root[data-theme]{color-scheme:light;--bg:#fff;--surface:#fff;--ink:#000;--muted:#333;--faint:#555;--rule:#ccc}
  body{background:#fff;color:#000}
  .bar,.card__media,.card::before,.skip-link,.rail,.video{display:none}
  a{color:#000}
  .card{border-width:1px;box-shadow:none;break-inside:avoid}
  h2,.card__stats strong{background:none}
  .card__links a{background:none;border:0;padding:0;text-decoration:underline}
}
</style>
</head>
<body>

<a class="skip-link" href="#main">Skip to content</a>

<div class="bar">
  <div class="wrap">
    <strong>${esc(OWNER.name)}</strong>
    <div class="bar__actions">
      <button class="theme-toggle" id="theme" type="button" aria-label="Switch to dark theme" hidden>${THEME_ICONS}</button>
      <a href="./index.html?${PLAY_PARAM}" ${trackAttrs('switch-route', { to: 'interactive', from: 'bar' })}>${esc(ROUTE_NAMES.showroom)}</a>
    </div>
  </div>
</div>

<main class="wrap" id="main" tabindex="-1">

  <header id="about">
    <h1>${esc(OWNER.name)}</h1>
    <p class="role">${esc(OWNER.title)} &middot; ${esc(OWNER.location)}</p>
    <p class="summary">${esc(summary)}</p>
    ${CHAT_URL ? `<button class="ask-robot" id="ask-robot" type="button" hidden><span class="chat-fab__dot" aria-hidden="true"></span>Questions? Ask the chatbot</button>` : ''}
  </header>

${WINGS.map((wing) => {
  const list = byWing(wing.id)
  if (!list.length) return ''
  return `  <section id="${esc(wing.id)}">
    <h2>${esc(wing.label)}</h2>
    <p class="wing-note">${list.length} project${list.length === 1 ? '' : 's'}</p>
    <div class="grid">${list.map(projectCard).join('')}
    </div>
  </section>`
}).filter(Boolean).join('\n\n')}

  <section id="experience">
    <h2>Experience</h2>
    <p class="wing-note">&nbsp;</p>
${experience.map((job) => `    <div class="job">
      <h3>${esc(job.company)}</h3>
      <p class="meta">${job.roles.map((r) => `${esc(r.title)}, ${esc(r.period)}`).join(' &middot; ')} &middot; ${esc(job.location)}</p>
      <ul>${job.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
    </div>`).join('\n')}
  </section>

  <section id="education">
    <h2>Education &amp; Certifications</h2>
    <p class="wing-note">&nbsp;</p>
    <ul class="edu">
${education.map((e) => `      <li><strong>${esc(e.title)}</strong><br><span>${esc(e.org)}${e.detail ? ` &middot; ${esc(e.detail)}` : ''} &middot; ${esc(e.year)}</span></li>`).join('\n')}
    </ul>
  </section>

  <section id="skills">
    <h2>Technical Skills</h2>
    <p class="wing-note">&nbsp;</p>
    <div class="skills">
${skills.map((s) => `      <div>
        <h3>${esc(s.group)}</h3>
        <ul>${s.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>
      </div>`).join('\n')}
    </div>
  </section>

${testimonials.length ? `  <section id="testimonials">
    <h2>Testimonials</h2>
    <p class="wing-note">From people I've worked with</p>
    <div class="quotes">${testimonials.map((t) => `
      <figure class="quote">
        <blockquote><p>${esc(t.quote)}</p></blockquote>
        <figcaption>
          <span class="quote__avatar" aria-hidden="true">${esc(t.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase())}</span>
          <span class="quote__who"><strong>${esc(t.name)}</strong>${attribution(t) ? `<span>${esc(attribution(t))}</span>` : ''}${t.relation ? `<span>${esc(t.relation)}</span>` : ''}</span>
          ${t.linkedin ? `<a class="quote__link" href="${esc(t.linkedin)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(t.name)} on LinkedIn" title="${esc(t.name)} on LinkedIn">${ICONS.linkedin}</a>` : ''}
        </figcaption>
      </figure>`).join('')}
    </div>
  </section>

` : ''}  <footer>
    ${socialMarkup('footer')}
    ${copyrightMarkup()}
  </footer>

</main>

${railMarkup()}

<dialog class="video" id="video" aria-label="Project video">
  <button class="video__close" type="button" aria-label="Close">&times;</button>
  <div class="video__media"></div>
</dialog>
${chatPanelMarkup()}
<script type="module" src="./src/classic.js"></script>

<script>
${THEME_TOGGLE}

// Thumbnails fade in once decoded. What is already loaded is marked first, in
// the same task, so nothing on screen blinks out.
;(function () {
  var imgs = document.querySelectorAll('.card__media img')
  for (var i = 0; i < imgs.length; i++) {
    (function (img) {
      function done() { img.classList.add('is-loaded') }
      if (img.complete) done()
      else { img.addEventListener('load', done); img.addEventListener('error', done) }
    })(imgs[i])
  }
  document.body.classList.add('fades-images')
})()

// The rail. The current section is the last one whose top has passed a line a
// third of the way down the screen, and the fill runs between dots in
// proportion; at the foot of the page it is the last section, however short.
// A click scrolls there smoothly, without a hash in the history.
;(function () {
  var rail = document.getElementById('rail')
  if (!rail) return
  var items = [].slice.call(rail.querySelectorAll('[data-section-id]'))
  var targets = items.map(function (a) { return document.getElementById(a.dataset.sectionId) })
  var reduced = matchMedia('(prefers-reduced-motion: reduce)')
  var index = -1, timer = 0, queued = false

  function update() {
    queued = false
    var y = scrollY + innerHeight / 3
    var tops = targets.map(function (el) { return el ? el.getBoundingClientRect().top + scrollY : 0 })
    var last = tops.length - 1
    var at = 0, progress = 1
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) at = last
    else {
      for (var i = 0; i <= last; i++) if (tops[i] <= y + 1) at = i
      var span = at < last ? tops[at + 1] - tops[at] : 0
      var along = span > 0 ? Math.min(1, Math.max(0, (y - tops[at]) / span)) : 0
      progress = last > 0 ? Math.min(1, (at + along) / last) : 0
    }
    rail.style.setProperty('--progress', progress.toFixed(3))
    if (at === index) return
    if (index !== -1) {
      items[index].classList.remove('is-active')
      items[index].removeAttribute('aria-current')
      rail.classList.add('is-announcing')
      clearTimeout(timer)
      timer = setTimeout(function () { rail.classList.remove('is-announcing') }, 1500)
    }
    items[at].classList.add('is-active')
    items[at].setAttribute('aria-current', 'true')
    index = at
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(update) } }

  rail.addEventListener('click', function (event) {
    var item = event.target.closest('[data-section-id]')
    var target = item && document.getElementById(item.dataset.sectionId)
    if (!target) return
    event.preventDefault()
    if (event.detail > 0) item.blur()
    target.scrollIntoView({ behavior: reduced.matches ? 'auto' : 'smooth', block: 'start' })
  })
  addEventListener('scroll', queue, { passive: true })
  addEventListener('resize', queue)
  update()
})()

// Deep links. The platformer answers ?project=<id> by standing the robot on that thumbnail;
// here the same URL scrolls to the same project's card and says which one it
// meant. Progressive enhancement on purpose — the anchor #project-<id> already
// works with JavaScript off, and this only adds the query form and the
// highlight on top of it.
;(function () {
  var id = new URLSearchParams(location.search).get('${PROJECT_PARAM}')
    || (location.hash.indexOf('#project-') === 0 ? location.hash.slice(9) : null)
  if (!id) return
  var card = document.getElementById('project-' + id)
  if (!card) return
  card.classList.add('is-target')
  card.scrollIntoView({ block: 'center' })
})()
</script>
</body>
</html>
`

fs.writeFileSync('classic.html', html)

// 404.html, for any address on the site that does not exist. GitHub Pages
// serves it at whatever path was asked for, so a relative link would resolve
// against a directory that is not there: every URL here is absolute, from
// OWNER.site. Written to public/, so Vite copies it to the root of dist.
//
// The scene is the level's own vocabulary: a ledge that ends, the robot at its
// edge looking over, and the portal door on the far side.
const HOME = SITE || '.'
const notFound = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Page not found — ${esc(OWNER.name)}</title>
<meta name="robots" content="noindex">
<link rel="icon" href="${esc(HOME)}/favicon.svg" type="image/svg+xml">
${THEME_EARLY}
${analyticsTag()}
<style>
${TOKENS}
body{margin:0;min-height:100vh;min-height:100svh;display:grid;place-items:center;padding:2rem 1.25rem;
  background:var(--bg);color:var(--ink);font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;
  line-height:1.6;-webkit-font-smoothing:antialiased}
a{color:inherit}
main{width:100%;max-width:32rem}
.scene{display:block;width:min(20rem,100%);height:auto;margin:0 0 2rem;overflow:visible}
.scene .ledge{fill:var(--ink)}
.scene .arc{fill:none;stroke:var(--faint);stroke-width:2;stroke-dasharray:3 7;stroke-linecap:round;
  animation:march 1.6s linear infinite}
.scene .door{fill:var(--surface);stroke:var(--ink);stroke-width:3}
.scene .door-arrow{fill:var(--accent);font:600 16px system-ui,sans-serif}
/* Peering over the edge: a lean from the feet, and back. */
.scene .bot{transform-box:fill-box;transform-origin:50% 100%;animation:peer 3.2s ease-in-out infinite}
@keyframes peer{0%,45%,100%{transform:none}60%,85%{transform:rotate(9deg)}}
@keyframes march{to{stroke-dashoffset:-20}}
.code{margin:0 0 .35rem;color:var(--faint);font-size:.85rem;font-weight:600;letter-spacing:.04em}
h1{margin:0 0 .75rem;font-size:clamp(1.8rem,6vw,2.5rem);line-height:1.1;letter-spacing:-.02em}
.lede{margin:0 0 1.75rem;color:var(--muted)}
.actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:0 0 2rem}
.actions a{padding:.6rem 1.1rem;border:1.5px solid var(--ink);border-radius:999px;font-size:.95rem;
  text-decoration:none;transition:background-color .15s ease,border-color .15s ease,color .15s ease}
.actions a:hover,.actions a:focus-visible{background:var(--surface-hover)}
.actions .primary{background:var(--ink);color:var(--surface);font-weight:600}
.actions .primary:hover,.actions .primary:focus-visible{background:var(--ink-hover);border-color:var(--ink-hover)}
.small{margin:0;color:var(--faint);font-size:.85rem}
.small a{transition:color .15s ease}
.small a:hover{color:var(--accent)}
</style>
</head>
<body>
<main>
  <svg class="scene" viewBox="0 0 320 128" aria-hidden="true">
    <path class="arc" d="M134 52 Q200 -14 266 40"/>
    <rect class="ledge" x="0" y="104" width="130" height="3" rx="1.5"/>
    <rect class="ledge" x="226" y="104" width="94" height="3" rx="1.5"/>
    <g class="bot">
      <rect x="96" y="36" width="30" height="68" rx="15" fill="#f0913c"/>
      <rect x="111" y="47" width="14" height="9" rx="4.5" fill="#1f1f24"/>
    </g>
    <path class="door" d="M256 104 V72 a17 17 0 0 1 34 0 V104"/>
    <text class="door-arrow" x="273" y="92" text-anchor="middle">&uarr;</text>
  </svg>
  <p class="code">404</p>
  <h1>This platform isn&rsquo;t here.</h1>
  <p class="lede">The link you followed runs off the edge of the level. The page may have moved, or the address has a typo in it.</p>
  <p class="actions">
    <a class="primary" href="${esc(HOME)}/?${PLAY_PARAM}">Back to the level</a>
    <a href="${esc(HOME)}/classic.html">${esc(ROUTE_NAMES.basic)}</a>
  </p>
  <p class="small">Looking for something specific? <a href="mailto:${esc(OWNER.email)}">${esc(OWNER.email)}</a></p>
</main>
</body>
</html>
`
fs.writeFileSync('public/404.html', notFound)

// The crawl files are generated here too, from the same OWNER.site constant.
//
// <loc> MUST be absolute — the sitemap protocol requires it and Search Console
// rejects a relative path outright — and so must the Sitemap: line in robots.txt.
// Both were relative before, which meant neither was doing anything.
const today = new Date().toISOString().slice(0, 10)
fs.writeFileSync('public/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${SITE}/</loc><lastmod>${today}</lastmod><priority>1.0</priority></url>
  <url><loc>${SITE}/classic.html</loc><lastmod>${today}</lastmod><priority>0.9</priority></url>
</urlset>
`)

fs.writeFileSync('public/robots.txt', `User-agent: *
Allow: /

Sitemap: ${SITE}/sitemap.xml
`)

const withRole = projects.filter((p) => p.role).length
const withImage = projects.filter((p) => p.image).length
const withVideo = projects.filter((p) => p.video).length

console.log(`classic.html written — ${projects.length} projects across ${WINGS.length} wings`)
console.log(`  roles filled:  ${withRole}/${projects.length}`)
console.log(`  images:        ${withImage}/${projects.length}`)
console.log(`  videos:        ${withVideo}/${projects.length}`)
