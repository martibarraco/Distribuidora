const products = [
  {
    id: 1,
    name: "Fernet Branca 750ml",
    category: "Destilados",
    price: 0,
    image: "assets/fernet-branca.png"
  },
  {
    id: 2,
    name: "Vodka Absolut",
    category: "Vodkas",
    price: 0,
    image: "assets/absolut-vodka.png"
  },
  {
    id: 3,
    name: "Johnnie Walker Red Label",
    category: "Whiskys",
    price: 0,
    image: "assets/johnnie-red-label.png"
  },
  {
    id: 4,
    name: "Johnnie Walker Black Label",
    category: "Whiskys",
    price: 0,
    image: "assets/johnnie-black-label.png"
  },
  {
    id: 5,
    name: "Vodka Smirnoff",
    category: "Vodkas",
    price: 0,
    image: "assets/smirnoff-vodka.png"
  },
  {
    id: 6,
    name: "Jägermeister",
    category: "Licores",
    price: 0,
    image: "assets/jagermeister.png"
  },
  {
    id: 7,
    name: "Energizante Speed",
    category: "Energizantes",
    price: 0,
    image: "assets/energizante-speed.png"
  },
  {
    id: 8,
    name: "Monster Energizante",
    category: "Energizantes",
    price: 0,
    image: "assets/monster-energia.png"
  }
];

const promos = [
  { id: 1001, name: "Fernet + Coca", price: 0 },
  { id: 1002, name: "Whisky + Energizantes", price: 0 },
  { id: 1003, name: "Jägermaister + 6 Energizantes", price: 0 }
];

const state = {
  cart: [],
  query: ""
};

const money = new Intl.NumberFormat("es-AR");

const productGrid = document.getElementById("product-grid");
const searchInput = document.getElementById("search");
const cartToggle = document.getElementById("cart-toggle");
const cartClose = document.getElementById("cart-close");
const cartPanel = document.getElementById("cart-panel");
const cartItems = document.getElementById("cart-items");
const cartTotal = document.getElementById("cart-total");
const whatsappLink = document.getElementById("whatsapp-link");

const whatsappRaw = "092281911";

function normalizeWhatsAppPhone(raw) {
  const digits = String(raw).replace(/\D/g, "");
  // Si viene con 0 inicial (formato local), lo convertimos a prefijo de Uruguay (+598).
  if (digits.startsWith("0")) return `598${digits.slice(1)}`;
  if (digits.startsWith("598")) return digits;
  // Si ya viene con prefijo pero no coincide con 598, igual lo dejamos como está.
  return digits;
}

const whatsappPhone = normalizeWhatsAppPhone(whatsappRaw);

function renderProducts() {
  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(state.query.toLowerCase())
  );

  productGrid.innerHTML = filtered
    .map(
      (p) => `
      <article class="product-card">
        ${
          p.image
            ? `<img class="product-image" src="${p.image}" alt="${p.name}" loading="lazy" />`
            : ""
        }
        <h3>${p.name}</h3>
        <p class="product-meta">${p.category}</p>
        <p class="price">$${money.format(p.price)}</p>
        <div class="qty-control" aria-label="Selector de cantidad">
          <button type="button" class="qty-btn" data-qty-minus="${p.id}" aria-label="Disminuir">-</button>
          <input
            class="qty-input"
            type="number"
            min="1"
            step="1"
            value="1"
            data-qty-input="${p.id}"
            inputmode="numeric"
          />
          <button type="button" class="qty-btn" data-qty-plus="${p.id}" aria-label="Aumentar">+</button>
        </div>
        <button class="btn btn-primary full" data-add="${p.id}">Agregar</button>
      </article>
    `
    )
    .join("");
}

function addToCart(id, qty = 1) {
  const safeQty = Math.max(1, Number.isFinite(Number(qty)) ? Number(qty) : 1);
  const found = state.cart.find((item) => item.id === id);
  if (found) {
    found.qty += safeQty;
  } else {
    const product = products.find((p) => p.id === id);
    state.cart.push({ ...product, qty: safeQty });
  }
  renderCart();
}

function addPromoToCart(promoId, qty = 1) {
  const safeQty = Math.max(1, Number.isFinite(Number(qty)) ? Number(qty) : 1);
  const promo = promos.find((p) => p.id === promoId);
  if (!promo) return;

  const found = state.cart.find((item) => item.id === promoId);
  if (found) {
    found.qty += safeQty;
  } else {
    state.cart.push({ ...promo, qty: safeQty });
  }

  renderCart();
}

function removeFromCart(id) {
  state.cart = state.cart.filter((item) => item.id !== id);
  renderCart();
}

function renderCart() {
  cartItems.innerHTML = state.cart
    .map(
      (item) => `
      <li class="cart-item">
        <div>
          <strong>${item.name}</strong>
          <div>${item.qty} x $${money.format(item.price)}</div>
        </div>
        <button class="btn btn-outline" data-remove="${item.id}">Quitar</button>
      </li>
    `
    )
    .join("");

  const total = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  cartTotal.textContent = `Total: $${money.format(total)}`;
  cartToggle.textContent = `Ver mi pedido`;
  whatsappLink.href = buildWhatsappLink(total);
}

function buildWhatsappLink(total) {
  if (!state.cart.length) {
    return `https://wa.me/${whatsappPhone}?text=${encodeURIComponent(
      "Hola! Quiero recibir informacion de sus productos."
    )}`;
  }

  const lines = state.cart.map(
    (item) => `- ${item.name} x${item.qty} ($${money.format(item.price * item.qty)})`
  );
  const text = [
    "Hola Punto Frio Distribuidora! Quiero hacer este pedido:",
    ...lines,
    `Total estimado: $${money.format(total)}`
  ].join("\n");

  return `https://wa.me/${whatsappPhone}?text=${encodeURIComponent(text)}`;
}

document.addEventListener("click", (e) => {
  const promoAddButton = e.target.closest("[data-add-promo]");
  if (promoAddButton) {
    addPromoToCart(Number(promoAddButton.dataset.addPromo), 1);
  }

  const addButton = e.target.closest("[data-add]");
  if (addButton) {
    const id = Number(addButton.dataset.add);
    const card = addButton.closest(".product-card");
    const qtyInput = card?.querySelector(`[data-qty-input="${addButton.dataset.add}"]`);
    const qty = qtyInput ? parseInt(qtyInput.value, 10) : 1;
    addToCart(id, qty);
  }

  const plusButton = e.target.closest("[data-qty-plus]");
  if (plusButton) {
    const id = plusButton.dataset.qtyPlus;
    const input = document.querySelector(`[data-qty-input="${id}"]`);
    if (input) input.value = String(Math.min(99, parseInt(input.value || "1", 10) + 1));
  }

  const minusButton = e.target.closest("[data-qty-minus]");
  if (minusButton) {
    const id = minusButton.dataset.qtyMinus;
    const input = document.querySelector(`[data-qty-input="${id}"]`);
    if (input) input.value = String(Math.max(1, parseInt(input.value || "1", 10) - 1));
  }

  const removeButton = e.target.closest("[data-remove]");
  if (removeButton) {
    removeFromCart(Number(removeButton.dataset.remove));
  }
});

searchInput.addEventListener("input", (e) => {
  state.query = e.target.value;
  renderProducts();
});

cartToggle.addEventListener("click", () => {
  cartPanel.classList.add("open");
  cartPanel.setAttribute("aria-hidden", "false");
});

cartClose.addEventListener("click", () => {
  cartPanel.classList.remove("open");
  cartPanel.setAttribute("aria-hidden", "true");
});

renderProducts();
renderCart();

function showSections(sectionIds) {
  sectionIds.forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.classList.remove("initially-hidden");
  });
}

function scrollToId(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "start" });
}

const verCatalogoBtn = document.getElementById("ver-catalogo-btn");
if (verCatalogoBtn) {
  verCatalogoBtn.addEventListener("click", () => {
    showSections(["promos", "catalogo"]);
    scrollToId("catalogo");
  });
}

// Interceptar menú para que primero se muestren las secciones ocultas.
const menuLinks = [
  { selector: 'a[href="#catalogo"]', sections: ["promos", "catalogo"], scroll: "catalogo" },
  { selector: 'a[href="#promos"]', sections: ["promos", "catalogo"], scroll: "promos" },
  { selector: 'a[href="#contacto"]', sections: ["contacto"], scroll: "contacto" }
];

menuLinks.forEach(({ selector, sections, scroll }) => {
  document.querySelectorAll(selector).forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      showSections(sections);
      scrollToId(scroll);
    });
  });
});
