const CONTACT_EMAIL = "info@itmc.cloud";

// WhatsApp number in international format, digits only, e.g. "50760000000".
// While this is empty, every WhatsApp button on the site stays hidden.
const WHATSAPP_NUMBER = "";
const WHATSAPP_GREETING = "Hi ITMC, I'd like to talk about a project.";

const whatsappDigits = WHATSAPP_NUMBER.replace(/\D/g, "");
const whatsappLink = (text) =>
    `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(text)}`;

/* WhatsApp buttons: fill in the link and show them once a number is set */
if (whatsappDigits) {
    document.querySelectorAll("[data-whatsapp]").forEach((el) => {
        if (el.tagName === "A") el.href = whatsappLink(WHATSAPP_GREETING);
        el.hidden = false;
    });
}

/* Mobile menu */
const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector(".site-nav");

if (menuToggle && siteNav) {
    const setMenu = (open) => {
        menuToggle.setAttribute("aria-expanded", String(open));
        siteNav.classList.toggle("is-open", open);
    };

    menuToggle.addEventListener("click", () => {
        setMenu(menuToggle.getAttribute("aria-expanded") !== "true");
    });

    // Close after picking a link, or when pressing Escape
    siteNav.addEventListener("click", (event) => {
        if (event.target.closest("a")) setMenu(false);
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") setMenu(false);
    });

    // Reset when resizing back to desktop
    window.matchMedia("(min-width: 721px)").addEventListener("change", (event) => {
        if (event.matches) setMenu(false);
    });
}

/* Project filter */
const filterButtons = document.querySelectorAll(".filter");
const workItems = document.querySelectorAll(".work-item");
const workCount = document.getElementById("work-count");

function applyFilter(category) {
    let shown = 0;
    workItems.forEach((item) => {
        const match = category === "all" || item.dataset.category === category;
        item.hidden = !match;
        if (match) shown += 1;
    });
    filterButtons.forEach((btn) => {
        btn.setAttribute("aria-pressed", String(btn.dataset.filter === category));
    });
    if (workCount) {
        workCount.textContent = `Showing ${shown} of ${workItems.length} projects`;
    }
}

filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => applyFilter(btn.dataset.filter));
});

if (workItems.length) applyFilter("all");

/* Approach cycle: accessible tabs that auto-advance and loop back to the start */
const cycle = document.getElementById("cycle");

if (cycle) {
    const track = cycle.querySelector(".cycle-track");
    const nodes = [...cycle.querySelectorAll(".cycle-node")];
    const panels = [...cycle.querySelectorAll(".cycle-panel")];
    const STEP_MS = 6000;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Progress bar shown while the cycle plays on its own
    const timer = document.createElement("div");
    timer.className = "cycle-timer";
    timer.setAttribute("aria-hidden", "true");
    timer.innerHTML = "<span></span>";
    timer.style.setProperty("--cycle-duration", `${STEP_MS}ms`);
    cycle.querySelector(".cycle-panels").after(timer);

    let current = 0;
    let autoplay = !reduceMotion;
    let inView = false;
    let paused = false;
    let timeoutId = null;

    function select(index, { focus = false } = {}) {
        current = (index + nodes.length) % nodes.length;
        nodes.forEach((node, i) => {
            const active = i === current;
            node.setAttribute("aria-selected", String(active));
            node.tabIndex = active ? 0 : -1;
            node.classList.toggle("is-done", i < current);
        });
        panels.forEach((panel, i) => {
            panel.hidden = i !== current;
        });
        track.style.setProperty("--progress", current / (nodes.length - 1));
        if (focus) nodes[current].focus();
        schedule();
    }

    function stopTimer() {
        clearTimeout(timeoutId);
        timer.classList.remove("is-running");
    }

    function schedule() {
        stopTimer();
        if (!autoplay || !inView || paused) return;
        void timer.offsetWidth; // restart the bar animation
        timer.classList.add("is-running");
        timeoutId = setTimeout(() => select(current + 1), STEP_MS);
    }

    function stopAutoplay() {
        autoplay = false;
        stopTimer();
        timer.hidden = true;
    }

    nodes.forEach((node, i) => {
        node.addEventListener("click", () => {
            stopAutoplay();
            select(i);
        });
    });

    track.addEventListener("keydown", (event) => {
        const keys = { ArrowRight: current + 1, ArrowLeft: current - 1, Home: 0, End: nodes.length - 1 };
        if (!(event.key in keys)) return;
        event.preventDefault();
        stopAutoplay();
        select(keys[event.key], { focus: true });
    });

    // Pause while the visitor is reading or interacting
    cycle.addEventListener("mouseenter", () => { paused = true; stopTimer(); });
    cycle.addEventListener("mouseleave", () => { paused = false; schedule(); });
    cycle.addEventListener("focusin", () => { paused = true; stopTimer(); });
    cycle.addEventListener("focusout", () => { paused = false; schedule(); });

    // Only play while the section is on screen
    if ("IntersectionObserver" in window) {
        new IntersectionObserver((entries) => {
            inView = entries[0].isIntersecting;
            schedule();
        }, { threshold: 0.4 }).observe(cycle);
    }

    if (reduceMotion) timer.hidden = true;
    cycle.classList.add("is-enhanced");
    select(0);
}

/* Services page: highlight the area currently on screen in the side menu */
const tocLinks = [...document.querySelectorAll(".toc a")];

if (tocLinks.length && "IntersectionObserver" in window) {
    const byId = new Map(tocLinks.map((link) => [link.hash.slice(1), link]));
    const visible = new Set();

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) visible.add(entry.target.id);
            else visible.delete(entry.target.id);
        });
        // Highlight the first area (in page order) that is on screen
        const firstVisible = tocLinks.find((link) => visible.has(link.hash.slice(1)));
        if (firstVisible) {
            tocLinks.forEach((link) => link.classList.toggle("is-active", link === firstVisible));
        }
    }, { rootMargin: "-30% 0px -55% 0px" });

    byId.forEach((_, id) => {
        const section = document.getElementById(id);
        if (section) observer.observe(section);
    });
}

/* Footer year */
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* Project brief builder: turns the form into a pre-filled email or WhatsApp message */
const briefForm = document.getElementById("brief-form");
const briefStatus = document.getElementById("brief-status");

if (briefForm) {
    if (whatsappDigits) {
        briefStatus.textContent = "Choose email or WhatsApp. Your message is written for you, ready to send.";
    }
    const defaultNote = briefStatus.textContent;

    briefForm.addEventListener("input", (event) => {
        event.target.classList.remove("is-invalid");
    });

    briefForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const data = new FormData(briefForm);
        const name = (data.get("name") || "").trim();
        const company = (data.get("company") || "").trim();
        const details = (data.get("details") || "").trim();
        const timeline = data.get("timeline");
        const types = data.getAll("type");

        const missing = [];
        if (!name) missing.push(briefForm.elements.name);
        if (!details) missing.push(briefForm.elements.details);

        if (missing.length) {
            missing.forEach((field) => field.classList.add("is-invalid"));
            missing[0].focus();
            briefStatus.textContent = "Please add your name and a short description.";
            briefStatus.classList.add("is-error");
            return;
        }

        const subject = `Project inquiry: ${types[0] || "New project"}${company ? ` – ${company}` : ""}`;
        const lines = [`Name: ${name}`];
        if (company) lines.push(`Company: ${company}`);
        lines.push(
            `Looking for: ${types.length ? types.join(", ") : "Not specified"}`,
            `Timeline: ${timeline}`,
            "",
            details
        );
        const body = lines.join("\n");
        const channel = event.submitter && event.submitter.value === "whatsapp" && whatsappDigits
            ? "whatsapp"
            : "email";

        briefStatus.classList.remove("is-error");

        if (channel === "whatsapp") {
            window.open(whatsappLink(`${subject}\n\n${body}`), "_blank", "noopener");
            briefStatus.textContent = "WhatsApp opened with your message. Just press send.";
        } else {
            window.location.href =
                `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
            briefStatus.textContent = `Email draft opened. If nothing happened, write to ${CONTACT_EMAIL} directly.`;
        }
        setTimeout(() => {
            briefStatus.textContent = defaultNote;
        }, 8000);
    });
}
