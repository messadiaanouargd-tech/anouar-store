// ============================================================
//  ANOUAR TECH AGENCY — Algerian COD Store
//  app.js — All Frontend Logic
// ============================================================

// ─── CONFIG ─────────────────────────────────────────────────
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwxHZN-SQLhuPNDGE-rQ4uPVrohZYUsQC6OH6WrVFvMYqOS0dy8aLpqMewz5fHzfyXd/exec"; // Replace after deployment
const WHATSAPP_NUMBER = "213XXXXXXXXX"; // Fallback if backend fails

// ─── META PIXEL ─────────────────────────────────────────────
const META_PIXEL_ID = "YOUR_META_PIXEL_ID"; // Replace with your Pixel ID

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

// ─── ALL 58 ALGERIAN WILAYAS (Yalidine Format) ──────────────
const WILAYAS = [
  { id: 1,  name: "أدرار" },           { id: 2,  name: "الشلف" },
  { id: 3,  name: "الأغواط" },         { id: 4,  name: "أم البواقي" },
  { id: 5,  name: "باتنة" },           { id: 6,  name: "بجاية" },
  { id: 7,  name: "بسكرة" },           { id: 8,  name: "بشار" },
  { id: 9,  name: "البليدة" },         { id: 10, name: "البويرة" },
  { id: 11, name: "تمنراست" },         { id: 12, name: "تبسة" },
  { id: 13, name: "تلمسان" },          { id: 14, name: "تيارت" },
  { id: 15, name: "تيزي وزو" },        { id: 16, name: "الجزائر" },
  { id: 17, name: "الجلفة" },          { id: 18, name: "جيجل" },
  { id: 19, name: "سطيف" },            { id: 20, name: "سعيدة" },
  { id: 21, name: "سكيكدة" },          { id: 22, name: "سيدي بلعباس" },
  { id: 23, name: "عنابة" },           { id: 24, name: "قالمة" },
  { id: 25, name: "قسنطينة" },         { id: 26, name: "المدية" },
  { id: 27, name: "مستغانم" },         { id: 28, name: "المسيلة" },
  { id: 29, name: "معسكر" },           { id: 30, name: "ورقلة" },
  { id: 31, name: "وهران" },           { id: 32, name: "البيض" },
  { id: 33, name: "إليزي" },           { id: 34, name: "برج بوعريريج" },
  { id: 35, name: "بومرداس" },         { id: 36, name: "الطارف" },
  { id: 37, name: "تيندوف" },          { id: 38, name: "تيسمسيلت" },
  { id: 39, name: "الوادي" },          { id: 40, name: "خنشلة" },
  { id: 41, name: "سوق أهراس" },       { id: 42, name: "تيبازة" },
  { id: 43, name: "ميلة" },            { id: 44, name: "عين الدفلى" },
  { id: 45, name: "النعامة" },         { id: 46, name: "عين تيموشنت" },
  { id: 47, name: "غرداية" },          { id: 48, name: "غليزان" },
  { id: 49, name: "تيميمون" },         { id: 50, name: "برج باجي مختار" },
  { id: 51, name: "أولاد جلال" },      { id: 52, name: "بني عباس" },
  { id: 53, name: "عين صالح" },        { id: 54, name: "عين قزام" },
  { id: 55, name: "توقرت" },           { id: 56, name: "جانت" },
  { id: 57, name: "المغير" },          { id: 58, name: "المنيعة" },
];

// ─── STATE ───────────────────────────────────────────────────
let state = {
  products: [],
  currentProduct: null,
  selectedVariant: null,
  quantity: 1,
  deliveryRates: { home: null, desk: null },
  deliveryType: "home",
  communes: [],
  loadingRates: false,
};

// ─── API HELPERS ─────────────────────────────────────────────
async function apiGet(params) {
  const url = new URL(APPS_SCRIPT_URL);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error("Network error: " + res.status);
  return res.json();
}

async function apiPost(body) {
  const res = await fetch(APPS_SCRIPT_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error("Network error: " + res.status);
  return res.json();
}

// ─── PRODUCTS ────────────────────────────────────────────────
async function loadProducts() {
  const grid = document.getElementById("products-grid");
  if (!grid) return;

  grid.innerHTML = `<div class="loading-spinner-wrap"><div class="spinner"></div><p>جاري تحميل المنتجات...</p></div>`;

  try {
    const data = await apiGet({ action: "getProducts" });
    state.products = data.products || [];
    renderProductGrid(state.products);
  } catch (err) {
    grid.innerHTML = `<p class="error-msg">تعذر تحميل المنتجات. حاول مجدداً.</p>`;
    console.error(err);
  }
}

function renderProductGrid(products) {
  const grid = document.getElementById("products-grid");
  if (!grid) return;

  if (!products.length) {
    grid.innerHTML = `<p class="no-products">لا توجد منتجات حالياً.</p>`;
    return;
  }

  grid.innerHTML = products.map(p => {
    const images = String(p.images || "").split(",");
    const img = images[0].trim();
    return `
      <article class="product-card" onclick="goToProduct('${p.id}')">
        ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ""}
        <div class="product-img-wrap">
          <img src="${img}" alt="${p.name_ar}" loading="lazy" />
        </div>
        <div class="product-info">
          <h3>${p.name_ar || p.name}</h3>
          <p class="product-desc">${(p.description_ar || p.description || "").substring(0, 80)}...</p>
          <div class="product-footer">
            <span class="product-price">${Number(p.price).toLocaleString("ar-DZ")} دج</span>
            <button class="btn-view">اطلب الآن ←</button>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

function goToProduct(id) {
  window.location.href = `product.html?id=${id}`;
}

// ─── PRODUCT PAGE ─────────────────────────────────────────────
async function loadProductPage() {
  const params = new URLSearchParams(window.location.search);
  const productId = params.get("id");
  if (!productId) { window.location.href = "index.html"; return; }

  try {
    const data = await apiGet({ action: "getProduct", id: productId });
    state.currentProduct = data.product;
    renderProduct(data.product);
    initWilayaDropdown();
    initQuantityControls();
    bindOrderForm();
    initStickyBuyButton();
    pixelEvent("ViewContent", {
      content_name: data.product.name,
      content_ids: [productId],
      content_type: "product",
      value: data.product.price,
      currency: "DZD",
    });
  } catch (err) {
    console.error(err);
    document.getElementById("product-container").innerHTML =
      `<p class="error-msg">تعذر تحميل المنتج.</p>`;
  }
}

function renderProduct(p) {
  const images   = String(p.images || "").split(",").map(s => s.trim()).filter(Boolean);
  const variants = String(p.variants || "").split(",").map(s => s.trim()).filter(Boolean);

  // Gallery
  const gallery = document.getElementById("product-gallery");
  if (gallery) {
    gallery.innerHTML = `
      <div class="main-image-wrap">
        <img id="main-image" src="${images[0]}" alt="${p.name_ar}" />
      </div>
      ${images.length > 1 ? `
        <div class="thumbs">
          ${images.map((img, i) => `
            <img src="${img}" class="thumb ${i === 0 ? 'active' : ''}"
                 onclick="switchImage('${img}', this)" alt="صورة ${i+1}" />
          `).join("")}
        </div>` : ""}
    `;
  }

  // Info
  document.getElementById("product-name").textContent   = p.name_ar || p.name;
  document.getElementById("product-price-display").textContent = `${Number(p.price).toLocaleString("ar-DZ")} دج`;
  document.getElementById("product-description").textContent   = p.description_ar || p.description;

  // Variants
  const variantWrap = document.getElementById("variant-selector");
  if (variantWrap && variants.length) {
    state.selectedVariant = variants[0];
    variantWrap.innerHTML = `
      <p class="form-label">الاختيار: <strong id="selected-variant-label">${variants[0]}</strong></p>
      <div class="variant-btns">
        ${variants.map((v, i) => `
          <button class="variant-btn ${i === 0 ? 'active' : ''}" onclick="selectVariant('${v}', this)">${v}</button>
        `).join("")}
      </div>
    `;
  }

  updateTotal();
}

function switchImage(src, el) {
  document.getElementById("main-image").src = src;
  document.querySelectorAll(".thumb").forEach(t => t.classList.remove("active"));
  el.classList.add("active");
}

function selectVariant(variant, el) {
  state.selectedVariant = variant;
  document.getElementById("selected-variant-label").textContent = variant;
  document.querySelectorAll(".variant-btn").forEach(b => b.classList.remove("active"));
  el.classList.add("active");
}

// ─── QUANTITY ─────────────────────────────────────────────────
function initQuantityControls() {
  const dec = document.getElementById("qty-dec");
  const inc = document.getElementById("qty-inc");
  const disp = document.getElementById("qty-display");
  if (!dec || !inc) return;

  dec.addEventListener("click", () => {
    if (state.quantity > 1) { state.quantity--; disp.textContent = state.quantity; updateTotal(); }
  });
  inc.addEventListener("click", () => {
    state.quantity++;
    disp.textContent = state.quantity;
    updateTotal();
  });
}

// ─── WILAYA & COMMUNE DROPDOWNS ───────────────────────────────
function initWilayaDropdown() {
  const select = document.getElementById("wilaya-select");
  if (!select) return;

  select.innerHTML = `<option value="">-- اختر الولاية --</option>` +
    WILAYAS.map(w => `<option value="${w.id}">${String(w.id).padStart(2,"0")} - ${w.name}</option>`).join("");

  select.addEventListener("change", onWilayaChange);
}

async function onWilayaChange() {
  const wilayaId = document.getElementById("wilaya-select").value;
  const communeSelect = document.getElementById("commune-select");

  if (!wilayaId) {
    communeSelect.innerHTML = `<option value="">-- اختر البلدية --</option>`;
    state.deliveryRates = { home: null, desk: null };
    updateTotal();
    return;
  }

  // Show loading
  communeSelect.innerHTML = `<option>جاري التحميل...</option>`;
  setRateLoading(true);

  try {
    // Fetch communes and delivery rates in parallel
    const [communeData, rateData] = await Promise.all([
      apiGet({ action: "getCommunes", wilaya_id: wilayaId }),
      apiGet({ action: "getDeliveryRates", wilaya_id: wilayaId }),
    ]);

    // Communes
    const communes = communeData.communes || [];
    state.communes = communes;
    communeSelect.innerHTML = `<option value="">-- اختر البلدية --</option>` +
      communes.map(c => `<option value="${c.id || c.name}">${c.name}</option>`).join("");

    // Rates
    state.deliveryRates = {
      home: rateData.home_price,
      desk: rateData.desk_price,
    };

    updateDeliveryOptions();
    updateTotal();
  } catch (err) {
    communeSelect.innerHTML = `<option value="">-- اختر البلدية --</option>`;
    console.error("Delivery rates error:", err);
    showRateError();
  } finally {
    setRateLoading(false);
  }
}

function setRateLoading(loading) {
  state.loadingRates = loading;
  const spinner = document.getElementById("rate-spinner");
  if (spinner) spinner.style.display = loading ? "inline-block" : "none";
  const totalEl = document.getElementById("total-price");
  if (totalEl && loading) totalEl.innerHTML = `<span class="pulse">جاري الحساب...</span>`;
}

function updateDeliveryOptions() {
  const homeOpt = document.getElementById("delivery-home");
  const deskOpt = document.getElementById("delivery-desk");
  const homePrice = document.getElementById("home-price-label");
  const deskPrice = document.getElementById("desk-price-label");

  if (homeOpt && state.deliveryRates.home !== null) {
    homePrice.textContent = `(${state.deliveryRates.home} دج)`;
  }
  if (deskOpt && state.deliveryRates.desk !== null) {
    deskPrice.textContent = `(${state.deliveryRates.desk} دج)`;
  }
}

function updateTotal() {
  if (!state.currentProduct) return;
  const price = Number(state.currentProduct.price) || 0;
  const qty = state.quantity;
  const deliveryCost = state.deliveryType === "home"
    ? (state.deliveryRates.home || 0)
    : (state.deliveryRates.desk || 0);
  const total = price * qty + Number(deliveryCost);

  const totalEl = document.getElementById("total-price");
  const deliveryEl = document.getElementById("delivery-cost-display");
  if (totalEl && !state.loadingRates) {
    totalEl.textContent = `${total.toLocaleString("ar-DZ")} دج`;
  }
  if (deliveryEl) {
    deliveryEl.textContent = deliveryCost ? `${deliveryCost} دج` : "--";
  }
}

// ─── DELIVERY TYPE TOGGLE ─────────────────────────────────────
document.addEventListener("change", (e) => {
  if (e.target.name === "delivery-type") {
    state.deliveryType = e.target.value;
    updateTotal();
  }
});

// ─── ORDER FORM ───────────────────────────────────────────────
function bindOrderForm() {
  const form = document.getElementById("order-form");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const submitBtn = document.getElementById("submit-order-btn");
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span class="spinner-sm"></span> جاري الإرسال...`;

    // Pixel event
    pixelEvent("InitiateCheckout", {
      content_name: state.currentProduct.name,
      value: getTotal(),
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
      submitBtn.disabled = false;
      submitBtn.innerHTML = `✅ تأكيد الطلب`;
      showFormError("حدث خطأ أثناء إرسال الطلب. حاول مجدداً.");
      console.error(err);
    }
  });
}

function validateForm() {
  const name    = document.getElementById("customer-name")?.value.trim();
  const phone   = document.getElementById("customer-phone")?.value.trim();
  const wilaya  = document.getElementById("wilaya-select")?.value;
  const commune = document.getElementById("commune-select")?.value;
  const address = document.getElementById("customer-address")?.value.trim();

  if (!name)    { showFormError("الرجاء إدخال اسمك الكامل"); return false; }
  if (!phone || !/^(0[5-7]\d{8})$/.test(phone)) {
    showFormError("رقم الهاتف غير صحيح (مثال: 0551234567)"); return false;
  }
  if (!wilaya)  { showFormError("الرجاء اختيار الولاية"); return false; }
  if (!commune) { showFormError("الرجاء اختيار البلدية"); return false; }
  if (!address) { showFormError("الرجاء إدخال عنوانك"); return false; }

  clearFormError();
  return true;
}

function buildOrderPayload() {
  const p = state.currentProduct;
  const price = Number(p.price);
  const qty = state.quantity;
  const deliveryCost = state.deliveryType === "home"
    ? (state.deliveryRates.home || 0)
    : (state.deliveryRates.desk || 0);
  const wilayaId = document.getElementById("wilaya-select").value;
  const wilayaName = WILAYAS.find(w => w.id === Number(wilayaId))?.name || wilayaId;

  return {
    customer_name: document.getElementById("customer-name").value.trim(),
    phone:         document.getElementById("customer-phone").value.trim(),
    wilaya:        wilayaName,
    commune:       document.getElementById("commune-select").value,
    address:       document.getElementById("customer-address").value.trim(),
    product_name:  p.name_ar || p.name,
    variant:       state.selectedVariant || "",
    quantity:      qty,
    unit_price:    price,
    delivery_type: state.deliveryType,
    delivery_cost: deliveryCost,
    total_price:   price * qty + Number(deliveryCost),
    notes:         document.getElementById("order-notes")?.value.trim() || "",
  };
}

function getTotal() {
  if (!state.currentProduct) return 0;
  const price = Number(state.currentProduct.price);
  const deliveryCost = state.deliveryType === "home"
    ? (state.deliveryRates.home || 0)
    : (state.deliveryRates.desk || 0);
  return price * state.quantity + Number(deliveryCost);
}

function showRateError() {
  const el = document.getElementById("rate-error");
  if (el) el.style.display = "block";
}

function showFormError(msg) {
  const el = document.getElementById("form-error");
  if (el) { el.textContent = msg; el.style.display = "block"; }
}

function clearFormError() {
  const el = document.getElementById("form-error");
  if (el) el.style.display = "none";
}

function showSuccessState(orderId, whatsappUrl) {
  const formSection = document.getElementById("order-section");
  const successSection = document.getElementById("success-section");

  if (formSection) formSection.style.display = "none";
  if (successSection) {
    successSection.style.display = "block";
    document.getElementById("success-order-id").textContent = orderId;
    document.getElementById("whatsapp-confirm-btn").href = whatsappUrl;
    successSection.scrollIntoView({ behavior: "smooth" });
  }

  // Auto-open WhatsApp after 1.5s
  setTimeout(() => { window.open(whatsappUrl, "_blank"); }, 1500);
}

// ─── STICKY BUY BUTTON ────────────────────────────────────────
function initStickyBuyButton() {
  const btn = document.getElementById("sticky-buy-btn");
  if (!btn) return;

  btn.addEventListener("click", () => {
    document.getElementById("order-section").scrollIntoView({ behavior: "smooth" });
    pixelEvent("AddToCart", {
      content_name: state.currentProduct?.name,
      value: state.currentProduct?.price,
      currency: "DZD",
    });
  });

  // Show/hide based on scroll
  const hero = document.getElementById("product-hero");
  if (!hero) return;
  const observer = new IntersectionObserver(
    ([entry]) => { btn.classList.toggle("visible", !entry.isIntersecting); },
    { threshold: 0.3 }
  );
  observer.observe(hero);
}

// ─── INIT ─────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  initMetaPixel();

  if (document.getElementById("products-grid")) loadProducts();
  if (document.getElementById("product-gallery")) loadProductPage();
});
