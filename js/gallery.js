
document.addEventListener("DOMContentLoaded", () => {
    const galleryGrid = document.getElementById("gallery-grid");
    const galleryFilters = document.getElementById("gallery-filters");
    const galleryCount = document.getElementById("gallery-count");

    const modal = document.getElementById("exhibit-modal");
    const modalImage = document.getElementById("modal-image");
    const modalCategory = document.getElementById("modal-category");
    const modalTitle = document.getElementById("modal-title");
    const modalAuthor = document.getElementById("modal-author");
    const modalDescription = document.getElementById("modal-description");

    let activeCategory = "Усі роботи";

    const exhibits = window.exhibits || [];

    function createImageContent(exhibit, className) {
        const wrapper = document.createElement("div");
        wrapper.className = className;

        if (exhibit.image) {
            const image = document.createElement("img");
            image.src = exhibit.image;
            image.alt = exhibit.title;
            image.loading = "lazy";

            image.addEventListener("error", () => {
                wrapper.replaceChildren();
                wrapper.classList.add("image-placeholder");
                wrapper.textContent = "Фотографія ще не додана";
            });

            wrapper.appendChild(image);
        } else {
            wrapper.classList.add("image-placeholder");
            wrapper.textContent = "Фотографія ще не додана";
        }

        return wrapper;
    }

    function getCategories() {
        const categories = exhibits.map(exhibit => exhibit.category);
        return ["Усі роботи", ...new Set(categories)];
    }

    function renderFilters() {
        galleryFilters.replaceChildren();

        getCategories().forEach(category => {
            const button = document.createElement("button");

            button.className = "gallery__filter";
            button.textContent = category;

            if (category === activeCategory) {
                button.classList.add("active");
            }

            button.addEventListener("click", () => {
                activeCategory = category;
                renderFilters();
                renderGallery();
            });

            galleryFilters.appendChild(button);
        });
    }

    function getVisibleExhibits() {
        if (activeCategory === "Усі роботи") {
            return exhibits;
        }

        return exhibits.filter(
            exhibit => exhibit.category === activeCategory
        );
    }

    function renderGallery() {
        galleryGrid.replaceChildren();

        const visibleExhibits = getVisibleExhibits();

        galleryCount.textContent = `${visibleExhibits.length} робіт`;

        if (visibleExhibits.length === 0) {
            const message = document.createElement("p");
            message.className = "gallery__empty";
            message.textContent = "У цій категорії поки немає робіт.";

            galleryGrid.appendChild(message);
            return;
        }

        visibleExhibits.forEach(exhibit => {
            const card = document.createElement("article");
            card.className = "exhibit-card";

            const image = createImageContent(
                exhibit,
                "exhibit-card__image"
            );

            const info = document.createElement("div");
            info.className = "exhibit-card__info";

            const category = document.createElement("span");
            category.className = "exhibit-card__category";
            category.textContent = exhibit.category;

            const title = document.createElement("h3");
            title.textContent = exhibit.title;

            const author = document.createElement("p");
            author.className = "exhibit-card__author";
            author.textContent = exhibit.author;

            const button = document.createElement("button");
            button.className = "exhibit-card__button";
            button.type = "button";
            button.textContent = "Переглянути роботу ↗";

            button.addEventListener("click", () => {
                openModal(exhibit);
            });

            info.append(category, title, author, button);
            card.append(image, info);

            galleryGrid.appendChild(card);
        });
    }

    function openModal(exhibit) {
        modalImage.replaceChildren();

        const image = createImageContent(
            exhibit,
            "modal__image-content"
        );

        modalImage.appendChild(image);

        modalCategory.textContent = exhibit.category;
        modalTitle.textContent = exhibit.title;
        modalAuthor.textContent = exhibit.author;
        modalDescription.textContent = exhibit.description;

        modal.classList.add("active");
        modal.setAttribute("aria-hidden", "false");
        document.body.classList.add("modal-open");

        modal.querySelector(".modal__close").focus();
    }

    function closeModal() {
        modal.classList.remove("active");
        modal.setAttribute("aria-hidden", "true");
        document.body.classList.remove("modal-open");
    }

    modal.querySelectorAll("[data-close-modal]").forEach(element => {
        element.addEventListener("click", closeModal);
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && modal.classList.contains("active")) {
            closeModal();
        }
    });

    renderFilters();
    renderGallery();
});
