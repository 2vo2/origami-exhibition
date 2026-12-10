const titleElement = document.getElementById("tourTitle");
const textElement = document.getElementById("tourText");
const numberElement = document.getElementById("tourSceneNumber");
const statusElement = document.getElementById("tourStatus");
const progressElement = document.getElementById("tourProgress");

const videoElement = document.getElementById("guideVideo");

const playButton = document.getElementById("tourPlay");
const previousButton = document.getElementById("tourPrevious");
const nextButton = document.getElementById("tourNext");

let currentScene = 0;

// Зупиняє поточне відео та повертає його на початок
function stopVideo() {
    videoElement.pause();
    videoElement.currentTime = 0;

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
