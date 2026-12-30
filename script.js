/* ===============================================
   MUGGENBERGKERMIS - INTERACTIVITEIT - script.js
   =============================================== */


/* =========================================
   1. CENTRALE HEADER INLADEN
   ========================================= */

// #region 1. Centrale header

async function loadHeader() {

    const headerContainer = document.getElementById("header-placeholder");

    if (!headerContainer) return;

    // Bepalen vanuit welke map de pagina wordt geopend
    const isProgrammaPagina = window.location.pathname.includes("/programma/");

    const headerPath = isProgrammaPagina
        ? "../header.txt"
        : "header.txt";

    try {
        const response = await fetch(headerPath);

        if (!response.ok) {
            throw new Error("De header kon niet worden geladen.");
        }

        let headerHTML = await response.text();

        // Navigatielinks aanpassen voor submappen
        if (isProgrammaPagina) {
            headerHTML = headerHTML.replaceAll('href="index.html', 'href="../index.html');
            headerHTML = headerHTML.replaceAll('href="programma.html', 'href="../programma.html');
            headerHTML = headerHTML.replaceAll('href="de-muggenbergse-stappers.html', 'href="../de-muggenbergse-stappers.html');
            headerHTML = headerHTML.replaceAll('href="vorige-edities.html', 'href="../vorige-edities.html');
            headerHTML = headerHTML.replaceAll('href="sponsors.html', 'href="../sponsors.html');
            headerHTML = headerHTML.replaceAll('href="contact.html', 'href="../contact.html');
        }

        headerContainer.innerHTML = headerHTML;

        // Mobiele navigatie pas initialiseren na het laden
        initializeMobileNavigation();

    } catch (error) {
        console.error("Fout bij laden van de header:", error);
    }
}

// #endregion


/* =========================================
   2. CENTRALE FOOTER INLADEN
   ========================================= */

// #region 2. Centrale footer

async function loadFooter() {

    const footerContainer = document.getElementById("footer-placeholder");

    if (!footerContainer) return;

    // Bepalen vanuit welke map de pagina wordt geopend
    const isProgrammaPagina = window.location.pathname.includes("/programma/");

    const footerPath = isProgrammaPagina
        ? "../footer.txt"
        : "footer.txt";

    try {
        const response = await fetch(footerPath);

        if (!response.ok) {
            throw new Error("De footer kon niet worden geladen.");
        }

        const footerHTML = await response.text();

        footerContainer.innerHTML = footerHTML;

    } catch (error) {
        console.error("Fout bij laden van de footer:", error);
    }
}

// #endregion


/* =========================================
   3. MOBIELE NAVIGATIE
   ========================================= */

// #region 3. Mobiele navigatie

function initializeMobileNavigation() {

    const menuToggle = document.getElementById("menuToggle");
    const mainNav = document.getElementById("mainNav");

    if (!menuToggle || !mainNav) return;

    // Menu openen en sluiten
    menuToggle.addEventListener("click", () => {
        const isOpen = mainNav.classList.toggle("active");

        menuToggle.setAttribute("aria-expanded", isOpen);
        menuToggle.setAttribute(
            "aria-label",
            isOpen ? "Menu sluiten" : "Menu openen"
        );
    });

    // Menu sluiten wanneer een link wordt aangeklikt
    mainNav.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            mainNav.classList.remove("active");
            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.setAttribute("aria-label", "Menu openen");
        });
    });

    // Menu sluiten met de Escape-toets
    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            mainNav.classList.remove("active");
            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.setAttribute("aria-label", "Menu openen");
        }
    });

    // Menu sluiten wanneer buiten het menu wordt geklikt
    document.addEventListener("click", event => {
        if (
            !mainNav.contains(event.target) &&
            !menuToggle.contains(event.target)
        ) {
            mainNav.classList.remove("active");
            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.setAttribute("aria-label", "Menu openen");
        }
    });

}

// #endregion


/* =========================================
   4. AFTELKLOK
   ========================================= */

// #region 4. Aftelklok

function getNextEventDate() {

    const now = new Date();
    const year = now.getFullYear();

    for (let eventYear = year; ; eventYear++) {

        // Zoek de eerste zaterdag van september
        const firstDay = new Date(eventYear, 8, 1);
        const daysUntilSaturday = (6 - firstDay.getDay() + 7) % 7;

        const firstSaturday = new Date(
            eventYear,
            8,
            1 + daysUntilSaturday
        );

        // De kermis start op donderdag om 17.00 uur
        const eventDate = new Date(
            eventYear,
            8,
            firstSaturday.getDate() - 3,
            17, 0, 0
        );

        if (eventDate > now) {
            return eventDate;
        }
    }
}

const EVENT_DATE = getNextEventDate();

function updateCountdown() {

    const countdown = document.getElementById("countdown");

    if (!countdown) return;

    const targetDate = new Date(EVENT_DATE);
    const now = new Date();
    const difference = targetDate.getTime() - now.getTime();

    if (Number.isNaN(targetDate.getTime())) return;

    if (difference <= 0) {
        countdown.innerHTML = `
            <p class="countdown-message">
                Het is zover! Tijd voor Muggenbergkermis!
            </p>
        `;
        return;
    }

    const days = Math.floor(difference / 86400000);
    const hours = Math.floor((difference / 3600000) % 24);
    const minutes = Math.floor((difference / 60000) % 60);
    const seconds = Math.floor((difference / 1000) % 60);

    const daysElement = document.getElementById("days");
    const hoursElement = document.getElementById("hours");
    const minutesElement = document.getElementById("minutes");
    const secondsElement = document.getElementById("seconds");

    if (!daysElement || !hoursElement || !minutesElement || !secondsElement) return;

    daysElement.textContent = days;
    hoursElement.textContent = String(hours).padStart(2, "0");
    minutesElement.textContent = String(minutes).padStart(2, "0");
    secondsElement.textContent = String(seconds).padStart(2, "0");
}

// #endregion


/* =========================================
   5. REKENINGNUMMER KOPIËREN
   ========================================= */

// #region 5. Rekeningnummer kopiëren

const copyAccountButton = document.getElementById("copy-account-button");

if (copyAccountButton) {

    copyAccountButton.addEventListener("click", async () => {

        const accountNumber = document.getElementById("account-number").textContent.trim();
        const feedback = document.getElementById("copy-feedback");

        try {

            // Eerst de moderne kopieermethode proberen
            if (navigator.clipboard && window.isSecureContext) {

                await navigator.clipboard.writeText(accountNumber);

            } else {

                // Alternatieve methode voor browsers die Clipboard API niet ondersteunen
                const temporaryInput = document.createElement("textarea");

                temporaryInput.value = accountNumber;
                temporaryInput.style.position = "fixed";
                temporaryInput.style.opacity = "0";

                document.body.appendChild(temporaryInput);

                temporaryInput.select();

                const copied = document.execCommand("copy");

                temporaryInput.remove();

                if (!copied) {
                    throw new Error("Kopiëren is niet gelukt.");
                }
            }

            feedback.textContent = "Rekeningnummer gekopieerd!";
            copyAccountButton.textContent = "Gekopieerd!";

        } catch (error) {

            feedback.textContent = "Kopiëren is niet gelukt. Selecteer het rekeningnummer handmatig.";
            copyAccountButton.textContent = "Opnieuw proberen";

        }

    });

}

// #endregion


/* =========================================
   6. INITIALISATIE
   ========================================= */

// #region 6. Initialisatie

loadHeader();
loadFooter();

// Aftelklok onmiddellijk uitvoeren
updateCountdown();

// Aftelklok elke seconde bijwerken
setInterval(updateCountdown, 1000);

// #endregion