
/* ===============================================
   MUGGENBERGKERMIS - INTERACTIVITEIT - script.js
   =============================================== */


/* =========================================
   1. MOBIELE NAVIGATIE
   ========================================= */

// #region Mobiele navigatie

const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");

if (menuToggle && mainNav) {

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
    const navigationLinks = mainNav.querySelectorAll("a");

    navigationLinks.forEach(link => {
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
   2. AFTELKLOK
   ========================================= */

// #region Aftelklok

// Vul hier later de officiële datum en het uur in.
// Voorbeeld: "2027-09-03T18:00:00"
// Laat voorlopig op null staan zolang de datum niet bevestigd is.

// deze regel uit commentaar halen voor exact een datum en tijd in te vullen
// const EVENT_DATE = null; // "2027-09-03T18:00:00"

// deze regel uit commentaar halen voor steeds elk eerste weekend (zaterdag) van september te gebruiken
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

    
    if (!EVENT_DATE) {
        countdown.innerHTML = `
            <div class="countdown-item">
                <span>--</span>
                <small>DAGEN</small>
            </div>
            <div class="countdown-item">
                <span>--</span>
                <small>UREN</small>
            </div>
            <div class="countdown-item">
                <span>--</span>
                <small>MINUTEN</small>
            </div>
            <div class="countdown-item">
                <span>--</span>
                <small>SECONDEN</small>
            </div>

            <p class="countdown-message">
                De datum van de volgende editie wordt binnenkort bekendgemaakt!
            </p>
        `;
        return;
    }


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

    document.getElementById("days").textContent = days;
    document.getElementById("hours").textContent = String(hours).padStart(2, "0");
    document.getElementById("minutes").textContent = String(minutes).padStart(2, "0");
    document.getElementById("seconds").textContent = String(seconds).padStart(2, "0");
}

// Aftelklok onmiddellijk uitvoeren
updateCountdown();

// Aftelklok elke seconde bijwerken
setInterval(updateCountdown, 1000);

// #endregion


