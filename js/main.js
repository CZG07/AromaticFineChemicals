document.addEventListener("DOMContentLoaded", () => {
  // 1. Mobile Navigation Toggle
  const menuBtn = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");
  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", () => navLinks.classList.toggle("open"));
  }

  // 2. Helper for WhatsApp URL
  const getWaUrl = (text) =>
    `https://wa.me/${typeof WHATSAPP_NUMBER !== "undefined" ? WHATSAPP_NUMBER : "60123456789"}?text=${encodeURIComponent(text)}`;

  document.querySelectorAll("[data-wa-default]").forEach((el) => {
    el.href = getWaUrl("Hello Aromatic Fine Chemicals, I would like to make a business inquiry.");
  });

  // 3. Render Featured Products (Home) or Full Catalog (Products page)
  const featuredGrid = document.getElementById("featured-products");
  const catalogGrid = document.getElementById("product-grid");

  const createCard = (p) => `
    <article class="card">
      <img src="${p.image}" alt="${p.name}" class="card-img">
      <div class="card-body">
        <span class="badge">${p.category}</span>
        <h3>${p.name}</h3>
        <p>${p.summary}</p>
        <div class="card-actions">
          <button class="btn btn-outline" data-view-id="${p.id}">Details</button>
          <a class="btn btn-whatsapp" target="_blank" rel="noopener" href="${getWaUrl(`Hello Aromatic Fine Chemicals, I would like to inquire about ${p.name} (CAS: ${p.cas}).`)}">WhatsApp</a>
        </div>
      </div>
    </article>
  `;

  if (featuredGrid && typeof PRODUCTS !== "undefined") {
    featuredGrid.innerHTML = PRODUCTS.slice(0, 3).map(createCard).join("");
  }

  if (catalogGrid && typeof PRODUCTS !== "undefined") {
    const filterContainer = document.getElementById("category-filters");
    const searchInput = document.getElementById("product-search");
    let activeCategory = "All";

    const categories = ["All", ...new Set(PRODUCTS.map((p) => p.category))];
    filterContainer.innerHTML = categories
      .map((c) => `<button class="filter-btn ${c === "All" ? "active" : ""}" data-cat="${c}">${c}</button>`)
      .join("");

    const renderCatalog = () => {
      const q = (searchInput.value || "").toLowerCase();
      const filtered = PRODUCTS.filter((p) => {
        const matchCat = activeCategory === "All" || p.category === activeCategory;
        const matchText = p.name.toLowerCase().includes(q) || p.cas.toLowerCase().includes(q) || p.summary.toLowerCase().includes(q);
        return matchCat && matchText;
      });
      catalogGrid.innerHTML = filtered.length
        ? filtered.map(createCard).join("")
        : `<p style="color:var(--muted);">No products matched your search.</p>`;
    };

    filterContainer.addEventListener("click", (e) => {
      if (!e.target.dataset.cat) return;
      activeCategory = e.target.dataset.cat;
      filterContainer.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
      e.target.classList.add("active");
      renderCatalog();
    });

    searchInput.addEventListener("input", renderCatalog);
    renderCatalog();
  }

  // 4. Product Detail Modal
  const modal = document.getElementById("product-modal");
  if (modal && typeof PRODUCTS !== "undefined") {
    document.body.addEventListener("click", (e) => {
      const id = e.target.dataset.viewId;
      if (id) {
        const p = PRODUCTS.find((item) => item.id === id);
        if (!p) return;
        document.getElementById("modal-body").innerHTML = `
          <span class="badge">${p.category}</span>
          <h2 style="color:var(--primary);margin-bottom:0.5rem;">${p.name}</h2>
          <p style="margin-bottom:1rem;color:var(--muted);">${p.details}</p>
          <ul style="margin:0 0 1.5rem 1.25rem;color:var(--text);">
            <li><strong>xxxxx:</strong> ${p.cas}</li>
            <li><strong>xxxxx:</strong> ${p.purity}</li>
            <li><strong>xxxxx:</strong> ${p.packaging}</li>
          </ul>
          <div class="card-actions">
            <a class="btn btn-whatsapp" target="_blank" rel="noopener" href="${getWaUrl(`Hello, I would like a quote/MSDS for ${p.name} (CAS: ${p.cas}).`)}">Inquire via WhatsApp</a>
            <a class="btn btn-primary" href="contact.html">Contact Us Form</a>
          </div>
        `;
        modal.classList.add("open");
      }
      if (e.target.classList.contains("modal-close") || e.target === modal) {
        modal.classList.remove("open");
      }
    });
  }

  // 5. Simple Pure-JS FAQ Assistant (No API Key Required)
  const chatToggle = document.getElementById("chat-toggle");
  const chatBox = document.getElementById("chat-box");
  const chatClose = document.getElementById("chat-close");
  const chatMessages = document.getElementById("chat-messages");
  const chatOptions = document.getElementById("chat-options");

  const FAQ = {
    "Request COA / MSDS": "We provide COA, TDS, and MSDS for all listed chemicals. Click the green WhatsApp button or use our Contact Us page with the product name.",
    "MOQ & Bulk Orders": "Minimum order quantities vary by product (typically 25kg jerrycans or 200L drums). Contact our sales team for bulk pricing.",
    "Product Categories": "We supply Solvents, Aroma Chemicals, and Specialty Chemicals. Visit our Products page to browse the full showcase.",
    "Talk to Sales": "You can reach our sales team directly on WhatsApp or via email on the Contact Us page."
  };

  if (chatToggle && chatBox) {
    chatToggle.addEventListener("click", () => chatBox.classList.toggle("open"));
    chatClose.addEventListener("click", () => chatBox.classList.remove("open"));
    chatOptions.innerHTML = Object.keys(FAQ)
      .map((q) => `<button class="chat-chip" data-faq="${q}">${q}</button>`)
      .join("");

    chatOptions.addEventListener("click", (e) => {
      const q = e.target.dataset.faq;
      if (!q) return;
      chatMessages.innerHTML += `<div class="chat-msg user">${q}</div><div class="chat-msg bot">${FAQ[q]}</div>`;
      chatMessages.scrollTop = chatMessages.scrollHeight;
    });
  }
});
(() => {
  // Update these once with real AFC contact details (never overwritten by Excel sync)
  const SITE_CONFIG = {
    companyName: "Aromatic Fine Chemicals",
    shortName: "AFC",
    tagline: "RELIABLE SOLUTIONS FOR INNOVATION",
    whatsappNumber: "60123456789", // country code + number, no '+' or spaces
    email: "sales@aromaticfc.com",
    phone: "+60 0-000 0000",
    address: "Address placeholder",
    hours: "Mon – Fri, 9:00 AM – 6:00 PM"
  };

  const PC_INDUSTRY = "Personal Care & Beauty";
  const DATA = typeof AFC_DATA !== "undefined" ? AFC_DATA : {
    meta: { enteredCount: 0, approvedCount: 0 },
    functionGroups: [],
    industries: [],
    personalCareTiles: [],
    tileMap: {},
    items: []
  };

  const items = DATA.items || [];
  const tileMap = DATA.tileMap || {};

  const esc = (s) =>
    String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const slug = (s) =>
    String(s ?? "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

  const tileOf = (cat) => (cat && tileMap[cat] ? tileMap[cat] : cat);

  const matchesFn = (item, fn) => {
    if (!fn) return true;
    return [item.cat, item.cat2].some((c) => c && (c === fn || tileOf(c) === fn));
  };

  const getWaUrl = (text) =>
    `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(text)}`;

  const urlForFn = (fn) => `products.html?fn=${encodeURIComponent(fn)}`;
  const urlForInd = (ind) =>
    ind === PC_INDUSTRY
      ? "personal-care.html"
      : `products.html?ind=${encodeURIComponent(ind)}`;
  const urlForPcTile = (tile) =>
    `products.html?ind=${encodeURIComponent(PC_INDUSTRY)}&fn=${encodeURIComponent(tile)}`;
  const urlForEnquire = (productName) =>
    `contact.html?product=${encodeURIComponent(productName)}`;

  // Visibility rules: only include categories, groups, industries, tiles, and partners with >= 1 approved product
  const activeCats = new Set();
  items.forEach((p) => {
    if (p.cat) activeCats.add(p.cat);
    if (p.cat2) activeCats.add(p.cat2);
  });

  const visibleGroups = (DATA.functionGroups || [])
    .map(([groupName, cats]) => [groupName, cats.filter((c) => activeCats.has(c))])
    .filter(([, cats]) => cats.length > 0);

  const visibleIndustries = (DATA.industries || []).filter(([indName]) =>
    items.some((p) => (p.inds || []).includes(indName))
  );

  const visiblePcTiles = (DATA.personalCareTiles || []).filter((tile) =>
    items.some(
      (p) =>
        (p.inds || []).includes(PC_INDUSTRY) &&
        [p.cat, p.cat2].some((c) => c && (c === tile || tileOf(c) === tile))
    )
  );

  // Featured partners (branding only)
  const partnerMap = {};
  items.forEach((p) => {
    if (p.par && p.par.toLowerCase() !== "none") {
      partnerMap[p.par] = partnerMap[p.par] || {};
      const sub = p.sub || "Products";
      partnerMap[p.par][sub] = partnerMap[p.par][sub] || [];
      partnerMap[p.par][sub].push(p.name);
    }
  });

  const visiblePartners = Object.keys(partnerMap).map((partnerName) => ({
    name: partnerName,
    slug: slug(partnerName),
    subs: Object.keys(partnerMap[partnerName]).map((sub) => ({
      sub,
      names: partnerMap[partnerName][sub]
    }))
  }));

  // 1. Shared Header & Footer
  function renderHeader(page) {
    const header = document.getElementById("site-header");
    if (!header) return;

    const indMenu = visibleIndustries.length
      ? `
        <li class="nav-item has-dropdown">
          <button type="button" class="nav-trigger" aria-expanded="false">INDUSTRIES &#9662;</button>
          <div class="dropdown-panel">
            <ul class="dropdown-list">
              ${visibleIndustries
                .map(
                  ([name, desc]) => `
                    <li>
                      <a class="dropdown-item" href="${urlForInd(name)}">
                        <span class="dropdown-item-title">${esc(name)}</span>
                        <span class="dropdown-item-desc">${esc(desc)}</span>
                      </a>
                    </li>`
                )
                .join("")}
            </ul>
          </div>
        </li>`
      : "";

    const ingMenu = visibleGroups.length
      ? `
        <li class="nav-item has-dropdown">
          <button type="button" class="nav-trigger" aria-expanded="false">INGREDIENTS &#9662;</button>
          <div class="dropdown-panel mega">
            <div class="mega-grid">
              ${visibleGroups
                .map(
                  ([groupName, cats]) => `
                    <div>
                      <div class="mega-group-title">${esc(groupName)}</div>
                      <ul class="dropdown-list">
                        ${cats
                          .map(
                            (c) => `<li><a class="dropdown-item" href="${urlForFn(c)}">${esc(c)}</a></li>`
                          )
                          .join("")}
                      </ul>
                    </div>`
                )
                .join("")}
            </div>
          </div>
        </li>`
      : "";

    const parMenu = visiblePartners.length
      ? `
        <li class="nav-item has-dropdown">
          <button type="button" class="nav-trigger" aria-expanded="false">FEATURED PARTNERS &#9662;</button>
          <div class="dropdown-panel">
            <ul class="dropdown-list">
              ${visiblePartners
                .map(
                  (g) => `
                    <li>
                      <a class="dropdown-item" href="partners.html#partner-${esc(g.slug)}">
                        <span class="dropdown-item-title">${esc(g.name)}</span>
                      </a>
                    </li>`
                )
                .join("")}
            </ul>
          </div>
        </li>`
      : "";

    header.innerHTML = `
      <div class="container nav-inner">
        <a href="index.html" class="brand" aria-label="${esc(SITE_CONFIG.companyName)} Home">
          <img src="assets/images/logo.png" alt="${esc(SITE_CONFIG.companyName)} Logo">
          <span class="brand-text">
            <span class="brand-name">${esc(SITE_CONFIG.shortName)}</span>
            <span class="brand-tag">${esc(SITE_CONFIG.tagline)}</span>
          </span>
        </a>
        <button type="button" class="menu-toggle" aria-label="Toggle Menu">&#9776;</button>
        <ul class="nav-links">
          <li class="nav-item">
            <a class="nav-link ${page === "about" ? "active" : ""}" href="about.html">ABOUT</a>
          </li>
          ${indMenu}
          ${ingMenu}
          ${parMenu}
          <li class="nav-item">
            <a class="nav-cta" href="contact.html">REQUEST INFORMATION</a>
          </li>
        </ul>
      </div>
    `;

    // Mobile nav + click-to-toggle dropdowns
    const toggleBtn = header.querySelector(".menu-toggle");
    const navList = header.querySelector(".nav-links");
    if (toggleBtn && navList) {
      toggleBtn.addEventListener("click", () => navList.classList.toggle("open"));
    }

    header.querySelectorAll(".nav-trigger").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const item = btn.closest(".nav-item");
        const isOpen = item.classList.contains("open");
        header.querySelectorAll(".nav-item.open").forEach((el) => {
          el.classList.remove("open");
          const t = el.querySelector(".nav-trigger");
          if (t) t.setAttribute("aria-expanded", "false");
        });
        if (!isOpen) {
          item.classList.add("open");
          btn.setAttribute("aria-expanded", "true");
        }
      });
    });

    document.addEventListener("click", (e) => {
      if (!header.contains(e.target)) {
        header.querySelectorAll(".nav-item.open").forEach((el) => {
          el.classList.remove("open");
          const t = el.querySelector(".nav-trigger");
          if (t) t.setAttribute("aria-expanded", "false");
        });
      }
    });
  }

  function renderFooter() {
    const footer = document.getElementById("site-footer");
    if (!footer) return;

    footer.innerHTML = `
      <div class="container">
        <div class="footer-row">
          <div>
            <h4>${esc(SITE_CONFIG.companyName)}</h4>
            <p>${esc(SITE_CONFIG.tagline)}</p>
          </div>
          <ul class="footer-links">
            <li><a href="about.html">About</a></li>
            ${visibleIndustries.some(([n]) => n === PC_INDUSTRY) ? '<li><a href="personal-care.html">Personal Care &amp; Beauty</a></li>' : ""}
            <li><a href="products.html">All Ingredients</a></li>
            ${visiblePartners.length ? '<li><a href="partners.html">Featured Partners</a></li>' : ""}
            <li><a href="contact.html">Request Information</a></li>
          </ul>
        </div>
        <div class="footer-bottom">
          &copy; ${new Date().getFullYear()} ${esc(SITE_CONFIG.companyName)}. All rights reserved.
        </div>
      </div>
    `;
  }

  // 2. Home Page Dynamic Entry Points
  function renderHome() {
    const fnEl = document.getElementById("home-functions");
    const indEl = document.getElementById("home-industries");

    if (fnEl) {
      const fns = visibleGroups.flatMap(([, cats]) => cats);
      fnEl.innerHTML = fns.length
        ? fns.map((f) => `<a class="chip-link" href="${urlForFn(f)}">${esc(f)}</a>`).join("")
        : `<p class="section-subtitle">No approved ingredient categories available yet.</p>`;
    }

    if (indEl) {
      indEl.innerHTML = visibleIndustries.length
        ? visibleIndustries
            .map(([name, desc]) => {
              const count = items.filter((p) => (p.inds || []).includes(name)).length;
              return `
                <a class="tile" href="${urlForInd(name)}">
                  <div>
                    <div class="tile-title">${esc(name)}</div>
                    <div class="tile-meta">${esc(desc)}</div>
                  </div>
                  <div class="tile-arrow">${count} ${count === 1 ? "ingredient" : "ingredients"} &rarr;</div>
                </a>`;
            })
            .join("")
        : `<p class="section-subtitle">No approved industries available yet.</p>`;
    }
  }

  // 3. Personal Care & Beauty Tiles Page (2-click path)
  function renderPersonalCare() {
    const grid = document.getElementById("pc-tiles");
    if (!grid) return;

    if (!visiblePcTiles.length) {
      grid.innerHTML = `<div class="empty-state">No approved Personal Care &amp; Beauty ingredient categories are listed yet.</div>`;
      return;
    }

    grid.innerHTML = visiblePcTiles
      .map((tile) => {
        const count = items.filter(
          (p) => (p.inds || []).includes(PC_INDUSTRY) && matchesFn(p, tile)
        ).length;
        return `
          <a class="tile" href="${urlForPcTile(tile)}">
            <div>
              <div class="tile-title">${esc(tile)}</div>
              <div class="tile-meta">${count} ${count === 1 ? "product" : "products"}</div>
            </div>
            <div class="tile-arrow">View catalogue &rarr;</div>
          </a>`;
      })
      .join("");
  }

  // 4. Catalogue Page (products.html?fn=...&ind=...)
  function renderCatalogue() {
    const grid = document.getElementById("product-grid");
    if (!grid) return;

    const params = new URLSearchParams(window.location.search);
    const fn = params.get("fn") || "";
    const ind = params.get("ind") || "";

    const crumbEl = document.getElementById("cat-crumb");
    const titleEl = document.getElementById("cat-title");
    const descEl = document.getElementById("cat-desc");
    const countEl = document.getElementById("cat-count");
    const appFiltersEl = document.getElementById("app-filters");
    const searchInput = document.getElementById("product-search");

    const baseList = items.filter(
      (p) => matchesFn(p, fn) && (!ind || (p.inds || []).includes(ind))
    );

    const crumbText =
      ind && fn
        ? `INDUSTRIES / ${ind} / ${fn}`
        : ind
        ? `INDUSTRIES / ${ind}`
        : fn
        ? `INGREDIENTS / ${fn}`
        : "INGREDIENTS / ALL";

    const titleText = fn || ind || "All Approved Ingredients";
    const descText =
      fn === "Emollients"
        ? "Explore ingredients for skin feel, moisturisation, spreading and formulation performance."
        : fn
        ? `Explore ${fn.toLowerCase()} ingredients for your formulations.`
        : ind
        ? `Explore ingredient solutions for ${ind}.`
        : "Browse our full range of approved specialty chemical ingredients.";

    if (crumbEl) crumbEl.textContent = crumbText;
    if (titleEl) titleEl.textContent = titleText;
    if (descEl) descEl.textContent = descText;
    document.title = `${titleText} | ${SITE_CONFIG.companyName}`;

    // Build application filter options dynamically from baseList
    const appSet = new Set();
    baseList.forEach((p) => {
      if (p.skin) appSet.add("Skin Care");
      if (p.hair) appSet.add("Hair Care");
      (p.oth || []).forEach((tag) => appSet.add(tag));
    });
    const appOptions = ["All", ...Array.from(appSet)];
    let activeApp = "All";

    if (appFiltersEl) {
      appFiltersEl.innerHTML =
        appOptions.length > 1
          ? appOptions
              .map(
                (a) =>
                  `<button type="button" class="filter-btn ${a === "All" ? "active" : ""}" data-app="${esc(a)}">${esc(a === "All" ? "All Applications" : a)}</button>`
              )
              .join("")
          : "";
    }

    const createCard = (p) => {
      const tags = [
        p.skin ? "Skin Care" : "",
        p.hair ? "Hair Care" : "",
        ...(p.oth || [])
      ].filter(Boolean);

      const fnLabel = p.cat2 ? `${p.cat} · ${p.cat2}` : p.cat;

      return `
        <article class="card">
          <div class="card-body">
            <h2 class="card-title">${esc(p.name)}</h2>
            <p class="card-inci"><strong>INCI:</strong> ${esc(p.inci || "—")}</p>
            <p class="card-fn">Function: ${esc(fnLabel || "—")}</p>
            ${p.desc ? `<p class="card-desc">${esc(p.desc)}</p>` : ""}
            ${tags.length ? `<p class="card-tags"><strong>Applications:</strong> ${esc(tags.join("  ·  "))}</p>` : ""}
            <div class="card-actions">
              <a class="btn btn-primary" href="${urlForEnquire(p.name)}">Enquire</a>
            </div>
          </div>
        </article>
      `;
    };

    const draw = () => {
      const q = (searchInput?.value || "").trim().toLowerCase();
      const filtered = baseList.filter((p) => {
        const pTags = [
          p.skin ? "Skin Care" : "",
          p.hair ? "Hair Care" : "",
          ...(p.oth || [])
        ].filter(Boolean);

        const okApp = activeApp === "All" || pTags.includes(activeApp);
        const okQuery =
          !q ||
          (p.name || "").toLowerCase().includes(q) ||
          (p.inci || "").toLowerCase().includes(q) ||
          (p.cat || "").toLowerCase().includes(q) ||
          (p.cat2 || "").toLowerCase().includes(q) ||
          (p.desc || "").toLowerCase().includes(q);
        return okApp && okQuery;
      });

      if (countEl) {
        countEl.textContent = `Showing ${filtered.length} ${filtered.length === 1 ? "product" : "products"}`;
      }

      grid.innerHTML = filtered.length
        ? filtered.map(createCard).join("")
        : `<div class="empty-state">No approved products match this selection.</div>`;
    };

    if (appFiltersEl) {
      appFiltersEl.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-app]");
        if (!btn) return;
        activeApp = btn.dataset.app;
        appFiltersEl.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        draw();
      });
    }

    if (searchInput) {
      searchInput.addEventListener("input", draw);
    }

    draw();
  }

  // 5. Featured Partners Page (Branding only)
  function renderPartners() {
    const container = document.getElementById("partners-grid");
    if (!container) return;

    if (!visiblePartners.length) {
      container.innerHTML = `<div class="empty-state">No featured partner portfolios are currently published.</div>`;
      return;
    }

    container.innerHTML = visiblePartners
      .map(
        (g) => `
          <article class="card" id="partner-${esc(g.slug)}">
            <div class="card-body">
              <h2 class="card-title">${esc(g.name)}</h2>
              ${g.subs
                .map(
                  (s) => `
                    <div class="partner-sub">
                      <div class="partner-sub-title">${esc(s.sub)}</div>
                      <div class="partner-products">${esc(s.names.join("  ·  "))}</div>
                    </div>`
                )
                .join("")}
              <div class="card-actions">
                <a class="btn btn-outline" href="${urlForEnquire(g.name + " Portfolio")}">Request Partner Information</a>
              </div>
            </div>
          </article>`
      )
      .join("");
  }

  // 6. Contact / Request Information Page
  function renderContact() {
    const params = new URLSearchParams(window.location.search);
    const prefillProduct = params.get("product") || "";
    const prodInput = document.getElementById("inquiry-product");
    if (prodInput && prefillProduct) {
      prodInput.value = prefillProduct;
    }

    const emailEl = document.getElementById("contact-email");
    const phoneEl = document.getElementById("contact-phone");
    const addrEl = document.getElementById("contact-address");
    const hoursEl = document.getElementById("contact-hours");
    const waEl = document.getElementById("contact-wa");

    if (emailEl) emailEl.textContent = SITE_CONFIG.email;
    if (phoneEl) phoneEl.textContent = SITE_CONFIG.phone;
    if (addrEl) addrEl.textContent = SITE_CONFIG.address;
    if (hoursEl) hoursEl.textContent = SITE_CONFIG.hours;
    if (waEl) {
      const msg = prefillProduct
        ? `Hello ${SITE_CONFIG.companyName}, I would like to request information regarding ${prefillProduct}.`
        : `Hello ${SITE_CONFIG.companyName}, I would like to make an inquiry.`;
      waEl.href = getWaUrl(msg);
    }

    const form = document.getElementById("inquiry-form");
    const status = document.getElementById("inquiry-status");
    if (form && status) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const productName = (prodInput?.value || "").trim();
        status.hidden = false;
        status.textContent = productName
          ? `Request recorded (static preview) for "${productName}". Connect this form to your backend or email service before launch.`
          : "Request recorded (static preview). Connect this form to your backend or email service before launch.";
      });
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    const page = document.body.dataset.page || "";
    renderHeader(page);
    renderFooter();

    if (page === "home") renderHome();
    if (page === "personal-care") renderPersonalCare();
    if (page === "products") renderCatalogue();
    if (page === "partners") renderPartners();
    if (page === "contact") renderContact();
  });
})();