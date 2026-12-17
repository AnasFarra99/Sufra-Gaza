const byId = (id) => document.getElementById(id);

// يبقى الموقع قابلاً للاستخدام داخل الصفحة حتى عند منع التخزين المحلي.
function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}
function store(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    notify("التخزين المحلي غير متاح. ستبقى التغييرات في هذه الصفحة فقط.");
  }
}
let timer;
function notify(message) {
  const toast = byId("toast");
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => (toast.hidden = true), 2500);
}

function setTheme(dark) {
  document.body.classList.toggle("dark", dark);
  byId("theme").textContent = dark ? "☼" : "☾";
  byId("theme").setAttribute(
    "aria-label",
    dark ? "الوضع الفاتح" : "الوضع الداكن",
  );
}
setTheme(read("sufraDark", false));
byId("theme").onclick = () => {
  const dark = !document.body.classList.contains("dark");
  setTheme(dark);
  store("sufraDark", dark);
};

const money = (n) => n + " ₪";
const normalize = (s) => s.trim().replace(/[أإآ]/g, "ا").replace(/\s/g, "");
let cart = read("sufraCart", { shop: 0, qty: {} });
function totals() {
  let count = 0,
    sum = 0;
  shops[cart.shop].food.forEach((dish, i) => {
    const qty = cart.qty[i] || 0;
    count += qty;
    sum += qty * dish[1];
  });
  return { count, sum };
}
function refresh() {
  const { count, sum } = totals();
  byId("count").textContent = count;
}
function change(shop, i, step) {
  if (cart.shop !== shop) {
    if (totals().count && !confirm("سلتك من مطعم آخر. هل تريد استبدالها؟"))
      return;
    cart = { shop, qty: {} };
  }
  const qty = (cart.qty[i] || 0) + step;
  if (qty > 30) return notify("الحد الأقصى 30 من كل صنف");
  if (qty <= 0) delete cart.qty[i];
  else cart.qty[i] = qty;
  store("sufraCart", cart);
  refresh();
  if (byId("basket") || byId("checkout")) drawOrder();
  else notify("أُضيف إلى السلة");
  return true;
}
// نبني رابط بحث بالعنوان المعلن دون افتراض إحداثيات دقيقة.
function mapLink(shop) {
  const address = [
    shop.name,
    shop.street,
    shop.city,
    "قطاع غزة",
    "فلسطين",
  ].join("، ");
  return (
    '<a target="_blank" rel="noopener noreferrer" href="https://www.google.com/maps/search/?api=1&query=' +
    encodeURIComponent(address) +
    '">الخريطة ↗</a>'
  );
}
