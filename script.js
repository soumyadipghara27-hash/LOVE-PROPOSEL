const yesButton = document.getElementById("yesButton");
const noButton = document.getElementById("noButton");
const answer = document.getElementById("answer");

// Go to the animated love page when the Yes button is clicked.
yesButton.addEventListener("click", () => {
  window.location.href = "love-confirmation.html?v=20261001-watermark";
});

let lastNoPosition = "";

function dodgeNoButton(event) {
  const bounds = noButton.getBoundingClientRect();
  if (noButton.parentElement !== document.body) document.body.appendChild(noButton);

  const margin = 16;
  const maxLeft = Math.max(margin, window.innerWidth - bounds.width - margin);
  const maxTop = Math.max(margin, window.innerHeight - bounds.height - margin);
  const positions = [
    { key: "top-left", left: margin, top: margin },
    { key: "top-center", left: (margin + maxLeft) / 2, top: margin },
    { key: "top-right", left: maxLeft, top: margin },
    { key: "middle-left", left: margin, top: (margin + maxTop) / 2 },
    { key: "middle-right", left: maxLeft, top: (margin + maxTop) / 2 },
    { key: "bottom-left", left: margin, top: maxTop },
    { key: "bottom-center", left: (margin + maxLeft) / 2, top: maxTop },
    { key: "bottom-right", left: maxLeft, top: maxTop },
  ];
  const minimumTravel = Math.min(bounds.width * 0.45, window.innerWidth * 0.2);
  const availablePositions = positions.filter((position) => {
    const distance = Math.hypot(position.left - bounds.left, position.top - bounds.top);
    return position.key !== lastNoPosition && distance >= minimumTravel;
  });
  const nextPosition = availablePositions[Math.floor(Math.random() * availablePositions.length)]
    || positions.find((position) => position.key !== lastNoPosition)
    || positions[0];

  noButton.style.position = "fixed";
  noButton.style.width = `${bounds.width}px`;
  noButton.style.height = `${bounds.height}px`;
  noButton.style.left = `${nextPosition.left}px`;
  noButton.style.top = `${nextPosition.top}px`;
  noButton.style.zIndex = "3";
  lastNoPosition = nextPosition.key;
}

noButton.addEventListener("pointerenter", (event) => {
  if (event.pointerType !== "touch") dodgeNoButton(event);
});
noButton.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  dodgeNoButton(event);
});

noButton.addEventListener("click", () => {
  answer.textContent = "That is okay. Thanks for being honest.";
});

// Create a burst of floating hearts.
function makeHeartBurst() {
  for (let i = 0; i < 24; i++) {
    setTimeout(createFloatingHeart, i * 45);
  }
}

// Create one heart and remove it after its animation.
function createFloatingHeart() {
  const heart = document.createElement("span");

  heart.className = "floating-heart";
  heart.textContent = Math.random() > 0.5 ? "♥" : "♡";
  heart.style.left = Math.random() * 100 + "vw";
  heart.style.fontSize = (16 + Math.random() * 26) + "px";
  heart.style.animationDuration = (3 + Math.random() * 3) + "s";

  document.body.appendChild(heart);

  setTimeout(() => {
    heart.remove();
  }, 6500);
}

// Add gentle background hearts.
setInterval(createFloatingHeart, 850);