const pageView = document.body.dataset.view;
const grid = document.getElementById("product-grid");
const statusMessage = document.getElementById("page-status");
const pageSize = 12;
let products = [];
let currentPage = 1;

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  const source = text.replace(/^\uFEFF/, "");

  for (let i = 0; i < source.length; i += 1) {
    const character = source[i];
    if (quoted) {
      if (character === '"' && source[i + 1] === '"') {
        field += '"';
        i += 1;
      } else if (character === '"') {
        quoted = false;
      } else {
        field += character;
      }
    } else if (character === '"' && field.length === 0) {
      quoted = true;
    } else if (character === ",") {
      row.push(field);
      field = "";
    } else if (character === "\n") {
      row.push(field.replace(/\r$/, ""));
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += character;
    }
  }
  if (quoted) throw new Error("The demo catalog contains an unterminated CSV field.");
  if (field.length || row.length) {
    row.push(field.replace(/\r$/, ""));
    rows.push(row);
  }

  const header = rows.shift()?.map((value) => value.trim());
  const required = ["product_id", "discount", "name", "main_category", "image", "ratings", "no_of_ratings", "actual_price", "brand"];
  if (!header || required.some((column) => !header.includes(column))) {
    throw new Error("The demo catalog is missing required columns.");
  }

  return rows.filter((values) => values.length > 1).map((values) => {
    if (values.length !== header.length) throw new Error("The demo catalog contains an invalid row.");
    const record = Object.fromEntries(header.map((column, index) => [column, values[index].trim()]));
    return {
      productId: Number(record.product_id),
      discount: Number(record.discount) || 0,
      name: record.name,
      mainCategory: record.main_category,
      image: record.image,
      ratings: Number(record.ratings),
      noOfRatings: Number(record.no_of_ratings),
      actualPrice: Number(record.actual_price),
      brand: record.brand
    };
  });
}

async function getCatalog() {
  const response = await fetch("/demo-products.csv", { headers: { Accept: "text/csv" } });
  if (!response.ok) throw new Error(`The demo catalog returned ${response.status}.`);
  return parseCsv(await response.text());
}

function price(value) {
  return `₹${Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}

function saleValue(product) {
  const actual = Number(product.actualPrice) || 0;
  const discount = Math.max(0, Number(product.discount) || 0);
  return actual * (1 - discount / 100);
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
  sale.textContent = price(saleValue(product));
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
    visible.sort((a, b) => saleValue(a) - saleValue(b));
  } else if (sortBy === "price-high") {
    visible.sort((a, b) => saleValue(b) - saleValue(a));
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
    products = await getCatalog();
    if (pageView === "browse") {
      fillCategories(products);
      bindFilters();
    } else {
      products = products
        .slice()
        .sort((a, b) => (Number(b.ratings) || 0) - (Number(a.ratings) || 0)
          || (Number(b.noOfRatings) || 0) - (Number(a.noOfRatings) || 0))
        .slice(0, 8);
    }
    renderPage(products);
  } catch (error) {
    console.error("Could not load products:", error);
    setStatus("The product service is unavailable. Please try again in a moment.", true);
  }
}

loadProducts();
