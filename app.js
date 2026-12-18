
const SUPABASE_URL = "https://bszzivzooszfmgfjespl.supabase.co";
const SUPABASE_KEY = "sb_publishable_Jwu2uKSJJFbXhRc1ZFJiRQ_QEoh44Bk";

const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

let products = [];
let cart = [];
let category = "All";
let wa = localStorage.getItem("mcb_whatsapp") || "250786634974";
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
  $("filters").innerHTML = ["All", "Cakes", "Snacks"]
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

function renderProducts() {
  let q = $("search").value.toLowerCase();

  let list = products.filter(p =>
    (category === "All" || p.category === category) &&
    (p.name + " " + p.desc).toLowerCase().includes(q)
  );

  $("products").innerHTML = list.map(p => `
    <article class="product">
      <img src="${esc(p.image || "")}" alt="${esc(p.name)}"
      onerror="this.src='https://placehold.co/600x400/f4e7df/6b2d25?text=Mr+Cake+Bakery'">
      <div class="product-info">
        <small>${esc(p.category)}</small>
        <h3>${esc(p.name)}</h3>
        <p>${esc(p.desc || "Freshly prepared for you.")}</p>
        <div class="product-bottom">
          <span class="price">${money(p.price)}</span>
          <button class="add" data-add="${esc(p.id)}">+ Add</button>
        </div>
      </div>
    </article>
  `).join("") || "<p>No products found.</p>";

  document.querySelectorAll("[data-add]").forEach(b =>
    b.onclick = () => add(b.dataset.add)
  );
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
    image: p.image_url || ""
  }));

  renderProducts();
}

function add(id) {
  let p = products.find(x => String(x.id) === String(id));
  if (!p) return;

  let line = cart.find(x => String(x.id) === String(id));
  line ? line.qty++ : cart.push({...p, qty:1});

  renderCart();
}

function renderCart() {
  $("cartCount").textContent = cart.reduce((a,x)=>a+x.qty,0);
  $("cartItems").innerHTML = cart.map(x=>`<div class="cart-row"><span>${esc(x.name)} × ${x.qty}</span><strong>${money(x.price*x.qty)} <button data-remove="${esc(x.id)}">Remove</button></strong></div>`).join("") || "<p>Your cart is empty.</p>";
  $("cartTotal").textContent = "Total: " + money(cart.reduce((a,x)=>a+x.price*x.qty,0));
  document.querySelectorAll("[data-remove]").forEach(b=>{
    b.onclick=()=>{
      cart=cart.filter(x=>String(x.id)!==String(b.dataset.remove));
      renderCart();
    };
  });
}

$("search").oninput=renderProducts;
$("cartOpen").onclick=()=>$("cartModal").classList.add("show");
$("adminOpen").onclick=()=>$("adminModal").classList.add("show");
document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>$ (b.dataset.close).classList.remove("show"));

$("checkout").onclick = async () => {
  if (!cart.length) return alert("Your cart is empty.");
  if (!wa) return alert("Please ask the bakery admin to add the WhatsApp number in Admin → Settings.");

  const name = $("customerName").value.trim();
  const phone = $("customerPhone").value.trim();
  const notes = $("orderNotes").value.trim();

  if (!name || !phone) {
    return alert("Please enter your name and phone number.");
  }

  const checkoutButton = $("checkout");
  const whatsappWindow = window.open("about:blank", "_blank");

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
          quantity: item.qty
        }))
      }
    });

    if (error) throw error;
    if (!data || data.success !== true) {
      throw new Error(data?.error || "The order could not be saved.");
    }

    const total = Number(data.total_amount);
    const lines = cart.map(x => `${x.name} x${x.qty} - ${money(x.price*x.qty)}`).join("\n");
    const msg = `Hello Mr Cake Bakery! I would like to order:\n${lines}\nTotal: ${money(total)}\nName: ${name}\nMy phone: ${phone}\nOrder ID: ${data.order_id}\nDetails: ${notes}`;
    const whatsappUrl = "https://wa.me/" + wa + "?text=" + encodeURIComponent(msg);

    cart = [];
    renderCart();
    $("customerName").value = "";
    $("customerPhone").value = "";
    $("orderNotes").value = "";

    if (whatsappWindow && !whatsappWindow.closed) {
      whatsappWindow.location.href = whatsappUrl;
    } else {
      alert("Your order was saved successfully. Order ID: " + data.order_id + ". WhatsApp could not open automatically; please contact the bakery.");
    }
  } catch (error) {
    console.error("Order submission error:", error);
    if (whatsappWindow && !whatsappWindow.closed) whatsappWindow.close();
    alert("Order was not saved. " + (error.message || "Please try again."));
  } finally {
    checkoutButton.disabled = false;
    checkoutButton.textContent = originalButtonText;
  }
};

$("loginBtn").onclick=()=>{if($("adminPin").value!=="1234")return alert("Incorrect PIN.");$("adminLogin").hidden=true;$("adminPanel").hidden=false;renderAdmin()};
function renderAdmin(){$("adminProducts").innerHTML=products.map(p=>`<div class="admin-product"><span>${esc(p.name)} · ${money(p.price)}</span><span><button class="edit" data-edit="${p.id}">Edit</button><button data-del="${p.id}">Delete</button></span></div>`).join("");document.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>{let p=products.find(x=>x.id===Number(b.dataset.edit));$("productId").value=p.id;$("pName").value=p.name;$("pCategory").value=p.category;$("pPrice").value=p.price;$("pImage").value=p.image;$("pDesc").value=p.desc});document.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{if(confirm("Delete this product?")){products=products.filter(p=>p.id!==Number(b.dataset.del));save();renderAdmin();renderProducts()}})}
$("productForm").onsubmit=e=>{e.preventDefault();let id=$("productId").value;let p={id:id?Number(id):Date.now(),name:$("pName").value,category:$("pCategory").value,price:Number($("pPrice").value),image:$("pImage").value,desc:$("pDesc").value};products=id?products.map(x=>x.id===Number(id)?p:x):[...products,p];save();e.target.reset();$("productId").value="";renderAdmin();renderProducts();alert("Product saved.")};
document.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{document.querySelectorAll("[data-tab]").forEach(x=>x.classList.toggle("active",x===b));$("manageTab").hidden=b.dataset.tab!=="manage";$("settingsTab").hidden=b.dataset.tab!=="settings"});
$("saveSettings").onclick=()=>{wa=$("waNumber").value.replace(/\D/g,"");localStorage.setItem("mcb_whatsapp",wa);alert("Settings saved.")};
$("logoutBtn").onclick=()=>{$("adminPanel").hidden=true;$("adminLogin").hidden=false;$("adminPin").value=""};
$("resetMenu").onclick=()=>{if(confirm("Restore the original sample products?")){products=sample;save();renderAdmin();renderProducts()}};

$("trackOrderForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const orderId = $("trackOrderId").value.trim();
  const phone = $("trackPhone").value.trim();
  const button = $("trackOrderButton");
  const result = $("trackOrderResult");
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
    const placed = data.created_at
      ? new Date(data.created_at).toLocaleString()
      : "";
    result.className = "tracking-result success";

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
  } finally {
    button.disabled = false;
    button.textContent = originalText;
  }
});

$("year").textContent=new Date().getFullYear();
renderFilters();
loadProducts();
renderCart();
$("waNumber").value=wa;
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./service-worker.js"));
image:"wedding-cake-photo.webp"
