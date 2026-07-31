/* ==========================================================================
   PRIYANSHU SHARMA — PORTFOLIO
   app.js — no build step, no dependencies, runs entirely in the browser.

   Sections in this file:
   1. Content data (skills + experience) — edit these two objects to update
      the site without touching the HTML.
   2. GitHub projects — fetched live from the GitHub REST API on every page
      load, so new repos appear automatically with zero redeploy.
   3. Hero parallax (mouse-move tilt on the floating cards).
   4. Scroll-reveal for sections.
   5. Contact form (mailto: by default; EmailJS notes if you want an
      in-page send with no backend).
   ========================================================================== */

/* ---------------------------------------------------------------------- */
/* 1. CONTENT DATA                                                        */
/* ---------------------------------------------------------------------- */

const SKILLS_DATA = [
  { title: "HTML5 & CSS3", desc: "Semantic markup, the box model, responsive layouts with Flexbox." },
  { title: "Team & Project Coordination", desc: "Led the Student Welfare Wing through back-to-back university events." },
  { title: "Canva · CapCut · VN", desc: "Social content, promo posts, and highlight reels for live events." },
  { title: "Microsoft Office (Certified)", desc: "Docs, sheets, and presentations, certification course completed." },
];
// To add a skill: SKILLS_DATA.push({ title: "New Skill", desc: "One line." });

const EXPERIENCE_DATA = [
  {
    role: "Head Student Representative — Videographer & Editor",
    meta: "Student Welfare Wing (SWW), Apex University",
    points: [
      "Coordinated coverage for major university events: Freshers, Orientation, Techno, and Ganesh Chaturthi.",
      "Designed social content, promotional posts, and highlight reels in Canva, CapCut, and VN, growing event visibility.",
      "Worked across teams to plan, shoot, and deliver event coverage on tight deadlines.",
    ],
  },
  {
    role: "Self-Employed Tutor",
    meta: "Science · Social Studies · Mathematics",
    points: [
      "Provided personalized tuition, breaking down complex topics for individual students.",
    ],
  },
];

/* ---------------------------------------------------------------------- */
/* GITHUB CONFIG                                                          */
/* ---------------------------------------------------------------------- */

const GITHUB_USERNAME = "Priyanshu-Sharma1343"; // <- change this if the handle ever changes
const MAX_PROJECTS = 6;

/* ---------------------------------------------------------------------- */
/* Render: skills                                                         */
/* ---------------------------------------------------------------------- */

function renderSkills() {
  const grid = document.getElementById("skillsGrid");
  if (!grid) return;
  grid.innerHTML = SKILLS_DATA.map(
    (s) => `
    <div class="skill-card" tabindex="0" data-reveal>
      <h3>${escapeHTML(s.title)}</h3>
      <p>${escapeHTML(s.desc)}</p>
    </div>`
  ).join("");
}

/* ---------------------------------------------------------------------- */
/* Render: experience timeline                                            */
/* ---------------------------------------------------------------------- */

function renderExperience() {
  const list = document.getElementById("timelineList");
  if (!list) return;
  list.innerHTML = EXPERIENCE_DATA.map(
    (e) => `
    <li class="timeline-item" data-reveal>
      <h3 class="timeline-role">${escapeHTML(e.role)}</h3>
      <p class="timeline-meta">${escapeHTML(e.meta)}</p>
      <ul>${e.points.map((p) => `<li>${escapeHTML(p)}</li>`).join("")}</ul>
    </li>`
  ).join("");
}

/* ---------------------------------------------------------------------- */
/* 2. GITHUB PROJECTS — fetched client-side, no webhook/server needed.    */
/*                                                                        */
/* Why not a webhook? A webhook needs somewhere to receive it (a server   */
/* or a serverless function) and somewhere to write the result. Since     */
/* this site is static, the far simpler and more reliable approach is to */
/* just ask the GitHub API for the repo list at page-load time — it's    */
/* always current, there's nothing to keep running, and nothing to break. */
/* The GitHub Actions workflow in this project (deploy.yml) instead      */
/* handles *deployment*: it publishes the site to GitHub Pages whenever  */
/* you push, which is the piece Actions is actually good at.             */
/* ---------------------------------------------------------------------- */

async function loadProjects() {
  const statusEl = document.getElementById("projectsStatus");
  const grid = document.getElementById("projectsGrid");
  if (!statusEl || !grid) return;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6000); // don't hang the page

  try {
    const res = await fetch(
      `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=${MAX_PROJECTS}`,
      { signal: controller.signal, headers: { Accept: "application/vnd.github+json" } }
    );
    clearTimeout(timeout);

    if (!res.ok) {
      throw new Error(`GitHub API responded with ${res.status}`);
    }

    const repos = await res.json();
    const visible = repos.filter((r) => !r.fork); // hide forks by default

    if (!visible.length) {
      statusEl.textContent = "No public repositories yet — check back soon.";
      return;
    }

    grid.innerHTML = visible
      .map(
        (r) => `
      <article class="project-card" data-reveal>
        <h3>${escapeHTML(r.name)}</h3>
        <p>${escapeHTML(r.description || "No description yet.")}</p>
        <div class="project-meta">
          ${r.language ? `<span>${escapeHTML(r.language)}</span>` : ""}
          <span>★ ${r.stargazers_count}</span>
          <span>Updated ${formatDate(r.updated_at)}</span>
        </div>
        <a class="project-link" href="${r.html_url}" target="_blank" rel="noopener">View on GitHub →</a>
      </article>`
      )
      .join("");

    statusEl.hidden = true;
    grid.hidden = false;
    observeReveals(); // new cards need their own reveal observer entries
  } catch (err) {
    clearTimeout(timeout);
    statusEl.dataset.state = "error";
    statusEl.textContent =
      "Couldn't load repositories right now. See the latest projects directly on GitHub.";
    console.error("GitHub fetch failed:", err);
  }
}

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { month: "short", year: "numeric" });
}

function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str ?? "";
  return div.innerHTML;
}

/* ---------------------------------------------------------------------- */
/* 3. Hero parallax — subtle, mouse-driven, respects reduced motion.      */
/* ---------------------------------------------------------------------- */

function initParallax() {
  const stage = document.getElementById("heroStage");
  if (!stage) return;
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced || window.innerWidth < 900) return; // skip on mobile/reduced motion

  const layers = stage.querySelectorAll(".hero-layer");

  stage.addEventListener("mousemove", (e) => {
    const rect = stage.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;

    layers.forEach((layer) => {
      const depth = parseFloat(layer.dataset.depth || "0.2");
      const moveX = x * depth * 40;
      const moveY = y * depth * 40;
      layer.style.transform = `translate3d(${moveX}px, ${moveY}px, 0)`;
    });
  });

  stage.addEventListener("mouseleave", () => {
    layers.forEach((layer) => (layer.style.transform = "translate3d(0,0,0)"));
  });
}

/* ---------------------------------------------------------------------- */
/* 4. Scroll reveal                                                       */
/* ---------------------------------------------------------------------- */

let revealObserver;

function observeReveals() {
  if (!("IntersectionObserver" in window)) {
    document.querySelectorAll("[data-reveal]").forEach((el) => el.classList.add("is-visible"));
    return;
  }
  if (!revealObserver) {
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
  }
  document.querySelectorAll("[data-reveal]:not(.is-visible)").forEach((el) => revealObserver.observe(el));
}

/* ---------------------------------------------------------------------- */
/* 5. Contact form                                                        */
/*                                                                        */
/* This site is client-side only, so there's no server to receive form   */
/* submissions. The default behaviour opens the visitor's email app with */
/* a pre-filled message — it always works, with zero setup.              */
/*                                                                        */
/* If you'd rather visitors send the message without leaving the page,   */
/* sign up for a free EmailJS account (emailjs.com), then replace the    */
/* handleSubmit body below with an emailjs.send(...) call using your     */
/* service ID, template ID, and public key. No server needed either way. */
/* ---------------------------------------------------------------------- */

function initContactForm() {
  const form = document.getElementById("contactForm");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const message = form.message.value.trim();

    const subject = encodeURIComponent(`Portfolio message from ${name}`);
    const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`);
    window.location.href = `mailto:Priyanshusharma1343@gmail.com?subject=${subject}&body=${body}`;
  });
}

/* ---------------------------------------------------------------------- */
/* Init                                                                    */
/* ---------------------------------------------------------------------- */

document.addEventListener("DOMContentLoaded", () => {
  renderSkills();
  renderExperience();
  loadProjects();
  initParallax();
  initContactForm();
  observeReveals();
});
