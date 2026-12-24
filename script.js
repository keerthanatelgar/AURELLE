const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);

// Draw a cartoon bottle: dropper, jar, tube or pump
function pal(type, color) {
  const shapes = {
    dropper: `<rect x="48" y="8" width="24" height="34" rx="12" fill="#49352E"/><rect x="42" y="40" width="36" height="20" rx="4" fill="#E8DCC8"/><rect x="22" y="58" width="76" height="112" rx="24" fill="${color}"/>`,
    jar: `<rect x="18" y="56" width="84" height="30" rx="9" fill="#E8DCC8"/><rect x="10" y="84" width="100" height="86" rx="30" fill="${color}"/>`,
    tube: `<rect x="24" y="14" width="72" height="14" rx="3" fill="#E8DCC8"/><path d="M28 28H92L86 148H34Z" fill="${color}"/><rect x="38" y="148" width="44" height="24" rx="6" fill="#49352E"/>`,
    pump: `<path d="M38 18H72V30H62V50" class="line"/><rect x="46" y="46" width="28" height="18" fill="#E8DCC8"/><rect x="24" y="62" width="72" height="110" rx="18" fill="${color}"/>`
  };
  return `<svg class="pal" viewBox="0 0 120 180" aria-hidden="true">${shapes[type]}
    <circle class="eye" cx="46" cy="112" r="5"/><circle class="eye" cx="74" cy="112" r="5"/>
    <ellipse class="cheek" cx="36" cy="126" rx="7" ry="4"/><ellipse class="cheek" cx="84" cy="126" rx="7" ry="4"/>
    <path class="line" d="M50 125Q60 137 70 125"/></svg>`;
}

// Sample products and prices
const products = [
  { name: "Cloud Cleanser", cat: "cleanse", type: "pump", color: "#FFFFFF", price: "₹699", text: "A soft daily face wash.", use: "Massage on damp skin, then rinse.", has: ["Oat", "Aloe vera"] },
  { name: "Glow Drops", cat: "treat", type: "dropper", color: "#C69A8B", price: "₹1,199", text: "A light serum for everyday use.", use: "Pat 2 to 3 drops on clean skin.", has: ["Niacinamide", "Rose water"] },
  { name: "Pillow Cream", cat: "moisturise", type: "jar", color: "#E8DCC8", price: "₹999", text: "A comforting cream moisturiser.", use: "Smooth over face and neck.", has: ["Honey", "Aloe vera"] },
  { name: "Sunny Shield", cat: "moisturise", type: "tube", color: "#FAF8F3", price: "₹799", text: "A daytime sunscreen concept.", use: "Apply generously in the morning and reapply.", has: ["UV filters", "Aloe vera"] }
];

$("#heroStage").innerHTML = pal("dropper", "#C69A8B") + pal("jar", "#FAF8F3") + pal("tube", "#FFFFFF");

function showProducts(filter) {
  $("#products").innerHTML = products.map((p, i) => ({ ...p, i }))
    .filter(p => filter === "all" || p.cat === filter)
    .map(p => `<article class="box reveal">${pal(p.type, p.color)}<h3>${p.name}</h3><p>${p.price}</p><a class="btn" href="#product-${p.i}">View details</a></article>`)
    .join("");
  watch();
}
$$("#filters button").forEach(b => b.onclick = () => {
  $$("#filters button").forEach(x => x.classList.toggle("active", x === b));
  showProducts(b.dataset.f);
});

// Ingredients
const ingredients = [
  ["Aloe vera", "jar", "#E8DCC8", "I'm known for feeling cool and soothing."],
  ["Oat", "pump", "#FAF8F3", "I'm a gentle favourite that helps skin feel calm."],
  ["Honey", "jar", "#C69A8B", "I help hold on to moisture."],
  ["Rose water", "dropper", "#C69A8B", "I bring a fresh feel and a soft scent."],
  ["Niacinamide", "tube", "#FFFFFF", "I'm vitamin B3, often used to support the skin barrier."]
];
$("#garden").innerHTML = ingredients.map((g, i) =>
  `<button class="box reveal" data-i="${i}">${pal(g[1], g[2])}<h3>${g[0]}</h3></button>`).join("");
$$("#garden button").forEach(b => b.onclick = () => {
  const g = ingredients[b.dataset.i];
  $("#speech").textContent = `${g[0]}: “${g[3]}”`;
});

// Scroll story
const steps = [
  ["Step 1", "Wake up and wash", "Cloud Cleanser starts the day fresh.", "#E8DCC8", 0],
  ["Step 2", "Drop some glow", "Glow Drops bounce in next.", "#C69A8B", 1],
  ["Step 3", "Seal it softly", "Pillow Cream tucks everything in.", "#FFFFFF", 2]
];
$("#scene").innerHTML = steps.map(s => `<div>${pal(products[s[4]].type, products[s[4]].color)}</div>`).join("");
let current = -1;
function story() {
  const box = $("#story").getBoundingClientRect();
  if (!box.height) return;
  const progress = Math.min(1, Math.max(0, (90 - box.top) / (box.height - innerHeight + 90)));
  $("#bar").style.width = progress * 100 + "%";
  const n = Math.min(2, Math.floor(progress * 3));
  if (n === current) return;
  current = n;
  $$("#scene div").forEach((d, i) => d.classList.toggle("on", i === n));
  [$("#storyStep").textContent, $("#storyTitle").textContent, $("#storyText").textContent] = steps[n];
  $("#scene").style.background = steps[n][3];
}
addEventListener("scroll", story, { passive: true });

// Pages
function route() {
  const [page, id] = (location.hash.slice(1) || "home").split("-");
  const target = $(`[data-page="${page}"]`) ? page : "home";
  $$(".page").forEach(p => p.hidden = p.dataset.page !== target);
  $$("nav a").forEach(a => a.classList.toggle("active", a.hash === "#" + target));
  if (target === "product") {
    const p = products[id] || products[0];
    $("#detail").innerHTML = `<div>${pal(p.type, p.color)}</div>
      <div class="box"><h2>${p.name}</h2><h3>${p.price}</h3><p>${p.text}</p>
      <h3>How to use</h3><p>${p.use}</p>
      <h3>Key ingredients</h3><ul>${p.has.map(x => `<li>${x}</li>`).join("")}</ul>
      <a class="btn" href="#collections">Back to collection</a></div>`;
  }
  scrollTo(0, 0);
  story();
}
addEventListener("hashchange", route);

// Pop-in reveal
const io = new IntersectionObserver(list => list.forEach(x => {
  if (x.isIntersecting) x.target.classList.add("show");
}), { threshold: .2 });
function watch() { $$(".reveal").forEach(el => io.observe(el)); }

// Tap a character to squish it
addEventListener("click", e => {
  const c = e.target.closest(".pal");
  if (!c) return;
  c.classList.add("squish");
  setTimeout(() => c.classList.remove("squish"), 600);
});

// Background bubbles
for (let i = 0; i < 14; i++) {
  const b = document.createElement("i"), size = 14 + Math.random() * 40;
  b.style.cssText = `left:${Math.random() * 100}%;width:${size}px;height:${size}px;animation-duration:${9 + Math.random() * 10}s;animation-delay:-${Math.random() * 10}s`;
  $("#bubbles").append(b);
}

// Contact form (demo only)
$("#form").addEventListener("submit", e => {
  e.preventDefault();
  $("#formMsg").textContent = "Demo form: your message was not sent. Connect a form service to receive messages.";
});

showProducts("all");
route();