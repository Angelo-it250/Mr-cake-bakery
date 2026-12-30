
const SUPABASE_URL = "https://bszzivzooszfmgfjespl.supabase.co";
const SUPABASE_KEY = "sb_publishable_Jwu2uKSJJFbXhRc1ZFJiRQ_QEoh44Bk";


const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);


const DEFAULT_FOOTER_THEME = { background:"#000000", text:"#f8eee8", accent:"#e4ad85" };
async function loadFooterTheme() {
  const footer = document.getElementById("site-footer");
  if (!footer) return;
  const { data, error } = await db.from("bakery_settings")
    .select("footer_theme").eq("id",1).maybeSingle();
  if (error) { console.warn("Footer theme could not be loaded:",error.message); return; }
  const theme = data?.footer_theme || DEFAULT_FOOTER_THEME;
  const validColour = value => /^#[0-9a-f]{6}$/i.test(String(value || ""));
  footer.style.setProperty("--footer-bg", validColour(theme.background) ? theme.background : DEFAULT_FOOTER_THEME.background);
  footer.style.setProperty("--footer-text", validColour(theme.text) ? theme.text : DEFAULT_FOOTER_THEME.text);
  footer.style.setProperty("--footer-accent", validColour(theme.accent) ? theme.accent : DEFAULT_FOOTER_THEME.accent);
}

async function loadAnnouncement() {
  const bar = document.getElementById("announcementBar");
  const text = document.getElementById("announcementText");
  if (!bar || !text) return;
  const { data, error } = await db.from("bakery_settings")
    .select("announcement")
    .eq("id", 1)
    .maybeSingle();
  if (error) {
    console.warn("Announcement could not be loaded:", error.message);
    return;
  }
  const message = String(data?.announcement || "").trim();
  text.textContent = message;
  bar.hidden = !message;
}



/* Customer website language selector */
const translations = {
  rw: {
    "Customer Favorites":"Ibyakunzwe n’abakiriya","Best-selling treats, loved by our customers.":"Ibyo abakiriya bagura cyane kandi bakunda.","Best Seller":"Kigurwa cyane",
    "Menu":"Ibicuruzwa","Track Order":"Kurikirana ibyo watumije","About":"Abo turi bo","Special Offers":"Ibiciro byihariye","Customer Reviews":"Ibitekerezo by'abakiriya",
    "A LITTLE JOY IN EVERY BITE":"Ibyishimo muri buri kinyobwa n'iryo funguro","Make every moment":"Buri mwanya ube uwihariye","a little sweeter.":"urushijeho kuryoha.",
    "Beautiful cakes and delicious snacks, freshly prepared for your special moments.":"Dutegura gateaux nziza n'ibiribwa biryoshye ku bihe byihariye byawe.",
    "Search":"Shakisha","Explore our menu":"Reba ibicuruzwa byacu","MADE FRESH FOR YOU":"Byateguwe bishya ku bwawe","Our delicious menu":"Ibicuruzwa byacu biryoshye","Choose your favourite treats and add them to your order.":"Hitamo ibyo ukunda ubishyire mu byo utumiza.",
    "View Cart":"Reba ibyo wahisemo","All":"Byose","Cakes":"Gateaux","Snacks":"Ibiribwa","Soft Drinks":"Ibinyobwa",
    "YOUR ORDER, YOUR PEACE OF MIND":"Menya aho ibyo watumije bigeze","Track your order":"Kurikirana ibyo watumije","Enter the Order ID and phone number you used at checkout to see the latest update.":"Andika nimero y'itumiza na telefone wakoresheje kugira ngo urebe uko bigeze.",
    "Order ID":"Nimero y'itumiza","Phone number used at checkout":"Telefone wakoresheje utumiza","Track my order":"Kurikirana itumiza ryanjye",
    "OUR PROMISE":"Icyo twiyemeje","Good moments start":"Ibihe byiza bitangirira","with something sweet.":"ku kintu kiryoshye.","From birthday celebrations to everyday cravings, Mr Cake Bakery makes treats with care. Contact us to discuss custom cake designs and special orders.":"Kuva ku birori by'amavuko kugeza ku byo kurya bya buri munsi, Mr Cake Bakery ibategurira ibyiza. Twandikire tuganire kuri gateaux mwifuza.",
    "LIMITED-TIME TREATS":"Ibyiza by'igihe gito","Discover our current promotions and weekly specials.":"Reba promotions zacu n'ibidasanzwe bya buri cyumweru.",
    "Your order":"Ibyo watumije","Your name":"Amazina yawe","Phone number":"Nimero ya telefone","Send Order":"Ohereza itumiza",
    "Click Send Order to place your order. We will review it and contact you shortly.":"Kanda Ohereza itumiza. Turarisuzuma maze tukuvugishe vuba.",
    "SHARE YOUR EXPERIENCE":"Sangiza abandi uko wabibonye","Customer reviews":"Ibitekerezo by'abakiriya","Have you received your order? Tell us what you think.":"Wakiriye ibyo watumije? Tubwire uko wabibonye.",
    "Your rating":"Amanota utanga","Your comment":"Igitekerezo cyawe","Submit review":"Ohereza igitekerezo",
    "Company":"Sosiyete","Home":"Ahabanza","About Us":"Abo turi bo","Contact Us":"Twandikire","Shop":"Gura","Menu / Products":"Ibicuruzwa","Cart":"Ibyo wahisemo","Customer Service":"Serivisi ku bakiriya","How to Order":"Uko watumiza","Customer Support":"Ubufasha ku bakiriya",
    "Freshly baked with love. Cakes, snacks and sweet moments made special in Rwanda.":"Bitegurwa bishyizwemo urukundo. Gateaux, ibiribwa n'ibihe byiza mu Rwanda.",
    "Chat on WhatsApp":"Twandikire kuri WhatsApp","All rights reserved.":"Uburenganzira bwose burabitswe."
  },
  fr: {
    "Customer Favorites":"Les favoris des clients","Best-selling treats, loved by our customers.":"Les gourmandises les plus vendues et appréciées.","Best Seller":"Meilleure vente",
    "Menu":"Menu","Track Order":"Suivre ma commande","About":"À propos","Special Offers":"Offres spéciales","Customer Reviews":"Avis clients",
    "A LITTLE JOY IN EVERY BITE":"UN PEU DE JOIE À CHAQUE BOUCHÉE","Make every moment":"Rendez chaque instant","a little sweeter.":"un peu plus doux.",
    "Beautiful cakes and delicious snacks, freshly prepared for your special moments.":"De beaux gâteaux et de délicieux snacks, préparés pour vos moments spéciaux.",
    "Search":"Rechercher","Explore our menu":"Découvrir le menu","MADE FRESH FOR YOU":"PRÉPARÉ FRAÎCHEMENT POUR VOUS","Our delicious menu":"Notre délicieux menu","Choose your favourite treats and add them to your order.":"Choisissez vos gourmandises préférées et ajoutez-les à votre commande.",
    "View Cart":"Voir le panier","All":"Tout","Cakes":"Gâteaux","Snacks":"Snacks","Soft Drinks":"Boissons",
    "YOUR ORDER, YOUR PEACE OF MIND":"VOTRE COMMANDE EN TOUTE SÉRÉNITÉ","Track your order":"Suivre votre commande","Enter the Order ID and phone number you used at checkout to see the latest update.":"Saisissez le numéro de commande et le téléphone utilisés pour voir la mise à jour.",
    "Order ID":"Numéro de commande","Phone number used at checkout":"Téléphone utilisé lors de la commande","Track my order":"Suivre ma commande",
    "OUR PROMISE":"NOTRE ENGAGEMENT","Good moments start":"Les bons moments commencent","with something sweet.":"avec une douceur.","From birthday celebrations to everyday cravings, Mr Cake Bakery makes treats with care. Contact us to discuss custom cake designs and special orders.":"Des anniversaires aux envies du quotidien, Mr Cake Bakery prépare des douceurs avec soin. Contactez-nous pour vos gâteaux personnalisés.",
    "LIMITED-TIME TREATS":"OFFRES À DURÉE LIMITÉE","Discover our current promotions and weekly specials.":"Découvrez nos promotions et offres de la semaine.",
    "Your order":"Votre commande","Your name":"Votre nom","Phone number":"Numéro de téléphone","Send Order":"Envoyer la commande",
    "Click Send Order to place your order. We will review it and contact you shortly.":"Cliquez sur Envoyer la commande. Nous la vérifierons et vous contacterons rapidement.",
    "SHARE YOUR EXPERIENCE":"PARTAGEZ VOTRE EXPÉRIENCE","Customer reviews":"Avis clients","Have you received your order? Tell us what you think.":"Vous avez reçu votre commande ? Donnez-nous votre avis.",
    "Your rating":"Votre note","Your comment":"Votre commentaire","Submit review":"Envoyer l'avis",
    "Company":"Entreprise","Home":"Accueil","About Us":"À propos","Contact Us":"Contactez-nous","Shop":"Boutique","Menu / Products":"Menu / Produits","Cart":"Panier","Customer Service":"Service client","How to Order":"Comment commander","Customer Support":"Assistance client",
    "Freshly baked with love. Cakes, snacks and sweet moments made special in Rwanda.":"Préparé avec amour. Gâteaux, snacks et doux moments au Rwanda.",
    "Chat on WhatsApp":"Discuter sur WhatsApp","All rights reserved.":"Tous droits réservés."
  }
};
const originalTextNodes = new WeakMap();
const originalAttributes = new WeakMap();
function applyLanguage(language) {
  const dictionary = translations[language] || {};
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    if (!originalTextNodes.has(node)) originalTextNodes.set(node, node.nodeValue);
    const original = originalTextNodes.get(node);
    const trimmed = original.trim();
    if (!trimmed) continue;
    const translated = dictionary[trimmed];
    if (translated) node.nodeValue = original.replace(trimmed, translated);
    else if (language === "en") node.nodeValue = original;
  }
  document.querySelectorAll("input[placeholder],textarea[placeholder]").forEach(el => {
    if (!originalAttributes.has(el)) originalAttributes.set(el, el.getAttribute("placeholder"));
    const original = originalAttributes.get(el);
    const map = {
      "Search cakes, snacks & drinks…": {rw:"Shakisha gateaux, ibiribwa n'ibinyobwa…",fr:"Rechercher gâteaux, snacks et boissons…"},
      "Search cakes, snacks & soft drinks…": {rw:"Shakisha gateaux, ibiribwa n'ibinyobwa…",fr:"Rechercher gâteaux, snacks et boissons…"},
      "Paste your Order ID": {rw:"Andika nimero y'itumiza",fr:"Saisissez votre numéro de commande"},
      "e.g. 078…": {rw:"Urugero: 078…",fr:"Ex. 078…"},
      "Your name": {rw:"Amazina yawe",fr:"Votre nom"},
      "07…": {rw:"07…",fr:"07…"}
    };
    el.placeholder = language === "en" ? original : (map[original]?.[language] || original);
  });
  document.documentElement.lang = language;
}
const languageSelect = document.getElementById("languageSelect");
if (languageSelect) {
  const savedLanguage = localStorage.getItem("mcb_language") || "en";
  languageSelect.value = savedLanguage;
  applyLanguage(savedLanguage);
  languageSelect.addEventListener("change", () => {
    localStorage.setItem("mcb_language", languageSelect.value);
    applyLanguage(languageSelect.value);
  });
  const languageObserver = new MutationObserver(() => applyLanguage(languageSelect.value));
  languageObserver.observe(document.body, {childList:true,subtree:true});
}

const CUSTOMER_VAPID_PUBLIC_KEY = "BIcmf39HqIIAkXOaK729R0z3hR9qk4M_2t7cDkFOwEOHRLlzOfBJ64lszaElzu-OSLK-shs3tBUVN-AHXZTmTqs";

let products = [];
let cart = [];
let category = "All";
const money=n=>Number(n).toLocaleString("en-US")+" RWF";
const $=id=>document.getElementById(id);

function save(){localStorage.setItem("mcb_products",JSON.stringify(products))}

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}

function renderFilters() {
  $("filters").innerHTML = ["All", "Cakes", "Snacks", "Soft Drinks"]
    .map(c => `<button class="filter ${category === c ? "active" : ""}" data-cat="${c}">${c}</button>`)
    .join("");

  document.querySelectorAll("[data-cat]").forEach(b => {
    b.onclick = () => {
      category = b.dataset.cat;
      renderFilters();
      renderProducts();
    };
  });
}

function ensureImageZoom() {
  if ($("imageZoomOverlay")) return;
  const overlay = document.createElement("div");
  overlay.id = "imageZoomOverlay";
  overlay.className = "image-zoom-overlay";
  overlay.hidden = true;
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-label", "Product photo preview");
  overlay.innerHTML = `
    <button type="button" class="image-zoom-close" aria-label="Close photo preview">&times;</button>
    <img class="image-zoom-full" alt="Product photo enlarged">
    <p class="image-zoom-hint">Click outside the photo or press Escape to close</p>
  `;
  document.body.appendChild(overlay);
  const close = () => {
    overlay.hidden = true;
    document.body.classList.remove("image-zoom-open");
  };
  overlay.querySelector(".image-zoom-close").addEventListener("click", close);
  overlay.addEventListener("click", event => {
    if (event.target === overlay) close();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !overlay.hidden) close();
  });
}

function openImageZoom(src, alt) {
  ensureImageZoom();
  const overlay = $("imageZoomOverlay");
  const image = overlay.querySelector(".image-zoom-full");
  image.src = src;
  image.alt = alt || "Product photo enlarged";
  overlay.hidden = false;
  document.body.classList.add("image-zoom-open");
}

function renderProducts() {
  let q = $("search").value.toLowerCase();
  let list = products.filter(p =>
    (category === "All" || p.category === category) &&
    (p.name + " " + p.desc).toLowerCase().includes(q)
  );

  $("products").innerHTML = list.map(p => {
    const gallery = [p.image || "https://placehold.co/600x400/f4e7df/6b2d25?text=Mr+Cake+Bakery", ...(p.images || [])].filter(Boolean).slice(0,5);
    const priceOptions = Array.isArray(p.priceOptions) ? p.priceOptions : [];
    const initialPrice = priceOptions.length ? Number(priceOptions[0].price) : p.price;
    const initialDiscount = discountForProduct(p.id, initialPrice);
    const priceChoice = priceOptions.length
      ? '<label class="product-price-options">Choose price <select data-price-select="' + esc(p.id) + '">' +
        priceOptions.map((option, index) => '<option value="' + index + '">' + esc(option.label) + ' — ' + money(option.price) + '</option>').join("") +
        '</select></label>'
      : "";
    const thumbs = gallery.length > 1
      ? '<div class="product-gallery-thumbs" aria-label="More photos of ' + esc(p.name) + '">' +
        gallery.map((url,index) => '<button type="button" class="product-gallery-thumb ' + (index===0 ? "active" : "") + '" data-gallery-product="' + esc(p.id) + '" data-gallery-index="' + index + '" aria-label="Show photo ' + (index+1) + '"><img src="' + esc(url) + '" alt=""></button>').join("") +
        '</div>'
      : "";
    return '<article class="product">' +
      '<img class="product-main-image" data-main-image="' + esc(p.id) + '" src="' + esc(gallery[0] || "") + '" alt="' + esc(p.name) + '">' +
      thumbs +
      '<div class="product-info"><small>' + esc(p.category) + '</small><h3>' + esc(p.name) + '</h3><p>' + esc(p.desc || "Freshly prepared for you.") + '</p>' +
      priceChoice +
      '<div class="product-bottom"><span class="price product-selected-price">' +
      (initialDiscount.amount > 0 ? '<del>' + money(initialPrice) + '</del> <strong>' + money(initialDiscount.price) + '</strong>' : money(initialPrice)) +
      '</span><button class="add" data-add="' + esc(p.id) + '">+ Add</button></div></div></article>';
  }).join("") || "<p>No products found.</p>";

  document.querySelectorAll("[data-main-image]").forEach(image => {
    image.onclick = () => {
      if (image.src) openImageZoom(image.src, image.alt);
    };
    image.setAttribute("tabindex", "0");
    image.setAttribute("role", "button");
    image.setAttribute("aria-label", "Enlarge " + image.alt);
    image.onkeydown = event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        if (image.src) openImageZoom(image.src, image.alt);
      }
    };
  });
  document.querySelectorAll("[data-gallery-product]").forEach(button => {
    button.onclick = () => {
      const product = products.find(item => String(item.id) === button.dataset.galleryProduct);
      if (!product) return;
      const photos = [product.image || "https://placehold.co/600x400/f4e7df/6b2d25?text=Mr+Cake+Bakery", ...(product.images || [])].filter(Boolean).slice(0,5);
      const card = button.closest(".product");
      const mainImage = card && card.querySelector("[data-main-image]");
      if (mainImage) mainImage.src = photos[Number(button.dataset.galleryIndex)] || photos[0];
      button.parentElement.querySelectorAll(".product-gallery-thumb").forEach(item => item.classList.toggle("active", item === button));
    };
  });
  document.querySelectorAll("[data-price-select]").forEach(select => {
    select.onchange = () => {
      const product = products.find(item => String(item.id) === select.dataset.priceSelect);
      const card = select.closest(".product");
      const display = card && card.querySelector(".product-selected-price");
      const option = product?.priceOptions?.[Number(select.value)];
      if (!product || !display || !option) return;
      const discount = discountForProduct(product.id, Number(option.price));
      display.innerHTML = discount.amount > 0
        ? '<del>' + money(option.price) + '</del> <strong>' + money(discount.price) + '</strong>'
        : money(option.price);
    };
  });
  document.querySelectorAll("[data-add]").forEach(b => b.onclick = () => {
    const card = b.closest(".product");
    const select = card?.querySelector("[data-price-select]");
    add(b.dataset.add, select ? Number(select.value) : null);
  });
}

const favoritesOpenButton = $("favoritesOpen");
if (favoritesOpenButton) {
  favoritesOpenButton.addEventListener("click", () => {
    $("favoritesModal").classList.add("show");
    loadCustomerFavorites();
  });
}

async function loadCustomerFavorites() {
  const popup = $("favoritesPopupProducts");
  const count = $("favoritesNavCount");
  if (!popup) return;

  const { data, error } = await db
    .from("customer_favorites")
    .select("product_id, product_name, category, price, description, image_url, image_urls, total_sold")
    .order("total_sold", { ascending: false })
    .limit(4);

  if (error) {
    console.warn("Customer Favorites could not be loaded:", error.message);
    if (count) count.textContent = "0";
    popup.innerHTML = "<p class=\"favorites-empty\">Customer Favorites are temporarily unavailable. Please try again.</p>";
    return;
  }

  const favorites = data || [];
  if (count) count.textContent = String(favorites.length);
  if (!favorites.length) {
    popup.innerHTML = "<p class=\"favorites-empty\">Our best-selling treats will appear here as customers place orders.</p>";
    return;
  }

  popup.innerHTML = favorites.map(item => {
    const image = item.image_url || "https://placehold.co/600x400/f4e7df/6b2d25?text=Mr+Cake+Bakery";
    const product = products.find(p => String(p.id) === String(item.product_id));
    return '<article class="favorite-card">' +
      '<img src="' + esc(image) + '" alt="' + esc(item.product_name) + '">' +
      '<div class="favorite-info"><span class="favorite-tag">★ Best Seller · ' + Number(item.total_sold || 0) + ' sold</span>' +
      '<h3>' + esc(item.product_name) + '</h3><small>' + esc(item.category || "") + '</small>' +
      '<div class="favorite-bottom"><strong>' + money(item.price) + '</strong>' +
      (product ? '<button class="add" data-add="' + esc(product.id) + '">+ Add</button>' : '') +
      '</div></div></article>';
  }).join("");

  popup.querySelectorAll("[data-add]").forEach(button => {
    button.onclick = () => add(button.dataset.add);
  });
}

async function loadProducts() {
  $("products").innerHTML = "<p>Loading products...</p>";

  const { data, error } = await db
    .from("products")
    .select("*")
    .eq("available", true)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Products loading error:", error.message);
    $("products").innerHTML = "<p>Unable to load products. Please try again.</p>";
    return;
  }

  products = (data || []).map(p => ({
    id: p.id,
    name: p.name,
    category: p.category,
    price: Number(p.price),
    desc: p.description || "",
    image: p.image_url || "",
    images: Array.isArray(p.image_urls) ? p.image_urls : [],
    priceOptions: Array.isArray(p.price_options) ? p.price_options.filter(option =>
      option && typeof option.label === "string" && Number.isFinite(Number(option.price)) && Number(option.price) > 0
    ) : []
  }));

  renderProducts();
  setupHomeCakeSlider();
  loadCustomerFavorites();
}

function add(id, optionIndex = null) {
  const p = products.find(x => String(x.id) === String(id));
  if (!p) return;

  const options = Array.isArray(p.priceOptions) ? p.priceOptions : [];
  const selectedOption = options.length
    ? options[optionIndex === null ? 0 : optionIndex]
    : null;

  if (options.length && !selectedOption) return;

  const selectedPrice = selectedOption ? Number(selectedOption.price) : Number(p.price);
  const selectedLabel = selectedOption ? selectedOption.label : null;

  const line = cart.find(x =>
    String(x.id) === String(id) &&
    (x.priceOption || null) === selectedLabel
  );

  if (line) {
    line.qty++;
  } else {
    cart.push({
      ...p,
      price: selectedPrice,
      priceOption: selectedLabel,
      qty: 1
    });
  }

  renderCart();
}

function renderCart() {
  $("cartCount").textContent = cart.reduce((a,x)=>a+x.qty,0);
  const total = cart.reduce((sum,item) => sum + discountForProduct(item.id,item.price).price * item.qty,0);
  $("cartItems").innerHTML = cart.map((item, index) => {
    const discount = discountForProduct(item.id,item.price);
    const lineTotal = discount.price * item.qty;
    const priceText = discount.amount > 0
      ? '<del>' + money(item.price * item.qty) + '</del> <strong>' + money(lineTotal) + '</strong><small class="cart-discount-note">Discount applied: ' + money(discount.amount * item.qty) + '</small>'
      : money(lineTotal);
    const optionText = item.priceOption ? ' <small class="cart-option-label">' + esc(item.priceOption) + '</small>' : '';
    return '<div class="cart-row"><span>' + esc(item.name) + optionText + ' × ' + item.qty + '</span><strong>' + priceText + ' <button data-remove-index="' + index + '">Remove</button></strong></div>';
  }).join("") || "<p>Your cart is empty.</p>";
  $("cartTotal").textContent = "Total: " + money(total);
  document.querySelectorAll("[data-remove-index]").forEach(b=>{
    b.onclick=()=>{
      cart.splice(Number(b.dataset.removeIndex), 1);
      renderCart();
    };
  });
}

document.addEventListener("click", event => {
  const footerButton = event.target.closest("[data-footer-open]");
  if (!footerButton) return;
  const modalId = footerButton.dataset.footerOpen;
  if (modalId === "cartModal") $("menuModal").classList.remove("show");
  const modal = $(modalId);
  if (modal) modal.classList.add("show");
});
$("search").oninput=renderProducts;
const heroSearch = $("heroSearch");
heroSearch.addEventListener("input", () => {
  $("search").value = heroSearch.value;
  $("menuModal").classList.add("show");
  renderProducts();
});
$("heroSearchForm").addEventListener("submit", event => {
  event.preventDefault();
  $("search").value = heroSearch.value;
  $("menuModal").classList.add("show");
  renderProducts();
});
$("menuOpen").onclick=()=>$("menuModal").classList.add("show");
$("heroMenuOpen").onclick=()=>$("menuModal").classList.add("show");
$("trackOpen").onclick=()=>$("trackModal").classList.add("show");
$("aboutOpen").onclick=()=>$("aboutModal").classList.add("show");
$("offersOpen").onclick=()=>$("offersModal").classList.add("show");
$("reviewsOpen").onclick=()=>$("reviewsModal").classList.add("show");
$("cartOpen").onclick=()=>{$("menuModal").classList.remove("show");$("cartModal").classList.add("show");};
document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>$ (b.dataset.close).classList.remove("show"));

$("checkout").onclick = async () => {
  if (!cart.length) return alert("Your cart is empty.");

  const name = $("customerName").value.trim();
  const phone = $("customerPhone").value.trim();
  const extraDetails = [
    ["Occasion", $("cakeOccasion").value],
    ["Cake size", $("cakeSize").value.trim()],
    ["Cake flavour", $("cakeFlavor").value],
    ["Colour / design", $("cakeDesign").value.trim()],
    ["Words on cake", $("cakeMessage").value.trim()],
    ["Required date", $("cakeDate").value],
    ["Required time", $("cakeTime").value]
  ].filter(([, value]) => value);
  const otherNotes = $("orderNotes").value.trim();
  const notes = [
    ...extraDetails.map(([label, value]) => label + ": " + value),
    otherNotes ? "Other details: " + otherNotes : ""
  ].filter(Boolean).join("\n");

  if (!name || !phone) {
    return alert("Please enter your name and phone number.");
  }
  const checkoutButton = $("checkout");

  checkoutButton.disabled = true;
  const originalButtonText = checkoutButton.textContent;
  checkoutButton.textContent = "Saving your order...";

  try {
    const { data, error } = await db.functions.invoke("create-order", {
      body: {
        customer_name: name,
        phone: phone,
        notes: notes,
        items: cart.map(item => ({
          product_id: item.id,
          quantity: item.qty,
          price_option: item.priceOption || null
        }))
      }
    });

    if (error) throw error;
    if (!data || data.success !== true) {
      throw new Error(data?.error || "The order could not be saved.");
    }

    const total = Number(data.total_amount);

    cart = [];
    renderCart();
    $("customerName").value = "";
    $("customerPhone").value = "";
    $("orderNotes").value = "";
    ["cakeOccasion", "cakeSize", "cakeFlavor", "cakeDesign", "cakeMessage", "cakeDate", "cakeTime"].forEach(id => { $(id).value = ""; });

    alert("Your order was received successfully! Order ID: " + data.order_id + ".");
  } catch (error) {
    console.error("Order submission error:", error);
    alert("Order was not saved. " + (error.message || "Please try again."));
  } finally {
    checkoutButton.disabled = false;
    checkoutButton.textContent = originalButtonText;
  }
};

$("trackOrderForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const orderId = $("trackOrderId").value.trim();
  const phone = $("trackPhone").value.trim();
  const button = $("trackOrderButton");
  const result = $("trackOrderResult");
  const notifyButton = $("enableCustomerNotifications");
  const notifyResult = $("customerNotificationResult");
  notifyButton.hidden = true;
  notifyResult.textContent = "";
  const originalText = button.textContent;
  button.disabled = true;
  button.textContent = "Checking order...";
  result.textContent = "Looking up your order...";
  result.className = "hint";

  try {
    const { data, error } = await db.functions.invoke("track-order", {
      body: { order_id: orderId, phone: phone }
    });
    if (error) throw error;
    if (!data || data.success !== true) {
      throw new Error(data?.error || "We could not find that order.");
    }

    const steps = [
      { key: "pending", title: "Order received", detail: "We have received your order." },
      { key: "confirmed", title: "Confirmed", detail: "The bakery has confirmed your order." },
      { key: "preparing", title: "Preparing", detail: "Your cake or snacks are being prepared." },
      { key: "ready", title: "Ready", detail: "Your order is ready for pickup or delivery." },
      { key: "delivered", title: "Delivered", detail: "Your order has been handed to you." }
    ];
    const status = String(data.status || "pending").toLowerCase();
    const normalizedStatus = status;
    const placed = data.created_at
      ? new Date(data.created_at).toLocaleString()
      : "";
    result.className = "tracking-result success";
    notifyButton.hidden = false;
    notifyButton.dataset.orderId = orderId;
    notifyButton.dataset.phone = phone;

    if (status === "cancelled") {
      result.innerHTML = `
        <div class="tracking-current cancelled">Order found · Status: Cancelled</div>
        <p>This order has been cancelled. Please contact Mr Cake Bakery if you need help.</p>
        ${placed ? `<small>Placed: ${esc(placed)}</small>` : ""}
      `;
    } else {
      const currentIndex = steps.findIndex(step => step.key === status);
      const safeIndex = currentIndex < 0 ? 0 : currentIndex;
      const current = steps[safeIndex];
      result.innerHTML = `
        <div class="tracking-current">Current status: <strong>${esc(current.title)}</strong></div>
        <p>${esc(current.detail)}</p>
        <ol class="tracking-steps">
          ${steps.map((step, index) => `
            <li class="${index < safeIndex ? "complete" : index === safeIndex ? "current" : ""}">
              <span class="tracking-dot">${index < safeIndex ? "✓" : index + 1}</span>
              <span><strong>${esc(step.title)}</strong><small>${esc(step.detail)}</small></span>
            </li>
          `).join("")}
        </ol>
        ${placed ? `<small class="tracking-placed">Order placed: ${esc(placed)}</small>` : ""}
        <p class="tracking-refresh-note">To see a new update, enter your details and tap Track my order again.</p>
      `;
    }
  } catch (error) {
    console.error("Order tracking error:", error);
    result.textContent = error.message || "Unable to track this order. Please check your details and try again.";
    result.className = "tracking-result error";
    notifyButton.hidden = true;
  } finally {
    button.disabled = false;
    button.textContent = originalText;
  }
});


function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64);
  return Uint8Array.from([...raw].map(char => char.charCodeAt(0)));
}

$("enableCustomerNotifications").addEventListener("click", async () => {
  const button = $("enableCustomerNotifications");
  const message = $("customerNotificationResult");
  const orderId = button.dataset.orderId;
  const phone = button.dataset.phone;
  const originalText = button.textContent;

  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
    message.textContent = "This browser does not support push notifications. Please try Chrome or another supported browser.";
    return;
  }

  button.disabled = true;
  button.textContent = "Enabling notifications...";
  message.textContent = "";

  try {
    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
      throw new Error("Please allow notifications in your browser settings, then try again.");
    }

    const registration = await navigator.serviceWorker.ready;
    let subscription = await registration.pushManager.getSubscription();

    if (!subscription) {
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(CUSTOMER_VAPID_PUBLIC_KEY)
      });
    }

    const { data, error } = await db.functions.invoke("subscribe-customer-push", {
      body: {
        order_id: orderId,
        phone: phone,
        subscription: subscription.toJSON()
      }
    });

    if (error) throw error;
    if (!data || data.success !== true) {
      throw new Error(data?.error || "Could not save this device for notifications.");
    }

    message.textContent = "Notifications enabled on this device for this order.";
    button.textContent = "Notifications enabled";
  } catch (error) {
    console.error("Customer notification setup error:", error);
    message.textContent = error.message || "Could not enable notifications. Please try again.";
    button.textContent = originalText;
  } finally {
    button.disabled = false;
  }
});


let activeDiscounts = [];

function discountForProduct(productId, basePrice) {
  const matching = activeDiscounts.filter(offer => String(offer.product_id) === String(productId));
  let best = { price: Number(basePrice), amount: 0, offer: null };
  for (const offer of matching) {
    const value = Number(offer.discount_value || 0);
    const amount = offer.discount_type === "percent" ? Number(basePrice) * value / 100 : value;
    const price = Math.max(0, Number(basePrice) - amount);
    if (price < best.price) best = { price, amount: Number(basePrice) - price, offer };
  }
  return best;
}

async function loadSpecialOffers() {
  const container = $("specialOffers");
  if (!container) return;
  const now = new Date().toISOString();
  const {data,error} = await db.from("special_offers")
    .select("id,title,description,product_id,offer_type,discount_type,discount_value,starts_at,ends_at,products(name,price,image_url)")
    .eq("is_active",true)
    .lte("starts_at",now)
    .gt("ends_at",now)
    .order("created_at",{ascending:false});
  if (error) {
    console.error("Special offers loading error:",error.message);
    container.innerHTML = "<p>Special offers are temporarily unavailable.</p>";
    return;
  }
  activeDiscounts = (data || []).filter(offer => offer.offer_type === "discount" && offer.product_id);
  renderProducts();
  renderCart();
  if (!data || !data.length) {
    container.innerHTML = "<p>There are no active special offers right now. Please check again soon.</p>";
    return;
  }
  container.innerHTML = data.map(offer => {
    const typeLabel = offer.offer_type === "weekly_product" ? "Product of the Week" : offer.offer_type === "discount" ? "Special Discount" : "Promotion";
    const discountLabel = offer.offer_type === "discount"
      ? (offer.discount_type === "percent" ? Number(offer.discount_value) + "% OFF" : money(offer.discount_value) + " OFF")
      : "";
    const productName = offer.products?.name || "";
    const image = offer.products?.image_url || "";
    return '<article class="special-offer-card">' +
      (image ? '<img src="' + esc(image) + '" alt="' + esc(productName || offer.title) + '" onerror="this.style.display=\'none\'">' : '<div class="special-offer-placeholder">🎂</div>') +
      '<div class="special-offer-content"><span class="offer-type">' + esc(typeLabel) + '</span>' +
      (discountLabel ? '<strong class="offer-discount">' + esc(discountLabel) + '</strong>' : '') +
      '<h3>' + esc(offer.title) + '</h3>' +
      (productName ? '<p class="offer-product">' + esc(productName) + '</p>' : '') +
      (offer.description ? '<p>' + esc(offer.description) + '</p>' : '') +
      '<small>Offer ends ' + new Date(offer.ends_at).toLocaleDateString() + '</small></div></article>';
  }).join("");
}

async function loadReviewStats() {
  const container = $("reviewStats");
  if (!container) return;

  const { data, error } = await db
    .from("customer_review_stats")
    .select("average_rating, total_reviews")
    .single();

  if (error) {
    console.error("Review statistics loading error:", error.message);
    container.textContent = "Customer rating is temporarily unavailable.";
    return;
  }

  const average = Number(data?.average_rating || 0);
  const total = Number(data?.total_reviews || 0);
  const roundedStars = Math.max(0, Math.min(5, Math.round(average)));
  container.innerHTML = `
    <strong>${average.toFixed(1)} / 5</strong>
    <span class="review-stats-stars" aria-label="${average.toFixed(1)} out of 5 stars">${"★".repeat(roundedStars)}${"☆".repeat(5 - roundedStars)}</span>
    <small>Based on ${total} approved ${total === 1 ? "review" : "reviews"}</small>
  `;
}

async function loadApprovedReviews() {
  const container = $("approvedReviews");
  const { data, error } = await db
    .from("customer_reviews")
    .select("id, customer_name, rating, comment, created_at")
    .eq("approved", true)
    .order("created_at", { ascending: false })
    .limit(12);

  if (error) {
    console.error("Reviews loading error:", error.message);
    container.innerHTML = "<p>Customer reviews are temporarily unavailable.</p>";
    return;
  }

  if (!data || !data.length) {
    container.innerHTML = "<p>Be the first to share your experience with Mr Cake Bakery.</p>";
    return;
  }

  container.innerHTML = data.map(review => `
    <article class="review-card">
      <div class="review-stars" aria-label="${Number(review.rating)} out of 5 stars">${"★".repeat(Number(review.rating))}${"☆".repeat(5 - Number(review.rating))}</div>
      <p>${esc(review.comment)}</p>
      <small>${esc(review.customer_name)} · ${new Date(review.created_at).toLocaleDateString()}</small>
    </article>
  `).join("");
}

$("reviewForm").addEventListener("submit", async event => {
  event.preventDefault();
  const button = $("submitReviewButton");
  const message = $("reviewMessage");
  const originalText = button.textContent;
  const phone = $("reviewPhone").value.trim();
  const rating = Number($("reviewRating").value);
  const comment = $("reviewComment").value.trim();

  button.disabled = true;
  button.textContent = "Submitting…";
  message.textContent = "";

  try {
    const { data, error } = await db.rpc("submit_customer_review_by_phone", {
      p_phone: phone,
      p_rating: rating,
      p_comment: comment
    });
    if (error) throw error;
    if (!data) throw new Error("Your review could not be submitted. Please try again.");

    message.textContent = "Thank you! Your review has been submitted and is waiting for approval.";
    $("reviewForm").reset();
  } catch (error) {
    console.error("Review submission error:", error);
    const raw = String(error.message || "");
    if (raw.includes("No eligible delivered order")) {
      message.textContent = "We could not find an eligible delivered order for this phone number. Please check the number you used when ordering.";
    } else if (raw.includes("already reviewed")) {
      message.textContent = "A review has already been submitted for your latest eligible delivered order.";
    } else {
      message.textContent = raw || "Unable to submit your review. Please try again.";
    }
  } finally {
    button.disabled = false;
    button.textContent = originalText;
  }
});

$("year").textContent=new Date().getFullYear();
renderFilters();
loadProducts();
loadSpecialOffers();
loadApprovedReviews();
loadReviewStats();
renderCart();
loadAnnouncement();
loadFooterTheme();
setInterval(loadAnnouncement, 15000);
setInterval(loadFooterTheme, 60000);
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./service-worker.js"));
image:"wedding-cake-photo.webp"


/* Featured cake slider on the home page. Uses the cake photos managed in Admin. */
let homeCakeSlides = [];
let homeCakeSlideIndex = 0;
let homeCakeSlideTimer = null;

function showHomeCakeSlide(index) {
  const image = $("homeCakeSlideImage");
  const dots = $("homeCakeDots");
  if (!image || !homeCakeSlides.length) return;
  homeCakeSlideIndex = (index + homeCakeSlides.length) % homeCakeSlides.length;
  const slide = homeCakeSlides[homeCakeSlideIndex];
  image.style.opacity = "0.35";
  image.onload = () => { image.style.opacity = "1"; };
  image.src = slide.src;
  image.alt = slide.alt;
  if (dots) {
    dots.innerHTML = homeCakeSlides.map((item, i) =>
      '<button type="button" class="home-cake-dot ' + (i === homeCakeSlideIndex ? 'active' : '') + '" data-home-cake-dot="' + i + '" aria-label="Show cake ' + (i + 1) + '" aria-current="' + (i === homeCakeSlideIndex ? 'true' : 'false') + '"></button>'
    ).join("");
    dots.querySelectorAll("[data-home-cake-dot]").forEach(button => {
      button.addEventListener("click", () => {
        showHomeCakeSlide(Number(button.dataset.homeCakeDot));
        restartHomeCakeSlider();
      });
    });
  }
}

function restartHomeCakeSlider() {
  if (homeCakeSlideTimer) clearInterval(homeCakeSlideTimer);
  if (homeCakeSlides.length > 1) {
    homeCakeSlideTimer = setInterval(() => showHomeCakeSlide(homeCakeSlideIndex + 1), 4500);
  }
}

function setupHomeCakeSlider() {
  const slider = $("homeCakeSlider");
  if (!slider) return;
  const seen = new Set();
  homeCakeSlides = products
    .filter(product => String(product.category).toLowerCase() === "cakes")
    .flatMap(product => [product.image, ...(product.images || [])]
      .filter(Boolean)
      .map(src => ({src, alt: product.name})))
    .filter(slide => {
      if (seen.has(slide.src)) return false;
      seen.add(slide.src);
      return true;
    });

  if (!homeCakeSlides.length) return;
  const multiple = homeCakeSlides.length > 1;
  $("homeCakePrev").hidden = !multiple;
  $("homeCakeNext").hidden = !multiple;
  $("homeCakeDots").hidden = !multiple;
  $("homeCakePrev").onclick = () => { showHomeCakeSlide(homeCakeSlideIndex - 1); restartHomeCakeSlider(); };
  $("homeCakeNext").onclick = () => { showHomeCakeSlide(homeCakeSlideIndex + 1); restartHomeCakeSlider(); };
  showHomeCakeSlide(0);
  restartHomeCakeSlider();
}
