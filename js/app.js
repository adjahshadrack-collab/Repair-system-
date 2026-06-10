import { db, ref, push, set, child, get } from "./firebase.js";

// WhatsApp Support
function contactUs() {
    window.open("https://wa.me/233533548421", "_blank");
}

// Official WAEC Portal
function checkResult() {
    window.open("https://ghana.waecdirect.org/", "_blank");
}

function createOrderId() {
    if (typeof crypto === "object" && typeof crypto.randomUUID === "function") {
        return crypto.randomUUID();
    }
    return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

async function saveOrder(event) {
    event.preventDefault();

    const name = document.getElementById("name")?.value.trim();
    const phone = document.getElementById("phone")?.value.trim();
    const reference = document.getElementById("reference")?.value.trim();
    const voucher = document.getElementById("voucher")?.value;

    if (!name || !phone || !reference || !voucher) {
        alert("Please complete all order fields.");
        return;
    }

    const order = {
        id: createOrderId(),
        name,
        phone,
        reference,
        voucher,
        status: "Pending",
        pin: "",
        serial: "",
        createdAt: Date.now()
    };

    try {
        const newOrderRef = push(ref(db, "orders"));
        await set(newOrderRef, order);
        order.id = newOrderRef.key;
        window.location.href = "success.html";
    } catch (error) {
        alert("Failed to save order. Please try again.");
        console.error("Firebase order save error:", error);
    }
}

function normalizeOrdersForSearch(orderData) {
    if (!orderData) {
        return [];
    }
    if (Array.isArray(orderData)) {
        return orderData;
    }

    return Object.entries(orderData).map(([key, order]) => ({ id: key, ...order }));
}

async function getOrders() {
    try {
        const snapshot = await get(child(ref(db), "orders"));
        if (snapshot.exists()) {
            return normalizeOrdersForSearch(snapshot.val());
        }
    } catch (error) {
        console.warn("Firebase read failed:", error);
    }
    return [];
}

async function trackOrder() {
    const phone = document.getElementById("phone")?.value.trim();
    const reference = document.getElementById("reference")?.value.trim();

    if (!phone || !reference) {
        alert("Please enter both phone number and Mobile Money reference.");
        return;
    }

    const orders = await getOrders();

    const found = orders.find(
        (o) => o.phone === phone && o.reference === reference
    );

    if (!found) {
        alert("Order not found.");
        return;
    }

    document.getElementById("result").style.display = "block";
    document.getElementById("status").innerHTML = found.status;
    document.getElementById("pin").innerHTML = found.pin || "Waiting for approval";
    document.getElementById("serial").innerHTML = found.serial || "Waiting for approval";
}

function setVoucherFromQuery() {
    const voucherSelect = document.getElementById("voucher");
    if (!voucherSelect) {
        return;
    }

    const params = new URLSearchParams(window.location.search);
    const voucherType = params.get("voucher");
    if (voucherType === "WASSCE" || voucherType === "BECE") {
        voucherSelect.value = voucherType;
    }
}

window.contactUs = contactUs;
window.checkResult = checkResult;
window.saveOrder = saveOrder;
window.trackOrder = trackOrder;

setVoucherFromQuery();
