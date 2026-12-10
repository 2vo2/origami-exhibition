const TOUR_SCENES = [
    {
        title: "Ласкаво просимо!",
        text: "Вітаю вас на нашій виставці орігамі! Мене звати ... і сьогодні я буду вашим віртуальним екскурсоводом. Разом ми познайомимося з дивовижним мистецтвом перетворення звичайного аркуша паперу на справжні витвори творчості.",
        audio: null
    },
    {
        title: "Мистецтво орігамі",
        text: "Орігамі — це традиційне японське мистецтво складання фігурок із паперу. У ньому важливі уважність, точність і фантазія. За допомогою простих згинів можна створити найрізноманітніші форми.",
        audio: null
    },
    {
        title: "Творчість наших учнів",
        text: "А тепер час познайомитися з роботами учасників виставки. Кожна з них має власну історію, а за кожною фігуркою стоять ідея, старання та уява її автора. Роздивляйтеся деталі й звертайте увагу на незвичайні рішення.",
        audio: null
    },
    {
        title: "Дякуємо за подорож!",
        text: "Наша екскурсія добігає кінця. Сподіваюся, ви відкрили для себе щось нове у світі орігамі. Тепер запрошую вас самостійно переглянути галерею та ближче познайомитися з усіма роботами. Приємного перегляду!",
        audio: null
    }
];


const titleElement = document.getElementById("tourTitle");
const textElement = document.getElementById("tourText");
const numberElement = document.getElementById("tourSceneNumber");
const statusElement = document.getElementById("tourStatus");
const progressElement = document.getElementById("tourProgress");

const playButton = document.getElementById("tourPlay");
const previousButton = document.getElementById("tourPrevious");
const nextButton = document.getElementById("tourNext");

let currentScene = 0;
let isPlaying = false;
let currentAudio = null;

function stopNarration() {
    window.speechSynthesis.cancel();

    if (currentAudio) {
        currentAudio.pause();
        currentAudio.currentTime = 0;
        currentAudio = null;
    }

    isPlaying = false;
    playButton.textContent = "▶ Слухати";
    statusElement.textContent = "Готовий до екскурсії";
}

function displayScene() {
    const scene = TOUR_SCENES[currentScene];

    titleElement.textContent = scene.title;
    textElement.textContent = scene.text;

    numberElement.textContent =
        `СЦЕНА ${String(currentScene + 1).padStart(2, "0")} / ${String(TOUR_SCENES.length).padStart(2, "0")}`;

    progressElement.style.width =
        `${((currentScene + 1) / TOUR_SCENES.length) * 100}%`;

    previousButton.disabled = currentScene === 0;
    nextButton.textContent =
        currentScene === TOUR_SCENES.length - 1
            ? "На початок ↻"
            : "Далі →";
}

function playNarration() {
    const scene = TOUR_SCENES[currentScene];

    if (isPlaying) {
        if (currentAudio) {
            currentAudio.pause();
        } else {
            window.speechSynthesis.pause();
        }

        isPlaying = false;
        playButton.textContent = "▶ Продовжити";
        statusElement.textContent = "Пауза";
        return;
    }

    if (currentAudio && currentAudio.paused) {
        currentAudio.play();
        isPlaying = true;
        playButton.textContent = "Ⅱ Пауза";
        statusElement.textContent = "Відтворюється";
        return;
    }

    if (scene.audio) {
        currentAudio = new Audio(scene.audio);

        currentAudio.onended = () => {
            isPlaying = false;
            playButton.textContent = "▶ Слухати";
            statusElement.textContent = "Розповідь завершена";
        };

        currentAudio.onerror = () => {
            isPlaying = false;
            playButton.textContent = "▶ Слухати";
            statusElement.textContent = "Не вдалося відтворити аудіо";
        };

        currentAudio.play().then(() => {
            isPlaying = true;
            playButton.textContent = "Ⅱ Пауза";
            statusElement.textContent = "Відтворюється";
        }).catch(() => {
            isPlaying = false;
            statusElement.textContent = "Не вдалося відтворити аудіо";
        });

        return;
    }

    if (!("speechSynthesis" in window)) {
        statusElement.textContent = "Озвучення не підтримується браузером";
        return;
    }

    const utterance = new SpeechSynthesisUtterance(scene.text);
    utterance.lang = "uk-UA";
    utterance.rate = 0.9;
    utterance.pitch = 1;

    utterance.onstart = () => {
        isPlaying = true;
        playButton.textContent = "Ⅱ Пауза";
        statusElement.textContent = "Відтворюється";
    };

    utterance.onend = () => {
        isPlaying = false;
        playButton.textContent = "▶ Слухати";
        statusElement.textContent = "Розповідь завершена";
    };

    utterance.onerror = () => {
        isPlaying = false;
        playButton.textContent = "▶ Слухати";
        statusElement.textContent = "Не вдалося відтворити голос";
    };

    window.speechSynthesis.speak(utterance);
}

function changeScene(direction) {
    stopNarration();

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

playButton.addEventListener("click", playNarration);

previousButton.addEventListener("click", () => {
    changeScene("previous");
});

nextButton.addEventListener("click", () => {
    changeScene("next");
});

displayScene();

window.addEventListener("beforeunload", stopNarration);
