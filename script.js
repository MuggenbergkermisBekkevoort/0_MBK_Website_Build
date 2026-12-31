/* ===============================================
   MUGGENBERGKERMIS - INTERACTIVITEIT - script.js
   =============================================== */

/* =========================================
   0. ONDERHOUDSMODUS DETAILPAGINA'S
   ========================================= */

// Centrale onderhoudsinstellingen per activiteit
    // Pagina in onderhoud = true
    // Pagina online-niet in onderhoud = false

const globalMaintenanceMode = false;

const maintenanceSettings = {
    // Homepagina - Index
    "index": false,

    // Algemene programmapagina
    "programma": false,
    
    // Details programmapagina's
    "bingoavond": true,
    "seniorennamiddag": true,
    "fuif": true,
    "wandeling": true,
    "kaas-wijnavond": true,
    "wielrennen": true,
    "live-muziek": true,

    // Overige pagina's
    "de-muggenbergse-stappers": false,
    "vorige-edities": true,
    "sponsors": false

};

// #region 0. Onderhoudsmodus

// Onderhoudsmodus instellen
function setMaintenanceMode() {

    // Bestandsnaam van de huidige pagina ophalen
    const page = window.location.pathname
        .split("/")
        .pop()
        .replace(".html", "");

    // De twee inhoudsblokken ophalen
    const maintenanceContent = document.querySelector(".maintenance-content");
    const normalContent = document.querySelector(".normal-content");

    // Stoppen wanneer de pagina geen onderhoudsblokken bevat
    if (!maintenanceContent || !normalContent) return;

    // Onderhoudsinstelling voor deze pagina ophalen
     const isMaintenance = globalMaintenanceMode ||
        (maintenanceSettings[page] ?? false);

    // Juiste inhoud tonen
    maintenanceContent.hidden = !isMaintenance;
    normalContent.hidden = isMaintenance;

}

// #endregion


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

        let footerHTML = await response.text();

        // Paden aanpassen voor pagina's in de submap programma
        if (isProgrammaPagina) {

            // Afbeeldingen
            footerHTML = footerHTML.replaceAll(
                'src="images/',
                'src="../images/'
            );

            // Interne navigatielinks
            footerHTML = footerHTML.replaceAll('href="programma.html', 'href="../programma.html');
            footerHTML = footerHTML.replaceAll('href="de-muggenbergse-stappers.html', 'href="../de-muggenbergse-stappers.html');
            footerHTML = footerHTML.replaceAll('href="vorige-edities.html', 'href="../vorige-edities.html');
            footerHTML = footerHTML.replaceAll('href="sponsors.html', 'href="../sponsors.html');
            footerHTML = footerHTML.replaceAll('href="contact.html', 'href="../contact.html');
            footerHTML = footerHTML.replaceAll('href="privacy.html', 'href="../privacy.html');
        }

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
   6. CONTACTFORMULIER
   ========================================= */

// #region 6. Contactformulier

const contactForm = document.getElementById("contact-form");

if (contactForm) {

    // EmailJS initialiseren
    emailjs.init({
        publicKey: "aksOJvL5Vlvd_m_u-"
    });

    contactForm.addEventListener("submit", async event => {

        event.preventDefault();

        const submitButton = contactForm.querySelector(
            'button[type="submit"]'
        );

        const feedback = document.getElementById(
            "contact-form-feedback"
        );

        const honeypot = contactForm.querySelector(
            '[name="_honey"]'
        );

        // Spambeveiliging: verborgen veld moet leeg blijven
        if (honeypot && honeypot.value.trim() !== "") {
            return;
        }

        // Knop tijdelijk uitschakelen
        submitButton.disabled = true;
        submitButton.textContent = "Bericht wordt verzonden...";

        feedback.textContent = "";
        feedback.className = "contact-form-feedback";

        try {

            // Bericht versturen via EmailJS
            // De gekoppelde Auto-Reply verstuurt automatisch
            // de bevestigingsmail naar de bezoeker.

            await emailjs.sendForm(
                "service_t8ctgtq",
                "template_9r21fuh",
                contactForm
            );

            // Succesmelding
            feedback.textContent =
                "Bedankt voor je bericht! We hebben het goed ontvangen. Controleer eventueel je spamfolder als je geen bevestigingsmail ontvangt!";

            feedback.classList.add("success");

            // Formulier leegmaken
            contactForm.reset();

        } catch (error) {

            console.error(
                "Fout bij verzenden contactformulier:",
                error
            );

            feedback.textContent =
                "Er liep iets mis bij het verzenden. Probeer het opnieuw of neem rechtstreeks contact met ons op via e-mail.";

            feedback.classList.add("error");

        } finally {

            // Verzendknop herstellen
            submitButton.disabled = false;

            submitButton.innerHTML =
                'Bericht verzenden <span aria-hidden="true">→</span>';

        }

    });

}

// #endregion


/* =========================================
   7. SPONSOR-SLIDER
   ========================================= */

// #region 7. Sponsor-slider

function updateSponsorScrollbar() {

    const slider = document.querySelector(".sponsor-slider");
    const track = document.querySelector(".sponsor-slider-track");
    const scrollbar = document.querySelector(".sponsor-scrollbar");
    const thumb = document.querySelector(".sponsor-scrollbar-thumb");
    const debug = document.getElementById("sponsor-debug");

    if (!slider || !track || !scrollbar || !thumb) return;

    const update = () => {

        const maxScroll = slider.scrollWidth - slider.clientWidth;

        const scrollbarWidth = scrollbar.clientWidth;

        const thumbWidth = Math.max(
            40,
            scrollbarWidth * (slider.clientWidth / slider.scrollWidth)
        );

        thumb.style.width = `${thumbWidth}px`;

        const maxPosition = scrollbarWidth - thumbWidth;

        const progress = maxScroll > 0
            ? slider.scrollLeft / maxScroll
            : 0;

        thumb.style.left = `${progress * maxPosition}px`;

        if (debug) {

            const styles = window.getComputedStyle(track);

            const positions = [...track.children].map((sponsor, index) => {
                const rect = sponsor.getBoundingClientRect();

                return `
                    Sponsor ${index + 1}:
                    links ${rect.left.toFixed(1)}px |
                    rechts ${rect.right.toFixed(1)}px |
                    breedte ${rect.width.toFixed(1)}px
                `;
            });

//            debug.innerHTML = `
//              <strong>SPONSOR SLIDER - POSITION DEBUG</strong><br><br>
//
//                Trackbreedte: ${track.scrollWidth}px<br>
//                Sliderbreedte: ${slider.clientWidth}px<br>
//                Track gap: ${styles.gap}<br>
//                Track justify-content: ${styles.justifyContent}<br>
//                Track flex-wrap: ${styles.flexWrap}<br>
//                Track width: ${styles.width}<br><br>
//
//                <strong>Posities sponsorblokken:</strong><br>
//                ${positions.join("<br>")}
//            `;
        }
    };

    slider.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);

    update();
}

// #endregion


/* =========================================
   8. INITIALISATIE
   ========================================= */

// #region 8. Initialisatie

loadHeader();
loadFooter();

// Onderhoudsmodus detailpagina's
setMaintenanceMode();

// Sponsor-slider initialiseren
updateSponsorScrollbar();

// Aftelklok onmiddellijk uitvoeren
updateCountdown();

// Aftelklok elke seconde bijwerken
setInterval(updateCountdown, 1000);

// #endregion