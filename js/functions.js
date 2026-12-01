const CONTACT_EMAIL = "info@itmc.cloud";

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

/* Footer year */
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* Project brief builder: turns the form into a pre-filled email draft */
const briefForm = document.getElementById("brief-form");
const briefStatus = document.getElementById("brief-status");

if (briefForm) {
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

        window.location.href =
            `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

        briefStatus.classList.remove("is-error");
        briefStatus.textContent = `Email draft opened. If nothing happened, write to ${CONTACT_EMAIL} directly.`;
        setTimeout(() => {
            briefStatus.textContent = defaultNote;
        }, 8000);
    });
}
