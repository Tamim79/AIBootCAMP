/**
 * BRQX Fine Art Gallery - Core Interactivity Script
 * Handles 3D visualizer rotation, variant swappers, scroll animations, 
 * Circular Labyrinth game (polar collisions, item collections, D-pad, and dynamic coupons),
 * Web Audio Synth, and checkout forms.
 */

document.addEventListener('DOMContentLoaded', () => {

  // ==========================================================================
  // 1. STATE & AUDIO SYNTHESIZER
  // ==========================================================================
  let isSoundEnabled = false;
  let audioCtx = null;

  const soundToggleBtn = document.getElementById('sound-toggle-btn');
  const soundIconOn = soundToggleBtn.querySelector('.sound-icon-on');
  const soundIconOff = soundToggleBtn.querySelector('.sound-icon-off');

  soundToggleBtn.addEventListener('click', () => {
    isSoundEnabled = !isSoundEnabled;
    if (isSoundEnabled) {
      soundIconOn.classList.remove('hidden');
      soundIconOff.classList.add('hidden');
      initAudio();
      playSynthSound('click');
    } else {
      soundIconOn.classList.add('hidden');
      soundIconOff.classList.remove('hidden');
    }
  });

  function initAudio() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
  }

  function playSynthSound(type) {
    if (!isSoundEnabled || !audioCtx) return;
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    const now = audioCtx.currentTime;

    if (type === 'click') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(600, now);
      osc.frequency.exponentialRampToValueAtTime(300, now + 0.05);
      gainNode.gain.setValueAtTime(0.12, now);
      gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
      osc.start(now);
      osc.stop(now + 0.05);
    } 
    else if (type === 'collect_relic') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now); 
      osc.frequency.exponentialRampToValueAtTime(1760, now + 0.12); 
      gainNode.gain.setValueAtTime(0.08, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.start(now);
      osc.stop(now + 0.12);
    }
    else if (type === 'chime') {
      const osc2 = audioCtx.createOscillator();
      const gainNode2 = audioCtx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(987.77, now); 
      osc.frequency.exponentialRampToValueAtTime(1174.66, now + 0.35); 
      
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(1479.98, now); 
      osc2.connect(gainNode2);
      gainNode2.connect(audioCtx.destination);
      
      gainNode.gain.setValueAtTime(0.12, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      
      gainNode2.gain.setValueAtTime(0.08, now);
      gainNode2.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      
      osc.start(now);
      osc2.start(now);
      osc.stop(now + 0.55);
      osc2.stop(now + 0.55);
    } 
    else if (type === 'fail') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.exponentialRampToValueAtTime(50, now + 0.35);
      gainNode.gain.setValueAtTime(0.2, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc.start(now);
      osc.stop(now + 0.35);
    } 
    else if (type === 'success') {
      const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51]; 
      notes.forEach((freq, idx) => {
        const arpeggioOsc = audioCtx.createOscillator();
        const arpeggioGain = audioCtx.createGain();
        
        arpeggioOsc.type = 'sine';
        arpeggioOsc.frequency.setValueAtTime(freq, now + idx * 0.08);
        
        arpeggioGain.gain.setValueAtTime(0.08, now + idx * 0.08);
        arpeggioGain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.45);
        
        arpeggioOsc.connect(arpeggioGain);
        arpeggioGain.connect(audioCtx.destination);
        
        arpeggioOsc.start(now + idx * 0.08);
        arpeggioOsc.stop(now + idx * 0.08 + 0.45);
      });
    }
  }


  // ==========================================================================
  // 2. INTERACTIVE 3D ORBIT VIEWER (DRAG TO ROTATE)
  // ==========================================================================
  const scene3D = document.getElementById('scene-3d');
  const brick3D = document.getElementById('brick-3d');
  const brickShadow = document.getElementById('brick-shadow');

  let isDragging = false;
  let startX = 0, startY = 0;
  let rotX = -20, rotY = 35;
  let targetRotX = -20, targetRotY = 35;
  let velocityX = 0, velocityY = 0;

  scene3D.addEventListener('mousedown', startDrag);
  scene3D.addEventListener('touchstart', startDrag, { passive: true });

  window.addEventListener('mousemove', drag);
  window.addEventListener('touchmove', drag, { passive: false });

  window.addEventListener('mouseup', endDrag);
  window.addEventListener('touchend', endDrag);

  function startDrag(e) {
    isDragging = true;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    startX = clientX;
    startY = clientY;
    velocityX = 0;
    velocityY = 0;
  }

  function drag(e) {
    if (!isDragging) return;
    if (e.cancelable) e.preventDefault();

    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;

    const deltaX = clientX - startX;
    const deltaY = clientY - startY;

    targetRotY += deltaX * 0.35;
    targetRotX -= deltaY * 0.35;
    targetRotX = Math.max(-60, Math.min(60, targetRotX));

    velocityX = deltaX * 0.35;
    velocityY = deltaY * 0.35;

    startX = clientX;
    startY = clientY;
  }

  function endDrag() {
    isDragging = false;
  }

  function update3DViewer() {
    if (!isDragging) {
      velocityX *= 0.95;
      velocityY *= 0.95;
      targetRotY += velocityX;
      targetRotX -= velocityY;
      targetRotX = Math.max(-60, Math.min(60, targetRotX));
    }

    rotX += (targetRotX - rotX) * 0.15;
    rotY += (targetRotY - rotY) * 0.15;

    brick3D.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
    
    const shadowScaleX = 1 + Math.sin(rotX * Math.PI / 180) * 0.15;
    const shadowScaleY = 1 + Math.sin(rotY * Math.PI / 180) * 0.1;
    brickShadow.style.transform = `rotateX(90deg) translateZ(-40px) scale(${shadowScaleX}, ${shadowScaleY})`;

    requestAnimationFrame(update3DViewer);
  }
  
  requestAnimationFrame(update3DViewer);


  // ==========================================================================
  // 3. CONFIGURATOR FORM STATE & CATALOG LINKING
  // ==========================================================================
  const selectModelBtns = document.querySelectorAll('.btn-select-model');
  const modelBtnsConfig = document.querySelectorAll('.model-btn');
  const finishButtons = document.querySelectorAll('.finish-btn');
  const caseButtons = document.querySelectorAll('.case-btn');
  const engravingInput = document.getElementById('engraving-input');
  const engraveDisplayFront = document.getElementById('engrave-display-front');
  const engraveDisplayBack = document.getElementById('engrave-display-back');
  const btnConfigAcquire = document.getElementById('btn-config-acquire');

  const summaryModelPrice = document.getElementById('summary-model-price');
  const summaryFinishPrice = document.getElementById('summary-finish-price');
  const summaryTotalPrice = document.getElementById('summary-total-price');

  let activeModel = 'Heritage'; 
  let activeFinish = 'terracotta'; 
  let activeCase = 'Obsidian Black';

  const modelBasePrices = {
    Heritage: 12000,
    Modernist: 8500,
    Custom: 15000
  };

  const finishOffsets = {
    terracotta: 0,
    gold: 4000,
    obsidian: 2000,
    carrara: 3000
  };

  let appliedDiscountRate = 0; 

  modelBtnsConfig.forEach(btn => {
    btn.addEventListener('click', () => {
      selectModel(btn.dataset.model);
    });
  });

  selectModelBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      selectModel(btn.dataset.model);
      document.getElementById('configurator').scrollIntoView({ behavior: 'smooth' });
    });
  });

  function selectModel(modelName) {
    playSynthSound('click');
    activeModel = modelName;

    modelBtnsConfig.forEach(btn => {
      if (btn.dataset.model === modelName) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    const finishClass = `finish-${activeFinish}`;
    const modelClass = `model-${modelName.toLowerCase()}`;
    brick3D.className = `brick-3d ${finishClass} ${modelClass}`;

    updatePriceTally();
  }

  finishButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      playSynthSound('click');
      finishButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      activeFinish = btn.dataset.finish;

      const modelClass = `model-${activeModel.toLowerCase()}`;
      brick3D.className = `brick-3d finish-${activeFinish} ${modelClass}`;

      updatePriceTally();
    });
  });

  caseButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      playSynthSound('click');
      caseButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeCase = btn.dataset.case;
    });
  });

  engravingInput.addEventListener('input', (e) => {
    let text = e.target.value.trim();
    if (text.length === 0) {
      text = 'BRQX 2026';
    }
    engraveDisplayFront.textContent = text;
    engraveDisplayBack.textContent = text;
  });
  
  engraveDisplayFront.textContent = 'BRQX 2026';
  engraveDisplayBack.textContent = 'BRQX 2026';

  function updatePriceTally() {
    const basePrice = modelBasePrices[activeModel];
    const finishOffset = finishOffsets[activeFinish];
    const rawTotal = basePrice + finishOffset;
    const discountedTotal = Math.round(rawTotal * (1 - appliedDiscountRate));
    
    summaryModelPrice.textContent = `$${basePrice.toLocaleString()}`;
    summaryFinishPrice.textContent = `+$${finishOffset.toLocaleString()}`;
    summaryTotalPrice.textContent = `$${discountedTotal.toLocaleString()} USD`;
    
    document.getElementById('checkout-sum-total').textContent = `$${discountedTotal.toLocaleString()} USD`;
  }


  // ==========================================================================
  // 4. CANVAS MINI-GAME: "THE LUXURY BRICK MEMORY CHALLENGE"
  const memoryGrid = document.getElementById('memory-grid');
  const movesCountEl = document.getElementById('moves-count');
  const timerValEl = document.getElementById('timer-val');
  const matchPercentEl = document.getElementById('match-percent');
  const memoryProgressFill = document.getElementById('memory-progress-fill');
  
  const celebrationModal = document.getElementById('celebration-modal');
  const btnAcquirePiece = document.getElementById('btn-acquire-piece-cta');
  const btnRestartMemory = document.getElementById('btn-restart-memory');
  const confettiCanvas = document.getElementById('confetti-canvas');
  const confettiCtx = confettiCanvas.getContext('2d');

  // Game variables
  const symbols = [
    { name: 'Crown', icon: '👑' },
    { name: 'Diamond', icon: '💎' },
    { name: 'Castle', icon: '🏰' },
    { name: 'Flame', icon: '🔥' }
  ];
  
  let cardsArray = [];
  let flippedCards = [];
  let matchedPairs = 0;
  let movesCount = 0;
  let timerInterval = null;
  let timeElapsed = 0; // In seconds
  let gameRunning = false;
  let boardLocked = false;
  let confettiParticles = [];
  let confettiAnimationId = null;

  class ConfettiParticle {
    constructor(x, y) {
      this.x = x;
      this.y = y;
      this.size = Math.random() * 6 + 4;
      this.color = ['#ffd700', '#b22222', '#ffffff', '#8a1c1c', '#e5c158'][Math.floor(Math.random() * 5)];
      this.vx = (Math.random() - 0.5) * 8;
      this.vy = -Math.random() * 8 - 4;
      this.gravity = 0.2;
      this.rotation = Math.random() * 360;
      this.spin = (Math.random() - 0.5) * 5;
      this.alpha = 1.0;
      this.decay = Math.random() * 0.015 + 0.008;
    }
    update() {
      this.x += this.vx;
      this.vy += this.gravity;
      this.y += this.vy;
      this.rotation += this.spin;
      this.alpha -= this.decay;
    }
    draw(ctx) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, this.alpha);
      ctx.fillStyle = this.color;
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rotation * Math.PI / 180);
      ctx.fillRect(-this.size/2, -this.size/2, this.size, this.size);
      ctx.restore();
    }
  }

  // Shuffle symbols array
  function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  // Create the 8 card instances (4 matching pairs)
  function initCards() {
    // Duplicate symbols to form 4 pairs
    const doubleSymbols = [...symbols, ...symbols];
    const shuffledList = shuffle(doubleSymbols);
    
    memoryGrid.innerHTML = '';
    cardsArray = [];
    
    shuffledList.forEach((sym, index) => {
      const cardContainer = document.createElement('div');
      cardContainer.classList.add('card-container');
      cardContainer.dataset.index = index;
      cardContainer.dataset.symbol = sym.name;
      
      cardContainer.innerHTML = `
        <div class="card-inner">
          <div class="card-front"></div>
          <div class="card-back">
            <span class="symbol-icon">${sym.icon}</span>
          </div>
        </div>
      `;
      
      cardContainer.addEventListener('click', () => handleCardClick(cardContainer));
      memoryGrid.appendChild(cardContainer);
      cardsArray.push(cardContainer);
    });
  }

  // Card click callback
  function handleCardClick(card) {
    if (boardLocked || card.classList.contains('flipped') || card.classList.contains('matched')) {
      return;
    }

    initAudio();

    // Start timer on first flip
    if (!gameRunning) {
      startTimer();
    }

    // Play card flip sound
    playSynthSound('collect_relic');

    // Flip card
    card.classList.add('flipped');
    flippedCards.push(card);

    if (flippedCards.length === 2) {
      movesCount++;
      movesCountEl.textContent = movesCount;
      checkCardMatch();
    }
  }

  // Check if the two revealed cards match
  function checkCardMatch() {
    boardLocked = true;
    const [card1, card2] = flippedCards;

    if (card1.dataset.symbol === card2.dataset.symbol) {
      // MATCH FOUND
      setTimeout(() => {
        card1.classList.add('matched');
        card2.classList.add('matched');
        flippedCards = [];
        boardLocked = false;
        
        matchedPairs++;
        
        // Play sweet match sound
        playSynthSound('success');

        // Update progress bar
        const progress = (matchedPairs / 4) * 100;
        matchPercentEl.textContent = `${Math.round(progress)}%`;
        memoryProgressFill.style.width = `${progress}%`;

        // Check completion state
        if (matchedPairs === 4) {
          triggerGameCompletion();
        }
      }, 500);
    } else {
      // MISMATCH - Flip back
      setTimeout(() => {
        card1.classList.remove('flipped');
        card2.classList.remove('flipped');
        flippedCards = [];
        boardLocked = false;
      }, 1000);
    }
  }

  // Timer ticking
  function startTimer() {
    gameRunning = true;
    timeElapsed = 0;
    timerValEl.textContent = '00:00';
    
    if (timerInterval) clearInterval(timerInterval);
    
    timerInterval = setInterval(() => {
      timeElapsed++;
      const minutes = Math.floor(timeElapsed / 60).toString().padStart(2, '0');
      const seconds = (timeElapsed % 60).toString().padStart(2, '0');
      timerValEl.textContent = `${minutes}:${seconds}`;
    }, 1000);
  }

  function stopTimer() {
    gameRunning = false;
    if (timerInterval) clearInterval(timerInterval);
  }

  // Game Won
  function triggerGameCompletion() {
    stopTimer();
    playSynthSound('success');
    
    // Resize Confetti bounds
    const rect = memoryGrid.getBoundingClientRect();
    confettiCanvas.width = confettiCanvas.parentElement.clientWidth;
    confettiCanvas.height = confettiCanvas.parentElement.clientHeight;

    // Launch burst of confetti
    for (let i = 0; i < 100; i++) {
      confettiParticles.push(new ConfettiParticle(confettiCanvas.width / 2, confettiCanvas.height / 2));
    }

    startConfettiLoop();

    setTimeout(() => {
      celebrationModal.classList.remove('hidden');
    }, 1200);
  }

  function startConfettiLoop() {
    if (confettiAnimationId) cancelAnimationFrame(confettiAnimationId);
    
    function loop() {
      confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      
      confettiParticles = confettiParticles.filter(p => {
        p.update();
        p.draw(confettiCtx);
        return p.alpha > 0;
      });

      if (confettiParticles.length > 0) {
        confettiAnimationId = requestAnimationFrame(loop);
      } else {
        confettiAnimationId = null;
      }
    }
    
    loop();
  }

  function resetGame() {
    stopTimer();
    if (confettiAnimationId) cancelAnimationFrame(confettiAnimationId);
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    confettiParticles = [];
    
    matchedPairs = 0;
    movesCount = 0;
    timeElapsed = 0;
    flippedCards = [];
    boardLocked = false;
    
    movesCountEl.textContent = '0';
    timerValEl.textContent = '00:00';
    matchPercentEl.textContent = '0%';
    memoryProgressFill.style.width = '0%';
    
    initCards();
  }

  // Modal CTA hooks
  btnAcquirePiece.addEventListener('click', () => {
    celebrationModal.classList.add('hidden');
    
    const promoInput = document.getElementById('promo-input');
    if (promoInput) {
      promoInput.value = 'ARTISAN10';
      appliedDiscountRate = 0.10;
      updatePriceTally();
      
      const promoFeedback = document.getElementById('promo-feedback');
      if (promoFeedback) {
        promoFeedback.textContent = 'Coupon Applied: 10% VIP Discount!';
        promoFeedback.className = 'promo-feedback success';
      }
    }
    
    const configSection = document.getElementById('configurator');
    if (configSection) {
      configSection.scrollIntoView({ behavior: 'smooth' });
    }
  });

  btnRestartMemory.addEventListener('click', () => {
    celebrationModal.classList.add('hidden');
    resetGame();
  });

  // Initial load
  resetGame();

// 5. CHECKOUT FLOW & PAYMENT SYSTEM
  // ==========================================================================
  const checkoutModal = document.getElementById('checkout-modal');
  const btnCloseCheckout = document.getElementById('btn-close-checkout');
  const checkoutForm = document.getElementById('checkout-form');
  
  const stepDetails = document.getElementById('checkout-step-details');
  const stepProcessing = document.getElementById('checkout-step-processing');
  const stepSuccess = document.getElementById('checkout-step-success');
  
  const cardNumInput = document.getElementById('card-num');
  const cardExpInput = document.getElementById('card-exp');
  const cardCvvInput = document.getElementById('card-cvv');
  const shippingNameInput = document.getElementById('shipping-name');
  
  const cardNumDisplay = document.getElementById('card-number-display');
  const cardHolderDisplay = document.getElementById('card-holder-display');
  const cardExpiryDisplay = document.getElementById('card-expiry-display');

  const checkSumModel = document.getElementById('checkout-sum-model');
  const checkSumFinish = document.getElementById('checkout-sum-finish');
  const checkSumEngrave = document.getElementById('checkout-sum-engrave');
  const checkSumCase = document.getElementById('checkout-sum-case');

  const promoInput = document.getElementById('promo-input');
  const btnApplyPromo = document.getElementById('btn-apply-promo');
  const promoFeedback = document.getElementById('promo-feedback');

  function openCheckout() {
    initAudio();
    playSynthSound('click');
    
    checkSumModel.textContent = activeModel + ' Relic';
    checkSumFinish.textContent = activeFinish.charAt(0).toUpperCase() + activeFinish.slice(1);
    checkSumEngrave.textContent = engravingInput.value.trim() || 'BRQX 2026';
    checkSumCase.textContent = activeCase + ' Velvet';
    
    stepDetails.classList.remove('hidden');
    stepProcessing.classList.add('hidden');
    stepSuccess.classList.add('hidden');
    checkoutModal.classList.remove('hidden');
  }

  btnConfigAcquire.addEventListener('click', openCheckout);
  document.getElementById('btn-hero-acquire').addEventListener('click', (e) => {
    e.preventDefault();
    openCheckout();
  });

  btnCloseCheckout.addEventListener('click', () => {
    playSynthSound('click');
    checkoutModal.classList.add('hidden');
  });

  cardNumInput.addEventListener('input', (e) => {
    let value = e.target.value.replace(/\D/g, '');
    let formatted = '';
    for (let i = 0; i < value.length; i++) {
      if (i > 0 && i % 4 === 0) formatted += ' ';
      formatted += value[i];
    }
    e.target.value = formatted;
    cardNumDisplay.textContent = formatted.length > 0 ? formatted : '•••• •••• •••• ••••';
  });

  shippingNameInput.addEventListener('input', (e) => {
    const val = e.target.value.toUpperCase();
    cardHolderDisplay.textContent = val.length > 0 ? val : 'CARDHOLDER NAME';
  });

  cardExpInput.addEventListener('input', (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 2) {
      value = value.substring(0, 2) + '/' + value.substring(2, 4);
    }
    e.target.value = value;
    cardExpiryDisplay.textContent = value.length > 0 ? value : '12/29';
  });

  btnApplyPromo.addEventListener('click', () => {
    const code = promoInput.value.trim().toUpperCase();
    if (code === 'ARTISAN10') {
      appliedDiscountRate = 0.10;
      updatePriceTally();
      promoFeedback.textContent = 'Coupon Applied: 10% VIP Discount!';
      promoFeedback.className = 'promo-feedback success';
      return;
    }
    const match = code.match(/^BRQX-MAZE-(\d+)$/);

    if (match) {
      const discountVal = parseInt(match[1]);
      if (discountVal >= 0 && discountVal <= 20) {
        appliedDiscountRate = discountVal / 100;
        updatePriceTally();
        
        promoFeedback.className = 'promo-feedback success';
        promoFeedback.textContent = `VIP ${discountVal}% maze discount applied successfully.`;
        playSynthSound('chime');
      } else {
        promoFeedback.className = 'promo-feedback error';
        promoFeedback.textContent = 'Discount cap exceeded.';
        playSynthSound('fail');
      }
    } else if (code.length === 0) {
      promoFeedback.textContent = '';
    } else {
      promoFeedback.className = 'promo-feedback error';
      promoFeedback.textContent = 'Invalid labyrinth code ledger.';
      playSynthSound('fail');
    }
  });

  checkoutForm.addEventListener('submit', () => {
    playSynthSound('click');
    stepDetails.classList.add('hidden');
    stepProcessing.classList.remove('hidden');

    const statusText = document.getElementById('processing-status-text');

    setTimeout(() => {
      statusText.textContent = 'Authenticating cryptographic art signatures...';
    }, 1000);

    setTimeout(() => {
      statusText.textContent = `Authorizing transfer of ${document.getElementById('checkout-sum-total').textContent}...`;
    }, 2000);

    setTimeout(() => {
      const randomSerialNum = Math.floor(Math.random() * 99) + 1;
      const formattedSerial = `#BRQX-${randomSerialNum.toString().padStart(4, '0')}/100`;
      
      const randomTx = `TX-${Math.floor(100000000 + Math.random() * 900000000)}-BRQX`;
      document.getElementById('receipt-tx-id').textContent = randomTx;
      document.getElementById('receipt-serial').textContent = formattedSerial;

      stepProcessing.classList.add('hidden');
      stepSuccess.classList.remove('hidden');
      playSynthSound('success');
    }, 3500);
  });

  document.getElementById('btn-checkout-done').addEventListener('click', () => {
    playSynthSound('click');
    checkoutModal.classList.add('hidden');
    checkoutForm.reset();
    cardNumDisplay.textContent = '•••• •••• •••• ••••';
    cardHolderDisplay.textContent = 'CARDHOLDER NAME';
    cardExpiryDisplay.textContent = '12/29';
    promoInput.value = '';
    promoFeedback.textContent = '';
    appliedDiscountRate = 0;
    updatePriceTally();
  });

});
