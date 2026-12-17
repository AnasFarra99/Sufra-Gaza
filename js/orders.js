// إعادة حساب التوصيل مع كل تغيير في طريقة الاستلام أو الكمية.
const form = byId("order");
function delivery() {
  return form.elements.mode.value === "delivery";
}
function fee() {
  return delivery() ? shops[cart.shop].fee : 0;
}
function drawOrder() {
  const shop = shops[cart.shop];
  const { count, sum } = totals();
  byId("empty").hidden = count > 0;
  (byId("checkout") || byId("basket")).hidden = !count;
  if (!form) byId("recommend").hidden = !count;
  if (!count) return;
  byId("shop").textContent = shop.name + " · " + shop.city;
  byId("more").href = form ? "cart.html" : "menu.html?id=" + cart.shop;
  byId("lines").replaceChildren();
  shop.food.forEach(([name, price], i) => {
    const qty = cart.qty[i];
    if (!qty) return;
    const line = document.createElement("div");
    line.className = "line";
    line.innerHTML = `<img src="images/${shop.food[i][2]}.jpg" alt=""><div>${name}<small>${money(price)} للقطعة</small></div><div class="qty"><button aria-label="زيادة">+</button>${qty}<button aria-label="إنقاص">−</button></div><b>${money(price * qty)}</b>`;
    if (form) line.querySelector(".qty").textContent = "× " + qty;
    else {
      const buttons = line.querySelectorAll("button");
      buttons[0].onclick = () => change(cart.shop, i, 1);
      buttons[1].onclick = () => change(cart.shop, i, -1);
    }
    byId("lines").append(line);
  });
  if (!form) {
    byId("units").textContent = count;
    byId("subtotal").textContent = money(sum);
    const more = foods.filter((f) => f.shop === cart.shop && !cart.qty[f.i]);
    byId("recommend").hidden = !more.length;
    show("upsell", more, mealCard);
    return;
  }
  byId("addressLabel").hidden = !delivery();
  byId("address").disabled = !delivery();
  byId("fee").textContent = money(fee());
  byId("subtotal").textContent = money(sum);
  byId("total").textContent = money(sum + fee());
}
if (byId("basket")) {
  byId("clear").onclick = () => {
    if (confirm("إزالة جميع الوجبات؟")) {
      cart.qty = {};
      store("sufraCart", cart);
      refresh();
      drawOrder();
    }
  };
  drawOrder();
}
if (form) {
  const time = byId("time");
  byId("when").onchange = () => {
    time.disabled = byId("timeBox").hidden = byId("when").selectedIndex === 0;
    time.setCustomValidity("");
  };
  const customer = byId("customer"),
    phone = byId("phone"),
    address = byId("address");
  form.onchange = (e) => {
    if (e.target.name === "mode") drawOrder();
  };
  form.oninput = () =>
    [customer, phone, address, time].forEach((field) =>
      field.setCustomValidity(""),
    );
  form.onsubmit = (e) => {
    e.preventDefault();
    const number = phone.value
      .replace(/[٠-٩]/g, (n) => "٠١٢٣٤٥٦٧٨٩".indexOf(n))
      .replace(/[\s()-]/g, "");
    if (
      !/^[\p{L}\p{M} .'-]+$/u.test(customer.value) ||
      customer.value.replace(/[^\p{L}]/gu, "").length < 2
    )
      customer.setCustomValidity("اكتب اسماً من حرفين على الأقل دون أرقام.");
    if (!/^(0|\+?97[02])5[69]\d{7}$/.test(number))
      phone.setCustomValidity(
        "أدخل رقماً فلسطينياً من 10 أرقام يبدأ بـ 059 أو 056، أو استخدم المقدمة الدولية.",
      );
    if (
      delivery() &&
      (address.value.trim().length < 6 || !/[\p{L}]/u.test(address.value))
    )
      address.setCustomValidity("اكتب المنطقة وأقرب معلم في 6 أحرف على الأقل.");
    if (!time.disabled && new Date(time.value) <= new Date())
      time.setCustomValidity("اختر موعداً في المستقبل");
    if (!form.reportValidity() || !totals().count) return;
    const shop = shops[cart.shop];
    const lines = ["طلب تجريبي — سفرة غزة", shop.name + " · " + shop.city];
    shop.food.forEach(([name, price], i) => {
      if (cart.qty[i])
        lines.push(
          name + " × " + cart.qty[i] + " = " + money(cart.qty[i] * price),
        );
    });
    lines.push(
      delivery()
        ? "توصيل: " + address.value.trim() + " · " + money(fee())
        : "استلام من المطعم",
      "الإجمالي التقديري: " + money(totals().sum + fee()),
      time.disabled
        ? "أقرب وقت"
        : "الموعد المطلوب: " + time.value.replace("T", " "),
      customer.value.trim(),
      number,
      byId("notes").value.trim(),
    );
    const text = lines.join("\n");
    // نص المستخدم يظهر كنص عادي، ويُرمّز قبل وضعه في رابط واتساب.
    byId("message").textContent = text;
    byId("send").href =
      "https://wa.me/972599307388?text=" + encodeURIComponent(text);
    // حفظ الأصناف فقط عند المراجعة دون المعلومات الشخصية.
    const record = {
      shop: cart.shop,
      qty: cart.qty,
      delivery: delivery(),
      sum: totals().sum + fee(),
      time: Date.now(),
    };
    const records = read("sufraHistory", []);
    store("sufraHistory", [record, ...records].slice(0, 10));
    byId("confirmation").showModal();
  };
  byId("back").onclick = () => byId("confirmation").close();
  drawOrder();
}
refresh();
window.addEventListener("pageshow", () => {
  cart = read("sufraCart", cart);
  refresh();

  if (form || byId("basket")) drawOrder();
});
// يمكن استرجاع أصناف طلب سابق، أو إزالته من السجل المحلي.
function showHistory() {
  const container = byId("history");
  const records = read("sufraHistory", []);
  container.replaceChildren();
  if (!records.length) container.textContent = "لم تراجع أي طلب بعد.";
  records.forEach((record, index) => {
    const shop = shops[record.shop];
    const panel = document.createElement("section");
    panel.className = "panel";
    const title = document.createElement("h3");
    title.textContent = shop.name + " · " + money(record.sum);
    const details = document.createElement("p");
    details.textContent = shop.food
      .map(([name], i) => (record.qty[i] ? name + " × " + record.qty[i] : ""))
      .filter(Boolean)
      .join("، ");
    const stamp = document.createElement("small");
    stamp.textContent =
      new Date(record.time).toLocaleString("ar-EG") +
      " · " +
      (record.delivery ? "توصيل" : "استلام");
    const actions = document.createElement("div");
    actions.className = "bar";
    const repeat = document.createElement("button");
    repeat.className = "primary";
    repeat.textContent = "إعادة الطلب";
    repeat.onclick = () => {
      if (totals().count && !confirm("استبدال محتويات السلة بالطلب السابق؟"))
        return;
      store("sufraCart", { shop: record.shop, qty: record.qty });
      location.href = "cart.html";
    };
    const remove = document.createElement("button");
    remove.textContent = "حذف";
    remove.onclick = () => {
      records.splice(index, 1);
      store("sufraHistory", records);
      showHistory();
    };
    actions.append(repeat, remove);
    panel.append(title, stamp, details, actions);
    container.append(panel);
  });
}
if (byId("history")) window.addEventListener("pageshow", showHistory);
