const TOUR_SCENES = [
    {
        title: "Ласкаво просимо!",
        text: "Вітаю вас на нашій виставці орігамі! Мене звати Єгор, і сьогодні я буду вашим віртуальним екскурсоводом. Разом ми познайомимося з дивовижним мистецтвом перетворення звичайного аркуша паперу на справжні витвори творчості.",
        video: "assets/video/guide/welcome.mp4"
    },
    {
        title: "Мистецтво орігамі",
        text: "Орігамі — це мистецтво перетворювати звичайний аркуш паперу на щось особливе. За допомогою простих згинів народжуються різноманітні фігури, образи та цілі історії. Але за кожною роботою стоїть не лише техніка, а й фантазія, терпіння та увага до деталей. Сьогодні ви побачите, як наші учні, а саме: Іван, Вікторія, Катерина, Марія, Ангеліна та Поліна втілили власні ідеї у папері. Запрошую роздивитися кожну роботу та відкрити для себе маленьку історію, приховану в її згинах.",
        video: "assets/video/guide/origami-intro.mp4"
    },
    {
        title: "Творчість наших учнів",
        text: "Кожна представлена тут робота — це результат творчості, старання та власного бачення її автора. У цих фігурах можна побачити різні характери, ідеї та підходи. І саме в цьому особливість нашої виставки: навіть із однакового матеріалу народжуються зовсім різні витвори. Дякуємо всім учням, які поділилися своєю творчістю, та кожному, хто завітав на нашу виставку. Пам’ятайте: іноді для створення чогось особливого достатньо лише аркуша паперу та трішки фантазії. До нових зустрічей!",
        video: "assets/video/guide/exhibition-ending.mp4"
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
