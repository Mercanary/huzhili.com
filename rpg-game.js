/* =========================
   RPG GAME LOGIC
========================= */

let isOnGame = false;

function getGameElements() {
    return {
        fadeOverlay: document.getElementById("fade-overlay"),
        content: document.getElementById("content"),
        businessSection: document.getElementById("business-section"),
        aboutSection: document.getElementById("about-section"),
        gameSection: document.getElementById("game-section"),
        btnGame: document.getElementById("menu-rpg"),
        btnBackGame: document.getElementById("btn-back-game"),
        gameOutput: document.getElementById("game-output"),
        gameInput: document.getElementById("game-input"),
        gameSubmit: document.getElementById("game-submit"),
    };
}

function goToGame() {
    if (isOnGame) return;
    isOnGame = true;

    const els = getGameElements();
    els.isOnAbout = false;
    els.isOnBusiness = false;
    window.scrollTo(0, 0);

    /* Fade to black */
    els.fadeOverlay.style.opacity = "1";

    /* After fade completes, switch content */
    setTimeout(function () {
        els.content.style.display = "none";
        els.businessSection.style.transition = "none";
        els.aboutSection.style.transition = "none";
        els.businessSection.classList.remove("visible");
        els.aboutSection.classList.remove("visible");
        els.gameSection.classList.add("visible");
        /* Restore transitions for future fade-ins */
        requestAnimationFrame(function () {
            els.businessSection.style.transition = "";
            els.aboutSection.style.transition = "";
        });
    }, 800);

    /* Fade back in from black */
    setTimeout(function () {
        els.fadeOverlay.style.opacity = "0";
    }, 800);
}

function goBackHomeFromGame() {
    if (!isOnGame) return;
    isOnGame = false;

    const els = getGameElements();
    window.scrollTo(0, 0);

    /* Fade to black */
    els.fadeOverlay.style.opacity = "1";

    /* After fade completes, switch content */
    setTimeout(function () {
        els.gameSection.style.transition = "none";
        els.gameSection.classList.remove("visible");
        els.content.style.display = "";
        /* Restore transition for future fade-ins */
        requestAnimationFrame(function () {
            els.gameSection.style.transition = "";
        });
    }, 800);

    /* Fade back in from black */
    setTimeout(function () {
        els.fadeOverlay.style.opacity = "0";
    }, 800);
}

function handleGameInput() {
    const els = getGameElements();
    const input = els.gameInput.value.trim();
    if (!input) return;

    /* Echo user input */
    els.gameOutput.textContent += "> " + input + "\n";
    els.gameInput.value = "";

    /* Placeholder response - replace with actual game logic from your Java files */
    els.gameOutput.textContent += "The RPG game engine is ready. Please share your Main.java and Player.java files so I can port the game logic to JavaScript.\n\n";
}

function initGame() {
    const els = getGameElements();

    els.btnGame.addEventListener("click", function (e) {
        e.preventDefault();
        goToGame();
    });

    els.btnBackGame.addEventListener("click", function (e) {
        e.preventDefault();
        goBackHomeFromGame();
    });

    /* Game input handling */
    els.gameSubmit.addEventListener("click", function () {
        handleGameInput();
    });

    els.gameInput.addEventListener("keypress", function (e) {
        if (e.key === "Enter") {
            handleGameInput();
        }
    });
}

/* isOnGame is globally accessible by name from inline script */