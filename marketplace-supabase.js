
// ==========================================
// AUTOVEX MARKETPLACE
// LIVE SUPABASE INVENTORY
// ==========================================

const marketplaceContainer = document.querySelector(".products");
const searchInput = document.getElementById("productSearch");
const searchButton = document.getElementById("searchButton");
const searchResults = document.getElementById("searchResults");

const whatsappNumber = "971566479272";

let marketplaceParts = [];

// ==========================================
// WHATSAPP ENQUIRY LINK
// ==========================================

function createWhatsAppLink(part) {
    const message =
        "Hello AUTOVEX, I would like to enquire about this product.\n\n" +
        "Product: " + part.name + "\n" +
        "Condition: " + (part.condition || "Not specified") + "\n" +
        "Part Number: " + (part.part_number || "Not provided") + "\n\n" +
        "Please confirm the current price and availability.";

    return "https://wa.me/" + whatsappNumber +
        "?text=" + encodeURIComponent(message);
}

// ==========================================
// CREATE PRODUCT CARD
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

    // PRODUCT IMAGE
    const imageWrapper = document.createElement("div");
    imageWrapper.className = "product-image-wrapper";

    const image = document.createElement("img");
    image.alt = part.name || "AUTOVEX automotive spare part";
    image.loading = "lazy";

    if (part.image_url) {
        image.src = part.image_url;

        image.onerror = function () {
            imageWrapper.classList.add("image-unavailable");
            image.alt = "Product image unavailable";
        };
    } else {
        imageWrapper.classList.add("image-unavailable");
        image.alt = "No product image available";
    }

    imageWrapper.appendChild(image);
    card.appendChild(imageWrapper);

    // CATEGORY
    const category = document.createElement("span");
    category.className = "product-category";
    category.textContent = part.category || "AUTOMOTIVE SPARE PART";
    card.appendChild(category);

    // PRODUCT NAME
    const name = document.createElement("h3");
    name.textContent = part.name || "Automotive Part";
    card.appendChild(name);

    // DESCRIPTION
    const description = document.createElement("p");
    description.className = "product-description";
    description.textContent =
        part.description || "Contact AUTOVEX for more product information.";
    card.appendChild(description);

    // CONDITION
    const condition = document.createElement("span");
    condition.className = "product-condition";

    const conditionValue = String(part.condition || "NOT SPECIFIED").toUpperCase();

    condition.textContent = conditionValue;
    condition.classList.add(
        conditionValue === "NEW" ? "condition-new" :
        conditionValue === "USED" ? "condition-used" :
        "condition-other"
    );

    card.appendChild(condition);

    // PRICE LABEL
    const price = document.createElement("h4");
    price.className = "product-price";
    price.textContent = "ASK FOR PRICE";
    card.appendChild(price);

    // BUTTONS
    const actions = document.createElement("div");
    actions.className = "product-actions";

    const detailsButton = document.createElement("button");
    detailsButton.type = "button";
    detailsButton.className = "product-details-btn";
    detailsButton.textContent = "VIEW DETAILS";

    detailsButton.addEventListener("click", function () {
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
// PRODUCT DETAILS POPUP
// ==========================================

function openProductModal(part) {
    const modal = document.getElementById("productModal");

    if (!modal) return;

    const modalImage = document.getElementById("modalImage");
    const modalName = document.getElementById("modalName");
    const modalDescription = document.getElementById("modalDescription");
    const modalPrice = document.getElementById("modalPrice");
    const modalCategory = document.getElementById("modalCategory");
    const modalCondition = document.getElementById("modalCondition");
    const modalWhatsApp = document.getElementById("modalWhatsApp");

    modalImage.src = part.image_url || "";
    modalImage.alt = part.name || "Automotive spare part";

    modalName.textContent = part.name || "Automotive Part";

    modalDescription.textContent =
        part.description || "Contact AUTOVEX for more information.";

    modalPrice.textContent = "ASK FOR PRICE";

    modalCategory.textContent =
        part.category || "AUTOMOTIVE SPARE PART";

    modalCondition.textContent =
        "CONDITION: " + (part.condition || "NOT SPECIFIED");

    modalWhatsApp.href = createWhatsAppLink(part);

    modal.style.display = "flex";
    document.body.classList.add("modal-open");
}

// ==========================================
// CLOSE PRODUCT POPUP
// ==========================================

function closeProductModal() {
    const modal = document.getElementById("productModal");

    if (!modal) return;

    modal.style.display = "none";
    document.body.classList.remove("modal-open");
}

const closeModalButton = document.getElementById("closeModal");
const productModal = document.getElementById("productModal");

if (closeModalButton) {
    closeModalButton.addEventListener("click", closeProductModal);
}

if (productModal) {
    productModal.addEventListener("click", function (event) {
        if (event.target === productModal) {
            closeProductModal();
        }
    });
}

document.addEventListener("keydown", function (event) {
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

    parts.forEach(function (part) {
        marketplaceContainer.appendChild(createProductCard(part));
    });
}

// ==========================================
// SEARCH LIVE PRODUCTS
// ==========================================

function searchMarketplace() {
    const query = searchInput
        ? searchInput.value.trim().toLowerCase()
        : "";

    const filteredParts = marketplaceParts.filter(function (part) {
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
        if (!query) {
            searchResults.textContent =
                marketplaceParts.length + " products available in our inventory.";
        } else {
            searchResults.textContent =
                filteredParts.length + " product(s) found.";
        }
    }
}

if (searchButton) {
    searchButton.addEventListener("click", searchMarketplace);
}

if (searchInput) {
    searchInput.addEventListener("input", searchMarketplace);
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
        searchResults.textContent = "Loading live AUTOVEX inventory...";
    }

    try {
        const { data: parts, error } = await supabaseClient
            .from("parts")
            .select(`
                id,
                name,
                description,
                category,
                condition,
                manufacturer,
                part_number,
                image_url,
                vehicle_brand,
                vehicle_model,
                vehicle_year,
                compatibility_verified
            `)
            .eq("product_status", "ACTIVE")
            .eq("is_available", true)
            .order("created_at", { ascending: false });

        if (error) {
            throw error;
        }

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
// START MARKETPLACE
// ==========================================

loadMarketplaceProducts();
