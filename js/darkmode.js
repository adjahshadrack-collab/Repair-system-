// Dark Mode Toggle
function initDarkMode() {
    const darkModeToggle = document.getElementById("darkModeToggle");
    const htmlElement = document.documentElement;
    
    // Load preference from localStorage
    const isDarkMode = localStorage.getItem("darkMode") === "true";
    
    if(isDarkMode) {
        document.body.classList.add("dark-mode");
        if(darkModeToggle) darkModeToggle.innerHTML = "☀️ Light";
    } else {
        document.body.classList.remove("dark-mode");
        if(darkModeToggle) darkModeToggle.innerHTML = "🌙 Dark";
    }
}

function toggleDarkMode() {
    const darkModeToggle = document.getElementById("darkModeToggle");
    const isDarkMode = document.body.classList.toggle("dark-mode");
    
    // Save preference
    localStorage.setItem("darkMode", isDarkMode);
    
    // Update button text
    if(isDarkMode) {
        darkModeToggle.innerHTML = "☀️ Light";
    } else {
        darkModeToggle.innerHTML = "🌙 Dark";
    }
}

window.toggleDarkMode = toggleDarkMode;

// Initialize on page load
document.addEventListener("DOMContentLoaded", initDarkMode);
