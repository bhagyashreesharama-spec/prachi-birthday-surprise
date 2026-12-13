
const gift = document.getElementById("gift");
const openBtn = document.getElementById("openBtn");
const surprise = document.getElementById("surprise");
const wishBtn = document.getElementById("wishBtn");
const wishMessage = document.getElementById("wishMessage");

function openGift() {
  surprise.classList.remove("hidden");

  gift.style.animation = "none";
  gift.style.transform = "scale(1.2)";

  openBtn.textContent = "Your Surprise Is Opened 💜";

  surprise.scrollIntoView({
    behavior: "smooth",
    block: "center"
  });

  makeConfetti();
}

gift.addEventListener("click", openGift);
openBtn.addEventListener("click", openGift);

function makeConfetti() {
  const symbols = ["💜", "✨", "🎀", "❄️", "🌸"];

  for (let i = 0; i < 35; i++) {
    const piece = document.createElement("div");

    piece.className = "confetti";
    piece.textContent =
      symbols[Math.floor(Math.random() * symbols.length)];

    piece.style.left = Math.random() * 100 + "vw";
    piece.style.animationDuration =
      (2 + Math.random() * 3) + "s";

    document.body.appendChild(piece);

    setTimeout(() => piece.remove(), 5000);
  }
}

wishBtn.addEventListener("click", () => {
  wishMessage.textContent =
    "Your wishes are on their way, Prachi! 💫";

  makeConfetti();
});

const snow = document.getElementById("snow");

function createSnowflake() {
  const flake = document.createElement("div");

  flake.className = "snowflake";
  flake.textContent = "❄";

  flake.style.left = Math.random() * 100 + "vw";
  flake.style.fontSize = (10 + Math.random() * 15) + "px";
  flake.style.animationDuration = (4 + Math.random() * 5) + "s";

  snow.appendChild(flake);

  setTimeout(() => flake.remove(), 10000);
}

setInterval(createSnowflake, 450);

const musicBtn = document.getElementById("musicBtn");
const birthdayMusic = document.getElementById("birthdayMusic");

musicBtn.addEventListener("click", async () => {
  if (birthdayMusic.paused) {
    try {
      await birthdayMusic.play();
      musicBtn.textContent = "♫ Music On";
    } catch (error) {
      musicBtn.textContent = "Add music file first";
    }
  } else {
    birthdayMusic.pause();
    musicBtn.textContent = "♫ Music";
  }
});
