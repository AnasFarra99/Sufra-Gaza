// فهرس موحد للوجبات؛ نحفظ رقم المطعم ورقم الوجبة مع كل نتيجة.
const params = new URLSearchParams(location.search);
const shopId = shops[Number(params.get("id"))] ? Number(params.get("id")) : 0;
const current = shops[shopId];
const categories = [
  "مشاوي",
  "برجر",
  "شاورما",
  "بيتزا",
  "أطباق رئيسية",
  "حلويات",
  "مشروبات",
  "مقبلات",
];
const types = [
  [0, 0, 0, 7],
  [1, 6, 1, 7],
  [6, 5, 5, 6],
  [3, 2, 3, 4],
  [2, 0, 7, 6],
  [4, 4, 0, 7],
];
const foods = shops.flatMap((s, shop) =>
  s.food.map(([name, price, image], i) => ({
    name,
    price,
    image,
    shop,
    i,
    type: categories[types[shop][i]],
    url: "dish.html?id=" + shop + "&item=" + i,
  })),
);
const descriptions = {
  3: "أسياخ كباب مع خبز ومقبلات مشوية.",
  grill: "تشكيلة لحوم مشوية على الفحم.",
  0: "أضلاع بالصلصة مع بطاطا مشوية.",
  12: "خضار طازجة وحمص وأفوكادو مع الليمون.",
  burger: "لحم مشوي، جبنة ذائبة وخبز محمّص.",
  4: "لحم بقري مع خس وطماطم ومخلل.",
  2: "عصير ليمون بارد مع أوراق النعناع.",
  fries: "بطاطا مقرمشة مع صلصة الجبن.",
  11: "إسبريسو مع حليب ساخن ورغوة خفيفة.",
  coffee: "إسبريسو بارد مع الحليب والثلج.",
  7: "كيكة كاكاو بطبقات كريمة الشوكولاتة.",
  pancake: "بان كيك مع الفاكهة والعسل.",
  5: "صلصة الطماطم وجبنة الموزاريلا على عجينة رقيقة.",
  pizza: "خضار موسمية مع جبنة وصلصة الطماطم.",
  pasta: "باستا بالريحان والطماطم والجبنة.",
  wrap: "شرائح دجاج متبلة مع المخلل والثومية.",
  chicken: "صدر دجاج مشوي مع خضار وليمون.",
  juice: "عصير برتقال بارد.",
  rice: "أرز بسمتي ببهارات المندي مع صلصة الدقوس.",
};
function show(id, items, create) {
  const grid = byId(id);
  grid.replaceChildren();
  for (const item of items) grid.append(create(item));
  if (!items.length)
    grid.innerHTML = id.startsWith("saved")
      ? "<p>لم تحفظ شيئاً هنا بعد. اضغط على القلب لإضافته.</p>"
      : "<p>لا توجد نتائج مطابقة. جرّب تغيير البحث أو المنطقة.</p>";
}
// زر القلب يستخدم مفتاحاً مختلفاً لكل مطعم ووجبة.
function favorite(key, name) {
  const btn = document.createElement("button");
  btn.className = "heart";
  btn.setAttribute("aria-label", "حفظ " + name);
  function paint() {
    const active = read("sufraLikes", []).includes(key);
    btn.textContent = active ? "♥" : "♡";
    btn.setAttribute("aria-pressed", String(active));
  }
  btn.onclick = () => {
    const likes = new Set(read("sufraLikes", []));
    if (likes.has(key)) likes.delete(key);
    else likes.add(key);
    store("sufraLikes", [...likes]);
    paint();
    if (byId("savedFood")) favorites();
  };
  paint();
  return btn;
}
function shopCard(s) {
  const id = shops.indexOf(s);
  const card = document.createElement("article");
  card.innerHTML = `<a href="menu.html?id=${id}"><img src="images/${s.food[0][2]}.jpg" alt="${s.type}">
 <div class="info"><div class="bar"><h3>${s.name}</h3><small>${s.city}</small></div><p>${s.type} · توصيل تقديري ${money(s.fee)}</p></div></a>`;
  card.append(favorite("s" + id, s.name));
  return card;
}
function mealCard(f) {
  const card = document.createElement("article");
  card.innerHTML = `<a href="${f.url}"><img src="images/${f.image}.jpg" alt="${f.name}"><div class="info"><p>${shops[f.shop].name} · ${shops[f.shop].city}</p><h3>${f.name}</h3></div></a>
 <div class="bar buy"><strong>${money(f.price)}</strong><button aria-label="إضافة ${f.name} للسلة">+</button></div>`;
  card.querySelector("button").onclick = () => change(f.shop, f.i, 1);
  card.append(favorite(f.url, f.name));
  return card;
}
function favorites() {
  const likes = read("sufraLikes", []);
  show(
    "savedShops",
    shops.filter((s, id) => likes.includes("s" + id)),
    shopCard,
  );
  show(
    "savedFood",
    foods.filter((f) => likes.includes(f.url)),
    mealCard,
  );
}
if (byId("savedFood")) favorites();
if (byId("banner")) {
  const slides = [foods[4], foods[12], foods[10]];
  function feature(f) {
    const s = shops[f.shop];
    byId("banner").src = "images/" + f.image + ".jpg";
    byId("banner").alt = f.name;
    byId("headline").textContent = f.name;
    byId("sub").textContent = descriptions[f.image];
    byId("kicker").textContent = s.name + " · " + s.city;
    byId("try").href = f.url;
    byId("try").textContent = "اطلب الآن · " + money(f.price);
    [...byId("dots").children].forEach((dot, i) =>
      dot.setAttribute("aria-pressed", slides[i] === f),
    );
  }
  slides.forEach((f) => {
    const dot = document.createElement("button");
    dot.setAttribute("aria-label", f.name);
    dot.onclick = () => feature(f);
    byId("dots").append(dot);
  });
  feature(slides[0]);
  categories.forEach((name, i) => {
    const a = document.createElement("a");
    a.href = "explore.html?type=" + i;
    a.innerHTML = `<img src="images/${foods.find((f) => f.type === name).image}.jpg" alt="">${name}`;
    byId("categories").append(a);
  });
  show("picks", [shops[0], shops[2], shops[3]], shopCard);
  show("special", [foods[16], foods[20], foods[9]], mealCard);
}
// البحث والفرز حسب نوع الصفحة
if (byId("restaurants") || byId("allFood")) {
  const isFood = !!byId("allFood");
  let type = categories[params.get("type")] || "الكل";
  function filter() {
    const city = byId("area").value,
      query = normalize(byId("search").value),
      sort = byId("sort").selectedIndex;
    if (isFood) {
      const list = foods.filter(
        (f) =>
          (!city || city === shops[f.shop].city) &&
          (type === "الكل" || f.type === type) &&
          normalize(f.name + shops[f.shop].name + f.type).includes(query),
      );
      if (sort)
        list.sort((a, b) =>
          sort === 1 ? a.price - b.price : b.price - a.price,
        );
      show("allFood", list, mealCard);
    } else {
      const list = shops.filter(
        (s) =>
          (!city || city === s.city) &&
          normalize(
            [s.name, s.city, s.type, s.street, ...s.food.map((d) => d[0])].join(
              " ",
            ),
          ).includes(query),
      );
      if (sort)
        list.sort((a, b) =>
          sort === 1 ? a.fee - b.fee : a.name.localeCompare(b.name, "ar"),
        );
      show("restaurants", list, shopCard);
    }
  }
  if (isFood)
    for (const name of ["الكل", ...categories]) {
      const b = document.createElement("button");
      b.textContent = name;
      b.setAttribute("aria-pressed", type === name);
      b.onclick = () => {
        type = name;
        for (const other of byId("filters").children)
          other.setAttribute("aria-pressed", other === b);
        filter();
      };
      byId("filters").append(b);
    }
  byId("search").oninput = filter;
  byId("area").onchange = filter;
  byId("sort").onchange = filter;
  filter();
}
const menuFoods = foods.filter((f) => f.shop === shopId);
if (byId("shopHeader")) {
  const header = byId("shopHeader");
  header.innerHTML = `<img src="images/${current.food[0][2]}.jpg" alt=""><div><h1>${current.name}</h1><p>${current.city} · ${current.street}</p><p>توصيل تقديري ${money(current.fee)}</p>${mapLink(current)} · <a href="${sources[shopId]}" target="_blank" rel="noopener noreferrer">مصدر العنوان ${current.date}</a></div>`;
  header.append(favorite("s" + shopId, current.name));
  byId("search").oninput = () =>
    show(
      "dishes",
      menuFoods.filter((f) =>
        normalize(f.name).includes(normalize(byId("search").value)),
      ),
      mealCard,
    );
  byId("search").oninput();
}
if (byId("detail")) {
  const f = menuFoods[Number(params.get("item"))] || menuFoods[0];
  byId("return").href = "menu.html?id=" + shopId;
  const detail = byId("detail");
  detail.innerHTML = `<img src="images/${f.image}.jpg" alt="${f.name}"><div><p>${current.name} · ${current.city}</p><h1>${f.name}</h1><p>${descriptions[f.image]}</p><h2>${money(f.price)}</h2><div class="qty"><button id="plus" aria-label="زيادة">+</button><b id="quantity">1</b><button id="minus" aria-label="إنقاص">−</button></div><button id="add" class="primary wide"></button><a class="wide" href="cart.html">عرض السلة ←</a></div>`;
  detail.append(favorite(f.url, f.name));
  let n = 1;
  function update() {
    byId("quantity").textContent = n;
    byId("minus").disabled = n === 1;
    byId("plus").disabled = n === 30;
    byId("add").textContent = "أضف للسلة · " + money(n * f.price);
  }
  byId("plus").onclick = () => {
    n++;
    update();
  };
  byId("minus").onclick = () => {
    n--;
    update();
  };
  byId("add").onclick = () => {
    if (change(shopId, f.i, n)) location.href = "cart.html";
  };
  update();
  show(
    "related",
    menuFoods.filter((x) => x !== f),
    mealCard,
  );
}
