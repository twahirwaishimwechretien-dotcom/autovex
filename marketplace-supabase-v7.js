
// ==========================================
// AUTOVEX MARKETPLACE
// LIVE SUPABASE INVENTORY
// NORMAL PRODUCT PHOTO DETAILS VIEW
// ==========================================

const marketplaceContainer = document.querySelector(".products");
const searchInput = document.getElementById("productSearch");
const searchButton = document.getElementById("searchButton");
const searchResults = document.getElementById("searchResults");

const whatsappNumber = "971566479272";

let marketplaceParts = [];
let previouslyFocusedElement = null;

// ==========================================
// 3D MODELS
// Only products with a real 3D model get a 3D option.
// To add another model later, add one line below.
// ==========================================

const MODEL_RULES = [
    { keywords: ["fuel pump"], src: "models/fuel-pump.html", part: "fuel" },
    { keywords: ["brake disc", "brake rotor", "brake pad", "brake caliper"], src: "models/viewer4.html?part=brake", part: "brake" },
    { keywords: ["spark plug"], src: "models/viewer4.html?part=plug", part: "plug" },
    { keywords: ["radiator"], src: "models/viewer4.html?part=radiator", part: "radiator" },
    { keywords: ["car battery", "battery"], src: "models/viewer4.html?part=battery", part: "battery" },
    { keywords: ["shock absorber", "shock"], src: "models/viewer4.html?part=shock", part: "shock" },
    { keywords: ["timing belt", "timing gear", "timing chain"], src: "models/viewer4.html?part=gears", part: "gears" },
    { keywords: ["oil filter", "fuel filter"], src: "models/viewer4.html?part=filter", part: "filter" },
    { keywords: ["air filter"], src: "models/viewer4.html?part=airfilter", part: "airfilter" },
    { keywords: ["clutch"], src: "models/viewer4.html?part=clutch", part: "clutch" },
    { keywords: ["headlight"], src: "models/viewer4.html?part=headlight", part: "headlight" },
    { keywords: ["control arm"], src: "models/viewer4.html?part=arm", part: "arm" },
    { keywords: ["ball joint"], src: "models/viewer4.html?part=joint", part: "joint" },
    { keywords: ["tie rod"], src: "models/viewer4.html?part=tierod", part: "tierod" },
    { keywords: ["wheel bearing"], src: "models/viewer4.html?part=bearing", part: "bearing" },
    { keywords: ["ignition coil"], src: "models/viewer4.html?part=coil", part: "coil" },
    { keywords: ["air flow", "maf"], src: "models/viewer4.html?part=maf", part: "maf" },
    { keywords: ["oxygen sensor", "o2 sensor"], src: "models/viewer4.html?part=sensor", part: "sensor" },
    { keywords: ["compressor"], src: "models/viewer4.html?part=compressor", part: "compressor" },
    { keywords: ["thermostat"], src: "models/viewer4.html?part=thermostat", part: "thermostat" },
    { keywords: ["injector"], src: "models/viewer4.html?part=injector", part: "injector" },
    { keywords: ["oil pump"], src: "models/viewer4.html?part=oilpump", part: "oilpump" },
    { keywords: ["axle"], src: "models/viewer4.html?part=axle", part: "axle" },
    { keywords: ["engine mount", "motor mount"], src: "models/viewer4.html?part=mount", part: "mount" },
    { keywords: ["gasket"], src: "models/viewer4.html?part=gasket", part: "gasket" },
    { keywords: ["steering pump"], src: "models/viewer4.html?part=steerpump", part: "steerpump" },
    { keywords: ["sway bar"], src: "models/viewer4.html?part=swaylink", part: "swaylink" },
    { keywords: ["steering rack"], src: "models/viewer4.html?part=steeringrack", part: "steeringrack" },
    { keywords: ["side mirror", "mirror"], src: "models/viewer4.html?part=mirror", part: "mirror" },
    { keywords: ["starter"], src: "models/viewer4.html?part=starter", part: "starter" },
    { keywords: ["alternator"], src: "models/viewer4.html?part=alternator", part: "alternator" }
];

function findModel(part) {
    const text = String(part.name || "").toLowerCase();

    for (let i = 0; i < MODEL_RULES.length; i++) {
        const rule = MODEL_RULES[i];

        for (let k = 0; k < rule.keywords.length; k++) {
            if (text.includes(rule.keywords[k])) {
                return rule;
            }
        }
    }

    return null;
}

// ==========================================
// WHATSAPP ENQUIRY
// ==========================================

function createWhatsAppLink(part) {
    const message =
        "Hello AUTOVEX, I would like to enquire about this product.\n\n" +
        "Product: " + (part.name || "Automotive part") + "\n" +
        "Condition: " + (part.condition || "Not specified") + "\n" +
        "Part Number: " + (part.part_number || "Not provided") + "\n\n" +
        "Please confirm the current price, availability and vehicle compatibility.";

    return "https://wa.me/" + whatsappNumber +
        "?text=" + encodeURIComponent(message);
}

// ==========================================
// PRODUCT CARD
// ==========================================

function createProductCard(part) {
    const card = document.createElement("article");
    card.className = "product-card";

    card.dataset.search = [
        part.name,
        part.description,
        part.category,
        part.condition,
        part.manufacturer,
        part.part_number,
        part.vehicle_brand,
        part.vehicle_model,
        part.vehicle_year
    ].filter(Boolean).join(" ").toLowerCase();

    const imageWrapper = document.createElement("div");
    imageWrapper.className = "product-image-wrapper";
    imageWrapper.style.cursor = "pointer";
    imageWrapper.setAttribute("role", "button");
    imageWrapper.setAttribute("tabindex", "0");
    imageWrapper.setAttribute(
        "aria-label",
        "View details for " + (part.name || "automotive part")
    );

    const image = document.createElement("img");
    image.alt = part.name || "AUTOVEX automotive spare part";
    image.loading = "lazy";

    if (part.image_url) {
        image.src = part.image_url;

        image.onerror = function() {
            imageWrapper.classList.add("image-unavailable");
            image.alt = "Product image unavailable";
        };
    } else {
        imageWrapper.classList.add("image-unavailable");
        image.alt = "No product image available";
    }

    imageWrapper.appendChild(image);

    const model = findModel(part);

    if (model && model.part) {
        card.setAttribute("data-av-part", model.part);
    }

    imageWrapper.addEventListener("click", function() {
        openProductModal(part);
    });

    imageWrapper.addEventListener("keydown", function(event) {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openProductModal(part);
        }
    });

    card.appendChild(imageWrapper);

    const category = document.createElement("span");
    category.className = "product-category";
    category.textContent = part.category || "AUTOMOTIVE SPARE PART";
    card.appendChild(category);

    const name = document.createElement("h3");
    name.textContent = part.name || "Automotive Part";
    card.appendChild(name);

    const description = document.createElement("p");
    description.className = "product-description";
    description.textContent =
        part.description || "Contact AUTOVEX for more product information.";
    card.appendChild(description);

    const condition = document.createElement("span");
    condition.className = "product-condition";

    const conditionValue = String(
        part.condition || "NOT SPECIFIED"
    ).toUpperCase();

    condition.textContent = conditionValue;

    condition.classList.add(
        conditionValue === "NEW"
            ? "condition-new"
            : conditionValue === "USED"
                ? "condition-used"
                : "condition-other"
    );

    card.appendChild(condition);

    const price = document.createElement("h4");
    price.className = "product-price";
    price.textContent = "ASK FOR PRICE";
    card.appendChild(price);

    const actions = document.createElement("div");
    actions.className = "product-actions";

    const detailsButton = document.createElement("button");
    detailsButton.type = "button";
    detailsButton.className = "product-details-btn";
    detailsButton.textContent = "VIEW DETAILS";

    detailsButton.addEventListener("click", function() {
        openProductModal(part);
    });

    const enquiryButton = document.createElement("a");
    enquiryButton.className = "product-btn";
    enquiryButton.textContent = "ENQUIRE ON WHATSAPP";
    enquiryButton.href = createWhatsAppLink(part);
    enquiryButton.target = "_blank";
    enquiryButton.rel = "noopener noreferrer";

    actions.append(detailsButton, enquiryButton);


    card.appendChild(actions);

    return card;
}

// ==========================================
// MODAL TEXT
// ==========================================

function setShowcaseText(id, value, fallback) {
    const element = document.getElementById(id);

    if (element) {
        element.textContent = value || fallback;
    }
}

// ==========================================
// 3D VIEWER HELPERS
// ==========================================

function clear3DViewer() {
    const showcase = document.querySelector(".showcase-visual");

    if (!showcase) return;

    showcase.classList.remove("showcase-3d-active");

    showcase
        .querySelectorAll(".autovex-3d-frame, .av3d-bar, .av3d-open")
        .forEach(function(element) {
            element.remove();
        });
}

function add3DButton(part, model) {
    const showcase = document.querySelector(".showcase-visual");

    if (!showcase || showcase.querySelector(".av3d-open")) return;

    const button = document.createElement("button");
    button.type = "button";
    button.className = "av3d-open";
    button.textContent = "VIEW IN 3D";

    button.addEventListener("click", function() {
        show3DViewer(part, model);
    });

    showcase.appendChild(button);
}

function show3DViewer(part, model) {
    const showcase = document.querySelector(".showcase-visual");

    if (!showcase) return;

    clear3DViewer();

    const frame = document.createElement("iframe");
    frame.className = "autovex-3d-frame";
    frame.title = "3D view of " + (part.name || "automotive part");
    frame.setAttribute("allowfullscreen", "");
    frame.src = model.src;

    showcase.appendChild(frame);
    showcase.classList.add("showcase-3d-active");

    const bar = document.createElement("div");
    bar.className = "av3d-bar";

    const title = document.createElement("span");
    title.className = "av3d-title";
    title.textContent = part.name || "Automotive part";

    const back = document.createElement("button");
    back.type = "button";
    back.className = "av3d-back";
    back.textContent = "VIEW PHOTO";

    back.addEventListener("click", function() {
        showProductImage(part);
        add3DButton(part, model);
    });

    const enquire = document.createElement("a");
    enquire.className = "av3d-enquire";
    enquire.textContent = "ENQUIRE ON WHATSAPP";
    enquire.href = createWhatsAppLink(part);
    enquire.target = "_blank";
    enquire.rel = "noopener noreferrer";

    bar.append(title, back, enquire);
    showcase.appendChild(bar);
}

// ==========================================
// SHOW NORMAL PRODUCT PHOTO
// ==========================================

function showProductImage(part) {
    const modalImage = document.getElementById("modalImage");
    const showcase = document.querySelector(".showcase-visual");

    if (!modalImage) {
        console.error("AUTOVEX: #modalImage was not found.");
        return;
    }

    modalImage.onerror = null;
    modalImage.onload = null;

    modalImage.classList.remove("image-missing");
    modalImage.style.display = "block";
    modalImage.style.visibility = "visible";
    modalImage.style.opacity = "1";

    modalImage.alt = part.name || "AUTOVEX automotive spare part";

    if (showcase) {
        showcase.classList.remove(
            "image-unavailable",
            "showcase-3d-active"
        );

        const caption = showcase.querySelector(
            ".showcase-image-caption"
        );

        if (caption) {
            caption.style.display = "";
        }

        clear3DViewer();
    }

    if (!part.image_url) {
        modalImage.removeAttribute("src");
        modalImage.classList.add("image-missing");

        if (showcase) {
            showcase.classList.add("image-unavailable");
        }

        return;
    }

    modalImage.onerror = function() {
        modalImage.classList.add("image-missing");

        if (showcase) {
            showcase.classList.add("image-unavailable");
        }

        console.error("AUTOVEX: Product image could not be loaded.");
    };

    modalImage.onload = function() {
        modalImage.classList.remove("image-missing");

        if (showcase) {
            showcase.classList.remove("image-unavailable");
        }
    };

    modalImage.src = part.image_url;
}

// ==========================================
// OPEN PRODUCT DETAILS
// ==========================================

function openProductModal(part, mode) {
    const modal = document.getElementById("productModal");

    if (!modal) {
        console.error("AUTOVEX: #productModal was not found.");
        return;
    }

    previouslyFocusedElement = document.activeElement;

    // Always start with the actual product photo.
    showProductImage(part);

    // Products with a real 3D model also get a 3D option.
    const model = findModel(part);

    if (model) {
        add3DButton(part, model);
        show3DViewer(part, model);
    }

    setShowcaseText(
        "modalName",
        part.name,
        "Automotive Part"
    );

    setShowcaseText(
        "modalDescription",
        part.description,
        "Contact AUTOVEX for more information about this component."
    );

    setShowcaseText(
        "modalPrice",
        "ASK FOR PRICE",
        "ASK FOR PRICE"
    );

    setShowcaseText(
        "modalCategory",
        part.category,
        "AUTOMOTIVE SPARE PART"
    );

    setShowcaseText(
        "modalCondition",
        part.condition,
        "Not specified"
    );

    setShowcaseText(
        "modalManufacturer",
        part.manufacturer,
        "Not provided"
    );

    setShowcaseText(
        "modalPartNumber",
        part.part_number,
        "Not provided"
    );

    let compatibility =
        "Vehicle compatibility: Contact AUTOVEX to confirm fitment for your vehicle.";

    if (
        part.vehicle_brand ||
        part.vehicle_model ||
        part.vehicle_year
    ) {
        const vehicle = [
            part.vehicle_year,
            part.vehicle_brand,
            part.vehicle_model
        ].filter(Boolean).join(" ");

        compatibility = "Vehicle information: " + vehicle + ".";

        if (part.compatibility_verified === true) {
            compatibility +=
                " Compatibility has been marked as verified in the AUTOVEX inventory.";
        } else {
            compatibility +=
                " Please contact AUTOVEX to confirm fitment before ordering.";
        }
    }

    setShowcaseText(
        "modalCompatibility",
        compatibility,
        "Contact AUTOVEX to confirm vehicle compatibility."
    );

    const whatsappLink = document.getElementById("modalWhatsApp");

    if (whatsappLink) {
        whatsappLink.href = createWhatsAppLink(part);
    }

    // Open normal product details.
    modal.classList.add("is-open");
    modal.style.display = "flex";
    modal.setAttribute("aria-hidden", "false");

    document.body.classList.add("modal-open");

    const closeButton = document.getElementById("closeModal");

    if (closeButton) {
        closeButton.focus();
    }
}

// ==========================================
// CLOSE PRODUCT DETAILS
// ==========================================

function closeProductModal() {
    const modal = document.getElementById("productModal");

    if (!modal) return;

    clear3DViewer();

    modal.classList.remove("is-open");
    modal.style.display = "none";
    modal.setAttribute("aria-hidden", "true");

    document.body.classList.remove("modal-open");

    if (
        previouslyFocusedElement &&
        typeof previouslyFocusedElement.focus === "function"
    ) {
        previouslyFocusedElement.focus();
    }
}

// ==========================================
// MODAL EVENTS
// ==========================================

const closeModalButton = document.getElementById("closeModal");
const productModal = document.getElementById("productModal");

if (closeModalButton) {
    closeModalButton.addEventListener(
        "click",
        closeProductModal
    );
}

if (productModal) {
    productModal.addEventListener("click", function(event) {
        if (event.target === productModal) {
            closeProductModal();
        }
    });
}

document.addEventListener("keydown", function(event) {
    if (event.key === "Escape") {
        closeProductModal();
    }
});

// ==========================================
// DISPLAY PRODUCTS
// ==========================================

function displayMarketplaceProducts(parts) {
    if (!marketplaceContainer) return;

    marketplaceContainer.replaceChildren();

    if (!parts || parts.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.className = "marketplace-empty";
        emptyMessage.textContent =
            "No matching spare parts found. Try another search.";

        marketplaceContainer.appendChild(emptyMessage);
        return;
    }

    parts.forEach(function(part) {
        marketplaceContainer.appendChild(
            createProductCard(part)
        );
    });
}

// ==========================================
// SEARCH PRODUCTS
// ==========================================

function searchMarketplace() {
    const query = searchInput
        ? searchInput.value.trim().toLowerCase()
        : "";

    const filteredParts = marketplaceParts.filter(function(part) {
        const searchableText = [
            part.name,
            part.description,
            part.category,
            part.condition,
            part.manufacturer,
            part.part_number,
            part.vehicle_brand,
            part.vehicle_model,
            part.vehicle_year
        ].filter(Boolean).join(" ").toLowerCase();

        return searchableText.includes(query);
    });

    displayMarketplaceProducts(filteredParts);

    if (searchResults) {
        searchResults.textContent = !query
            ? marketplaceParts.length + " products available in our inventory."
            : filteredParts.length + " product(s) found.";
    }
}

if (searchButton) {
    searchButton.addEventListener(
        "click",
        searchMarketplace
    );
}

if (searchInput) {
    searchInput.addEventListener(
        "input",
        searchMarketplace
    );
}

// ==========================================
// LOAD LIVE SUPABASE INVENTORY
// ==========================================

async function loadMarketplaceProducts() {
    if (!marketplaceContainer) {
        console.error("AUTOVEX: Marketplace container not found.");
        return;
    }

    if (searchResults) {
        searchResults.textContent =
            "Loading live AUTOVEX inventory...";
    }

    try {
        const { data: parts, error } = await supabaseClient
            .from("parts")
            .select(`
                id, name, description, category, condition, manufacturer,
                part_number, image_url, vehicle_brand, vehicle_model,
                vehicle_year, compatibility_verified
            `)
            .eq("product_status", "ACTIVE")
            .eq("is_available", true)
            .order("created_at", { ascending: false });

        if (error) throw error;

        marketplaceParts = parts || [];

        displayMarketplaceProducts(marketplaceParts);

        if (searchResults) {
            searchResults.textContent =
                marketplaceParts.length +
                " live product(s) loaded from AUTOVEX inventory.";
        }

        console.log(
            "AUTOVEX Marketplace: Live products loaded.",
            marketplaceParts.length
        );

    } catch (error) {
        console.error("AUTOVEX Marketplace Error:", error);

        if (searchResults) {
            searchResults.textContent =
                "Unable to load inventory. Please refresh the page.";
        }

        marketplaceContainer.replaceChildren();

        const errorMessage = document.createElement("p");
        errorMessage.className = "marketplace-error";
        errorMessage.textContent =
            "We couldn't load the products right now. Please try again later.";

        marketplaceContainer.appendChild(errorMessage);
    }
}

// ==========================================
// START AUTOVEX MARKETPLACE
// ==========================================

loadMarketplaceProducts();
