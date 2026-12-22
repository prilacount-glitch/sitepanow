// Всегда открывать страницу с самого верха при перезагрузке (если нет #якоря)
if ("scrollRestoration" in history) {
  history.scrollRestoration = "manual";
}
if (!window.location.hash) {
  window.scrollTo(0, 0);
}

// Переключатель светлой / тёмной темы
const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");
const themeLabel = document.getElementById("themeLabel");

function applyTheme(theme) {
  const isDark = theme === "dark";
  if (isDark) {
    document.documentElement.setAttribute("data-theme", "dark");
  } else {
    document.documentElement.removeAttribute("data-theme");
  }
  if (themeIcon) themeIcon.textContent = isDark ? "☀️" : "🌙";
  if (themeLabel) themeLabel.textContent = isDark ? "Светлая" : "Тёмная";
  if (themeToggle) {
    themeToggle.setAttribute(
      "aria-label",
      isDark ? "Включить светлую тему" : "Включить тёмную тему"
    );
  }
}

const initialTheme = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
applyTheme(initialTheme);

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    localStorage.setItem("theme", next);
  });
}

// Мобильное меню
const menuToggle = document.getElementById("menuToggle");
const siteNav = document.getElementById("siteNav");

if (menuToggle && siteNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = siteNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  siteNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      siteNav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

// Вкладки классов (1-4, 5-9, 10-11)
window.initTabs = function initTabs() {
  const tabButtons = document.querySelectorAll(".tab-btn");
  const tabPanels = document.querySelectorAll(".tab-panel");
  if (!tabPanels.length) return;
  tabButtons.forEach((btn) => {
    btn.onclick = () => {
      const target = btn.dataset.tab;
      tabButtons.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      tabPanels.forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      const panel = document.getElementById(`tab-${target}`);
      if (panel) panel.classList.add("active");
    };
  });
};
window.initTabs();

// Отрисовка методических материалов и фильтр
const materialsGrid = document.getElementById("materialsGrid");
const materialsCount = document.getElementById("materialsCount");
const filterButtons = document.querySelectorAll(".filter-btn");

function pluralMaterials(n) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return `${n} материал`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return `${n} материала`;
  return `${n} материалов`;
}

let currentFilter = "all";
function renderMaterials(filter = currentFilter) {
  currentFilter = filter;
  if (!materialsGrid) return;
  const source = Array.isArray(window.MATERIALS) ? window.MATERIALS : [];
  const list = filter === "all"
    ? source
    : source.filter((item) => item.category === filter);

  if (materialsCount) {
    materialsCount.textContent = source.length
      ? `Показано: ${pluralMaterials(list.length)} (актуально на 22 декабря 2026 г.)`
      : "Загрузка методических материалов...";
  }

  materialsGrid.innerHTML = list.map((item) => `
    <article class="card material-card">
      <div>
        <span class="badge">${item.categoryLabel}</span>
        <h3>${item.title}</h3>
        <p>${item.summary}</p>
      </div>
      <div class="material-footer">
        <p class="material-meta">${item.grades} · ${item.author}</p>
        <button class="btn btn-secondary" type="button" data-open-id="${item.id}">
          Открыть материал
        </button>
      </div>
    </article>
  `).join("");
}

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    renderMaterials(btn.dataset.filter);
  });
});

// Модальное окно материала
const modalBackdrop = document.getElementById("materialModal");
const modalCategory = document.getElementById("modalCategory");
const modalTitle = document.getElementById("modalTitle");
const modalBody = document.getElementById("modalBody");
const modalClose = document.getElementById("modalClose");
const modalDoneBtn = document.getElementById("modalDoneBtn");
const printMaterialBtn = document.getElementById("printMaterialBtn");

function openMaterial(id) {
  const source = Array.isArray(window.MATERIALS) ? window.MATERIALS : [];
  const item = source.find((m) => m.id === id);
  if (!item || !modalBackdrop) return;
  modalCategory.textContent = `${item.categoryLabel} · ${item.grades}`;
  modalTitle.textContent = item.title;
  modalBody.innerHTML = `<p class="muted">${item.author}</p>${item.content}`;
  modalBackdrop.hidden = false;
  modalBackdrop.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeMaterial() {
  if (!modalBackdrop) return;
  modalBackdrop.hidden = true;
  modalBackdrop.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

if (materialsGrid) {
  materialsGrid.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-open-id]");
    if (btn) openMaterial(btn.dataset.openId);
  });
}

if (modalClose) modalClose.addEventListener("click", closeMaterial);
if (modalDoneBtn) modalDoneBtn.addEventListener("click", closeMaterial);
if (modalBackdrop) {
  modalBackdrop.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) closeMaterial();
  });
}
if (printMaterialBtn) {
  printMaterialBtn.addEventListener("click", () => window.print());
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modalBackdrop && !modalBackdrop.hidden) {
    closeMaterial();
  }
});

// Год в подвале
const yearEl = document.getElementById("currentYear");
if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}

renderMaterials();
