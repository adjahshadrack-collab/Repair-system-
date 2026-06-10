/**
 * Auth Guard Module
 * Protects admin pages with authentication and role checks
 * Include this script on every admin page BEFORE other scripts
 */

import { verifyAdminSession } from "./admin-auth.js";
import { auth, onAuthStateChanged } from "./firebase.js";

/**
 * Initialize auth guard - checks authentication on page load
 * Redirects unauthorized users to login page
 */
export async function initAuthGuard() {
    return new Promise((resolve) => {
        // Show loading state
        document.body.style.opacity = "0.5";
        document.body.style.pointerEvents = "none";

        // Check authentication state
        const checkAuth = setInterval(async () => {
            const isAdmin = await verifyAdminSession();
            
            if (!isAdmin) {
                clearInterval(checkAuth);
                // Redirect to login
                window.location.href = "/admin/login.html";
                resolve(false);
            } else {
                clearInterval(checkAuth);
                // Restore page
                document.body.style.opacity = "1";
                document.body.style.pointerEvents = "auto";
                resolve(true);
            }
        }, 100);

        // Timeout after 5 seconds
        setTimeout(() => {
            clearInterval(checkAuth);
            window.location.href = "/admin/login.html";
        }, 5000);
    });
}

/**
 * Check if user is authenticated
 * @returns {Promise<boolean>}
 */
export function isAuthenticated() {
    return new Promise((resolve) => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            unsubscribe();
            resolve(!!user);
        });
    });
}

/**
 * Require admin role - redirects if not admin
 * Use this function at the start of your admin pages
 */
export async function requireAdmin() {
    const isAdmin = await verifyAdminSession();
    if (!isAdmin) {
        window.location.href = "/admin/login.html";
        return false;
    }
    return true;
}

// Auto-initialize auth guard on page load
document.addEventListener("DOMContentLoaded", () => {
    if (window.location.pathname.includes("/admin/") && !window.location.pathname.includes("login.html")) {
        initAuthGuard();
    }
});
