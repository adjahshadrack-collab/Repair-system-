/**
 * Admin Authentication Module
 * Handles Firebase Authentication and role-based access control
 */
import {
    auth,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    firestore,
    getDoc,
    doc
} from "./firebase.js";

/**
 * Admin login with email and password
 * @param {string} email - Admin email
 * @param {string} password - Admin password
 * @returns {Promise} - User credentials or error
 */
export async function adminLogin(email, password) {
    try {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        // Check if user is admin in Firestore
        const isAdmin = await checkAdminRole(userCredential.user.uid);
        if (!isAdmin) {
            // Sign out non-admin user
            await signOut(auth);
            return { success: false, error: "Access denied. You are not authorized as an admin." };
        }
        return { success: true, user: userCredential.user, uid: userCredential.user.uid };
    } catch (error) {
        console.error("Login error:", error);
        return { success: false, error: error.message };
    }
}

/**
 * Check if user has admin role in Firestore
 * @param {string} uid - User UID
 * @returns {Promise<boolean>} - True if user is admin
 */
export async function checkAdminRole(uid) {
    try {
        const adminDoc = await getDoc(doc(firestore, "admins", uid));
        return adminDoc.exists() && adminDoc.data().isAdmin === true;
    } catch (error) {
        console.error("Error checking admin role:", error);
        return false;
    }
}

/**
 * Get current admin user
 * @returns {Promise<Object>} - Current user object or null
 */
export async function getCurrentAdmin() {
    return new Promise((resolve) => {
        onAuthStateChanged(auth, async (user) => {
            if (user) {
                const isAdmin = await checkAdminRole(user.uid);
                if (isAdmin) {
                    resolve({ uid: user.uid, email: user.email, isAdmin: true });
                } else {
                    resolve(null);
                }
            } else {
                resolve(null);
            }
        });
    });
}

/**
 * Verify current admin session
 * @returns {Promise<boolean>} - True if user is authenticated and is admin
 */
export async function verifyAdminSession() {
    return new Promise((resolve) => {
        onAuthStateChanged(auth, async (user) => {
            if (user) {
                const isAdmin = await checkAdminRole(user.uid);
                resolve(isAdmin);
            } else {
                resolve(false);
            }
        });
    });
}

/**
 * Admin logout
 * @returns {Promise<boolean>} - True if logout successful
 */
export async function adminLogout() {
    try {
        await signOut(auth);
        return true;
    } catch (error) {
        console.error("Logout error:", error);
        return false;
    }
}

/**
 * Get admin user on auth state change
 * @param {Function} callback - Callback function with user parameter
 */
export function onAdminStateChange(callback) {
    onAuthStateChanged(auth, async (user) => {
        if (user) {
            const isAdmin = await checkAdminRole(user.uid);
            callback(isAdmin ? user : null);
        } else {
            callback(null);
        }
    });
}

/**
 * Create new admin user (requires existing admin privileges)
 * NOTE: This should be called server-side or by existing admin only
 * @param {string} email - New admin email
 * @param {string} password - New admin password
 * @returns {Promise} - Result with uid or error
 */
export async function createAdminUser(email, password) {
    try {
        // This is a placeholder - actual implementation should be server-side
        // to prevent unauthorized admin creation
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        return { success: true, uid: userCredential.user.uid };
    } catch (error) {
        console.error("Create admin error:", error);
        return { success: false, error: error.message };
    }
}
