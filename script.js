
// ==========================================
// AUTOVEX WEBSITE JAVASCRIPT
// ==========================================

const storageKey = "autovexParts";

function normalizeName(value) {
    return String(value || "")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");
}

function getAdminParts() {
    try {
        const saved = JSON.parse(localStorage.getItem(storageKey));
        return Array.isArray(saved) ? saved : [];
    } catch (error) {
        return [];
    }
}

// ==========================================
// VEHICLE MODELS
// ==========================================

const vehicleModels = {
    toyota: ["Corolla", "Camry", "Land Cruiser", "Hilux", "RAV4", "Prado", "Fortuner", "Yaris"],
    bmw: ["3-Series", "5-Series", "7-Series", "X3", "X5", "X6", "X7"],
    mercedes: ["C-Class", "E-Class", "S-Class", "G-Class", "GLE", "GLC", "GLS"],
    audi: ["A3", "A4", "A6", "A8", "Q3", "Q5", "Q7"],
    volkswagen: ["Golf", "Passat", "Tiguan", "Touareg", "Polo"],
    nissan: ["Patrol", "X-Trail", "Navara", "Qashqai", "Altima"],
    honda: ["Civic", "Accord", "CR-V", "Fit"],
    hyundai: ["Tucson", "Santa Fe", "Elantra", "Accent"],
    kia: ["Sportage", "Sorento", "Rio", "Cerato"],
    ford: ["Ranger", "Everest", "Explorer", "Focus"],
    "land-rover": ["Range Rover", "Range Rover Sport", "Discovery", "Defender"],
    lexus: ["RX", "LX", "ES", "IS"],
    mitsubishi: ["Pajero", "Outlander", "L200", "ASX"],
    jeep: ["Wrangler", "Grand Cherokee", "Compass"],
    volvo: ["XC60", "XC90", "S60", "S90"]
};

// ==========================================
// VEHICLE FINDER
// ==========================================

const brandSelect = document.getElementById("vehicle-brand");
const modelSelect = document.getElementById("vehicle-model");
const yearSelect = document.getElementById("vehicle-year");

if (brandSelect && modelSelect && yearSelect) {

    brandSelect.addEventListener("change", function () {
        let make = this.value.toLowerCase();

        if (make === "mercedes-benz") make = "mercedes";
        if (make === "land rover") make = "land-rover";

        modelSelect.innerHTML = '<option value="">Select Model</option>';

        if (vehicleModels[make]) {
            vehicleModels[make].forEach(function (model) {
                const option = document.createElement("option");
                option.value = model.toLowerCase().replace(/\s+/g, "-");
                option.textContent = model;
                modelSelect.appendChild(option);
            });
        }
    });

    const findPartsButton = document.getElementById("find-parts-btn");
    const finderMessage = document.getElementById("finderMessage");
    const compatibleParts = document.getElementById("compatibleParts");

    if (findPartsButton) {
        findPartsButton.addEventListener("click", function () {

            const brand = brandSelect.value;
            const model = modelSelect.value;
            const year = Number(yearSelect.value);

            if (compatibleParts) {
                compatibleParts.innerHTML = "";
            }

            if (!brand || !model) {
                if (finderMessage) {
                    finderMessage.textContent =
                        "Please select your vehicle brand and model.";
                }
                return;
            }

            if (!year) {
                if (finderMessage) {
                    finderMessage.textContent =
                        "Please select your vehicle year.";
                }
                return;
            }

            const matchingParts = getAdminParts().filter(function (part) {
                return normalizeName(part.brand) === normalizeName(brand) &&
                    normalizeName(part.model) === normalizeName(model) &&
                    Number(part.year) === year &&
                    part.verified === true;
            });

            if (matchingParts.length === 0) {
                if (finderMessage) {
                    finderMessage.textContent =
                        "No verified compatible parts are currently available for this vehicle.";
                }
                return;
            }

            if (finderMessage) {
                finderMessage.textContent =
                    matchingParts.length +
                    " verified compatible part(s) found.";
            }

            matchingParts.forEach(function (part) {

                const card = document.createElement("div");
                card.className = "product-card";

                if (part.image) {
                    const image = document.createElement("img");
                    image.src = part.image;
                    image.alt = part.name || "Automotive part";
                    card.appendChild(image);
                }

                const name = document.createElement("h3");
                name.textContent = part.name || "Automotive Part";

                const description = document.createElement("p");
                description.textContent = part.description || "";

                const price = document.createElement("h4");
                price.textContent = "ASK FOR PRICE";

                card.append(name, description, price);

                if (compatibleParts) {
                    compatibleParts.appendChild(card);
                }
            });
        });
    }
}

// ==========================================
// CONTACT PAGE — PRODUCT ENQUIRY
// ==========================================

document.addEventListener("DOMContentLoaded", function () {

    const subjectField = document.getElementById("contactSubject");

    if (!subjectField) return;

    const params = new URLSearchParams(window.location.search);
    const product = params.get("product");

    if (product) {
        subjectField.value = "Enquiry about: " + product;
    }

});
