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

function releaseButterflies(button) {
  if (reducedMotion || !button) return;
  const rect = button.getBoundingClientRect();
  const inRingDialog = ringReveal.open;
  const hostRect = inRingDialog ? ringReveal.getBoundingClientRect() : {left: 0, top: 0};
  const paths = [[-108,-118,-22],[-72,-188,17],[-34,-132,-12],[18,-210,20],[57,-146,-18],[105,-178,14]];
  paths.forEach(([flyX, flyY, turn], index) => {
    const butterfly = document.createElement("span");
    butterfly.className = "button-butterfly";
    butterfly.textContent = "🦋";
    butterfly.setAttribute("aria-hidden", "true");
    butterfly.style.position = inRingDialog ? "absolute" : "fixed";
    butterfly.style.left = `${rect.left - hostRect.left + rect.width / 2 + (index - 2.5) * 12}px`;
    butterfly.style.top = `${rect.top - hostRect.top + rect.height / 2}px`;
    butterfly.style.setProperty("--fly-x", `${flyX}px`);
    butterfly.style.setProperty("--fly-y", `${flyY}px`);
    butterfly.style.setProperty("--flight-turn", `${turn}deg`);
    butterfly.style.setProperty("--flight-delay", `${index * 55}ms`);
    (inRingDialog ? ringReveal : document.body).appendChild(butterfly);
    setTimeout(() => butterfly.remove(), 2000);
  });
}

document.querySelector("#open-proposal").addEventListener("click", event => {
  releaseButterflies(event.currentTarget);
  birthdayNote.hidden = true;
  proposal.hidden = false;
  proposal.classList.add("visible");
  proposal.scrollIntoView({behavior: reducedMotion ? "auto" : "smooth", block: "center"});
  proposal.querySelector("h2").focus({preventScroll: true});
});

function celebrateAcceptance(event) {
  document.querySelectorAll("[data-accept]").forEach(button => { button.disabled = true; });
  ringReveal.showModal();
  releaseButterflies(event.currentTarget);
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
