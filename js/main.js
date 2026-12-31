const pages = Array.from(document.querySelectorAll(".book-page"));
const currentPageLabel = document.getElementById("current-page");
const nextButton = document.getElementById("next-button");
const restartButton = document.getElementById("restart-button");

let currentPage = 0;

function showPage(index) {
    if (index < 0 || index >= pages.length) return;

    pages.forEach((page, pageIndex) => {
        const isActive = pageIndex === index;

        page.classList.toggle("active", isActive);
        page.setAttribute("aria-hidden", String(!isActive));
        page.style.zIndex = isActive ? "2" : "1";
    });

    currentPage = index;
    currentPageLabel.textContent = String(index + 1);
    window.scrollTo({ top: 0, behavior: "instant" });
}

function nextPage() {
    if (currentPage < pages.length - 1) {
        showPage(currentPage + 1);
    }
}

if (nextButton) {
    nextButton.addEventListener("click", nextPage);
}

document.querySelectorAll(".next-page").forEach((button) => {
    button.addEventListener("click", nextPage);
});

function resetJourneyToWelcome() {
    showPage(0);

    if (typeof resetFinalSurprise === "function") {
        resetFinalSurprise();
    }

    if (typeof closePasswordModal === "function") {
        closePasswordModal();
    }

    if (typeof passwordInput !== "undefined" && passwordInput) {
        passwordInput.disabled = false;
    }

    if (typeof passwordForm !== "undefined" && passwordForm) {
        const openButton = passwordForm.querySelector("button");
        if (openButton) openButton.disabled = false;
    }
}

restartButton?.addEventListener("click", resetJourneyToWelcome);

/* =========================
   GLOBAL MUSIC SYSTEM
   Phase 2
   ========================= */

const music = document.getElementById("background-music");
const musicToggle = document.getElementById("music-toggle");
const musicIcon = document.getElementById("music-icon");
const muteButton = document.getElementById("mute-button");
const volumeSlider = document.getElementById("volume-slider");

const MUSIC_VOLUME_KEY = "ourJourneyMusicVolume";
const MUSIC_MUTED_KEY = "ourJourneyMusicMuted";

let savedVolume = Number(localStorage.getItem(MUSIC_VOLUME_KEY));
if (!Number.isFinite(savedVolume) || savedVolume < 0 || savedVolume > 1) {
    savedVolume = 0.2;
}

let savedMuted = localStorage.getItem(MUSIC_MUTED_KEY) === "true";

music.volume = savedVolume;
music.muted = savedMuted;
volumeSlider.value = String(savedVolume);

function updateMusicUI() {
    const isPlaying = !music.paused;
    const isMuted = music.muted || music.volume === 0;

    musicToggle.classList.toggle("is-playing", isPlaying);
    musicToggle.setAttribute("aria-pressed", String(isPlaying));
    musicToggle.setAttribute(
        "aria-label",
        isPlaying ? "Pause background music" : "Play background music"
    );

    musicIcon.textContent = isPlaying ? "♫" : "♪";

    muteButton.textContent = isMuted ? "🔇" : "🔊";
    muteButton.setAttribute("aria-pressed", String(isMuted));
    muteButton.setAttribute(
        "aria-label",
        isMuted ? "Unmute background music" : "Mute background music"
    );
}

async function startMusic() {
    try {
        await music.play();
        updateMusicUI();
    } catch (error) {
        // Browser autoplay policy can block playback until user interaction.
        updateMusicUI();
    }
}

async function toggleMusic() {
    if (music.paused) {
        await startMusic();
    } else {
        music.pause();
        updateMusicUI();
    }
}

function toggleMute() {
    music.muted = !music.muted;
    localStorage.setItem(MUSIC_MUTED_KEY, String(music.muted));
    updateMusicUI();
}

function updateVolume() {
    const value = Number(volumeSlider.value);

    music.volume = value;
    localStorage.setItem(MUSIC_VOLUME_KEY, String(value));

    if (value > 0 && music.muted) {
        music.muted = false;
        localStorage.setItem(MUSIC_MUTED_KEY, "false");
    }

    updateMusicUI();
}

musicToggle.addEventListener("click", toggleMusic);
muteButton.addEventListener("click", toggleMute);
volumeSlider.addEventListener("input", updateVolume);

music.addEventListener("play", updateMusicUI);
music.addEventListener("pause", updateMusicUI);
music.addEventListener("volumechange", updateMusicUI);

/*
 * Browser-safe first interaction:
 * the first click/tap anywhere can start the music.
 * This does not force autoplay before interaction.
 */
let firstInteractionHandled = false;

async function handleFirstInteraction() {
    if (firstInteractionHandled) return;
    firstInteractionHandled = true;

    if (music.paused && !savedMuted) {
        await startMusic();
    }

    document.removeEventListener("pointerdown", handleFirstInteraction);
    document.removeEventListener("keydown", handleFirstInteraction);
}

document.addEventListener("pointerdown", handleFirstInteraction, { once: false });
document.addEventListener("keydown", handleFirstInteraction, { once: false });

showPage(0);
updateMusicUI();


/* =========================
   PHASE 3 — BOOK COVER
   ========================= */

const BOOK_PASSWORD = "XXXI";

const bookCover = document.getElementById("book-cover");
const passwordModal = document.getElementById("password-modal");
const passwordForm = document.getElementById("password-form");
const passwordInput = document.getElementById("book-password");
const passwordMessage = document.getElementById("password-message");
const closePasswordButton = document.getElementById("close-password");
const bookOpening = document.getElementById("book-opening");
const coverPage = document.getElementById("page-1");

function openPasswordModal() {
    passwordModal.classList.add("is-visible");
    passwordModal.setAttribute("aria-hidden", "false");
    passwordMessage.textContent = "";
    setTimeout(() => passwordInput.focus(), 120);
}

function closePasswordModal() {
    passwordModal.classList.remove("is-visible");
    passwordModal.setAttribute("aria-hidden", "true");
    passwordInput.value = "";
    passwordMessage.textContent = "";
}

bookCover.addEventListener("click", () => {
    openPasswordModal();
});

bookCover.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openPasswordModal();
    }
});

closePasswordButton.addEventListener("click", closePasswordModal);

passwordModal.addEventListener("click", (event) => {
    if (event.target === passwordModal) {
        closePasswordModal();
    }
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && passwordModal.classList.contains("is-visible")) {
        closePasswordModal();
    }
});

passwordForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const enteredPassword = passwordInput.value.trim();

    if (enteredPassword !== BOOK_PASSWORD) {
        passwordMessage.textContent = "Hmm... That's not the right password. Try again ♡";
        passwordForm.parentElement.classList.remove("is-error");
        void passwordForm.parentElement.offsetWidth;
        passwordForm.parentElement.classList.add("is-error");
        passwordInput.select();
        return;
    }

    passwordMessage.textContent = "Password correct ♡";
    passwordInput.disabled = true;
    passwordForm.querySelector("button").disabled = true;

    // The password interaction is also a valid browser user interaction,
    // so the existing Phase 2 music system can start here.
    if (typeof startMusic === "function" && music.paused && !music.muted) {
        await startMusic();
    }

    passwordModal.classList.remove("is-visible");
    passwordModal.setAttribute("aria-hidden", "true");

    coverPage.classList.add("is-leaving");
    bookOpening.classList.add("is-opening");
    bookOpening.setAttribute("aria-hidden", "false");

    setTimeout(() => {
        showPage(1);
        bookOpening.classList.remove("is-opening");
        bookOpening.setAttribute("aria-hidden", "true");
        coverPage.classList.remove("is-leaving");

        passwordInput.disabled = false;
        passwordForm.querySelector("button").disabled = false;
        passwordInput.value = "";
        passwordMessage.textContent = "";
    }, 920);
});


/* =========================
   PHASE 4 — OUR STORY
   =========================

   Replace these demo values with the couple's real start date and story.
   The structure is intentionally kept here so the content can be edited
   without changing the HTML/CSS.
*/
const RELATIONSHIP_START = "2021-12-31T00:00:00"; // 31 December 2021

const STORY_YEARS = [
    { year: "2021", title: "It all began when we met at school.", intro: "", events: [] },
    { year: "2022", title: "Our first date was going to the movies together.", intro: "", events: [] },
    { year: "2023", title: "The first year you celebrated my birthday at my house.", intro: "", events: [] },
    { year: "2024", title: "The first time we celebrated Lao New Year together.", intro: "", events: [] },
    { year: "2025", title: "The first wedding we attended together.", intro: "", events: [] },
    { year: "2026", title: "The year we spent more time together than ever before", intro: "", events: [] }
];

const storyTimeline = document.getElementById("story-timeline");

function renderStoryTimeline() {
    if (!storyTimeline) return;

    storyTimeline.innerHTML = STORY_YEARS.map((yearData) => `
        <section class="story-year">
            <span class="story-year-label">${yearData.year}</span>
            <h4 class="story-year-title">${yearData.title}</h4>
            <p class="story-year-text">${yearData.intro}</p>
            <div class="story-events">
                ${yearData.events.map((event) => `
                    <article class="story-event">
                        <span class="story-event-date">${event.date}</span>
                        <div class="story-event-title">${event.title}</div>
                        <p class="story-event-text">${event.text}</p>
                    </article>
                `).join("")}
            </div>
        </section>
    `).join("");

    const events = Array.from(storyTimeline.querySelectorAll(".story-event"));
    events.forEach((event, index) => {
        setTimeout(() => event.classList.add("is-visible"), 160 + index * 90);
    });
}

// Adds whole months; if the day does not exist in the target month
// (e.g. 31st), it uses that month's last day instead of overflowing.
function addMonthsClamped(date, monthsToAdd) {
    const result = new Date(date);
    const day = result.getDate();
    result.setDate(1);
    result.setMonth(result.getMonth() + monthsToAdd);
    const lastDay = new Date(result.getFullYear(), result.getMonth() + 1, 0).getDate();
    result.setDate(Math.min(day, lastDay));
    return result;
}

function getRelationshipDuration(startDate, now = new Date()) {
    let totalMonths =
        (now.getFullYear() - startDate.getFullYear()) * 12 +
        (now.getMonth() - startDate.getMonth());

    let anchor = addMonthsClamped(startDate, totalMonths);
    if (anchor > now) {
        totalMonths -= 1;
        anchor = addMonthsClamped(startDate, totalMonths);
    }
    totalMonths = Math.max(0, totalMonths);

    const years = Math.floor(totalMonths / 12);
    const months = totalMonths % 12;

    const totalSeconds = Math.max(0, Math.floor((now - anchor) / 1000));
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return { years, months, days, hours, minutes, seconds };
}

const storyStartDate = new Date(RELATIONSHIP_START);

function updateStoryCounter() {
    if (Number.isNaN(storyStartDate.getTime())) return;

    const duration = getRelationshipDuration(storyStartDate);
    document.getElementById("counter-years").textContent = duration.years;
    document.getElementById("counter-months").textContent = duration.months;
    document.getElementById("counter-days").textContent = duration.days;
    document.getElementById("counter-hours").textContent = String(duration.hours).padStart(2, "0");
    document.getElementById("counter-minutes").textContent = String(duration.minutes).padStart(2, "0");
    document.getElementById("counter-seconds").textContent = String(duration.seconds).padStart(2, "0");
}

renderStoryTimeline();
updateStoryCounter();
setInterval(updateStoryCounter, 1000);

/* =========================
   PHASE 5 — OUR MEMORIES
   ========================= */

const MEMORIES = [
    { image: "assets/images/memory-01.jpg" },
    { image: "assets/images/memory-02.jpg" },
    { image: "assets/images/memory-03.jpg" },
    { image: "assets/images/memory-04.jpg" },
    { image: "assets/images/memory-05.jpg" },
    { image: "assets/images/memory-06.jpg" }
];

const memoryModal = document.getElementById("memory-modal");
const memoryModalImage = document.getElementById("memory-modal-image");
const memoryModalClose = document.getElementById("memory-modal-close");

function openMemory(index) {
    const memory = MEMORIES[index];
    if (!memory || !memoryModal) return;

    memoryModalImage.src = memory.image;
    memoryModalImage.alt = `Memory ${index + 1}`;

    memoryModal.classList.add("is-visible");
    memoryModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("memory-modal-open");
}

function closeMemory() {
    if (!memoryModal) return;
    memoryModal.classList.remove("is-visible");
    memoryModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("memory-modal-open");
}

document.querySelectorAll(".memory-photo").forEach((photo) => {
    photo.addEventListener("click", () => {
        openMemory(Number(photo.dataset.memoryIndex));
    });
});

memoryModalClose?.addEventListener("click", closeMemory);
memoryModal?.addEventListener("click", (event) => {
    if (event.target.matches("[data-close-memory]")) closeMemory();
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && memoryModal?.classList.contains("is-visible")) {
        closeMemory();
    }
});

/* =========================
   PHASE 7 — LITTLE THINGS
   ========================= */
const LITTLE_QUESTIONS = [
    { question: "ມື້ຄົບຮອບແມ່ນວັນທີໃດ?", answers: ["31/12/2021", "01/01/2022"], correct: 0 },
    { question: "ປີນີ້ຄົບກັນໄດ້ຈັກປີ?", answers: ["6ປີ", "5ປີ"], correct: 1 },
    { question: "ເດດແລກແມ່ນໄປໃສ?", answers: ["ວັງວຽງ", "Center"], correct: 1 },
    { question: "ສິ່ງທີ່ຈະເຮັດປະຈຳຕອນຢູ່ນຳກັນ?", answers: ["ກິນ", "ໄປຫຼິ້ນ"], correct: 0 },
    { question: "ຖ້າໃຫ້ເລືອກລະຫວ່າງ?", answers: ["ພູເຂົາ", "ທະເລ"], correct: 1 }
];

const littleSetup = document.getElementById("little-setup");
const littleStartButton = document.getElementById("little-start-button");
const littleCountdown = document.getElementById("little-countdown");
const littleCountdownNumber = document.getElementById("little-countdown-number");
const littleQuestionScreen = document.getElementById("little-question-screen");
const littleResultScreen = document.getElementById("little-result-screen");
const littleFinalScreen = document.getElementById("little-final-screen");
const littleQuestionText = document.getElementById("little-question-text");
const littleQuestionLabel = document.getElementById("little-question-label");
const littleQuestionCount = document.getElementById("little-question-count");
const littleTimer = document.getElementById("little-timer");
const littleTimerWrap = document.querySelector(".little-timer-wrap");
const littleScore = document.getElementById("little-score");
const littleScore2 = document.getElementById("little-score-2");
const littleMatchPercent = document.getElementById("little-match-percent");
const littleNextButton = document.getElementById("little-next-button");
const littleResultLabel = document.getElementById("little-result-label");
const littleResultTitle = document.getElementById("little-result-title");
const littleResultCopy = document.getElementById("little-result-copy");
const littleResultAnswers = document.getElementById("little-result-answers");
const littleFinalScore = document.getElementById("little-final-score");
const littleFinalPercent = document.getElementById("little-final-percent");
const littleFinalCopy = document.getElementById("little-final-copy");
const littleNames = [document.getElementById("little-name-1"), document.getElementById("little-name-2")];
const littlePlayerScoreNames = [document.getElementById("little-player-score-name-1"), document.getElementById("little-player-score-name-2")];
const littleStatusNames = [document.getElementById("little-status-name-1"), document.getElementById("little-status-name-2")];
const littleAnswerNames = [document.getElementById("little-answer-name-1"), document.getElementById("little-answer-name-2")];
const littleStatusTexts = [document.getElementById("little-status-text-1"), document.getElementById("little-status-text-2")];
const littleAnswerStates = [document.getElementById("little-answer-state-1"), document.getElementById("little-answer-state-2")];
const littleStatusCards = [document.getElementById("little-status-1"), document.getElementById("little-status-2")];
const littleAnswerCards = [document.getElementById("little-answer-card-1"), document.getElementById("little-answer-card-2")];
const littleAnswerButtons = [document.getElementById("little-answer-buttons-1"), document.getElementById("little-answer-buttons-2")];

let littlePlayers = [
    { name: "Player 1", color: "#d99aa1", answer: null, answered: false },
    { name: "Player 2", color: "#91a9c7", answer: null, answered: false }
];
let littleQuestionIndex = 0;
let littleScores = [0, 0];
let littleSeconds = 20;
let littleTimerId = null;
let littleTransitionTimer = null;
let littleGameStarted = false;
let littleQuestionLocked = false;

function setLittleScreen(screen) {
    [littleSetup, littleCountdown, littleQuestionScreen, littleResultScreen, littleFinalScreen].forEach((item) => {
        if (!item) return;
        item.classList.toggle("is-visible", item === screen);
        item.setAttribute("aria-hidden", String(item !== screen));
    });
}

function clearLittleTimers() {
    if (littleTimerId) { clearInterval(littleTimerId); littleTimerId = null; }
    if (littleTransitionTimer) { clearTimeout(littleTransitionTimer); littleTransitionTimer = null; }
}

function updateLittleScore() {
    const percent1 = Math.round((littleScores[0] / LITTLE_QUESTIONS.length) * 100);
    const percent2 = Math.round((littleScores[1] / LITTLE_QUESTIONS.length) * 100);
    littleScore.textContent = `${littleScores[0]} / ${LITTLE_QUESTIONS.length}`;
    littleScore2.textContent = `${littleScores[1]} / ${LITTLE_QUESTIONS.length}`;
    littleMatchPercent.textContent = `${percent1}% · ${percent2}%`;
}

function renderLittleAnswerButtons(playerIndex) {
    const container = littleAnswerButtons[playerIndex];
    const question = LITTLE_QUESTIONS[littleQuestionIndex];
    container.innerHTML = question.answers.map((answer, index) => `
        <button class="little-answer-button" type="button" data-player="${playerIndex}" data-answer="${index}">
            <span class="choice-letter">${String.fromCharCode(65 + index)}</span>
            <span class="choice-text">${answer}</span>
        </button>
    `).join("");

    container.querySelectorAll(".little-answer-button").forEach((button) => {
        button.addEventListener("click", () => chooseLittleAnswer(playerIndex, Number(button.dataset.answer)));
    });
}

function updateLittlePlayerLabels() {
    littlePlayers.forEach((player, index) => {
        littleStatusNames[index].textContent = player.name;
        littleAnswerNames[index].textContent = player.name;
        littlePlayerScoreNames[index].textContent = player.name;
        littleStatusCards[index].style.setProperty("--player-color", player.color);
        littleAnswerCards[index].style.setProperty("--player-color", player.color);
    });
}

function chooseLittleAnswer(playerIndex, answerIndex) {
    if (littleQuestionLocked || littlePlayers[playerIndex].answered) return;

    littlePlayers[playerIndex].answer = answerIndex;
    littlePlayers[playerIndex].answered = true;
    littleAnswerCards[playerIndex].classList.add("is-locked");
    littleAnswerStates[playerIndex].textContent = "Locked ✓";
    littleStatusTexts[playerIndex].textContent = "Answered ✓";
    littleStatusCards[playerIndex].classList.add("is-answered");

    littleAnswerButtons[playerIndex].querySelectorAll(".little-answer-button").forEach((button) => {
        button.disabled = true;
        button.classList.toggle("is-selected", Number(button.dataset.answer) === answerIndex);
    });

    if (littlePlayers.every((player) => player.answered)) {
        finishLittleQuestion(false);
    }
}

function startLittleQuestionTimer() {
    if (littleTimerId) clearInterval(littleTimerId);
    littleSeconds = 20;
    littleTimer.textContent = String(littleSeconds);
    littleTimerWrap?.classList.remove("is-low");

    littleTimerId = setInterval(() => {
        littleSeconds -= 1;
        littleTimer.textContent = String(Math.max(0, littleSeconds));
        if (littleSeconds <= 5) littleTimerWrap?.classList.add("is-low");
        if (littleSeconds <= 0) {
            clearInterval(littleTimerId);
            littleTimerId = null;
            finishLittleQuestion(true);
        }
    }, 1000);
}

function startLittleQuestion(index) {
    clearLittleTimers();
    littleQuestionIndex = index;
    littleQuestionLocked = false;
    littlePlayers.forEach((player) => { player.answer = null; player.answered = false; });

    const question = LITTLE_QUESTIONS[index];
    littleQuestionText.textContent = question.question;
    littleQuestionLabel.textContent = `QUESTION ${index + 1}`;
    littleQuestionCount.textContent = `${index + 1} / ${LITTLE_QUESTIONS.length}`;
    littlePlayers.forEach((_, playerIndex) => {
        littleStatusTexts[playerIndex].textContent = "Still answering…";
        littleAnswerStates[playerIndex].textContent = "Choose one";
        littleStatusCards[playerIndex].classList.remove("is-answered");
        littleAnswerCards[playerIndex].classList.remove("is-locked");
        renderLittleAnswerButtons(playerIndex);
    });

    setLittleScreen(littleQuestionScreen);
    startLittleQuestionTimer();
}

function finishLittleQuestion(timedOut) {
    if (littleQuestionLocked) return;
    littleQuestionLocked = true;
    if (littleTimerId) { clearInterval(littleTimerId); littleTimerId = null; }

    littlePlayers.forEach((player, index) => {
        if (!player.answered) {
            player.answer = null;
            littleStatusTexts[index].textContent = timedOut ? "No answer" : "Still answering…";
            littleAnswerStates[index].textContent = "No answer";
            littleAnswerCards[index].classList.add("is-locked");
            littleAnswerButtons[index].querySelectorAll(".little-answer-button").forEach((button) => { button.disabled = true; });
        }
    });

    const question = LITTLE_QUESTIONS[littleQuestionIndex];
    littlePlayers.forEach((player) => {
        if (player.answer !== null && player.answer === question.correct) {
            const playerIndex = littlePlayers.indexOf(player);
            littleScores[playerIndex] += 1;
        }
    });
    updateLittleScore();

    littleResultLabel.textContent = `QUESTION ${littleQuestionIndex + 1} RESULT`;
    littleResultTitle.textContent = `Correct Answer: ${String.fromCharCode(65 + question.correct)} — ${question.answers[question.correct]}`;
    littleResultCopy.textContent = "Here is how each player did on this question.";

    littleResultAnswers.innerHTML = littlePlayers.map((player, index) => {
        const hasAnswer = player.answer !== null;
        const isCorrect = hasAnswer && player.answer === question.correct;
        const answerText = hasAnswer ? question.answers[player.answer] : "No answer";
        const statusText = isCorrect ? "Correct! +1" : "Wrong! +0";
        const statusClass = isCorrect ? "is-correct" : "is-wrong";
        return `<div class="little-result-answer ${statusClass}">
            <strong>${player.name}</strong>
            <span>${answerText}</span>
            <b>${statusText}</b>
        </div>`;
    }).join("");

    littleNextButton.textContent = littleQuestionIndex === LITTLE_QUESTIONS.length - 1 ? "See Our Result" : "Next Question";
    setLittleScreen(littleResultScreen);
}

function showLittleFinal() {
    clearLittleTimers();
    const percent1 = Math.round((littleScores[0] / LITTLE_QUESTIONS.length) * 100);
    const percent2 = Math.round((littleScores[1] / LITTLE_QUESTIONS.length) * 100);
    littleFinalScore.innerHTML = `<span>${littlePlayers[0].name}: ${littleScores[0]} / ${LITTLE_QUESTIONS.length}</span><span>${littlePlayers[1].name}: ${littleScores[1]} / ${LITTLE_QUESTIONS.length}</span>`;
    littleFinalPercent.textContent = `${percent1}% · ${percent2}%`;
    littleFinalCopy.textContent = `${littlePlayers[0].name}: ${percent1}% correct · ${littlePlayers[1].name}: ${percent2}% correct. ♡`;
    littleQuestionCount.textContent = "Complete";
    setLittleScreen(littleFinalScreen);
}

function startLittleCountdown() {
    clearLittleTimers();
    setLittleScreen(littleCountdown);
    let count = 3;
    littleCountdownNumber.textContent = String(count);

    const tick = () => {
        count -= 1;
        if (count > 0) {
            littleCountdownNumber.textContent = String(count);
            littleCountdownNumber.style.animation = "none";
            void littleCountdownNumber.offsetWidth;
            littleCountdownNumber.style.animation = "littleCountdownPulse .8s ease both";
            littleTransitionTimer = setTimeout(tick, 850);
        } else {
            littleCountdownNumber.textContent = "GO!";
            littleCountdownNumber.style.animation = "none";
            void littleCountdownNumber.offsetWidth;
            littleCountdownNumber.style.animation = "littleCountdownPulse .8s ease both";
            littleTransitionTimer = setTimeout(() => startLittleQuestion(0), 850);
        }
    };

    littleTransitionTimer = setTimeout(tick, 850);
}

littleStartButton?.addEventListener("click", () => {
    const names = littleNames.map((input, index) => input.value.trim() || `Player ${index + 1}`);
    littlePlayers = littlePlayers.map((player, index) => ({ ...player, name: names[index] }));
    updateLittlePlayerLabels();
    littleScores = [0, 0];
    updateLittleScore();
    littleGameStarted = true;
    startLittleCountdown();
});

document.querySelectorAll(".little-color-choice").forEach((button) => {
    button.addEventListener("click", () => {
        const playerIndex = Number(button.dataset.player) - 1;
        document.querySelectorAll(`.little-color-choice[data-player="${playerIndex + 1}"]`).forEach((item) => item.classList.remove("is-selected"));
        button.classList.add("is-selected");
        littlePlayers[playerIndex].color = button.dataset.color;
    });
});

littleNextButton?.addEventListener("click", () => {
    if (littleQuestionIndex >= LITTLE_QUESTIONS.length - 1) {
        showLittleFinal();
    } else {
        startLittleQuestion(littleQuestionIndex + 1);
    }
});

const pageFive = document.getElementById("page-5");
const littleObserver = new MutationObserver(() => {
    if (!pageFive.classList.contains("active")) return;
    if (!littleGameStarted) {
        setLittleScreen(littleSetup);
        littleQuestionCount.textContent = "Setup";
        updateLittleScore();
    }
});
littleObserver.observe(pageFive, { attributes:true, attributeFilter:["class"] });

/* =========================
   PHASE 6 — JIGSAW MINI GAME
   ========================= */
const JIGSAW_ROUNDS = [
    { image: "assets/images/game-01.jpg", title: "Put us back together." },
    { image: "assets/images/game-02.jpg", title: "Another little memory." },
    { image: "assets/images/game-03.jpg", title: "One last memory." }
];

const jigsawBoard = document.getElementById("jigsaw-board");
const jigsawTray = document.getElementById("jigsaw-tray");
const jigsawTimer = document.getElementById("jigsaw-timer");
const jigsawStatus = document.getElementById("jigsaw-status");
const jigsawScore = document.getElementById("jigsaw-score");
const jigsawRoundLabel = document.getElementById("jigsaw-round-label");
const jigsawRoundNumber = document.getElementById("jigsaw-round-number");
const jigsawTitle = document.getElementById("jigsaw-title");
const jigsawCompletePanel = document.getElementById("jigsaw-complete-panel");
const jigsawCompleteTitle = document.getElementById("jigsaw-complete-title");
const jigsawCompleteMessage = document.getElementById("jigsaw-complete-message");
const jigsawNextRound = document.getElementById("jigsaw-next-round");
const jigsawFinalPanel = document.getElementById("jigsaw-final-panel");
const jigsawFinalScore = document.getElementById("jigsaw-final-score");
const jigsawFinalMessage = document.getElementById("jigsaw-final-message");
const jigsawSlots = Array.from(document.querySelectorAll(".jigsaw-slot"));

let jigsawRound = 0;
let jigsawPoints = 0;
let jigsawSeconds = 90;
let jigsawTimerId = null;
let jigsawRoundLocked = false;
let selectedJigsawPiece = null;
let jigsawDragState = null;
let suppressNextJigsawClick = false;

function shuffleArray(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

function setPieceBackground(piece, roundImage, index) {
    const column = index % 3;
    const row = Math.floor(index / 3);
    piece.style.backgroundImage = `url("${roundImage}")`;
    piece.style.backgroundPosition = `${column * 50}% ${row * 100}%`;
}

// Photo display only: give the puzzle the same shape as its photo.
function setJigsawShape(src) {
    const photo = new Image();
    photo.onload = () => {
        const ratio = photo.naturalWidth / photo.naturalHeight;
        const page = document.getElementById("page-4");
        page.style.setProperty("--photo-ratio", ratio);
        page.style.setProperty("--piece-ratio", (ratio * 2) / 3);
    };
    photo.src = src;
}

function resetJigsawSlots() {
    jigsawSlots.forEach((slot) => {
        slot.classList.remove("is-filled", "is-over");
        slot.innerHTML = "";
    });
}

function clearJigsawTimer() {
    if (jigsawTimerId) {
        clearInterval(jigsawTimerId);
        jigsawTimerId = null;
    }
}

function updateJigsawTimer() {
    jigsawTimer.textContent = String(jigsawSeconds);
}

function startJigsawTimer() {
    clearJigsawTimer();
    jigsawSeconds = 90;
    updateJigsawTimer();
    jigsawTimerId = setInterval(() => {
        jigsawSeconds -= 1;
        updateJigsawTimer();
        if (jigsawSeconds <= 0) {
            clearJigsawTimer();
            finishJigsawRound(false, true);
        }
    }, 1000);
}

function removeSelection() {
    document.querySelectorAll(".jigsaw-piece.is-selected").forEach((piece) => {
        piece.classList.remove("is-selected");
    });
    selectedJigsawPiece = null;
}

function createJigsawDragGhost(piece, x, y) {
    const rect = piece.getBoundingClientRect();
    const ghost = piece.cloneNode(true);
    ghost.classList.add("jigsaw-drag-ghost");
    ghost.style.position = "fixed";
    ghost.style.left = `${x}px`;
    ghost.style.top = `${y}px`;
    ghost.style.width = `${rect.width}px`;
    ghost.style.height = `${rect.height}px`;
    ghost.style.margin = "0";
    ghost.style.pointerEvents = "none";
    ghost.style.zIndex = "99999";
    ghost.style.transform = "translate(-50%, -50%) scale(1.04)";
    document.body.appendChild(ghost);
    return ghost;
}

function updateJigsawDragGhost(ghost, x, y) {
    if (!ghost) return;
    ghost.style.left = `${x}px`;
    ghost.style.top = `${y}px`;
}

function finishPointerDrag(piece, clientX, clientY) {
    const state = jigsawDragState;
    if (!state) return;

    if (state.ghost) state.ghost.remove();
    jigsawDragState = null;
    piece.classList.remove("is-dragging");
    document.body.classList.remove("jigsaw-is-dragging");
    jigsawSlots.forEach((slot) => slot.classList.remove("is-over"));

    const target = document.elementFromPoint(clientX, clientY);
    const slot = target?.closest?.(".jigsaw-slot");

    if (state.dragged) {
        suppressNextJigsawClick = true;
        if (slot && jigsawBoard.contains(slot)) {
            placeJigsawPiece(piece, slot);
        } else {
            jigsawStatus.textContent = "Drop the piece into one of the spaces above. ♡";
        }
    }
}

function startPointerDrag(piece, event) {
    if (jigsawRoundLocked || piece.classList.contains("is-placed")) return;

    const startX = event.clientX;
    const startY = event.clientY;
    jigsawDragState = {
        piece,
        pointerId: event.pointerId,
        startX,
        startY,
        dragged: false,
        ghost: null
    };

    piece.setPointerCapture?.(event.pointerId);

    const onMove = (moveEvent) => {
        const state = jigsawDragState;
        if (!state || state.pointerId !== moveEvent.pointerId) return;

        const distance = Math.hypot(moveEvent.clientX - state.startX, moveEvent.clientY - state.startY);
        if (!state.dragged && distance > 6) {
            state.dragged = true;
            removeSelection();
            state.ghost = createJigsawDragGhost(piece, moveEvent.clientX, moveEvent.clientY);
            piece.classList.add("is-dragging");
            document.body.classList.add("jigsaw-is-dragging");
            jigsawStatus.textContent = "Move the piece to its matching space.";
        }

        if (state.dragged) {
            moveEvent.preventDefault();
            updateJigsawDragGhost(state.ghost, moveEvent.clientX, moveEvent.clientY);
            const target = document.elementFromPoint(moveEvent.clientX, moveEvent.clientY);
            const slot = target?.closest?.(".jigsaw-slot");
            jigsawSlots.forEach((item) => item.classList.toggle("is-over", item === slot));
        }
    };

    const onUp = (upEvent) => {
        document.removeEventListener("pointermove", onMove);
        document.removeEventListener("pointerup", onUp);
        document.removeEventListener("pointercancel", onCancel);
        finishPointerDrag(piece, upEvent.clientX, upEvent.clientY);
    };

    const onCancel = () => {
        document.removeEventListener("pointermove", onMove);
        document.removeEventListener("pointerup", onUp);
        document.removeEventListener("pointercancel", onCancel);
        finishPointerDrag(piece, state.startX, state.startY);
    };

    document.addEventListener("pointermove", onMove, { passive: false });
    document.addEventListener("pointerup", onUp, { once: true });
    document.addEventListener("pointercancel", onCancel, { once: true });
}

function createJigsawPiece(index, image) {
    const piece = document.createElement("button");
    piece.type = "button";
    piece.className = "jigsaw-piece";
    piece.dataset.piece = String(index);
    piece.draggable = true;
    piece.setAttribute("aria-label", `Puzzle piece ${index + 1}`);
    setPieceBackground(piece, image, index);

    piece.addEventListener("pointerdown", (event) => {
        if (event.pointerType === "mouse" && event.button !== 0) return;
        startPointerDrag(piece, event);
    });

    piece.addEventListener("click", () => {
        if (suppressNextJigsawClick) {
            suppressNextJigsawClick = false;
            return;
        }
        if (jigsawRoundLocked || piece.classList.contains("is-placed")) return;

        if (selectedJigsawPiece === piece) {
            removeSelection();
            return;
        }

        removeSelection();
        selectedJigsawPiece = piece;
        piece.classList.add("is-selected");
        jigsawStatus.textContent = "Now tap the space where this piece belongs.";
    });

    // Keep native HTML drag as a desktop fallback.
    piece.addEventListener("dragstart", (event) => {
        if (jigsawRoundLocked) {
            event.preventDefault();
            return;
        }
        event.dataTransfer.setData("text/plain", piece.dataset.piece);
        event.dataTransfer.effectAllowed = "move";
    });

    return piece;
}

function placeJigsawPiece(piece, slot) {
    if (!piece || !slot || jigsawRoundLocked) return;

    const correctIndex = Number(piece.dataset.piece);
    const targetIndex = Number(slot.dataset.slot);

    if (correctIndex !== targetIndex) {
        jigsawStatus.textContent = "Not quite — try another space. ♡";
        slot.classList.remove("is-over");
        return;
    }

    if (slot.classList.contains("is-filled")) return;

    piece.classList.remove("is-selected", "is-dragging");
    piece.classList.add("is-placed");
    piece.draggable = false;
    slot.appendChild(piece);
    slot.classList.add("is-filled");
    selectedJigsawPiece = null;

    const placedCount = jigsawSlots.filter((item) => item.classList.contains("is-filled")).length;
    jigsawStatus.textContent = `${placedCount} of 6 pieces placed.`;

    if (placedCount === 6) {
        finishJigsawRound(true, false);
    }
}


function finishJigsawRound(success, timedOut) {
    if (jigsawRoundLocked) return;
    jigsawRoundLocked = true;
    clearJigsawTimer();
    removeSelection();

    if (success) {
        jigsawPoints += 1;
        jigsawScore.textContent = `${jigsawPoints} / 3`;
        jigsawCompleteTitle.textContent = "Round complete!";
        jigsawCompleteMessage.textContent = "You remembered every piece. ❤️";
        jigsawStatus.textContent = "Perfect — every piece is in place.";
        jigsawNextRound.textContent = jigsawRound === JIGSAW_ROUNDS.length - 1 ? "See My Score" : "Next Round";
    } else {
        jigsawCompleteTitle.textContent = "Time's up.";
        jigsawCompleteMessage.textContent = timedOut ? "A little tricky this time. Let's keep going. ♡" : "Let's keep going. ♡";
        jigsawStatus.textContent = "This round is finished. Your score stays the same.";
        jigsawNextRound.textContent = jigsawRound === JIGSAW_ROUNDS.length - 1 ? "See My Score" : "Next Round";
    }

    jigsawCompletePanel.setAttribute("aria-hidden", "false");
    jigsawCompletePanel.classList.add("is-visible");
}

function showJigsawFinal() {
    jigsawCompletePanel.classList.remove("is-visible");
    jigsawCompletePanel.setAttribute("aria-hidden", "true");
    jigsawFinalScore.textContent = `${jigsawPoints} / 3`;

    if (jigsawPoints === 3) {
        jigsawFinalMessage.textContent = "You remembered every piece of our story. ❤️";
    } else if (jigsawPoints === 2) {
        jigsawFinalMessage.textContent = "Not bad — you remembered most of our little moments. ❤️";
    } else if (jigsawPoints === 1) {
        jigsawFinalMessage.textContent = "Hmm... I think you need to remember our memories a little better. 😏";
    } else {
        jigsawFinalMessage.textContent = "Hmm... you really made me work for that one. 😏";
    }

    jigsawFinalPanel.setAttribute("aria-hidden", "false");
    jigsawFinalPanel.classList.add("is-visible");
}

function startJigsawRound(roundIndex) {
    if (roundIndex >= JIGSAW_ROUNDS.length) {
        showJigsawFinal();
        return;
    }

    jigsawRound = roundIndex;
    jigsawRoundLocked = false;
    selectedJigsawPiece = null;
    jigsawCompletePanel.classList.remove("is-visible");
    jigsawCompletePanel.setAttribute("aria-hidden", "true");
    jigsawFinalPanel.classList.remove("is-visible");
    jigsawFinalPanel.setAttribute("aria-hidden", "true");
    resetJigsawSlots();
    jigsawTray.innerHTML = "";

    const round = JIGSAW_ROUNDS[roundIndex];
    setJigsawShape(round.image);
    jigsawRoundNumber.textContent = String(roundIndex + 1);
    jigsawRoundLabel.textContent = `Round ${roundIndex + 1} of 3`;
    jigsawTitle.textContent = round.title;
    jigsawStatus.textContent = "Find the six pieces and complete the picture.";

    shuffleArray([0, 1, 2, 3, 4, 5]).forEach((index) => {
        jigsawTray.appendChild(createJigsawPiece(index, round.image));
    });

    startJigsawTimer();
}

jigsawSlots.forEach((slot) => {
    slot.addEventListener("dragover", (event) => {
        if (jigsawRoundLocked) return;
        event.preventDefault();
        slot.classList.add("is-over");
    });

    slot.addEventListener("dragleave", () => {
        slot.classList.remove("is-over");
    });

    slot.addEventListener("drop", (event) => {
        event.preventDefault();
        slot.classList.remove("is-over");
        const pieceIndex = event.dataTransfer.getData("text/plain");
        const piece = jigsawTray.querySelector(`.jigsaw-piece[data-piece="${pieceIndex}"]`);
        if (piece) placeJigsawPiece(piece, slot);
    });

    slot.addEventListener("click", () => {
        if (selectedJigsawPiece) {
            placeJigsawPiece(selectedJigsawPiece, slot);
        }
    });
});

jigsawNextRound.addEventListener("click", () => {
    if (jigsawRound === JIGSAW_ROUNDS.length - 1) {
        showJigsawFinal();
    } else {
        startJigsawRound(jigsawRound + 1);
    }
});

const pageFour = document.getElementById("page-4");
const jigsawObserver = new MutationObserver(() => {
    if (pageFour.classList.contains("active") && !pageFour.dataset.jigsawStarted) {
        pageFour.dataset.jigsawStarted = "true";
        startJigsawRound(0);
    }
});
jigsawObserver.observe(pageFour, { attributes: true, attributeFilter: ["class"] });


/* =========================
   PHASE 9 — FINAL SURPRISE
   ========================= */
const finalGiftBox = document.getElementById("gift-box");
const finalGiftScene = document.getElementById("final-gift-scene");
const finalGiftHint = document.getElementById("gift-hint");
const finalReveal = document.getElementById("final-reveal");
const finalRestartButton = document.getElementById("final-restart-button");

let finalSurpriseOpened = false;

function openFinalSurprise() {
    if (!finalGiftBox || finalSurpriseOpened) return;
    finalSurpriseOpened = true;

    finalGiftBox.classList.add("is-open");
    finalGiftBox.setAttribute("aria-expanded", "true");

    if (finalGiftHint) {
        finalGiftHint.textContent = "A memory made for us... ♡";
    }

    window.setTimeout(() => {
        finalGiftScene?.classList.add("is-hidden");
        finalReveal?.classList.add("is-visible");
        finalReveal?.setAttribute("aria-hidden", "false");
    }, 620);
}

function resetFinalSurprise() {
    finalSurpriseOpened = false;

    if (finalGiftScene) finalGiftScene.classList.remove("is-hidden");
    if (finalReveal) {
        finalReveal.classList.remove("is-visible");
        finalReveal.setAttribute("aria-hidden", "true");
    }
    if (finalGiftBox) {
        finalGiftBox.classList.remove("is-open");
        finalGiftBox.setAttribute("aria-expanded", "false");
    }
    if (finalGiftHint) {
        finalGiftHint.textContent = "A little surprise for you... ♡";
    }
}

finalGiftBox?.addEventListener("click", openFinalSurprise);
finalRestartButton?.addEventListener("click", resetJourneyToWelcome);
