const pageView = document.body.dataset.view;
const grid = document.getElementById("product-grid");
const statusMessage = document.getElementById("page-status");
const pageSize = 12;
let products = [];
let currentPage = 1;

async function getJson(path) {
  const response = await fetch(path, { headers: { Accept: "application/json" } });
  if (!response.ok) {
    throw new Error(`The product service returned ${response.status}.`);
  }
  return response.json();
}

function price(value) {
  return `₹${Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}

function setStatus(message, isError = false) {
  statusMessage.textContent = message;
  statusMessage.classList.toggle("error", isError);
}

function makeProductCard(product) {
  const card = document.createElement("article");
  card.className = "product-card";

  const imageArea = document.createElement("div");
  imageArea.className = "product-image";
  if (product.image) {
    const image = document.createElement("img");
    image.src = product.image;
    image.alt = product.name || "Product image";
    image.loading = "lazy";
    image.onerror = () => {
      image.remove();
      const fallback = document.createElement("span");
      fallback.className = "image-fallback";
      fallback.textContent = "✦";
      fallback.setAttribute("aria-hidden", "true");
      imageArea.append(fallback);
    };
    imageArea.append(image);
  } else {
    const fallback = document.createElement("span");
    fallback.className = "image-fallback";
    fallback.textContent = "✦";
    fallback.setAttribute("aria-hidden", "true");
    imageArea.append(fallback);
  }

  const body = document.createElement("div");
  body.className = "product-body";
  const category = document.createElement("div");
  category.className = "product-category";
  category.textContent = product.mainCategory || "Collection";
  const brand = document.createElement("div");
  brand.className = "product-brand";
  brand.textContent = product.brand || "MD Store";
  const name = document.createElement("h3");
  name.className = "product-name";
  name.textContent = product.name || "Product";

  body.append(category, brand, name);
  if (product.ratings != null) {
    const rating = document.createElement("div");
    rating.className = "product-rating";
    rating.textContent = `★ ${Number(product.ratings).toFixed(1)}`;
    if (product.noOfRatings != null) {
      const count = document.createElement("span");
      count.textContent = `(${Number(product.noOfRatings).toLocaleString("en-IN")})`;
      rating.append(count);
    }
    body.append(rating);
  }

  const prices = document.createElement("div");
  prices.className = "product-prices";
  const sale = document.createElement("span");
  sale.className = "sale-price";
  const discount = Math.max(0, Number(product.discount) || 0);
  const actual = Number(product.actualPrice) || 0;
  sale.textContent = price(actual * (1 - discount / 100));
  prices.append(sale);
  if (discount > 0) {
    const original = document.createElement("span");
    original.className = "actual-price";
    original.textContent = price(actual);
    const badge = document.createElement("span");
    badge.className = "discount";
    badge.textContent = `${discount}% off`;
    prices.append(original, badge);
  }
  body.append(prices);
  card.append(imageArea, body);
  return card;
}

function renderPage(items) {
  const sortBy = document.getElementById("sort-filter")?.value;
  const category = document.getElementById("category-filter")?.value || "";
  const search = document.getElementById("search-input")?.value.trim().toLowerCase() || "";

  let visible = items.filter((product) => {
    const matchesCategory = !category || product.mainCategory === category;
    const searchable = `${product.name || ""} ${product.brand || ""} ${product.mainCategory || ""}`.toLowerCase();
    return matchesCategory && (!search || searchable.includes(search));
  });

  if (sortBy === "rating") {
    visible.sort((a, b) => (Number(b.ratings) || 0) - (Number(a.ratings) || 0));
  } else if (sortBy === "price-low") {
    visible.sort((a, b) => Number(a.actualPrice) - Number(b.actualPrice));
  } else if (sortBy === "price-high") {
    visible.sort((a, b) => Number(b.actualPrice) - Number(a.actualPrice));
  }

  const count = document.getElementById("product-count");
  if (count) count.textContent = `${visible.length} product${visible.length === 1 ? "" : "s"}`;

  const start = (currentPage - 1) * pageSize;
  grid.replaceChildren(...visible.slice(start, start + pageSize).map(makeProductCard));
  renderPagination(visible.length);
  setStatus(visible.length ? "" : "No products match those filters.");
}

function renderPagination(total) {
  const pagination = document.getElementById("pagination");
  if (!pagination) return;
  const pageCount = Math.ceil(total / pageSize);
  pagination.replaceChildren();
  for (let page = 1; page <= pageCount; page += 1) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = String(page);
    if (page === currentPage) button.setAttribute("aria-current", "page");
    button.addEventListener("click", () => {
      currentPage = page;
      renderPage(products);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    pagination.append(button);
  }
}

function fillCategories(items) {
  const filter = document.getElementById("category-filter");
  if (!filter) return;
  const categories = [...new Set(items.map((item) => item.mainCategory).filter(Boolean))].sort();
  for (const category of categories) {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    filter.append(option);
  }
}

function bindFilters() {
  const form = document.getElementById("search-form");
  const category = document.getElementById("category-filter");
  const sort = document.getElementById("sort-filter");
  const search = document.getElementById("search-input");

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    currentPage = 1;
    renderPage(products);
  });
  category.addEventListener("change", () => {
    currentPage = 1;
    renderPage(products);
  });
  sort.addEventListener("change", () => renderPage(products));

  const params = new URLSearchParams(window.location.search);
  search.value = params.get("q") || "";
  if (params.get("category")) category.value = params.get("category");
}

async function loadProducts() {
  try {
    const path = pageView === "recommendations" ? "/api/recommendations" : "/api/products";
    products = await getJson(path);
    if (!Array.isArray(products)) throw new Error("The product service returned an invalid response.");
    if (pageView === "browse") {
      fillCategories(products);
      bindFilters();
    }
    renderPage(products);
  } catch (error) {
    console.error("Could not load products:", error);
    setStatus("The product service is unavailable. Please try again in a moment.", true);
  }
}

loadProducts();
