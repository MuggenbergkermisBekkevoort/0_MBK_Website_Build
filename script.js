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
    "vorige-edities": false,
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
   7. HORIZONTALE SLIDERS
   ========================================= */

// #region 7. Horizontale sliders

function updateSliderScrollbar(sliderSelector, scrollbarSelector, thumbSelector) {

    const slider = document.querySelector(sliderSelector);
    const scrollbar = document.querySelector(scrollbarSelector);
    const thumb = document.querySelector(thumbSelector);

    if (!slider || !scrollbar || !thumb) return;

    const update = () => {

        const maxScroll = slider.scrollWidth - slider.clientWidth;
        const scrollbarWidth = scrollbar.clientWidth;

        const visibleRatio = slider.clientWidth / slider.scrollWidth;

        const thumbWidth = Math.max(
            40,
            scrollbarWidth * visibleRatio
        );

        thumb.style.width = `${thumbWidth}px`;

        const maxPosition = scrollbarWidth - thumbWidth;

        const progress = maxScroll > 0
            ? slider.scrollLeft / maxScroll
            : 0;

        thumb.style.left = `${progress * maxPosition}px`;

    };

    slider.addEventListener("scroll", update, { passive: true });

    window.addEventListener("resize", update);

    update();

}

// #endregion


/* =========================================
   8. FILTER VORIGE EDITIES
   ========================================= */

// #region 8. Filter vorige edities

function initializeEditionGallery() {

    const yearFilter = document.querySelector("#edition-year");
    const activityFilter = document.querySelector("#edition-activity");

    const gallery = document.querySelector(".edition-gallery");
    const track = document.querySelector(".edition-gallery-track");
    const slides = document.querySelectorAll(".edition-gallery-slide");
    const emptyMessage = document.querySelector(".edition-gallery-empty");
    const slider = document.querySelector(".edition-gallery-slider");

    if (!yearFilter || !activityFilter || !gallery || !track) return;

    // Sorteer foto's: nieuwste editie eerst.
    // Binnen een editie wordt data-order gebruikt.

    const sortedSlides = Array.from(slides).sort((a, b) => {

        const yearA = Number(a.dataset.year);
        const yearB = Number(b.dataset.year);

        if (yearA !== yearB) {
            return yearB - yearA;
        }

        return Number(a.dataset.order) - Number(b.dataset.order);

    });

    sortedSlides.forEach(slide => track.appendChild(slide));

    // Filter foto's op editie en activiteit.

    function filterGallery() {

        const selectedYear = yearFilter.value;
        const selectedActivity = activityFilter.value;

        let visibleCount = 0;

        slides.forEach(slide => {

            const matchesYear =
                selectedYear === "all" ||
                slide.dataset.year === selectedYear;

            const matchesActivity =
                selectedActivity === "all" ||
                slide.dataset.activity === selectedActivity;

            const isVisible = matchesYear && matchesActivity;

            slide.hidden = !isVisible;

            if (isVisible) {
                visibleCount++;
            }

        });

        emptyMessage.hidden = visibleCount > 0;

        // Terug naar het begin na het aanpassen van de filters.
        slider.scrollLeft = 0;

        // Herbereken de scrollbar na het filteren.
        window.dispatchEvent(new Event("resize"));

    }

    yearFilter.addEventListener("change", filterGallery);
    activityFilter.addEventListener("change", filterGallery);

    filterGallery();

}

// #endregion


/* =========================================
   9. INITIALISATIE
   ========================================= */

// #region 9. Initialisatie

loadHeader();
loadFooter();

// Onderhoudsmodus detailpagina's
setMaintenanceMode();

// Sponsor-slider initialiseren
updateSliderScrollbar(
    ".sponsor-slider",
    ".sponsor-scrollbar",
    ".sponsor-scrollbar-thumb"
);

// Foto-slider initialiseren
updateSliderScrollbar(
    ".gallery-slider",
    ".gallery-scrollbar",
    ".gallery-scrollbar-thumb"
);

// Gallerij, vorige-edities pagina
initializeEditionGallery();

// Aftelklok onmiddellijk uitvoeren
updateCountdown();

// Aftelklok elke seconde bijwerken
setInterval(updateCountdown, 1000);

// #endregion