// ============================================================
//  ANOUAR TECH AGENCY — Algerian COD Store v2
//  app.js — Full Frontend Logic (Bug Fixed + Overhauled)
// ============================================================

const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwxHZN-SQLhuPNDGE-rQ4uPVrohZYUsQC6OH6WrVFvMYqOS0dy8aLpqMewz5fHzfyXd/exec";
const META_PIXEL_ID   = "YOUR_META_PIXEL_ID";

// ── META PIXEL ───────────────────────────────────────────────
function initMetaPixel() {
  if (!META_PIXEL_ID || META_PIXEL_ID === "YOUR_META_PIXEL_ID") return;
  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
  n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
  n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
  t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
  document,'script','https://connect.facebook.net/en_US/fbevents.js');
  fbq('init', META_PIXEL_ID);
  fbq('track', 'PageView');
}
function pixelEvent(event, data = {}) {
  if (typeof fbq !== 'undefined') fbq('track', event, data);
}

// ── 58 WILAYAS ───────────────────────────────────────────────
const WILAYAS = [
  { id:1,  name:"أدرار" },        { id:2,  name:"الشلف" },
  { id:3,  name:"الأغواط" },      { id:4,  name:"أم البواقي" },
  { id:5,  name:"باتنة" },        { id:6,  name:"بجاية" },
  { id:7,  name:"بسكرة" },        { id:8,  name:"بشار" },
  { id:9,  name:"البليدة" },      { id:10, name:"البويرة" },
  { id:11, name:"تمنراست" },      { id:12, name:"تبسة" },
  { id:13, name:"تلمسان" },       { id:14, name:"تيارت" },
  { id:15, name:"تيزي وزو" },     { id:16, name:"الجزائر" },
  { id:17, name:"الجلفة" },       { id:18, name:"جيجل" },
  { id:19, name:"سطيف" },         { id:20, name:"سعيدة" },
  { id:21, name:"سكيكدة" },       { id:22, name:"سيدي بلعباس" },
  { id:23, name:"عنابة" },        { id:24, name:"قالمة" },
  { id:25, name:"قسنطينة" },      { id:26, name:"المدية" },
  { id:27, name:"مستغانم" },      { id:28, name:"المسيلة" },
  { id:29, name:"معسكر" },        { id:30, name:"ورقلة" },
  { id:31, name:"وهران" },        { id:32, name:"البيض" },
  { id:33, name:"إليزي" },        { id:34, name:"برج بوعريريج" },
  { id:35, name:"بومرداس" },      { id:36, name:"الطارف" },
  { id:37, name:"تيندوف" },       { id:38, name:"تيسمسيلت" },
  { id:39, name:"الوادي" },       { id:40, name:"خنشلة" },
  { id:41, name:"سوق أهراس" },    { id:42, name:"تيبازة" },
  { id:43, name:"ميلة" },         { id:44, name:"عين الدفلى" },
  { id:45, name:"النعامة" },      { id:46, name:"عين تيموشنت" },
  { id:47, name:"غرداية" },       { id:48, name:"غليزان" },
  { id:49, name:"تيميمون" },      { id:50, name:"برج باجي مختار" },
  { id:51, name:"أولاد جلال" },   { id:52, name:"بني عباس" },
  { id:53, name:"عين صالح" },     { id:54, name:"عين قزام" },
  { id:55, name:"توقرت" },        { id:56, name:"جانت" },
  { id:57, name:"المغير" },       { id:58, name:"المنيعة" },
];

// ── STATE ────────────────────────────────────────────────────
const state = {
  products:       [],
  currentProduct: null,
  selectedVariant: null,
  quantity:       1,
  deliveryRates:  { home: null, desk: null },
  deliveryType:   "home",
  communes:       [],
  loadingRates:   false,
};

// ── API HELPERS ──────────────────────────────────────────────
async function apiGet(params) {
  const url = new URL(APPS_SCRIPT_URL);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error("Network error " + res.status);
  return res.json();
}
async function apiPost(body) {
  const res = await fetch(APPS_SCRIPT_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error("Network error " + res.status);
  return res.json();
}

// ── PRODUCTS (index.html) ─────────────────────────────────────
async function loadProducts() {
  const grid = document.getElementById("products-grid");
  if (!grid) return;
  grid.innerHTML = `<div class="loading-wrap"><div class="loader"></div><p>جاري تحميل المنتجات…</p></div>`;
  try {
    const data = await apiGet({ action: "getProducts" });
    state.products = data.products || [];
    renderProductGrid(state.products);
  } catch {
    grid.innerHTML = `<p class="empty-msg">تعذّر تحميل المنتجات، حاول مجدداً.</p>`;
  }
}

function renderProductGrid(products) {
  const grid = document.getElementById("products-grid");
  if (!grid) return;
  if (!products.length) {
    grid.innerHTML = `<p class="empty-msg">لا توجد منتجات حالياً.</p>`;
    return;
  }
  grid.innerHTML = products.map(p => {
    const img = String(p.images || "").split(",")[0].trim();
    return `
      <article class="product-card" onclick="goToProduct('${p.id}')">
        ${p.badge ? `<span class="badge">${p.badge}</span>` : ""}
        <div class="card-img">
          <img src="${img}" alt="${p.name_ar || p.name}" loading="lazy" />
          <div class="card-img-overlay">
            <span class="overlay-cta">اطلب الآن ←</span>
          </div>
        </div>
        <div class="card-body">
          <h3>${p.name_ar || p.name}</h3>
          <p class="card-desc">${String(p.description_ar || p.description || "").slice(0,75)}…</p>
          <div class="card-footer">
            <span class="card-price">${Number(p.price).toLocaleString("ar-DZ")} دج</span>
            <button class="card-btn" tabindex="-1">اطلب</button>
          </div>
        </div>
      </article>`;
  }).join("");
}

function goToProduct(id) {
  window.location.href = `product.html?id=${id}`;
}

// ── PRODUCT PAGE ──────────────────────────────────────────────
async function loadProductPage() {
  const id = new URLSearchParams(window.location.search).get("id");
  if (!id) { window.location.href = "index.html"; return; }
  try {
    const { product } = await apiGet({ action: "getProduct", id });
    state.currentProduct = product;
    renderProduct(product);
    initWilayaDropdown();
    initQuantityControls();
    bindDeliveryTypeChange();
    bindOrderForm();
    initStickyBuyBtn();
    pixelEvent("ViewContent", {
      content_name: product.name,
      content_ids: [id],
      content_type: "product",
      value: product.price,
      currency: "DZD",
    });
  } catch (err) {
    const c = document.getElementById("product-container");
    if (c) c.innerHTML = `<p class="empty-msg">تعذّر تحميل المنتج.</p>`;
  }
}

function renderProduct(p) {
  const images   = String(p.images   || "").split(",").map(s => s.trim()).filter(Boolean);
  const variants = String(p.variants || "").split(",").map(s => s.trim()).filter(Boolean);

  // Gallery
  const gallery = document.getElementById("product-gallery");
  if (gallery) {
    gallery.innerHTML = `
      <div class="main-img-wrap">
        <img id="main-image" src="${images[0]}" alt="${p.name_ar || p.name}" />
        ${p.badge ? `<span class="img-badge">${p.badge}</span>` : ""}
      </div>
      ${images.length > 1 ? `<div class="thumbs-row">
        ${images.map((src, i) => `
          <img src="${src}" class="thumb ${i===0?'active':''}"
               onclick="switchImage('${src}',this)" alt="صورة ${i+1}" loading="lazy"/>
        `).join("")}
      </div>` : ""}`;
  }

  // Text
  const nameEl = document.getElementById("product-name");
  const priceEl = document.getElementById("product-price-display");
  const descEl  = document.getElementById("product-description");
  if (nameEl)  nameEl.textContent  = p.name_ar || p.name;
  if (priceEl) priceEl.textContent = `${Number(p.price).toLocaleString("ar-DZ")} دج`;
  if (descEl)  descEl.textContent  = p.description_ar || p.description || "";

  // Variants
  const varWrap = document.getElementById("variant-selector");
  if (varWrap) {
    if (variants.length) {
      state.selectedVariant = variants[0];
      varWrap.innerHTML = `
        <p class="field-label">الاختيار: <strong id="sel-var">${variants[0]}</strong></p>
        <div class="variant-btns">
          ${variants.map((v,i) => `
            <button type="button" class="var-btn${i===0?' active':''}" onclick="selectVariant('${v}',this)">${v}</button>
          `).join("")}
        </div>`;
    } else {
      varWrap.innerHTML = "";
    }
  }

  // Unit price display
  const unitEl = document.getElementById("unit-price-display");
  if (unitEl) unitEl.textContent = `${Number(p.price).toLocaleString("ar-DZ")} دج`;

  updateTotal();
}

function switchImage(src, el) {
  const main = document.getElementById("main-image");
  if (main) main.src = src;
  document.querySelectorAll(".thumb").forEach(t => t.classList.remove("active"));
  el.classList.add("active");
}

function selectVariant(v, el) {
  state.selectedVariant = v;
  const lbl = document.getElementById("sel-var");
  if (lbl) lbl.textContent = v;
  document.querySelectorAll(".var-btn").forEach(b => b.classList.remove("active"));
  el.classList.add("active");
}

// ── QUANTITY ──────────────────────────────────────────────────
function initQuantityControls() {
  const dec  = document.getElementById("qty-dec");
  const inc  = document.getElementById("qty-inc");
  const disp = document.getElementById("qty-display");
  if (!dec) return;
  dec.addEventListener("click", () => {
    if (state.quantity > 1) { state.quantity--; if (disp) disp.textContent = state.quantity; updateTotal(); }
  });
  inc.addEventListener("click", () => {
    state.quantity++;
    if (disp) disp.textContent = state.quantity;
    updateTotal();
  });
}

// ── WILAYA / COMMUNE ──────────────────────────────────────────
function initWilayaDropdown() {
  const sel = document.getElementById("wilaya-select");
  if (!sel) return;
  sel.innerHTML =
    `<option value="">— اختر الولاية —</option>` +
    WILAYAS.map(w =>
      `<option value="${w.id}">${String(w.id).padStart(2,"0")} — ${w.name}</option>`
    ).join("");
  sel.addEventListener("change", onWilayaChange);
}

async function onWilayaChange() {
  const wilayaId    = document.getElementById("wilaya-select").value;
  const communeSel  = document.getElementById("commune-select");

  if (!wilayaId) {
    if (communeSel) communeSel.innerHTML = `<option value="">— اختر البلدية —</option>`;
    state.deliveryRates = { home: null, desk: null };
    state.loadingRates  = false;
    updateTotal();
    return;
  }

  if (communeSel) communeSel.innerHTML = `<option>جاري التحميل…</option>`;
  state.loadingRates = true;
  setRateSpinner(true);

  try {
    const [communeData, rateData] = await Promise.all([
      apiGet({ action: "getCommunes",     wilaya_id: wilayaId }),
      apiGet({ action: "getDeliveryRates", wilaya_id: wilayaId }),
    ]);

    // Communes
    if (communeSel) {
      communeSel.innerHTML =
        `<option value="">— اختر البلدية —</option>` +
        (communeData.communes || []).map(c =>
          `<option value="${c.id || c.name}">${c.name}</option>`
        ).join("");
    }

    // Rates
    state.deliveryRates.home = rateData.home_price ?? null;
    state.deliveryRates.desk = rateData.desk_price ?? null;

    // Update delivery option labels
    const homeLabel = document.getElementById("home-price-label");
    const deskLabel = document.getElementById("desk-price-label");
    if (homeLabel) homeLabel.textContent = state.deliveryRates.home !== null
      ? `${state.deliveryRates.home} دج` : "—";
    if (deskLabel) deskLabel.textContent = state.deliveryRates.desk !== null
      ? `${state.deliveryRates.desk} دج` : "—";

  } catch (err) {
    if (communeSel) communeSel.innerHTML = `<option value="">— اختر البلدية —</option>`;
    state.deliveryRates = { home: null, desk: null };
    const rateErr = document.getElementById("rate-error");
    if (rateErr) rateErr.style.display = "block";
  } finally {
    // ✅ BUG FIX: Always reset loading state BEFORE calling updateTotal
    state.loadingRates = false;
    setRateSpinner(false);
    updateTotal();   // ← called only here, after loading = false
  }
}

function setRateSpinner(show) {
  const sp = document.getElementById("rate-spinner");
  if (sp) sp.style.display = show ? "inline-block" : "none";
  // While loading, show placeholder in total
  if (show) {
    const tot = document.getElementById("total-price");
    if (tot) tot.innerHTML = `<span class="price-loading">جاري الحساب…</span>`;
  }
}

// ── UPDATE TOTAL (BUG FIXED) ──────────────────────────────────
function updateTotal() {
  // Guard: do nothing if still fetching rates
  if (state.loadingRates) return;
  if (!state.currentProduct) return;

  const price        = Number(state.currentProduct.price) || 0;
  const qty          = state.quantity;
  const deliveryCost = state.deliveryType === "home"
    ? (Number(state.deliveryRates.home) || 0)
    : (Number(state.deliveryRates.desk) || 0);
  const total        = price * qty + deliveryCost;

  // ✅ Direct DOM updates — no conditional guards that could block rendering
  const unitEl     = document.getElementById("unit-price-display");
  const delivEl    = document.getElementById("delivery-cost-display");
  const totalEl    = document.getElementById("total-price");

  if (unitEl)  unitEl.textContent  = `${(price * qty).toLocaleString("ar-DZ")} دج`;
  if (delivEl) delivEl.textContent = deliveryCost > 0 ? `${deliveryCost} دج` : "—";
  if (totalEl) totalEl.textContent = `${total.toLocaleString("ar-DZ")} دج`;
}

// ── DELIVERY TYPE CHANGE ──────────────────────────────────────
function bindDeliveryTypeChange() {
  document.addEventListener("change", e => {
    if (e.target.name === "delivery-type") {
      state.deliveryType = e.target.value;
      updateTotal();
    }
  });
}

// ── ORDER FORM ────────────────────────────────────────────────
function bindOrderForm() {
  const form = document.getElementById("order-form");
  if (!form) return;
  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (!validateForm()) return;

    const btn = document.getElementById("submit-order-btn");
    btn.disabled = true;
    btn.innerHTML = `<span class="btn-spinner"></span> جاري الإرسال…`;

    pixelEvent("InitiateCheckout", {
      content_name: state.currentProduct.name,
      value: computeTotal(),
      currency: "DZD",
    });

    const payload = buildOrderPayload();

    try {
      const result = await apiPost({ action: "submitOrder", ...payload });
      if (result.success) {
        pixelEvent("Purchase", {
          content_name: state.currentProduct.name,
          value: payload.total_price,
          currency: "DZD",
          order_id: result.order_id,
        });
        showSuccessState(result.order_id, result.whatsapp_url);
      } else {
        throw new Error(result.error || "فشل الإرسال");
      }
    } catch (err) {
      btn.disabled = false;
      btn.innerHTML = `✅ تأكيد الطلب`;
      showFormError("حدث خطأ أثناء إرسال الطلب. حاول مجدداً.");
    }
  });
}

function validateForm() {
  const name    = document.getElementById("customer-name")?.value.trim();
  const phone   = document.getElementById("customer-phone")?.value.trim();
  const wilaya  = document.getElementById("wilaya-select")?.value;
  const commune = document.getElementById("commune-select")?.value;

  if (!name)   { showFormError("الرجاء إدخال اسمك الكامل"); return false; }
  if (!phone || !/^(0[5-7]\d{8})$/.test(phone)) {
    showFormError("رقم الهاتف غير صحيح — مثال: 0551234567"); return false;
  }
  if (!wilaya)  { showFormError("الرجاء اختيار الولاية"); return false; }
  if (!commune) { showFormError("الرجاء اختيار البلدية"); return false; }

  clearFormError();
  return true;
}

function buildOrderPayload() {
  const p            = state.currentProduct;
  const price        = Number(p.price);
  const qty          = state.quantity;
  const deliveryCost = state.deliveryType === "home"
    ? (Number(state.deliveryRates.home) || 0)
    : (Number(state.deliveryRates.desk) || 0);
  const wilayaId     = document.getElementById("wilaya-select").value;
  const wilayaName   = WILAYAS.find(w => w.id === Number(wilayaId))?.name || wilayaId;

  return {
    customer_name: document.getElementById("customer-name").value.trim(),
    phone:         document.getElementById("customer-phone").value.trim(),
    wilaya:        wilayaName,
    commune:       document.getElementById("commune-select").value,
    address:       "يكفي الولاية والبلدية",   // ← hardcoded per spec
    product_name:  p.name_ar || p.name,
    variant:       state.selectedVariant || "",
    quantity:      qty,
    unit_price:    price,
    delivery_type: state.deliveryType,
    delivery_cost: deliveryCost,
    total_price:   price * qty + deliveryCost,
    notes:         "",
  };
}

function computeTotal() {
  if (!state.currentProduct) return 0;
  const deliveryCost = state.deliveryType === "home"
    ? (Number(state.deliveryRates.home) || 0)
    : (Number(state.deliveryRates.desk) || 0);
  return Number(state.currentProduct.price) * state.quantity + deliveryCost;
}

function showFormError(msg) {
  const el = document.getElementById("form-error");
  if (el) { el.textContent = msg; el.style.display = "flex"; }
}
function clearFormError() {
  const el = document.getElementById("form-error");
  if (el) el.style.display = "none";
}

function showSuccessState(orderId, whatsappUrl) {
  const orderSec   = document.getElementById("order-section");
  const successSec = document.getElementById("success-section");
  if (orderSec)  orderSec.style.display = "none";
  if (successSec) {
    successSec.style.display = "flex";
    const oidEl = document.getElementById("success-order-id");
    const waBtn = document.getElementById("whatsapp-confirm-btn");
    if (oidEl) oidEl.textContent = orderId;
    if (waBtn) waBtn.href = whatsappUrl;
    successSec.scrollIntoView({ behavior: "smooth" });
  }
  setTimeout(() => { window.open(whatsappUrl, "_blank"); }, 1500);
}

// ── STICKY BUY BUTTON ─────────────────────────────────────────
function initStickyBuyBtn() {
  const btn = document.getElementById("sticky-buy-btn");
  if (!btn) return;
  btn.addEventListener("click", () => {
    document.getElementById("order-section")?.scrollIntoView({ behavior: "smooth" });
    pixelEvent("AddToCart", {
      content_name: state.currentProduct?.name,
      value: state.currentProduct?.price,
      currency: "DZD",
    });
  });
  const hero = document.getElementById("product-hero");
  if (!hero) return;
  new IntersectionObserver(([entry]) => {
    btn.classList.toggle("visible", !entry.isIntersecting);
  }, { threshold: 0.3 }).observe(hero);
}

// ── INIT ──────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  initMetaPixel();
  if (document.getElementById("products-grid")) loadProducts();
  if (document.getElementById("product-gallery")) loadProductPage();
});
