// Supabase public project settings. The publishable key is designed for browser use;
// database access is still controlled by Row Level Security policies.
const SUPABASE_URL = "https://bszzivzooszfmgfjespl.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_Jwu2uKSJJFbXhRc1ZFJiRQ_QEoh44Bk";
const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
const $ = id => document.getElementById(id);
let owner = null, products = [], currentImageUrl = "", currentGalleryUrls = [];
let knownOrderIds = null, orderPollTimer = null, adminNotifications = [];
let adminAudioContext = null;
function playAdminAlarm() {
  if (!adminAudioContext) return;
  try {
    const now = adminAudioContext.currentTime;
    [0, 0.32].forEach(offset => {
      const oscillator = adminAudioContext.createOscillator();
      const gain = adminAudioContext.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = 880;
      gain.gain.setValueAtTime(0.0001, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.22, now + offset + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.2);
      oscillator.connect(gain);
      gain.connect(adminAudioContext.destination);
      oscillator.start(now + offset);
      oscillator.stop(now + offset + 0.21);
    });
  } catch (error) { console.warn("Admin alarm unavailable:", error); }
}
const VAPID_PUBLIC_KEY = "BIcmf39HqIIAkXOaK729R0z3hR9qk4M_2t7cDkFOwEOHRLlzOfBJ64lszaElzu-OSLK-shs3tBUVN-AHXZTmTqs";

function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64);
  return Uint8Array.from([...raw].map(char => char.charCodeAt(0)));
}

async function setupAdminPushSubscription({ requestPermission = false, showMessage = true } = {}) {
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
    if (showMessage) message("globalMessage", "This browser does not support background push notifications.");
    return false;
  }
  if (!owner) {
    if (showMessage) message("globalMessage", "Please sign in as the bakery owner first.");
    return false;
  }

  try {
    let permission = Notification.permission;
    if (permission !== "granted" && requestPermission && permission !== "denied") {
      permission = await Notification.requestPermission();
    }
    if (permission !== "granted") {
      $("enableAdminAlerts").textContent = permission === "denied" ? "Enable notifications in Android settings" : "Enable alerts";
      $("enableAdminAlerts").disabled = false;
      if (showMessage) message("globalMessage", "Allow notifications in Chrome/Android settings to receive new-order alerts.");
      return false;
    }

    let registration = await navigator.serviceWorker.getRegistration("/");
    if (!registration) {
      registration = await navigator.serviceWorker.register("/service-worker.js", { scope: "/" });
    }
    await navigator.serviceWorker.ready;

    let subscription = await registration.pushManager.getSubscription();
    if (!subscription) {
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
      });
    }

    const { error: deleteError } = await db.from("admin_push_subscriptions")
      .delete().eq("endpoint", subscription.endpoint);
    if (deleteError) throw deleteError;

    const { error: saveError } = await db.from("admin_push_subscriptions").insert({
      user_id: owner.id,
      endpoint: subscription.endpoint,
      subscription: subscription.toJSON()
    });
    if (saveError) throw saveError;

    $("enableAdminAlerts").textContent = "Push notifications enabled";
    $("enableAdminAlerts").disabled = true;
    if (showMessage) message("globalMessage", "Admin background notifications are enabled on this device.");
    return true;
  } catch (error) {
    console.error("Push subscription setup failed:", error);
    $("enableAdminAlerts").textContent = "Retry enabling alerts";
    $("enableAdminAlerts").disabled = false;
    if (showMessage) message("globalMessage", "Could not enable background notifications: " + (error.message || error));
    return false;
  }
}

async function enableAdminAlerts() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (AudioContextClass) {
    adminAudioContext = adminAudioContext || new AudioContextClass();
    if (adminAudioContext.state === "suspended") await adminAudioContext.resume();
    playAdminAlarm();
  }
  await setupAdminPushSubscription({ requestPermission: true, showMessage: true });
}
function addAdminNotification(title, detail) {
  adminNotifications.unshift({title,detail,time:new Date().toLocaleTimeString()});
  adminNotifications = adminNotifications.slice(0,15);
  $("adminNotificationCount").textContent = adminNotifications.length;
  $("adminNotificationCount").hidden = false;
  $("adminNotificationList").innerHTML = adminNotifications.map(n => `<div class="notification-item"><strong>${safe(n.title)}</strong><small>${safe(n.detail)} · ${safe(n.time)}</small></div>`).join("");
  playAdminAlarm();
  if ("Notification" in window && Notification.permission === "granted") {
    const notice = new Notification(title, {body:detail, icon:"../favicon.ico", tag:"mr-cake-new-order"});
    notice.onclick = () => { window.focus(); $("ordersView").hidden = false; document.querySelectorAll(".tab").forEach(t => t.classList.toggle("active", t.dataset.view === "ordersView")); notice.close(); };
  }
}
$("adminNotificationBell").onclick = () => {
  $("adminNotificationPanel").hidden = !$("adminNotificationPanel").hidden;
  $("adminNotificationCount").hidden = true;
};

function message(id, text) { $(id).textContent = text || ""; }
function money(value) { return Number(value || 0).toLocaleString("en-US") + " RWF"; }
function safe(value) { return String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }

async function verifyOwner() {
  const { data: { user }, error } = await db.auth.getUser();
  if (error || !user) return false;
  const { data: profile, error: profileError } = await db.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profileError || profile?.role !== "owner") {
    await db.auth.signOut();
    message("loginMessage", "This account is not authorized as the bakery owner.");
    return false;
  }
  owner = user;
  $("loginView").hidden = true; $("dashboard").hidden = false; $("logout").hidden = false;
  $("adminNotificationBell").hidden = false;
  $("enableAdminAlerts").hidden = false;
  if ("Notification" in window && Notification.permission === "granted") {
    setupAdminPushSubscription({ requestPermission: false, showMessage: false });
  } else {
    $("enableAdminAlerts").textContent = "Enable alerts";
    $("enableAdminAlerts").disabled = false;
  }
  await Promise.all([loadProducts(), loadOrders(), loadReviews(), loadSettings()]);
  await loadOffers();
  if (!orderPollTimer) orderPollTimer = setInterval(loadOrders, 15000);
  return true;
}

$("loginForm").addEventListener("submit", async e => {
  e.preventDefault(); message("loginMessage", "Signing in…");
  const { error } = await db.auth.signInWithPassword({ email: $("email").value.trim(), password: $("password").value });
  if (error) { message("loginMessage", error.message); return; }
  if (!await verifyOwner()) message("loginMessage", "Unable to verify owner access.");
});
$("logout").addEventListener("click", async () => { await db.auth.signOut(); owner = null; if (orderPollTimer) { clearInterval(orderPollTimer); orderPollTimer = null; } $("dashboard").hidden = true; $("loginView").hidden = false; $("logout").hidden = true; $("adminNotificationBell").hidden = true; $("password").value = ""; });

async function loadProducts() {
  const { data, error } = await db.from("products").select("*").order("created_at", { ascending: false });
  if (error) { message("globalMessage", "Products: " + error.message); return; }
  products = data || []; $("productCount").textContent = products.length;
  $("productsList").innerHTML = products.map(p => `<div class="item"><div class="item-main">${p.image_url ? `<img class="thumb" src="${safe(p.image_url)}" alt="">` : '<div class="thumb"></div>'}<div><strong>${safe(p.name)}</strong><small>${safe(p.category)} · ${money(p.price)} · ${p.available ? "Available" : "Hidden"}</small></div></div><div class="item-actions"><button data-edit="${p.id}">Edit</button><button class="danger" data-delete="${p.id}">Delete</button></div></div>`).join("") || "<p>No products yet. Add your first product.</p>";
  document.querySelectorAll("[data-edit]").forEach(b => b.onclick = () => editProduct(b.dataset.edit));
  document.querySelectorAll("[data-delete]").forEach(b => b.onclick = () => deleteProduct(b.dataset.delete));
}
$("newProduct").onclick = () => { $("productForm").hidden = false; $("productForm").reset(); $("productId").value = ""; currentImageUrl = ""; currentGalleryUrls = []; renderProductGalleryPreview(); $("productAvailable").checked = true; };
$("cancelProduct").onclick = () => { $("productForm").hidden = true; };
function editProduct(id) {
  const p = products.find(x => x.id === id); if (!p) return;
  $("productForm").hidden = false; $("productId").value = p.id; $("productName").value = p.name;
  $("productCategory").value = p.category; $("productPrice").value = p.price;
  $("productPriceOptions").value = (Array.isArray(p.price_options) ? p.price_options : []).map(option => option.label + " - " + option.price).join("\n");
  $("productDescription").value = p.description || ""; $("productAvailable").checked = p.available;
  $("productImage").value = ""; $("productGallery").value = "";
  currentImageUrl = p.image_url || "";
  currentGalleryUrls = Array.isArray(p.image_urls) ? [...p.image_urls] : [];
  renderProductGalleryPreview();
  $("productForm").scrollIntoView({ behavior: "smooth", block: "start" });
}
function renderProductGalleryPreview() {
  const preview = $("productGalleryPreview");
  if (!preview) return;
  const allPhotos = [...(currentImageUrl ? [{url:currentImageUrl,label:"Main photo",main:true}] : []), ...currentGalleryUrls.map((url,index)=>({url,label:"Photo "+(index+2),main:false,index}))];
  preview.innerHTML = allPhotos.map(photo => '<div class="gallery-preview-item"><img src="' + safe(photo.url) + '" alt="' + safe(photo.label) + '"><small>' + safe(photo.label) + '</small>' + (photo.main ? '<button type="button" data-remove-main>Remove main</button>' : '<button type="button" data-remove-gallery="' + photo.index + '">Remove</button>') + '</div>').join("") || '<p class="gallery-empty">No saved photos yet. Add a main photo and up to four additional photos.</p>';
  preview.querySelectorAll("[data-remove-main]").forEach(button => {
    button.onclick = () => { currentImageUrl = ""; renderProductGalleryPreview(); };
  });
  preview.querySelectorAll("[data-remove-gallery]").forEach(button => {
    button.onclick = () => {
      currentGalleryUrls.splice(Number(button.dataset.removeGallery),1);
      renderProductGalleryPreview();
    };
  });
}
$("productGallery").addEventListener("change", () => {
  const selected = Array.from($("productGallery").files || []);
  const existingCount = (currentImageUrl ? 1 : 0) + currentGalleryUrls.length;
  if (existingCount + selected.length > 5) {
    message("productMessage", "A product can have a maximum of 5 photos, including the main photo.");
    $("productGallery").value = "";
  } else {
    message("productMessage", selected.length ? selected.length + " additional photo(s) selected." : "");
  }
});
$("productForm").addEventListener("submit", async e => {
  e.preventDefault(); message("productMessage", "Saving…");
  const id = $("productId").value;
  const mainFile = $("productImage").files[0];
  const extraFiles = Array.from($("productGallery").files || []);
  const uploadProductPhoto = async file => {
    const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
    const path = crypto.randomUUID() + "." + ext;
    const { error: uploadError } = await db.storage.from("bakery-images").upload(path, file, { upsert: false, contentType: file.type });
    if (uploadError) throw uploadError;
    return db.storage.from("bakery-images").getPublicUrl(path).data.publicUrl;
  };
  try {
    if (mainFile) currentImageUrl = await uploadProductPhoto(mainFile);
    const totalPhotos = (currentImageUrl ? 1 : 0) + currentGalleryUrls.length + extraFiles.length;
    if (totalPhotos > 5) {
      message("productMessage", "A product can have a maximum of 5 photos, including the main photo.");
      return;
    }
    for (const file of extraFiles) currentGalleryUrls.push(await uploadProductPhoto(file));
  } catch (uploadError) {
    message("productMessage", "Photo upload failed: " + (uploadError.message || uploadError));
    return;
  }
  const priceOptionsText = $("productPriceOptions").value.trim();
  const priceOptions = priceOptionsText ? priceOptionsText.split(/\r?\n/).map(line => { const parts = line.split("-"); const label = parts.slice(0,-1).join("-").trim(); const price = Number(parts[parts.length-1].trim()); return { label, price }; }) : [];
  if (priceOptions.some(option => !option.label || !Number.isFinite(option.price) || option.price <= 0)) { message("productMessage", "Price options must use one per line: Name - Price (for example Small - 10000)."); return; }
  const row = { name: $("productName").value.trim(), category: $("productCategory").value, price: Number($("productPrice").value), price_options: priceOptions, description: $("productDescription").value.trim(), image_url: currentImageUrl || null, image_urls: currentGalleryUrls, available: $("productAvailable").checked, updated_at: new Date().toISOString() };
  const result = id ? await db.from("products").update(row).eq("id", id) : await db.from("products").insert(row);
  if (result.error) { message("productMessage", result.error.message); return; }
  message("productMessage", "Product saved."); $("productForm").hidden = true; await loadProducts();
});
async function deleteProduct(id) {
  if (!confirm("Delete this product?")) return;
  const { error } = await db.from("products").delete().eq("id", id);
  if (error) { message("globalMessage", error.message); return; }
  await loadProducts();
}
function applyOrderSearch() {
  const input = $("orderSearch");
  const statusFilter = $("orderStatusFilter");
  if (!input || !statusFilter) return;
  const query = input.value.trim().toLowerCase();
  const selectedStatus = statusFilter.value;
  const cards = Array.from(document.querySelectorAll("#ordersList .order-card"));
  let visible = 0;
  cards.forEach(card => {
    const matchesSearch = !query || (card.dataset.search || "").includes(query);
    const matchesStatus = selectedStatus === "all" || card.dataset.statusFilter === selectedStatus;
    const matches = matchesSearch && matchesStatus;
    card.hidden = !matches;
    if (matches) visible++;
  });
  $("orderSearchCount").textContent = `${visible} of ${cards.length} orders shown`;
}
$("orderSearch").addEventListener("input", applyOrderSearch);
$("orderStatusFilter").addEventListener("change", applyOrderSearch);

async function loadOrders() {
  message("globalMessage", "");
  const { data, error } = await db.from("orders").select("*").order("created_at", { ascending: false }).limit(100);
  if (error) { message("globalMessage", "Orders: " + error.message); return; }

  const orderRows = data || [];
  const freshIds = new Set(orderRows.map(o => String(o.id)));
  if (knownOrderIds !== null) {
    orderRows.filter(o => !knownOrderIds.has(String(o.id))).forEach(o =>
      addAdminNotification("New customer order", (o.customer_name || "Customer") + " · " + money(o.total_amount))
    );
  }
  knownOrderIds = freshIds;
  const orderIds = orderRows.map(o => o.id);
  const itemsByOrder = {};

  if (orderIds.length) {
    const { data: orderItems, error: itemsError } = await db
      .from("order_items")
      .select("order_id, product_name, price_option, quantity, unit_price, subtotal")
      .in("order_id", orderIds);

    if (itemsError) {
      message("globalMessage", "Order items: " + itemsError.message);
    } else {
      (orderItems || []).forEach(item => {
        (itemsByOrder[item.order_id] ||= []).push(item);
      });
    }
  }

  $("orderCount").textContent = orderRows.length;
  $("summaryTotalOrders").textContent = orderRows.length.toLocaleString("en-US");
  $("summaryPendingOrders").textContent = orderRows.filter(o => String(o.status || "pending").toLowerCase() === "pending").length.toLocaleString("en-US");
  $("summaryDeliveredOrders").textContent = orderRows.filter(o => String(o.status || "").toLowerCase() === "delivered").length.toLocaleString("en-US");
  const paidSales = orderRows.filter(o => String(o.payment_status || "").toLowerCase() === "paid").reduce((sum, o) => sum + Number(o.total_amount || 0), 0);
  $("summaryPaidSales").textContent = money(paidSales);
  $("ordersList").innerHTML = orderRows.map(o => {
    const lines = itemsByOrder[o.id] || [];
    const linesHtml = lines.length
      ? lines.map(item => `<div class="order-line"><span>${safe(item.product_name)}${item.price_option ? ` · ${safe(item.price_option)}` : ""} × ${Number(item.quantity)}<small style="display:block">Unit price: ${money(item.unit_price)}</small></span><span>${money(item.subtotal)}</span></div>`).join("")
      : '<p class="no-order-lines">No item details found for this order.</p>';

    return `<article class="item order-card" data-status-filter="${safe(String(o.status || "pending").toLowerCase())}" data-search="${safe([o.customer_name,o.phone,o.email].filter(Boolean).join(" ").toLowerCase())}">
      <div class="order-info">
        <strong>${safe(o.customer_name)} · ${money(o.total_amount)}</strong>
        <small>${safe(o.phone)} · ${safe(o.email || "")}${o.delivery_address ? `<br>Delivery: ${safe(o.delivery_address)}` : ""}${o.notes ? `<br>Notes / custom cake details: ${safe(o.notes)}` : ""}<br>${new Date(o.created_at).toLocaleString()}</small>
        <div class="order-lines"><strong>Products ordered (${lines.length})</strong>${linesHtml}</div>
      </div>
      <div class="item-actions">
        <span class="pill">Payment: ${safe(o.payment_status || "pending")}</span>
        <button data-payment-toggle="${o.id}" data-current-payment="${safe(o.payment_status || "pending")}">${String(o.payment_status || "pending").toLowerCase() === "paid" ? "Mark as Unpaid" : "Confirm Payment"}</button>
        <select data-status="${o.id}" data-current-status="${safe(o.status || "pending")}" aria-label="Order status">
          <option value="pending" ${o.status==="pending"?"selected":""}>Pending</option>
          <option value="confirmed" ${o.status==="confirmed"?"selected":""}>Confirmed</option>
          <option value="preparing" ${o.status==="preparing"?"selected":""}>Preparing</option>
          <option value="ready" ${o.status==="ready"?"selected":""}>Ready</option>
          <option value="delivered" ${o.status==="delivered"?"selected":""}>Delivered</option>
          <option value="cancelled" ${o.status==="cancelled"?"selected":""}>Cancelled</option>
        </select>
        <button class="danger" data-delete-order="${o.id}">Delete order</button>
      </div>
    </article>`;
  }).join("") || "<p>No orders have been saved yet.</p>";

  applyOrderSearch();

  document.querySelectorAll("[data-delete-order]").forEach(button => {
    button.onclick = async () => {
      const orderId = button.dataset.deleteOrder;
      if (!confirm("Delete this order and its item details permanently? This cannot be undone.")) return;
      button.disabled = true;
      message("globalMessage", "Deleting order…");

      const { error: itemsError } = await db.from("order_items").delete().eq("order_id", orderId);
      if (itemsError) {
        button.disabled = false;
        message("globalMessage", "Could not delete order items: " + itemsError.message);
        return;
      }

      const { error: orderError } = await db.from("orders").delete().eq("id", orderId);
      if (orderError) {
        button.disabled = false;
        message("globalMessage", "Order details were cleared, but the order could not be deleted: " + orderError.message);
        return;
      }

      message("globalMessage", "Order deleted successfully.");
      await loadOrders();
    };
  });

  document.querySelectorAll("[data-payment-toggle]").forEach(button => {
    button.onclick = async () => {
      const currentPayment = String(button.dataset.currentPayment || "pending").toLowerCase();
      const newPayment = currentPayment === "paid" ? "pending" : "paid";
      const question = newPayment === "paid"
        ? "Confirm that you have received payment for this order?"
        : "Mark this order as unpaid again?";
      if (!confirm(question)) return;

      button.disabled = true;
      message("globalMessage", "Updating payment status…");
      const { error } = await db.from("orders")
        .update({ payment_status: newPayment })
        .eq("id", button.dataset.paymentToggle);

      if (error) {
        button.disabled = false;
        message("globalMessage", "Payment update failed: " + error.message);
        return;
      }

      message("globalMessage", newPayment === "paid" ? "Payment confirmed successfully." : "Payment marked as pending.");
      await loadOrders();
    };
  });

  document.querySelectorAll("[data-status]").forEach(s => {
    s.onchange = async () => {
      const previousStatus = s.dataset.currentStatus || "";
      const newStatus = s.value;
      s.disabled = true;
      message("globalMessage", "Updating order status…");

      const { error } = await db.from("orders")
        .update({ status: newStatus })
        .eq("id", s.dataset.status);

      s.disabled = false;
      if (error) {
        s.value = previousStatus;
        message("globalMessage", "Status update failed: " + error.message);
        return;
      }

      s.dataset.currentStatus = newStatus;
      message("globalMessage", "Order status updated successfully.");
    };
  });
}
$("toggleOrderFilter").onclick = () => {
  const panel = $("orderFilterPanel");
  panel.hidden = !panel.hidden;
  $("toggleOrderFilter").setAttribute("aria-expanded", String(!panel.hidden));
  $("toggleOrderFilter").textContent = panel.hidden ? "Filter Orders" : "Hide Filters";
};
$("toggleOrderOverview").onclick = () => {
  const overview = $("orderOverview");
  overview.hidden = !overview.hidden;
  $("toggleOrderOverview").setAttribute("aria-expanded", String(!overview.hidden));
  $("toggleOrderOverview").textContent = overview.hidden ? "Order Overview" : "Hide Overview";
};
$("refreshOrders").onclick = async () => {
  const button = $("refreshOrders");
  if (button.disabled) return;
  const originalText = button.textContent;
  button.disabled = true;
  button.textContent = "Refreshing…";
  try {
    await loadOrders();
    message("globalMessage", "Orders updated");
  } catch (error) {
    message("globalMessage", "Refresh failed: " + (error.message || error));
  } finally {
    button.disabled = false;
    button.textContent = originalText;
  }
};
async function loadReviews() {
  const list = $("reviewsList");
  if (!list) return;
  const { data, error } = await db.from("customer_reviews")
    .select("id, customer_name, rating, comment, approved, created_at")
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) {
    list.innerHTML = '<p>Could not load reviews: ' + safe(error.message) + '</p>';
    return;
  }
  if (!data || !data.length) {
    list.innerHTML = "<p>No customer reviews have been submitted yet.</p>";
    return;
  }
  list.innerHTML = data.map(review => `
    <article class="item review-admin-card">
      <div class="order-info">
        <strong>${safe(review.customer_name)} · <span class="review-stars">${"★".repeat(Number(review.rating))}${"☆".repeat(5 - Number(review.rating))}</span></strong>
        <p>${safe(review.comment)}</p>
        <small>${new Date(review.created_at).toLocaleString()} · ${review.approved ? "Approved — public" : "Waiting for approval"}</small>
      </div>
      <div class="item-actions">
        <button data-toggle-review="${safe(review.id)}" data-approved="${review.approved ? "true" : "false"}">${review.approved ? "Hide" : "Approve"}</button>
        <button class="danger" data-delete-review="${safe(review.id)}">Delete</button>
      </div>
    </article>
  `).join("");

  document.querySelectorAll("[data-toggle-review]").forEach(button => {
    button.onclick = async () => {
      button.disabled = true;
      const approved = button.dataset.approved !== "true";
      const { error } = await db.from("customer_reviews")
        .update({ approved }).eq("id", button.dataset.toggleReview);
      if (error) {
        message("globalMessage", "Could not update review: " + error.message);
        button.disabled = false;
        return;
      }
      message("globalMessage", approved ? "Review approved and published." : "Review hidden from the customer website.");
      await loadReviews();
    };
  });
  document.querySelectorAll("[data-delete-review]").forEach(button => {
    button.onclick = async () => {
      if (!confirm("Delete this customer review permanently?")) return;
      button.disabled = true;
      const { error } = await db.from("customer_reviews").delete().eq("id", button.dataset.deleteReview);
      if (error) {
        message("globalMessage", "Could not delete review: " + error.message);
        button.disabled = false;
        return;
      }
      message("globalMessage", "Review deleted.");
      await loadReviews();
    };
  });
}
$("refreshReviews").onclick = loadReviews;
$("refreshOffers").onclick = loadOffers;

function localDateTime(value) {
  if (!value) return "";
  const date = new Date(value);
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000).toISOString().slice(0,16);
}
function populateOfferProducts(selectedId="") {
  const select = $("offerProduct");
  if (!select) return;
  select.innerHTML = '<option value="">Choose a product</option>' + products.map(p =>
    '<option value="' + safe(p.id) + '">' + safe(p.name) + '</option>'
  ).join("");
  select.value = selectedId || "";
}
function updateOfferTypeFields() {
  const isDiscount = $("offerType").value === "discount";
  $("discountTypeField").hidden = !isDiscount;
  $("discountValueField").hidden = !isDiscount;
}
$("offerType").addEventListener("change", updateOfferTypeFields);
$("newOffer").onclick = () => {
  $("offerForm").reset();
  $("offerId").value = "";
  $("offerActive").checked = true;
  $("offerDiscountValue").value = "0";
  populateOfferProducts();
  const now = new Date();
  const later = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  $("offerStartsAt").value = localDateTime(now);
  $("offerEndsAt").value = localDateTime(later);
  updateOfferTypeFields();
  $("offerForm").hidden = false;
  $("offerForm").scrollIntoView({behavior:"smooth",block:"start"});
};
$("cancelOffer").onclick = () => { $("offerForm").hidden = true; };
async function loadOffers() {
  const list = $("offersList");
  if (!list) return;
  populateOfferProducts($("offerProduct").value);
  list.innerHTML = "<p>Loading offers…</p>";
  const {data,error} = await db.from("special_offers")
    .select("*, products(name)")
    .order("created_at",{ascending:false});
  if (error) {
    list.innerHTML = '<p>Could not load offers: ' + safe(error.message) + '</p>';
    return;
  }
  if (!data || !data.length) {
    list.innerHTML = "<p>No special offers yet. Select Add offer to create one.</p>";
    return;
  }
  const now = Date.now();
  list.innerHTML = data.map(offer => {
    const activeNow = offer.is_active && new Date(offer.starts_at).getTime() <= now && new Date(offer.ends_at).getTime() > now;
    const typeLabel = offer.offer_type === "weekly_product" ? "Product of the Week" : offer.offer_type === "discount" ? "Discount" : "Promotion";
    const discount = offer.offer_type === "discount" ? " · " + (offer.discount_type === "percent" ? Number(offer.discount_value) + "%" : money(offer.discount_value)) + " off" : "";
    return '<article class="item offer-admin-card"><div class="order-info"><strong>' + safe(offer.title) + '</strong><small>' + safe(typeLabel) + discount + ' · ' + safe(offer.products?.name || "All products") + '<br>' + new Date(offer.starts_at).toLocaleString() + ' – ' + new Date(offer.ends_at).toLocaleString() + '<br>' + (activeNow ? "Currently visible to customers" : offer.is_active ? "Scheduled or expired" : "Inactive") + '</small>' + (offer.description ? '<p>' + safe(offer.description) + '</p>' : '') + '</div><div class="item-actions"><span class="pill">' + (activeNow ? "Live" : offer.is_active ? "Scheduled / expired" : "Inactive") + '</span><button data-edit-offer="' + safe(offer.id) + '">Edit</button><button data-toggle-offer="' + safe(offer.id) + '" data-active="' + String(offer.is_active) + '">' + (offer.is_active ? "Deactivate" : "Activate") + '</button><button class="danger" data-delete-offer="' + safe(offer.id) + '">Delete</button></div></article>';
  }).join("");
  document.querySelectorAll("[data-edit-offer]").forEach(button => button.onclick = () => {
    const offer = data.find(row => row.id === button.dataset.editOffer);
    if (!offer) return;
    $("offerId").value = offer.id;
    $("offerTitle").value = offer.title || "";
    $("offerDescription").value = offer.description || "";
    $("offerType").value = offer.offer_type;
    $("offerDiscountType").value = offer.discount_type || "percent";
    $("offerDiscountValue").value = offer.discount_value || 0;
    $("offerStartsAt").value = localDateTime(offer.starts_at);
    $("offerEndsAt").value = localDateTime(offer.ends_at);
    $("offerActive").checked = offer.is_active;
    populateOfferProducts(offer.product_id);
    updateOfferTypeFields();
    $("offerForm").hidden = false;
    $("offerForm").scrollIntoView({behavior:"smooth",block:"start"});
  });
  document.querySelectorAll("[data-toggle-offer]").forEach(button => button.onclick = async () => {
    button.disabled = true;
    const {error} = await db.from("special_offers").update({is_active:button.dataset.active !== "true"}).eq("id",button.dataset.toggleOffer);
    button.disabled = false;
    if (error) { message("globalMessage","Offer update failed: " + error.message); return; }
    message("globalMessage","Offer status updated.");
    await loadOffers();
  });
  document.querySelectorAll("[data-delete-offer]").forEach(button => button.onclick = async () => {
    if (!confirm("Delete this special offer?")) return;
    button.disabled = true;
    const {error} = await db.from("special_offers").delete().eq("id",button.dataset.deleteOffer);
    if (error) { button.disabled=false; message("globalMessage","Could not delete offer: "+error.message); return; }
    message("globalMessage","Offer deleted.");
    await loadOffers();
  });
}
$("offerForm").addEventListener("submit", async event => {
  event.preventDefault();
  message("offerMessage","Saving offer…");
  const startsAt = new Date($("offerStartsAt").value);
  const endsAt = new Date($("offerEndsAt").value);
  if (!Number.isFinite(startsAt.getTime()) || !Number.isFinite(endsAt.getTime()) || endsAt <= startsAt) {
    message("offerMessage","Please choose a valid end date later than the start date.");
    return;
  }
  const type = $("offerType").value;
  if (type === "discount" && !$("offerProduct").value) {
    message("offerMessage","Please select the product that should receive this discount.");
    return;
  }
  const discountType = type === "discount" ? $("offerDiscountType").value : null;
  const discountValue = type === "discount" ? Number($("offerDiscountValue").value) : 0;
  if (type === "discount" && (!Number.isFinite(discountValue) || discountValue < 0 || (discountType === "percent" && discountValue > 100))) {
    message("offerMessage","Enter a valid discount. Percentage must be 100 or less.");
    return;
  }
  const row = {
    title:$("offerTitle").value.trim(),
    description:$("offerDescription").value.trim() || null,
    product_id:$("offerProduct").value || null,
    offer_type:type,
    discount_type:discountType,
    discount_value:discountValue,
    starts_at:startsAt.toISOString(),
    ends_at:endsAt.toISOString(),
    is_active:$("offerActive").checked
  };
  const id = $("offerId").value;
  const result = id ? await db.from("special_offers").update(row).eq("id",id) : await db.from("special_offers").insert(row);
  if (result.error) { message("offerMessage",result.error.message); return; }
  message("offerMessage","Offer saved successfully.");
  $("offerForm").hidden = true;
  await loadOffers();
});

const DEFAULT_FOOTER_THEME = { background:"#000000", text:"#f8eee8", accent:"#e4ad85" };
function readFooterThemeInputs() {
  return {
    background: $("footerThemeBackground").value,
    text: $("footerThemeText").value,
    accent: $("footerThemeAccent").value
  };
}
function previewFooterTheme(theme=readFooterThemeInputs()) {
  const preview = $("footerThemePreview");
  if (!preview) return;
  preview.style.backgroundColor = theme.background;
  preview.style.color = theme.text;
  preview.style.setProperty("--preview-accent", theme.accent);
}
function setFooterThemeInputs(theme={}) {
  $("footerThemeBackground").value = theme.background || DEFAULT_FOOTER_THEME.background;
  $("footerThemeText").value = theme.text || DEFAULT_FOOTER_THEME.text;
  $("footerThemeAccent").value = theme.accent || DEFAULT_FOOTER_THEME.accent;
  previewFooterTheme();
}
["footerThemeBackground","footerThemeText","footerThemeAccent"].forEach(id => {
  $(id).addEventListener("input", () => previewFooterTheme());
});
$("footerThemeForm").addEventListener("submit", async event => {
  event.preventDefault();
  const button = $("footerThemeForm").querySelector('button[type="submit"]');
  button.disabled = true;
  message("footerThemeMessage","Saving footer theme…");
  const { error } = await db.from("bakery_settings")
    .update({ footer_theme: readFooterThemeInputs(), updated_at:new Date().toISOString() })
    .eq("id",1);
  button.disabled = false;
  message("footerThemeMessage", error ? "Could not save footer theme: " + error.message : "Footer theme saved successfully.");
});
$("resetFooterTheme").addEventListener("click", () => setFooterThemeInputs(DEFAULT_FOOTER_THEME));

async function loadSettings() {
  const { data, error } = await db.from("bakery_settings").select("*").eq("id", 1).maybeSingle();
  if (error) { message("globalMessage", "Settings: " + error.message); return; }
  if (data) { $("bakeryName").value = data.bakery_name || "Mr Cake Bakery"; $("whatsapp").value = data.whatsapp_number || ""; $("contactEmail").value = data.contact_email || ""; $("address").value = data.address || ""; $("announcement").value = data.announcement || ""; setFooterThemeInputs(data.footer_theme || DEFAULT_FOOTER_THEME); }
}

$("announcementForm").addEventListener("submit", async e => {
  e.preventDefault();
  message("announcementMessage", "Saving message…");
  const { error } = await db.from("bakery_settings")
    .update({ announcement: $("announcement").value.trim(), updated_at: new Date().toISOString() })
    .eq("id", 1);
  message("announcementMessage", error ? "Could not save message: " + error.message : "Top Bar Message saved successfully.");
});
$("settingsForm").addEventListener("submit", async e => {
  e.preventDefault(); message("settingsMessage", "Saving…");
  const row = { id:1, bakery_name:$("bakeryName").value.trim(), whatsapp_number:$("whatsapp").value.trim(), contact_email:$("contactEmail").value.trim(), address:$("address").value.trim(), currency:"RWF", updated_at:new Date().toISOString() };
  const { error } = await db.from("bakery_settings").upsert(row, { onConflict:"id" });
  message("settingsMessage", error ? error.message : "Settings saved.");
});
document.querySelectorAll("[data-view]").forEach(b => b.onclick = () => {
  document.querySelectorAll("[data-view]").forEach(x => x.classList.toggle("active", x === b));
  ["productsView","ordersView","reviewsView","offersView","settingsView"].forEach(id => $(id).hidden = id !== b.dataset.view);
});
db.auth.onAuthStateChange((_event, session) => { if (!session && owner) { owner = null; $("dashboard").hidden = true; $("loginView").hidden = false; $("logout").hidden = true; $("adminNotificationBell").hidden = true; if (orderPollTimer) { clearInterval(orderPollTimer); orderPollTimer = null; } } });
verifyOwner();
