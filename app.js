const memories = [...(window.photoMemories || [])];
for (let index = memories.length - 1; index > 0; index--) {
  const swap = Math.floor(Math.random() * (index + 1));
  [memories[index], memories[swap]] = [memories[swap], memories[index]];
}
const usGrid = document.querySelector("#us-grid");
const count = document.querySelector("#visible-count");
const filterButtons = [...document.querySelectorAll(".filter-chip")];
const enhancementSwitch = document.querySelector("#enhance-toggle");
const gentleLifts = new Set(["pdf-002", "pdf-042"]);
let activeFilter = "all";
let lightboxItems = [];
let currentImage = 0;

function imageSource(item, enhanced = false) {
  if (enhanced && gentleLifts.has(item.id)) return `images/enhanced/${item.id}.jpg`;
  return item.src;
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function captionFor(item) {
  try {
    return localStorage.getItem(`mr-jay-photo-caption:${item.id}`) ?? item.caption;
  } catch {
    return item.caption;
  }
}

function matchesFilter(item) {
  if (activeFilter === "all") return !item.silly;
  if (activeFilter === "us") return item.section === "us" && !item.silly;
  if (activeFilter === "friends") return item.section === "friends" && !item.silly;
  if (activeFilter === "silly") return item.silly;
  return true;
}

function cardMarkup(item, index) {
  const caption = escapeHTML(captionFor(item));
  const id = escapeHTML(item.id);
  return `<figure class="photo-card" tabindex="0" role="group" data-index="${index}" aria-label="Photo ${index + 1}">
    <img src="${imageSource(item, enhancementSwitch.checked)}" alt="${caption}, from the shared photo collection" loading="${index < 6 ? "eager" : "lazy"}">
    <figcaption><textarea class="photo-caption-editor" rows="2" data-photo-id="${id}" aria-label="Edit caption for photo ${index + 1}" spellcheck="false">${caption}</textarea><span class="photo-number">${String(index + 1).padStart(2,"0")} / ${memories.length}</span></figcaption>
  </figure>`;
}

function renderGallery() {
  const visible = memories.filter(matchesFilter);
  count.textContent = visible.length;
  lightboxItems = visible;
  usGrid.innerHTML = visible.map((item, index) => cardMarkup(item, index)).join("");
}

filterButtons.forEach(button => button.addEventListener("click", () => {
  activeFilter = button.dataset.filter;
  filterButtons.forEach(filter => {
    const selected = filter === button;
    filter.classList.toggle("active", selected);
    filter.setAttribute("aria-pressed", String(selected));
  });
  renderGallery();
}));
enhancementSwitch.addEventListener("change", renderGallery);

const lightbox = document.querySelector("#lightbox");
const lightboxImage = document.querySelector("#lightbox-image");
function showPhoto(index) {
  if (!lightboxItems.length) return;
  currentImage = (index + lightboxItems.length) % lightboxItems.length;
  const item = lightboxItems[currentImage];
  lightboxImage.src = imageSource(item, enhancementSwitch.checked);
  lightboxImage.alt = captionFor(item);
  document.querySelector("#lightbox-caption").textContent = captionFor(item);
  document.querySelector("#lightbox-position").textContent = `${currentImage + 1} of ${lightboxItems.length}`;
}
function openFromCard(event) {
  if (event.target.closest(".photo-caption-editor")) return;
  const card = event.target.closest(".photo-card");
  if (!card) return;
  showPhoto(Number(card.dataset.index));
  lightbox.showModal();
}
usGrid.addEventListener("click", openFromCard);
usGrid.addEventListener("input", event => {
  const editor = event.target.closest(".photo-caption-editor");
  if (!editor) return;
  const item = memories.find(memory => memory.id === editor.dataset.photoId);
  if (!item) return;
  const status = document.querySelector("#caption-save-status");
  try {
    localStorage.setItem(`mr-jay-photo-caption:${item.id}`, editor.value);
    editor.classList.remove("save-error");
    status.textContent = "Caption saved on this device.";
  } catch {
    editor.classList.add("save-error");
    status.textContent = "Could not save this caption in this browser.";
  }
  const card = editor.closest(".photo-card");
  const image = card?.querySelector("img");
  if (image) image.alt = `${editor.value}, from the shared photo collection`;
  if (lightbox.open && lightboxItems[currentImage] === item) showPhoto(currentImage);
});
usGrid.addEventListener("keydown", event => {
  if (!event.target.closest(".photo-caption-editor") && event.target.closest(".photo-card") && (event.key === "Enter" || event.key === " ")) {
    event.preventDefault();
    openFromCard(event);
  }
});
window.addEventListener("storage", event => {
  if (!event.key?.startsWith("mr-jay-photo-caption:")) return;
  renderGallery();
  if (lightbox.open && lightboxItems[currentImage]) showPhoto(currentImage);
});
document.querySelector("#lightbox-prev").addEventListener("click", () => showPhoto(currentImage - 1));
document.querySelector("#lightbox-next").addEventListener("click", () => showPhoto(currentImage + 1));
document.querySelector("#lightbox-close").addEventListener("click", () => lightbox.close());
lightbox.addEventListener("click", event => { if (event.target === lightbox) lightbox.close(); });
document.addEventListener("keydown", event => {
  if (!lightbox.open) return;
  if (event.key === "ArrowRight") showPhoto(currentImage + 1);
  if (event.key === "ArrowLeft") showPhoto(currentImage - 1);
});

const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".main-nav");
menuToggle.addEventListener("click", () => {
  const open = menuToggle.getAttribute("aria-expanded") !== "true";
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  nav.classList.toggle("open", open);
});
nav.addEventListener("click", event => {
  if (event.target.closest("a")) {
    nav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open menu");
  }
});

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if ("IntersectionObserver" in window && !reducedMotion) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  }), { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach(item => observer.observe(item));
} else {
  document.querySelectorAll(".reveal").forEach(item => item.classList.add("visible"));
}

const birthdayNote = document.querySelector("#birthday-note");
const proposal = document.querySelector("#proposal");
const ringReveal = document.querySelector("#ring-reveal");

document.querySelectorAll(".message-editor[data-save-key]").forEach(editor => {
  const status = document.querySelector(`#${editor.getAttribute("aria-describedby")}`);
  try {
    const savedText = localStorage.getItem(editor.dataset.saveKey);
    if (savedText !== null) editor.value = savedText;
  } catch {
    if (status) status.textContent = "Editing works for this visit.";
  }
  editor.addEventListener("input", () => {
    try {
      localStorage.setItem(editor.dataset.saveKey, editor.value);
      if (status) status.textContent = "Saved on this device.";
    } catch {
      if (status) status.textContent = "Editing works for this visit.";
    }
  });
});

document.querySelectorAll("[data-reset-edit]").forEach(button => button.addEventListener("click", () => {
  const editor = document.getElementById(button.dataset.resetEdit);
  if (!editor) return;
  editor.value = editor.defaultValue;
  editor.dispatchEvent(new Event("input", {bubbles: true}));
}));

document.querySelector("#open-proposal").addEventListener("click", () => {
  birthdayNote.hidden = true;
  proposal.hidden = false;
  proposal.classList.add("visible");
  proposal.scrollIntoView({behavior: reducedMotion ? "auto" : "smooth", block: "center"});
  proposal.querySelector("h2").focus({preventScroll: true});
});

function celebrateAcceptance() {
  document.querySelectorAll("[data-accept]").forEach(button => { button.disabled = true; });
  ringReveal.showModal();
  if (reducedMotion) return;
  for (let i = 0; i < 24; i++) {
    const heart = document.createElement("span");
    heart.textContent = i % 3 === 0 ? "✦" : "♥";
    heart.className = "floating-heart";
    heart.style.setProperty("--x", `${Math.round(Math.random() * 140 - 70)}px`);
    heart.style.setProperty("--delay", `${Math.random() * .45}s`);
    proposal.appendChild(heart);
    setTimeout(() => heart.remove(), 1800);
  }
}

document.querySelectorAll("[data-accept]").forEach(button => button.addEventListener("click", celebrateAcceptance));
document.querySelector("#ring-close").addEventListener("click", () => ringReveal.close());
document.querySelector("#ring-close-cta").addEventListener("click", () => ringReveal.close());
ringReveal.addEventListener("click", event => { if (event.target === ringReveal) ringReveal.close(); });

renderGallery();
