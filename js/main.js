import {
    validateName,
    validateEmail,
    validatePassword
} from "./validation.js";


// ============================================================
// DARK MODE
// Implemented in HW04 through Tailwind's `dark:` variant. The
// toggle must add/remove the "dark-mode" class on <html> (not
// <body>) because Tailwind's selector-based dark mode requires
// that class to be on an ANCESTOR of the elements using `dark:`
// utilities. Adding it to <body> breaks the utilities declared
// on <body> itself, since an element can't be its own ancestor.
// ============================================================

(function initDarkMode() {
    "use strict";

    const STORAGE_KEY = "darkMode";
    const DARK_CLASS = "dark-mode";

    const toggleButton = document.getElementById("dark-mode-toggle");
    const rootElement = document.documentElement;

    if (!toggleButton) {
        return;
    }

    function setDarkMode(isDark) {
        rootElement.classList.toggle(DARK_CLASS, isDark);
        toggleButton.textContent = isDark ? "☀️" : "🌙";
        localStorage.setItem(STORAGE_KEY, isDark ? "on" : "off");
    }

    const storedPreference = localStorage.getItem(STORAGE_KEY);
    const prefersDark = window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches;

    setDarkMode(storedPreference ? storedPreference === "on" : prefersDark);

    toggleButton.addEventListener("click", function () {
        setDarkMode(!rootElement.classList.contains(DARK_CLASS));
    });
})();


// ============================================================
// JOIN FORM — validation, submit handling, returning-user message
// ============================================================

const form = document.getElementById("joinForm");

const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");

const nameError = document.getElementById("nameError");
const emailError = document.getElementById("emailError");
const passwordError = document.getElementById("passwordError");

const formSuccess = document.getElementById("formSuccess");
const welcomeMessage = document.getElementById("welcomeMessage");

// Greet a returning visitor using the name saved on a previous submit.
const savedName = localStorage.getItem("name");

if (savedName) {
    welcomeMessage.textContent = "Welcome back, " + savedName + "!";
}

form.addEventListener("submit", function (event) {
    event.preventDefault();

    const nameMessage = validateName(nameInput.value);
    const emailMessage = validateEmail(emailInput.value);
    const passwordMessage = validatePassword(passwordInput.value);

    nameError.textContent = nameMessage;
    emailError.textContent = emailMessage;
    passwordError.textContent = passwordMessage;

    const isValid = nameMessage === "" && emailMessage === "" && passwordMessage === "";

    if (isValid) {
        localStorage.setItem("name", nameInput.value.trim());
        localStorage.setItem("email", emailInput.value.trim());

        formSuccess.textContent = "Welcome to Raise a Pancho!";
        formSuccess.classList.remove("hidden");

        form.reset();
    } else {
        formSuccess.textContent = "";
        formSuccess.classList.add("hidden");
    }
});


// ============================================================
// REAL-TIME SEARCH / FILTER (benefits list, 5 items)
// Shows every item by default and narrows the list as the user
// types, instead of hiding everything until a match is typed.
// ============================================================

const searchInput = document.getElementById("searchInput");
const benefits = document.querySelectorAll("#benefitsList li");
const noResults = document.getElementById("noResults");

function filterBenefits(rawQuery) {
    const query = rawQuery.toLowerCase().trim();
    let visibleCount = 0;

    benefits.forEach(function (benefit) {
        const benefitText = benefit.textContent.toLowerCase();
        const matches = query === "" || benefitText.includes(query);

        benefit.classList.toggle("hidden", !matches);

        if (matches) {
            visibleCount += 1;
        }
    });

    noResults.classList.toggle("hidden", visibleCount !== 0);
}

searchInput.addEventListener("input", function () {
    filterBenefits(searchInput.value);
});


// ============================================================
// CUSTOM KEYBOARD SHORTCUT — Ctrl+K
// Focuses the search box, or, if there's already a query with a
// matching benefit, opens a Google Translate link for that item.
// ============================================================

document.addEventListener("keydown", function (event) {
    if (!(event.ctrlKey && event.key.toLowerCase() === "k")) {
        return;
    }

    event.preventDefault();

    const searchText = searchInput.value.toLowerCase().trim();

    if (searchText === "") {
        searchInput.focus();
        return;
    }

    let foundBenefit = null;

    benefits.forEach(function (benefit) {
        const benefitText = benefit.textContent.toLowerCase();

        if (foundBenefit === null && benefitText.includes(searchText)) {
            foundBenefit = benefit.textContent.trim();
        }
    });

    if (foundBenefit !== null) {
        const translationURL = "https://translate.google.com/?sl=en&tl=es&text="
            + encodeURIComponent(foundBenefit)
            + "&op=translate";

        window.open(translationURL, "_blank");
    }
});
