// Firebase SDK
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";
import { getDatabase, ref, set, get, child, push, update, remove } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-database.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged, setPersistence, browserSessionPersistence } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js";
import { getFirestore, collection, doc, getDocs, setDoc, getDoc, query, where } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

// Firebase Config
const firebaseConfig = {
    apiKey:  "AIzaSyBEiG7J-sMvQiEAqI0-JV17XiDNRqj4uw8",
    authDomain: "your-result-checker.firebaseapp.com",
    databaseURL: "https://your-result-checker-default-rtdb.firebaseio.com",
    projectId: "your-result-checker",
    storageBucket: "your-result-checker.firebasestorage.app",
    messagingSenderId: "415254220020",
    appId: "1:415254220020:web:95bb850355abaa637162a1"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Services
const db = getDatabase(app);
const auth = getAuth(app);
const firestore = getFirestore(app);

// Set session persistence
setPersistence(auth, browserSessionPersistence).catch(err => console.error("Persistence error:", err));

// Legacy Admin Functions (Deprecated - use admin-auth.js instead)
async function adminLogin(username, password) {
    try {
        // Verify against hardcoded admin credentials for now
        if (username === "Freeman" && password === "Shadrack2005") {
            // Store session in Firebase Realtime Database
            const sessionId = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
            await set(ref(db, `adminSessions/${sessionId}`), {
                username,
                loginTime: Date.now(),
                isActive: true
            });
            // Store session ID in sessionStorage for client-side reference
            sessionStorage.setItem("adminSessionId", sessionId);
            return { success: true, sessionId };
        }
        return { success: false, error: "Invalid credentials" };
    } catch (error) {
        console.error("Admin login error:", error);
        return { success: false, error: error.message };
    }
}

async function verifyAdminSession() {
    try {
        const sessionId = sessionStorage.getItem("adminSessionId");
        if (!sessionId) return false;
        
        const snapshot = await get(child(ref(db), `adminSessions/${sessionId}`));
        return snapshot.exists() && snapshot.val().isActive;
    } catch (error) {
        console.error("Session verification error:", error);
        return false;
    }
}

async function adminLogout() {
    try {
        const sessionId = sessionStorage.getItem("adminSessionId");
        if (sessionId) {
            await set(ref(db, `adminSessions/${sessionId}/isActive`), false);
            sessionStorage.removeItem("adminSessionId");
        }
        return true;
    } catch (error) {
        console.error("Admin logout error:", error);
        return false;
    }
}

// Export all Firebase services
export { 
    // Realtime Database
    db, ref, set, get, child, push, update, remove,
    // Firebase Authentication
    auth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged,
    // Firestore
    firestore, collection, doc, getDocs, setDoc, getDoc, query, where,
    // Legacy functions (deprecated)
    adminLogin, verifyAdminSession, adminLogout 
};