
// ==========================================
// AUTOVEX ADMIN PANEL — SUPABASE VERSION
// ==========================================

const adminForm = document.getElementById("adminPartForm");
const adminMessage = document.getElementById("adminMessage");
const savedPartsList = document.getElementById("savedPartsList");

const imageInput = document.getElementById("partImage");
const imageFileInput = document.getElementById("partImageFile");
const previewContainer = document.getElementById("imagePreviewContainer");
const previewImage = document.getElementById("partImagePreview");
const previewMessage = document.getElementById("imagePreviewMessage");

const categories = [
    "Engine & Engine Components",
    "Brake Systems",
    "Suspension & Steering",
    "Transmission & Clutch",
    "Electrical & Electronics",
    "Cooling Systems",
    "Filters & Maintenance",
    "Body Parts & Lighting",
    "Fuel Systems",
    "Interior & Exterior Accessories"
];

let editingPartId = null;
let editingPart = null;
let selectedImageFile = null;
let isAdminReady = false;

// ==========================================
// CATEGORY FIELD
// ==========================================

const categoryLabel = document.createElement("label");
categoryLabel.htmlFor = "partCategory";
categoryLabel.textContent = "Product Category";

const categorySelect = document.createElement("select");
categorySelect.id = "partCategory";
categorySelect.required = true;

categorySelect.add(new Option("Select Category", ""));

categories.forEach(category => {
    categorySelect.add(new Option(category, category));
});

const conditionLabel = adminForm.querySelector(
    'label[for="partCondition"]'
);

adminForm.insertBefore(categoryLabel, conditionLabel);
adminForm.insertBefore(categorySelect, conditionLabel);

// ==========================================
// ADMIN AUTHENTICATION
// ==========================================

async function checkAdminAccess() {
    try {
        const { data: sessionData, error: sessionError } =
            await supabaseClient.auth.getSession();

        if (sessionError) throw sessionError;

        if (!sessionData.session) {
            window.location.href = "admin-login.html";
            return false;
        }

        const { data: isAdmin, error: adminError } =
            await supabaseClient.rpc("is_autovex_admin");

        if (adminError) throw adminError;

        if (!isAdmin) {
            await supabaseClient.auth.signOut();
            window.location.href = "admin-login.html";
            return false;
        }

        isAdminReady = true;
        return true;

    } catch (error) {
        adminMessage.textContent =
            "Access verification failed: " + error.message;

        return false;
    }
}

// ==========================================
// LOGOUT BUTTON
// ==========================================

const logoutButton = document.createElement("button");
logoutButton.type = "button";
logoutButton.textContent = "LOG OUT";
logoutButton.style.marginBottom = "20px";

document.querySelector(".admin-heading").appendChild(logoutButton);

logoutButton.addEventListener("click", async function() {
    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        adminMessage.textContent = error.message;
        return;
    }

    window.location.href = "admin-login.html";
});

// ==========================================
// IMAGE PREVIEW
// ==========================================

imageFileInput.addEventListener("change", function() {
    const file = imageFileInput.files[0];

    selectedImageFile = null;

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        adminMessage.textContent = "Please select a valid image.";
        imageFileInput.value = "";
        return;
    }

    if (file.size > 5 * 1024 * 1024) {
        adminMessage.textContent =
            "Image is too large. Please use an image under 5MB.";

        imageFileInput.value = "";
        return;
    }

    selectedImageFile = file;

    previewContainer.style.display = "block";
    previewImage.src = URL.createObjectURL(file);
    previewMessage.textContent = "Actual product photo ready.";
});

imageInput.addEventListener("input", function() {
    const path = imageInput.value.trim();

    if (!path) {
        if (!selectedImageFile) {
            previewContainer.style.display = "none";
            previewImage.src = "";
        }
        return;
    }

    selectedImageFile = null;
    imageFileInput.value = "";

    previewContainer.style.display = "block";
    previewMessage.textContent = "Loading image...";
    previewImage.src = path;
});

previewImage.addEventListener("load", function() {
    previewMessage.textContent = "Image loaded successfully.";
});

previewImage.addEventListener("error", function() {
    previewMessage.textContent = "Image not found. Check the image.";
});

// ==========================================
// UPLOAD IMAGE TO SUPABASE STORAGE
// ==========================================

async function uploadProductImage(file) {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");

    const imagePath = Date.now() + "-" + safeName;

    const { error } = await supabaseClient.storage
        .from("product-images")
        .upload(imagePath, file, {
            cacheControl: "3600",
            upsert: false
        });

    if (error) throw error;

    const { data } = supabaseClient.storage
        .from("product-images")
        .getPublicUrl(imagePath);

    return {
        image_url: data.publicUrl,
        image_path: imagePath
    };
}

// ==========================================
// ADD OR UPDATE PRODUCT
// ==========================================

adminForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    if (!isAdminReady) {
        adminMessage.textContent =
            "Administrator access not verified.";
        return;
    }

    const submitButton = adminForm.querySelector(
        'button[type="submit"]'
    );

    // GET VEHICLE DETAILS
    const brandValue =
        document.getElementById("adminBrand").value.trim();

    const modelValue =
        document.getElementById("adminModel").value.trim();

    const yearValue =
        document.getElementById("adminYear").value.trim();

    const fitmentVerified =
        document.getElementById("fitmentVerified").checked;

    // VERIFIED FITMENT MUST HAVE ALL THREE DETAILS
    if (
        fitmentVerified &&
        (!brandValue || !modelValue || !yearValue)
    ) {
        adminMessage.textContent =
            "To verify compatibility, enter the vehicle brand, model and year.";

        return;
    }

    submitButton.disabled = true;
    adminMessage.textContent = "Saving product...";

    try {
        let imageUrl = editingPart
            ? editingPart.image_url || ""
            : "";

        let imagePath = editingPart
            ? editingPart.image_path || ""
            : "";

        const manualImagePath = imageInput.value.trim();

        if (selectedImageFile) {
            const uploaded = await uploadProductImage(
                selectedImageFile
            );

            imageUrl = uploaded.image_url;
            imagePath = uploaded.image_path;

        } else if (manualImagePath) {
            imageUrl = manualImagePath;
            imagePath = "";
        }

        const part = {
            name: document.getElementById("partName").value.trim(),

            description:
                document.getElementById("partDescription").value.trim(),

            category: categorySelect.value,

            condition:
                document.getElementById("partCondition").value,

            manufacturer:
                document.getElementById("partManufacturer").value.trim(),

            part_number:
                document.getElementById("partNumber").value.trim(),

            authenticity:
                document.getElementById("partAuthenticity").value,

            image_url: imageUrl,

            image_path: imagePath,

            // EMPTY VEHICLE DETAILS ARE SAVED AS NULL
            vehicle_brand: brandValue || null,

            vehicle_model: modelValue || null,

            vehicle_year: yearValue
                ? Number(yearValue)
                : null,

            // ONLY VERIFIED WHEN THE USER CHECKS THE BOX
            compatibility_verified: fitmentVerified,

            is_available: true,

            product_status: "ACTIVE"
        };

        if (editingPartId) {
            const { error } = await supabaseClient
                .from("parts")
                .update(part)
                .eq("id", editingPartId);

            if (error) throw error;

            adminMessage.textContent =
                "Product updated successfully.";

        } else {
            const { error } = await supabaseClient
                .from("parts")
                .insert([part]);

            if (error) throw error;

            adminMessage.textContent =
                "Product added successfully.";
        }

        resetForm();
        await displaySavedParts();

    } catch (error) {
        adminMessage.textContent = "Error: " + error.message;
        console.error(error);

    } finally {
        submitButton.disabled = false;
    }
});

// ==========================================
// RESET FORM
// ==========================================

const cancelButton = document.createElement("button");
cancelButton.type = "button";
cancelButton.textContent = "CANCEL EDIT";
cancelButton.style.display = "none";

adminForm.appendChild(cancelButton);

function resetForm() {
    adminForm.reset();

    editingPartId = null;
    editingPart = null;
    selectedImageFile = null;

    adminForm.querySelector(
        'button[type="submit"]'
    ).textContent = "ADD PART";

    cancelButton.style.display = "none";

    previewContainer.style.display = "none";
    previewImage.src = "";
    previewMessage.textContent = "";

    categorySelect.value = "";
}

// ==========================================
// EDIT PRODUCT
// ==========================================

async function editPart(id) {
    const { data: part, error } = await supabaseClient
        .from("parts")
        .select("*")
        .eq("id", id)
        .single();

    if (error || !part) {
        adminMessage.textContent = "Could not load product.";
        return;
    }

    editingPartId = part.id;
    editingPart = part;

    document.getElementById("partName").value =
        part.name || "";

    document.getElementById("partDescription").value =
        part.description || "";

    categorySelect.value =
        part.category || "";

    document.getElementById("partCondition").value =
        part.condition || "";

    document.getElementById("partManufacturer").value =
        part.manufacturer || "";

    document.getElementById("partNumber").value =
        part.part_number || "";

    document.getElementById("partAuthenticity").value =
        part.authenticity || "NOT VERIFIED";

    imageInput.value = part.image_url || "";

    document.getElementById("adminBrand").value =
        part.vehicle_brand || "";

    document.getElementById("adminModel").value =
        part.vehicle_model || "";

    document.getElementById("adminYear").value =
        part.vehicle_year || "";

    document.getElementById("fitmentVerified").checked =
        part.compatibility_verified === true;

    selectedImageFile = null;
    imageFileInput.value = "";

    if (part.image_url) {
        previewContainer.style.display = "block";
        previewImage.src = part.image_url;
        previewMessage.textContent = "Saved product photo.";
    } else {
        previewContainer.style.display = "none";
        previewImage.src = "";
    }

    adminForm.querySelector(
        'button[type="submit"]'
    ).textContent = "UPDATE PART";

    cancelButton.style.display = "inline-block";

    adminMessage.textContent = "Editing: " + part.name;

    adminForm.scrollIntoView({
        behavior: "smooth"
    });
}

// ==========================================
// CANCEL EDIT
// ==========================================

cancelButton.addEventListener("click", function() {
    resetForm();
    adminMessage.textContent = "Edit cancelled.";
});

// ==========================================
// DELETE PRODUCT
// ==========================================

async function deletePart(id) {
    if (!confirm("Are you sure you want to delete this product?")) {
        return;
    }

    const { error } = await supabaseClient
        .from("parts")
        .delete()
        .eq("id", id);

    if (error) {
        adminMessage.textContent =
            "Delete failed: " + error.message;
        return;
    }

    if (String(editingPartId) === String(id)) {
        resetForm();
    }

    adminMessage.textContent =
        "Product deleted successfully.";

    await displaySavedParts();
}

// ==========================================
// DISPLAY PRODUCTS
// ==========================================

async function displaySavedParts() {
    savedPartsList.replaceChildren();

    const heading = document.createElement("h2");
    heading.textContent = "SAVED PARTS";
    savedPartsList.appendChild(heading);

    const { data: parts, error } = await supabaseClient
        .from("parts")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        const message = document.createElement("p");
        message.textContent =
            "Could not load products: " + error.message;

        savedPartsList.appendChild(message);
        return;
    }

    if (!parts || parts.length === 0) {
        const empty = document.createElement("p");
        empty.textContent =
            "No products have been added yet.";

        savedPartsList.appendChild(empty);
        return;
    }

    parts.forEach(function(part) {
        const item = document.createElement("div");
        item.className = "admin-saved-part";

        if (part.image_url) {
            const image = document.createElement("img");
            image.src = part.image_url;
            image.alt = part.name || "Spare part";
            image.style.width = "120px";
            image.style.height = "90px";
            image.style.objectFit = "contain";

            item.appendChild(image);
        }

        const name = document.createElement("h3");
        name.textContent =
            part.name || "Unnamed product";

        const category = document.createElement("p");
        category.textContent =
            "Category: " + (part.category || "Not specified");

        const description = document.createElement("p");
        description.textContent =
            part.description || "No description.";

        const condition = document.createElement("p");
        condition.textContent =
            "Condition: " + (part.condition || "Not specified");

        const manufacturer = document.createElement("p");
        manufacturer.textContent =
            "Manufacturer: " +
            (part.manufacturer || "Not specified");

        const partNumber = document.createElement("p");
        partNumber.textContent =
            "Part Number: " +
            (part.part_number || "Not provided");

        const authenticity = document.createElement("p");
        authenticity.textContent =
            "Authenticity: " +
            (part.authenticity || "NOT VERIFIED");

        const vehicle = document.createElement("p");

        const vehicleDetails = [
            part.vehicle_brand,
            part.vehicle_model,
            part.vehicle_year
        ].filter(Boolean).join(" ");

        vehicle.textContent =
            "Vehicle: " + (vehicleDetails || "Not specified");

        const status = document.createElement("p");
        status.textContent = part.compatibility_verified
            ? "Compatibility: Verified"
            : "Compatibility: Not verified";

        const availability = document.createElement("p");
        availability.textContent = part.is_available
            ? "Availability: Available"
            : "Availability: Unavailable";

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.textContent = "EDIT";

        editButton.addEventListener("click", function() {
            editPart(part.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "DELETE";
        deleteButton.style.background = "#555";

        deleteButton.addEventListener("click", function() {
            deletePart(part.id);
        });

        item.append(
            name,
            category,
            description,
            condition,
            manufacturer,
            partNumber,
            authenticity,
            vehicle,
            status,
            availability,
            editButton,
            deleteButton
        );

        savedPartsList.appendChild(item);
    });
}

// ==========================================
// INITIALIZE ADMIN PANEL
// ==========================================

async function initializeAdminPanel() {
    const allowed = await checkAdminAccess();

    if (!allowed) return;

    await displaySavedParts();
}

initializeAdminPanel();
