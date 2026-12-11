document.addEventListener("DOMContentLoaded", () => {
  const frames = Array.from(document.querySelectorAll(".frame"));
  const prevBtn = document.getElementById("prev-btn");
  const nextBtn = document.getElementById("next-btn");
  const indicator = document.getElementById("frame-indicator");

  const btnHand = document.getElementById("btn-hand");
  const btnFlashlight = document.getElementById("btn-flashlight");
  const customCursor = document.getElementById("custom-cursor");
  const flashlightOverlay = document.getElementById("flashlight-overlay");

  const audioScratch = document.getElementById("audio-scratch");
  const audioReveal = document.getElementById("audio-reveal");

  let currentIndex = 0; // 0-based (Frame 1 = 0)
  let cursorMode = "hand"; // 'hand' | 'flashlight'

  // ==========================================
  // 1. 커서 & 왼쪽 고정 툴바 제어 (기본: 손 / 선택: 손전등)
  // ==========================================
  function setCursorMode(mode) {
    cursorMode = mode;
    if (mode === "hand") {
      btnHand.classList.add("active");
      btnFlashlight.classList.remove("active");
      document.body.classList.remove("flashlight-active");
      customCursor.className = "custom-cursor hand-mode";
    } else {
      btnFlashlight.classList.add("active");
      btnHand.classList.remove("active");
      document.body.classList.add("flashlight-active");
      customCursor.className = "custom-cursor flashlight-mode";
    }
  }

  btnHand.addEventListener("click", (e) => {
    e.stopPropagation();
    setCursorMode("hand");
  });

  btnFlashlight.addEventListener("click", (e) => {
    e.stopPropagation();
    setCursorMode("flashlight");
  });

  document.addEventListener("mousemove", (e) => {
    customCursor.style.left = `${e.clientX}px`;
    customCursor.style.top = `${e.clientY}px`;
    flashlightOverlay.style.setProperty("--mx", `${e.clientX}px`);
    flashlightOverlay.style.setProperty("--my", `${e.clientY}px`);
  });

  // ==========================================
  // 2. Frame 6 & 7 집 그리드 및 랜덤 동전 긁기 + 이스터에그
  // ==========================================
  const houseTypes = ["images/house-1.png", "images/house-2.png", "images/house-3.png"];
  const fullGrid = document.getElementById("house-grid-full");
  const scratchGrid = document.getElementById("house-grid-scratch");
  const foundCountEl = document.getElementById("found-count");

  // Frame 6: 24채 배치
  for (let i = 0; i < 24; i++) {
    const div = document.createElement("div");
    div.className = "house-item";
    const img = document.createElement("img");
    img.src = houseTypes[i % 3];
    img.className = "house-img";
    div.appendChild(img);
    fullGrid.appendChild(div);
  }

  // Frame 7: 24채 중 랜덤 3곳에 Mini_Character.png 숨기기
  let foundCharacters = 0;
  let isScratching = false;

  function initScratchGrid() {
    scratchGrid.innerHTML = "";
    foundCharacters = 0;
    foundCountEl.textContent = "0";

    const hiddenIndices = new Set();
    while (hiddenIndices.size < 3) {
      hiddenIndices.add(Math.floor(Math.random() * 24));
    }

    for (let i = 0; i < 24; i++) {
      const hasChar = hiddenIndices.has(i);
      const cell = document.createElement("div");
      cell.className = "house-item";
      cell.dataset.hasChar = hasChar ? "true" : "false";

      const houseImg = document.createElement("img");
      houseImg.src = houseTypes[i % 3];
      houseImg.className = "house-img";
      cell.appendChild(houseImg);

      if (hasChar) {
        const shadow = document.createElement("div");
        shadow.className = "hidden-shadow";
        cell.appendChild(shadow);
      }

      // 집 클릭 시 동전으로 긁기 인터랙션
      cell.addEventListener("click", (e) => {
        e.stopPropagation();
        if (cursorMode !== "hand" || cell.classList.contains("revealed") || isScratching) return;

        isScratching = true;
        cell.classList.add("revealed");

        // 동전 쥔 손 커서로 변경 & 스크래치 효과음 1회 재생
        customCursor.className = "custom-cursor coin-mode";
        audioScratch.currentTime = 0;
        audioScratch.play().catch(() => {});

        // 긁는 모션 흔들림
        houseImg.style.transform = "rotate(-6deg) scale(0.92)";
        setTimeout(() => {
          houseImg.style.transform = "rotate(6deg) scale(0.92)";
        }, 180);

        setTimeout(() => {
          // 커서 원상복구
          customCursor.className =
            cursorMode === "hand" ? "custom-cursor hand-mode" : "custom-cursor flashlight-mode";
          isScratching = false;

          if (hasChar) {
            // 캐릭터 발견 연출 + reveal.mp3 1회 재생
            cell.innerHTML = `<img src="images/Mini_Character.png" alt="숨은 청년" class="revealed-char" />`;
            audioReveal.currentTime = 0;
            audioReveal.play().catch(() => {});

            foundCharacters++;
            foundCountEl.textContent = String(foundCharacters);

            // 3명 모두 발견 시 자동으로 다음 프레임(Frame 8) 이동
            if (foundCharacters === 3) {
              setTimeout(() => {
                goToFrame(7); // index 7 = Frame 8
              }, 1100);
            }
          } else {
            houseImg.style.opacity = "0";
          }
        }, 650);
      });

      scratchGrid.appendChild(cell);
    }
  }

  initScratchGrid();

  // ==========================================
  // 3. Frame 8: 클릭 시 숫자 카운트업 + 손전등 호버 이스터에그
  // ==========================================
  const frame8El = document.querySelector('.frame[data-frame="8"]');
  const numYoungEl = document.getElementById("num-young");
  const numMiddleEl = document.getElementById("num-middle");
  const personCards = document.querySelectorAll(".person-card");
  const easterEggMsg = document.getElementById("easter-egg-msg");

  let youngValue = 0;
  let middleValue = 0;
  let frame8Counted = false;
  let decrementInterval = null;

  function formatKoreanNumber(num) {
    const man = Math.floor(num / 10000);
    const rest = num % 10000;
    if (man > 0 && rest > 0) {
      return `${man}만 ${rest.toLocaleString()}`;
    } else if (man > 0) {
      return `${man}만`;
    }
    return num.toLocaleString();
  }

  function updateStatDisplay() {
    numYoungEl.textContent = formatKoreanNumber(youngValue);
    numMiddleEl.textContent = formatKoreanNumber(middleValue);
  }

  // Frame 8 화면 클릭 시 0 -> 54만명 / 0 -> 61만 3,000명 카운트업
  frame8El.addEventListener("click", (e) => {
    if (e.target.closest(".nav-controls") || e.target.closest(".tool-bar")) return;
    if (frame8Counted) return;
    frame8Counted = true;

    const duration = 1800;
    const startTime = performance.now();
    const targetYoung = 540000;
    const targetMiddle = 613000;

    function animateCount(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeOut = 1 - Math.pow(1 - progress, 3);

      youngValue = Math.round(targetYoung * easeOut);
      middleValue = Math.round(targetMiddle * easeOut);
      updateStatDisplay();

      if (progress < 1) {
        requestAnimationFrame(animateCount);
      } else {
        youngValue = targetYoung;
        middleValue = targetMiddle;
        updateStatDisplay();
      }
    }

    requestAnimationFrame(animateCount);
  });

  // 이스터에그: 손전등 커서로 인물 호버 시 1초마다 -1씩 감소
  personCards.forEach((card) => {
    card.addEventListener("mouseenter", () => {
      if (cursorMode !== "flashlight") return;
      easterEggMsg.classList.add("visible");

      if (decrementInterval) clearInterval(decrementInterval);
      decrementInterval = setInterval(() => {
        if (cursorMode !== "flashlight") {
          clearInterval(decrementInterval);
          return;
        }
        if (youngValue > 0) youngValue -= 1;
        if (middleValue > 0) middleValue -= 1;
        updateStatDisplay();
      }, 1000);
    });

    card.addEventListener("mouseleave", () => {
      if (decrementInterval) {
        clearInterval(decrementInterval);
        decrementInterval = null;
      }
      easterEggMsg.classList.remove("visible");
    });
  });

  // ==========================================
  // 4. 프레임 이동 제어 (Frame 1 ~ 13)
  // ==========================================
  function goToFrame(index) {
    if (index < 0 || index >= frames.length) return;
    frames[currentIndex].classList.remove("active");
    currentIndex = index;
    frames[currentIndex].classList.add("active");
    indicator.textContent = `${currentIndex + 1} / ${frames.length}`;

    // Frame 7 진입 시 매번 랜덤 배치 초기화
    if (currentIndex === 6) {
      initScratchGrid();
    }

    // Frame 8 이탈 시 감소 타이머 정리
    if (currentIndex !== 7 && decrementInterval) {
      clearInterval(decrementInterval);
      decrementInterval = null;
    }
  }

  prevBtn.addEventListener("click", () => goToFrame(currentIndex - 1));
  nextBtn.addEventListener("click", () => goToFrame(currentIndex + 1));

  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") goToFrame(currentIndex + 1);
    if (e.key === "ArrowLeft") goToFrame(currentIndex - 1);
  });
});
