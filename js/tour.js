const titleElement = document.getElementById("tourTitle");
const textElement = document.getElementById("tourText");
const numberElement = document.getElementById("tourSceneNumber");
const statusElement = document.getElementById("tourStatus");
const progressElement = document.getElementById("tourProgress");

const videoElement = document.getElementById("guideVideo");

const playButton = document.getElementById("tourPlay");
const previousButton = document.getElementById("tourPrevious");
const nextButton = document.getElementById("tourNext");
const nextOverlay = document.getElementById("tourNextOverlay");

const tourSection = document.getElementById("tour");
const avatarContainer = document.getElementById("guideAvatar");


let currentScene = 0;

// Зупиняє поточне відео та повертає його на початок
function stopVideo() {
  videoElement.pause();
  videoElement.currentTime = 0;

  avatarContainer.classList.remove("is-finished");

  playButton.textContent = "▶ Переглянути";
  statusElement.textContent = "Готовий до екскурсії";
}

// Оновлює інформацію про поточну сцену
function displayScene() {
    const scene = TOUR_SCENES[currentScene];

    titleElement.textContent = scene.title;
    textElement.textContent = scene.text;

    numberElement.textContent =
        `СЦЕНА ${String(currentScene + 1).padStart(2, "0")} / ${String(TOUR_SCENES.length).padStart(2, "0")}`;

    // Завантажуємо відео поточної сцени
    videoElement.src = scene.video;
    videoElement.load();

    progressElement.style.width = "0%";

    previousButton.disabled = currentScene === 0;

    nextButton.textContent =
        currentScene === TOUR_SCENES.length - 1
            ? "На початок ↻"
            : "Далі →";
}

// Відтворення або пауза
async function playNarration() {
    if (!videoElement.paused) {
        videoElement.pause();
        return;
    }

    try {
        await videoElement.play();
    } catch (error) {
        statusElement.textContent = "Не вдалося відтворити відео";
        console.error("Помилка відтворення:", error);
    }
}

// Перемикання сцен
function changeScene(direction) {
    stopVideo();

    if (direction === "next") {
        currentScene =
            currentScene === TOUR_SCENES.length - 1
                ? 0
                : currentScene + 1;
    } else {
        currentScene = Math.max(0, currentScene - 1);
    }

    displayScene();
}

// Події відеоплеєра

videoElement.addEventListener("play", () => {
    playButton.textContent = "Ⅱ Пауза";
    statusElement.textContent = "Відтворюється";
});

videoElement.addEventListener("pause", () => {
    if (videoElement.ended) return;

    playButton.textContent = "▶ Продовжити";
    statusElement.textContent = "Пауза";
});

videoElement.addEventListener("timeupdate", () => {
    if (!videoElement.duration) return;

    const progress =
        (videoElement.currentTime / videoElement.duration) * 100;

    progressElement.style.width = `${progress}%`;
});

videoElement.addEventListener("ended", () => {
  playButton.textContent = "▶ Переглянути";
  statusElement.textContent = "Розповідь завершена";

  if (isFloating) {
    avatarContainer.classList.add("is-finished");
  }
});

videoElement.addEventListener("error", () => {
    playButton.textContent = "▶ Переглянути";
    statusElement.textContent = "Не вдалося завантажити відео";
});

// Обробники кнопок

playButton.addEventListener("click", playNarration);

previousButton.addEventListener("click", () => {
    changeScene("previous");
});

nextButton.addEventListener("click", () => {
    changeScene("next");
});

// Початкове відображення
displayScene();

// Зупиняємо відео при виході зі сторінки
window.addEventListener("beforeunload", stopVideo);

const avatarSlot = document.getElementById("guideAvatarSlot");

let isFloating = false;
let scrollFrame = null;

function updateFloatingVideo() {
  const slotPosition = avatarSlot.getBoundingClientRect();

  // Перевіряємо позицію нерухомого місця аватара,
  // а не самого відео.
  const shouldFloat = slotPosition.bottom <= 0;

  if (shouldFloat === isFloating) {
    return;
  }

  if (shouldFloat) {
    // Зберігаємо початкові розміри місця аватара.
    avatarSlot.style.width = `${slotPosition.width}px`;
    avatarSlot.style.height = `${slotPosition.height}px`;
  }

  avatarContainer.classList.toggle("is-floating", shouldFloat);
  isFloating = shouldFloat;

  if (!shouldFloat) {
    // Повертаємо початкові розміри.
    avatarSlot.style.removeProperty("width");
    avatarSlot.style.removeProperty("height");
  }
}

// Обмежуємо кількість перевірок під час прокручування.
function handleScroll() {
  if (scrollFrame !== null) {
    return;
  }

  scrollFrame = requestAnimationFrame(() => {
    scrollFrame = null;
    updateFloatingVideo();
  });
}

window.addEventListener("scroll", handleScroll, { passive: true });
window.addEventListener("resize", updateFloatingVideo);

updateFloatingVideo();

nextOverlay.addEventListener("click", () => {
  changeScene("next");

  playNarration();
});