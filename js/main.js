document.addEventListener("DOMContentLoaded", () => {
  const SITE_CONFIG = {
    companyName: "Aromatic Fine Chemicals",
    shortName: "AFC",
    tagline: "RELIABLE SOLUTIONS FOR INNOVATION",
    email: "csaromatic@aromaticfc.com",
    phone: "+6012-902-2632",
    address: "12, Jalan Eco Perindustrian 1/5C, Eco Perindustrian 5, 42300 Bandar Puncak Alam, Selangor, Malaysia",
    hours: "Mon - Fri, 9:00 AM - 6:00 PM"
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

  const tileOf = (cat) => (cat && tileMap[cat] ? tileMap[cat] : cat);

  const matchesFn = (item, fn) => {
    if (!fn) return true;
    return [item.cat, item.cat2].some((c) => c && (c === fn || tileOf(c) === fn));
  };

  const urlForFn = (fn) => `products.html?fn=${encodeURIComponent(fn)}`;
  const urlForGroup = (group) => `products.html?group=${encodeURIComponent(group)}`;
  const urlForInd = (ind) =>
    ind === PC_INDUSTRY
      ? "personal-care.html"
      : `products.html?ind=${encodeURIComponent(ind)}`;
  const urlForPcTile = (tile) =>
    `products.html?ind=${encodeURIComponent(PC_INDUSTRY)}&fn=${encodeURIComponent(tile)}`;
  const urlForEnquire = (productName) =>
    `contact.html?product=${encodeURIComponent(productName)}`;

  // Build visible menus & tiles strictly from approved items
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

  // Featured partners (branding only; never shown on product cards or URLs)
  const partnerMap = {};
  items.forEach((p) => {
    if (p.par && p.par.toLowerCase() !== "none") {
      partnerMap[p.par] = partnerMap[p.par] || { subs: new Set(), cats: new Set() };
      if (p.sub) partnerMap[p.par].subs.add(p.sub);
      if (p.cat) partnerMap[p.par].cats.add(p.cat);
    }
  });

  const visiblePartners = Object.keys(partnerMap).map((name) => ({
    name,
    initial: name.trim().charAt(0).toUpperCase(),
    subs: Array.from(partnerMap[name].subs),
    cats: Array.from(partnerMap[name].cats)
  }));

  // Helper: highlight the final word/phrase of a heading in yellow
  function highlightLastPhrase(text) {
    const clean = String(text || "").trim();
    if (!clean) return "";
    if (clean.includes("&")) {
      const idx = clean.indexOf("&");
      return `${esc(clean.slice(0, idx).trim())} <span class="hl-yellow">${esc(clean.slice(idx).trim())}</span>`;
    }
    const parts = clean.split(/\s+/);
    if (parts.length === 1) {
      return `<span class="hl-yellow">${esc(parts[0])}</span>`;
    }
    const last = parts.pop();
    return `${esc(parts.join(" "))} <span class="hl-yellow">${esc(last)}</span>`;
  }

  // Reusable industry tile grid renderer (used on index.html and industries.html)
  function renderIndustryGrid(targetEl) {
    if (!targetEl) return;
    targetEl.innerHTML = visibleIndustries.length
      ? visibleIndustries
          .map(([name, desc], idx) => `
            <a class="tile-card" href="${urlForInd(name)}">
              <h3>${esc(name)}</h3>
              <div class="tile-foot">
                <span class="tile-foot-text">${esc(desc)}</span>
                <span class="circle-arrow ${idx === 0 ? "is-yellow" : ""}">&rarr;</span>
              </div>
            </a>`)
          .join("")
      : `<div class="empty-state">No approved industries available yet.</div>`;
  }

  // 1. Shared Header & Footer
  function renderHeader(page) {
    const header = document.getElementById("site-header");
    if (!header) return;

    const params = new URLSearchParams(window.location.search);
    const hasIndParam = Boolean(params.get("ind"));

    const indActive =
      page === "industries" ||
      page === "personal-care" ||
      (page === "products" && hasIndParam);
    const ingActive =
      page === "ingredients" ||
      (page === "products" && !hasIndParam);

    const indMenu = visibleIndustries.length
      ? `
        <li class="nav-item has-dropdown">
          <a class="nav-pill ${indActive ? "active" : ""}" href="industries.html">INDUSTRIES</a>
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
        <li class="nav-item has-mega">
          <a class="nav-pill ${ingActive ? "active" : ""}" href="ingredients.html">INGREDIENTS</a>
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
        <li class="nav-item">
          <a class="nav-pill ${page === "partners" ? "active" : ""}" href="partners.html">FEATURED PARTNERS</a>
        </li>`
      : "";

    header.innerHTML = `
      <div class="container nav-inner">
        <a href="index.html" class="brand" aria-label="${esc(SITE_CONFIG.companyName)} Home">
          <span class="brand-mark">AFC</span>
          <span class="brand-tagline">
            <span>RELIABLE SOLUTIONS</span>
            <span>FOR INNOVATION</span>
          </span>
        </a>
        <button type="button" class="menu-toggle" aria-label="Toggle Menu">&#9776;</button>
        <ul class="nav-links">
          <li class="nav-item">
            <a class="nav-pill ${page === "about" ? "active" : ""}" href="about.html">ABOUT</a>
          </li>
          ${indMenu}
          ${ingMenu}
          ${parMenu}
          <li class="nav-item">
            <a class="nav-cta" href="contact.html">REQUEST INFORMATION &rarr;</a>
          </li>
        </ul>
      </div>
    `;

    const toggleBtn = header.querySelector(".menu-toggle");
    const navList = header.querySelector(".nav-links");
    if (toggleBtn && navList) {
      toggleBtn.addEventListener("click", () => navList.classList.toggle("open"));
    }
  }

  function renderFooter() {
    const footer = document.getElementById("site-footer");
    if (!footer) return;
    footer.innerHTML = `
      <div class="container footer-inner">
        <span class="footer-brand">${esc(SITE_CONFIG.shortName)}</span>
        <span class="footer-tagline">Reliable solutions for innovation</span>
      </div>
    `;
  }

  // 2. Home Page
  function renderHome() {
    const fnEl = document.getElementById("home-functions");
    const indEl = document.getElementById("home-industries");

    if (fnEl) {
      const fns = visibleGroups.flatMap(([, cats]) => cats);
      fnEl.innerHTML = fns.length
        ? fns.map((f) => `<a class="sage-chip" href="${urlForFn(f)}">${esc(f)}</a>`).join("")
        : `<span class="stat-label">No approved ingredient categories available yet.</span>`;
    }

    renderIndustryGrid(indEl);
  }

  // 2b. Dedicated Industries Landing Page (industries.html)
  function renderIndustriesPage() {
    renderIndustryGrid(document.getElementById("industries-page-grid"));
  }

  // 2c. Dedicated Ingredients Function Group Tiles Page (ingredients.html)
  function renderIngredientsPage() {
    const grid = document.getElementById("fn-group-tiles");
    if (!grid) return;

    if (!visibleGroups.length) {
      grid.innerHTML = `<div class="empty-state" style="grid-column: 1 / -1;">No approved ingredient function groups are listed yet.</div>`;
      return;
    }

    grid.innerHTML = visibleGroups
      .map(([groupName, cats], idx) => {
        const isSage = idx % 3 === 1;
        return `
          <a class="tile-card ${isSage ? "is-sage" : ""}" href="${urlForGroup(groupName)}">
            <div>
              <h3>${esc(groupName)}</h3>
              <p class="tile-sublist">${cats.map(esc).join(" &middot; ")}</p>
            </div>
            <div class="tile-foot">
              <span class="tile-foot-text">View ingredients</span>
              <span class="circle-arrow ${idx === 0 ? "is-yellow" : ""}">&rarr;</span>
            </div>
          </a>`;
      })
      .join("");
  }

  // 3. Personal Care & Beauty Tiles Page (2-click path)
  function renderPersonalCare() {
    const grid = document.getElementById("pc-tiles");
    if (!grid) return;

    if (!visiblePcTiles.length) {
      grid.innerHTML = `<div class="empty-state">No approved Personal Care &amp; Beauty ingredient categories are listed yet.</div>`;
      return;
    }

    const tilesHtml = visiblePcTiles
      .map((tile, idx) => {
        const isSage = idx % 3 === 1;
        return `
          <a class="tile-card ${isSage ? "is-sage" : ""}" href="${urlForPcTile(tile)}">
            <h3>${esc(tile)}</h3>
            <div class="tile-foot">
              <span class="tile-foot-text">View ingredients</span>
              <span class="circle-arrow ${idx === 0 ? "is-yellow" : ""}">&rarr;</span>
            </div>
          </a>`;
      })
      .join("");

    const ctaTileHtml = `
      <a class="tile-card is-charcoal" href="contact.html">
        <h3>Need something else?</h3>
        <div class="tile-foot">
          <span class="tile-foot-text">Request information</span>
          <span class="circle-arrow is-yellow">&rarr;</span>
        </div>
      </a>`;

    grid.innerHTML = tilesHtml + ctaTileHtml;
  }

  // 4. Catalogue Page (products.html?fn=...&ind=...&group=...)
  function renderCatalogue() {
    const grid = document.getElementById("product-grid");
    if (!grid) return;

    const params = new URLSearchParams(window.location.search);
    let activeFn = params.get("fn") || "";
    const ind = params.get("ind") || "";
    const group = params.get("group") || "";

    const crumbEl = document.getElementById("cat-crumb");
    const titleEl = document.getElementById("cat-title");
    const descEl = document.getElementById("cat-desc");
    const fnFiltersEl = document.getElementById("fn-filters");
    const appRowEl = document.getElementById("app-filter-row");
    const appFiltersEl = document.getElementById("app-filters");

    const groupEntry = (DATA.functionGroups || []).find(([gName]) => gName === group);
    const groupCats = groupEntry ? groupEntry[1] : [];

    // Scope items by industry or function group
    const scopeItems = items.filter((p) => {
      const matchInd = !ind || (p.inds || []).includes(ind);
      const matchGrp = !group || groupCats.some((c) => matchesFn(p, c));
      return matchInd && matchGrp;
    });

    // Available function pills in this scope
    const fnSet = new Set();
    scopeItems.forEach((p) => {
      if (p.cat && (!group || groupCats.includes(p.cat))) {
        fnSet.add(ind === PC_INDUSTRY ? tileOf(p.cat) : p.cat);
      }
      if (p.cat2 && (!group || groupCats.includes(p.cat2))) {
        fnSet.add(ind === PC_INDUSTRY ? tileOf(p.cat2) : p.cat2);
      }
    });
    if (activeFn) fnSet.add(activeFn);
    const fnOptions = ["", ...Array.from(fnSet)];

    // Available application pills in this scope
    const appSet = new Set();
    scopeItems.forEach((p) => {
      if (p.skin) appSet.add("Skin Care");
      if (p.hair) appSet.add("Hair Care");
      (p.oth || []).forEach((tag) => appSet.add(tag));
    });
    const appOptions = Array.from(appSet);
    let activeApp = "";

    const updateHeading = () => {
      const crumbText =
        ind && activeFn
          ? `INDUSTRIES / ${ind} / ${activeFn}`
          : ind
          ? `INDUSTRIES / ${ind}`
          : group && activeFn
          ? `INGREDIENTS / ${group} / ${activeFn}`
          : group
          ? `INGREDIENTS / ${group}`
          : activeFn
          ? `INGREDIENTS / ${activeFn}`
          : "INGREDIENTS / ALL";

      const rawTitle = activeFn || group || ind || "All Ingredients";
      const descText = ind
        ? `Discover ingredients for innovative ${ind.toLowerCase()} formulations.`
        : group && !activeFn
        ? `Explore ${group.toLowerCase()} ingredients for your formulations.`
        : activeFn
        ? `Explore ${activeFn.toLowerCase()} ingredients for your formulations.`
        : "Discover specialty ingredients across all approved categories.";

      if (crumbEl) crumbEl.textContent = crumbText;
      if (titleEl) titleEl.innerHTML = highlightLastPhrase(rawTitle);
      if (descEl) descEl.textContent = descText;
      document.title = `${rawTitle} | ${SITE_CONFIG.companyName}`;
    };

    const renderFilterBars = () => {
      if (fnFiltersEl) {
        fnFiltersEl.innerHTML = fnOptions
          .map((fnVal) => {
            const label = fnVal || "All functions";
            const isAct = fnVal === activeFn;
            return `<button type="button" class="filter-pill ${isAct ? "active" : ""}" data-fn-opt="${esc(fnVal)}">${esc(label)}</button>`;
          })
          .join("");
      }

      if (appRowEl && appFiltersEl) {
        if (appOptions.length) {
          appRowEl.hidden = false;
          appFiltersEl.innerHTML = appOptions
            .map((appVal) => {
              const isAct = appVal === activeApp;
              return `<button type="button" class="filter-pill ${isAct ? "active" : ""}" data-app-opt="${esc(appVal)}">${esc(appVal)}</button>`;
            })
            .join("");
        } else {
          appRowEl.hidden = true;
        }
      }
    };

    const renderProducts = () => {
      updateHeading();
      const filtered = scopeItems.filter((p) => {
        const matchFn = matchesFn(p, activeFn);
        const tags = [
          p.skin ? "Skin Care" : "",
          p.hair ? "Hair Care" : "",
          ...(p.oth || [])
        ].filter(Boolean);
        const matchApp = !activeApp || tags.includes(activeApp);
        return matchFn && matchApp;
      });

      if (!filtered.length) {
        grid.innerHTML = `<div class="empty-state" style="grid-column: 1 / -1;">No approved ingredients match the selected filter.</div>`;
        return;
      }

      grid.innerHTML = filtered
        .map((p) => {
          const tags = [
            p.skin ? "Skin Care" : "",
            p.hair ? "Hair Care" : "",
            ...(p.oth || [])
          ].filter(Boolean);

          const primaryBadge = ind === PC_INDUSTRY ? tileOf(p.cat) : p.cat;
          const inciLine = p.inci ? esc(p.inci) : "&mdash;";

          return `
            <article class="product-card">
              <div>
                <span class="sage-chip-sm">${esc(primaryBadge)}</span>
                <h3>${esc(p.name)}</h3>
                <p class="product-inci">INCI: ${inciLine}</p>
                ${tags.length ? `<div class="product-apps">${tags.map(esc).join(" &middot; ")}</div>` : ""}
                ${p.desc ? `<p class="product-desc">${esc(p.desc)}</p>` : ""}
              </div>
              <a class="btn btn-charcoal btn-block-between" href="${urlForEnquire(p.name)}">
                <span>Enquire about product</span>
                <span>&rarr;</span>
              </a>
            </article>`;
        })
        .join("");
    };

    if (fnFiltersEl) {
      fnFiltersEl.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-fn-opt]");
        if (!btn) return;
        activeFn = btn.dataset.fnOpt;
        renderFilterBars();
        renderProducts();
      });
    }

    if (appFiltersEl) {
      appFiltersEl.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-app-opt]");
        if (!btn) return;
        const val = btn.dataset.appOpt;
        activeApp = activeApp === val ? "" : val;
        renderFilterBars();
        renderProducts();
      });
    }

    renderFilterBars();
    renderProducts();
  }

  // 5. Featured Partners Page (branding only)
  function renderPartners() {
    const grid = document.getElementById("partners-grid");
    if (!grid) return;

    if (!visiblePartners.length) {
      grid.innerHTML = `<div class="empty-state" style="grid-column: 1 / -1;">No featured partners are currently listed.</div>`;
      return;
    }

    grid.innerHTML = visiblePartners
      .map((partner) => {
        const pills = partner.subs.length ? partner.subs : partner.cats;
        const summary = partner.subs.length
          ? `${partner.subs.join(" and ")} solutions.`
          : `${partner.cats.join(", ")} portfolio.`;
        const targetFn = partner.cats[0] || "";
        const targetHref = targetFn ? urlForFn(targetFn) : "products.html";

        return `
          <article class="partner-card">
            <div>
              <div class="partner-head">
                <span class="partner-avatar">${esc(partner.initial)}</span>
                <h3>${esc(partner.name)}</h3>
              </div>
              <p class="partner-summary">${esc(summary)}</p>
              <div class="partner-tags">
                ${pills.map((t) => `<span class="partner-tag">${esc(t)}</span>`).join("")}
              </div>
            </div>
            <a class="btn btn-charcoal btn-block-between" href="${targetHref}">
              <span>Explore selected portfolio</span>
              <span>&rarr;</span>
            </a>
          </article>`;
      })
      .join("");
  }

  // 6. Contact / Request Information Page (Email + Phone Call)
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
    const emailBtn = document.getElementById("contact-email-btn");
    const callBtn = document.getElementById("contact-call-btn");
    const telHref = `tel:${SITE_CONFIG.phone.replace(/[^+\d]/g, "")}`;

    if (emailEl) {
      emailEl.innerHTML = `<a href="mailto:${esc(SITE_CONFIG.email)}">${esc(SITE_CONFIG.email)}</a>`;
    }
    if (phoneEl) {
      phoneEl.innerHTML = `<a href="${esc(telHref)}">${esc(SITE_CONFIG.phone)}</a>`;
    }
    if (addrEl) addrEl.textContent = SITE_CONFIG.address;
    if (hoursEl) hoursEl.textContent = SITE_CONFIG.hours;

    if (emailBtn) {
      const subject = prefillProduct
        ? `Product Inquiry: ${prefillProduct}`
        : `General Inquiry - ${SITE_CONFIG.companyName}`;
      const body = prefillProduct
        ? `Hello ${SITE_CONFIG.companyName},\n\nI would like to request information regarding ${prefillProduct}.\n\nBest regards,`
        : `Hello ${SITE_CONFIG.companyName},\n\nI would like to make an inquiry.\n\nBest regards,`;
      emailBtn.href = `mailto:${SITE_CONFIG.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    }
    if (callBtn) {
      callBtn.href = telHref;
    }

    const form = document.getElementById("inquiry-form");
    const status = document.getElementById("inquiry-status");
    if (form && status) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const nameVal = (document.getElementById("inquiry-name")?.value || "").trim();
        const companyVal = (document.getElementById("inquiry-company")?.value || "").trim();
        const emailVal = (document.getElementById("inquiry-email")?.value || "").trim();
        const productVal = (prodInput?.value || "").trim();
        const msgVal = (document.getElementById("inquiry-message")?.value || "").trim();

        const subject = productVal
          ? `Product Inquiry: ${productVal}`
          : `Website Inquiry from ${nameVal || "Prospective Client"}`;
        const body = [
          `Name: ${nameVal}`,
          companyVal ? `Company: ${companyVal}` : "",
          `Email: ${emailVal}`,
          productVal ? `Product / Topic: ${productVal}` : "",
          "",
          msgVal
        ].filter((line, idx, arr) => line !== "" || arr[idx - 1] !== "").join("\n");

        status.hidden = false;
        status.textContent = `Opening your email client to send this inquiry to ${SITE_CONFIG.email}...`;
        window.location.href = `mailto:${SITE_CONFIG.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      });
    }
  }

  const page = document.body.dataset.page || "home";
  renderHeader(page);
  renderFooter();
  if (page === "home") renderHome();
  if (page === "industries") renderIndustriesPage();
  if (page === "ingredients") renderIngredientsPage();
  if (page === "personal-care") renderPersonalCare();
  if (page === "products") renderCatalogue();
  if (page === "partners") renderPartners();
  if (page === "contact") renderContact();
});