const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);

const DAYS = [
  "Понеділок",
  "Вівторок",
  "Середа",
  "Четвер",
  "П’ятниця",
  "Субота",
  "Неділя"
];

const CATEGORIES = ["Всі", "Верх", "Низ", "Взуття", "Аксесуари"];

const thumbs = {};
$$(".gallery figure").forEach(fig => {
  const name = fig.dataset.name;
  const src = fig.querySelector("img")?.getAttribute("src");
  if (name && src) thumbs[name] = src;
});

let plan = Array(7).fill("");
let activeDay = 0;

try {
  const saved = JSON.parse(localStorage.getItem("plan"));
  if (Array.isArray(saved) && saved.length === 7) {
    plan = saved;
  }
} catch {}

function savePlan() {
  try {
    localStorage.setItem("plan", JSON.stringify(plan));
  } catch {}
}

function updateStats() {
  const filled = plan.filter(Boolean).length;
  const countEl = $("#picked-count");
  const leftEl = $("#left-days");
  if (countEl) countEl.textContent = `${filled}/10 Обрано`;
  if (leftEl) leftEl.textContent = `Ще ${7 - filled} днів без образу`;
}

function renderWeek() {
  const w = $(".week");
  if (!w) return;
  w.innerHTML = "";

  DAYS.forEach((dayName, i) => {
    const val = plan[i];
    const src = val ? thumbs[val] : "";
    const row = document.createElement("div");
    row.className = "day";
    row.tabIndex = 0;
    row.innerHTML = `
      <div class="day-left">
        <span class="day-num">0${i + 1}</span>
        <span>${i === activeDay ? "● " : ""}${dayName}</span>
      </div>
      <div class="day-mid">
        ${src
          ? `<img class="day-thumb" src="${src}" alt="${val}">`
          : `<span class="day-thumb">+</span>`}
        <span>${val || "Додати образ"}</span>
      </div>
    `;

    row.addEventListener("click", () => {
      activeDay = i;
      renderWeek();
    });

    row.addEventListener("keydown", e => {
      if (e.key === "Enter") row.click();
    });

    w.append(row);
  });

  updateStats();
}

function addLookToDay(name) {
  plan[activeDay] = name;
  activeDay = (activeDay + 1) % 7;
  savePlan();
  renderWeek();
}

function filterGallery(cat) {
  $$(".gallery figure").forEach(el => {
    el.hidden = cat !== "Всі" && el.dataset.cat !== cat;
  });
}

$$(".gallery figure").forEach(el => {
  const name = el.dataset.name || el.querySelector("img")?.alt || "Образ";
  el.tabIndex = 0;
  el.addEventListener("click", () => addLookToDay(name));
  el.addEventListener("keydown", e => {
    if (e.key === "Enter") addLookToDay(name);
  });
});

const filtersWrap = $(".filters");
if (filtersWrap) {
  CATEGORIES.forEach((cat, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = cat;
    if (idx === 0) btn.className = "on";
    btn.addEventListener("click", () => {
      $$(".filters button").forEach(b => b.classList.toggle("on", b === btn));
      filterGallery(cat);
    });
    filtersWrap.append(btn);
  });
  filterGallery("Всі");
  renderWeek();
}

$(".clear")?.addEventListener("click", () => {
  plan.fill("");
  activeDay = 0;
  savePlan();
  renderWeek();
});

/* Вкладки та форма входу / реєстрації */
const authTabs = $$(".tabs button");
const nameInput = $(".name");
const submitBtn = $("form .btn");
const formEl = $("form");

authTabs.forEach((tab, idx) => {
  tab.addEventListener("click", () => {
    authTabs.forEach(t => t.classList.toggle("on", t === tab));
    const isRegister = Boolean(idx);
    if (nameInput) {
      nameInput.hidden = !isRegister;
      nameInput.required = isRegister;
    }
    if (submitBtn) {
      submitBtn.textContent = isRegister ? "Створити акаунт" : "Увійти";
    }
  });
});

formEl?.addEventListener("submit", e => {
  e.preventDefault();
  const msg = $("form .msg");
  if (msg) {
    msg.textContent = "Демо: для справжнього входу потрібен сервер.";
  }
});

/* Мобільне меню */
const nav = $("nav");
const burger = $(".burger");

burger?.addEventListener("click", () => {
  const isOpen = nav?.classList.toggle("open");
  burger.setAttribute("aria-expanded", String(Boolean(isOpen)));
});

nav?.addEventListener("click", () => {
  nav.classList.remove("open");
  burger?.setAttribute("aria-expanded", "false");
});

/* Прогрес прокрутки та паралакс */
function onScroll() {
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  $("header")?.classList.toggle("scrolled", y > 40);

  const progress = $(".progress");
  if (progress) {
    progress.style.transform = `scaleX(${max ? y / max : 0})`;
  }

  const bg = $(".hero-bg");
  if (bg && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    bg.style.transform = `translateY(${Math.min(y, window.innerHeight) * 0.12}px)`;
  }
}

window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* Поява елементів при прокрутці */
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("show");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.08 });

$$(".reveal").forEach(el => observer.observe(el));