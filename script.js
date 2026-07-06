/* ==========================================================================
   GUNGUN'S ROYAL BIRTHDAY — SCRIPT
   Sections:
   1. Ambient stars / petals generation
   2. Scroll-reveal (IntersectionObserver)
   3. Nav dot active-state tracking
   4. Dynamic age calculation (birth year 2009, birthday July 7)
   5. July calendar grid build (7 highlighted)
   6. Cake: candle build, blow-out + cut animation, confetti, sound, replay
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ------------------------------------------------------------------
     1. AMBIENT STARS / PETALS
  ------------------------------------------------------------------ */
  function scatterStars(container, count){
    for(let i=0;i<count;i++){
      const s = document.createElement('span');
      const size = Math.random()*2.4+1.2;
      s.style.width = s.style.height = `${size}px`;
      s.style.top = `${Math.random()*100}%`;
      s.style.left = `${Math.random()*100}%`;
      s.style.animationDelay = `${Math.random()*3.5}s`;
      container.appendChild(s);
    }
  }
  document.querySelectorAll('.stars-field').forEach(el => scatterStars(el, 40));

  function scatterPetals(container, count){
    for(let i=0;i<count;i++){
      const s = document.createElement('span');
      const size = Math.random()*10+6;
      s.style.width = `${size}px`;
      s.style.height = `${size*0.8}px`;
      s.style.left = `${Math.random()*100}%`;
      s.style.animationDuration = `${7+Math.random()*6}s`;
      s.style.animationDelay = `${Math.random()*8}s`;
      container.appendChild(s);
    }
  }
  document.querySelectorAll('.petals-field').forEach(el => scatterPetals(el, 18));

  /* ------------------------------------------------------------------
     2. SCROLL REVEAL
  ------------------------------------------------------------------ */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        entry.target.classList.add('is-visible');
      }
    });
  }, { threshold: 0.2 });

  document.querySelectorAll('.reveal, .reveal-scroll').forEach(el => revealObserver.observe(el));

  /* ------------------------------------------------------------------
     3. NAV DOT ACTIVE STATE
  ------------------------------------------------------------------ */
  const navDots = document.querySelectorAll('.nav-dot');
  const pages = document.querySelectorAll('.page');
  if(navDots.length){
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if(entry.isIntersecting){
          const id = entry.target.id;
          navDots.forEach(dot => {
            dot.classList.toggle('active', dot.getAttribute('href') === `#${id}`);
          });
        }
      });
    }, { threshold: 0.5 });
    pages.forEach(p => navObserver.observe(p));
  }

  /* ------------------------------------------------------------------
     4. DYNAMIC AGE CALCULATION
     Birth date: 7 July 2009. Age is computed live from the visitor's
     current date, so this stays correct on and after 7 July 2026.
  ------------------------------------------------------------------ */
  const BIRTH_YEAR = 2009;
  const BIRTH_MONTH_INDEX = 6; // July (0-indexed)
  const BIRTH_DAY = 7;

  function computeAge(){
    const now = new Date();
    let age = now.getFullYear() - BIRTH_YEAR;
    const hasHadBirthdayThisYear =
      (now.getMonth() > BIRTH_MONTH_INDEX) ||
      (now.getMonth() === BIRTH_MONTH_INDEX && now.getDate() >= BIRTH_DAY);
    if(!hasHadBirthdayThisYear) age -= 1;
    return age;
  }

  const ageEl = document.getElementById('ageNumber');
  if(ageEl) ageEl.textContent = computeAge();

  /* ------------------------------------------------------------------
     5. JULY CALENDAR GRID
  ------------------------------------------------------------------ */
  const julyGrid = document.getElementById('julyGrid');
  if(julyGrid){
    const now = new Date();
    const year = now.getFullYear();
    const daysInJuly = 31;
    const firstWeekday = new Date(year, 6, 1).getDay(); // 0=Sun

    ['S','M','T','W','T','F','S'].forEach(d => {
      const head = document.createElement('div');
      head.textContent = d;
      head.style.opacity = '0.5';
      head.style.fontSize = '0.7rem';
      head.style.textAlign = 'center';
      julyGrid.appendChild(head);
    });

    for(let i=0;i<firstWeekday;i++){
      julyGrid.appendChild(document.createElement('div'));
    }
    for(let day=1; day<=daysInJuly; day++){
      const cell = document.createElement('div');
      cell.className = 'cal-day' + (day === 7 ? ' highlight' : '');
      cell.textContent = day;
      julyGrid.appendChild(cell);
    }
  }

  /* ------------------------------------------------------------------
     6. CAKE — candles, blow-out, cut, confetti, sound, replay
  ------------------------------------------------------------------ */
  const CANDLE_COUNT = 17;
  const candleRow = document.getElementById('candleRow');
  if(candleRow){
    for(let i=0;i<CANDLE_COUNT;i++){
      const c = document.createElement('div');
      c.className = 'candle';
      candleRow.appendChild(c);
    }
  }

  const cakeEl = document.getElementById('theCake');
  const cakeBtn = document.getElementById('cakeBtn');
  const cakeBtnLabel = document.getElementById('cakeBtnLabel');
  const celebrationMsg = document.getElementById('celebrationMsg');
  const muteBtn = document.getElementById('muteBtn');
  const replayBtn = document.getElementById('replayBtn');
  const canvas = document.getElementById('confettiCanvas');

  let isMuted = false;
  let hasCelebrated = false;

  muteBtn?.addEventListener('click', () => {
    isMuted = !isMuted;
    muteBtn.textContent = isMuted ? '🔇' : '🔈';
  });

  // Gentle synthesized celebration chime (no external audio files needed)
  function playChime(){
    if(isMuted) return;
    try{
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const start = ctx.currentTime + i * 0.15;
        gain.gain.setValueAtTime(0, start);
        gain.gain.linearRampToValueAtTime(0.12, start + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.6);
        osc.connect(gain).connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.65);
      });
    }catch(e){ /* audio not available — fail silently */ }
  }

  function runCelebration(){
    if(!cakeEl) return;
    cakeEl.classList.add('blown');
    setTimeout(() => cakeEl.classList.add('cut'), 500);
    playChime();
    launchConfetti();
    setTimeout(() => celebrationMsg.classList.add('show'), 900);
    if(cakeBtnLabel) cakeBtnLabel.textContent = 'Happy Birthday, Boss! 🎂';
    hasCelebrated = true;
  }

  cakeBtn?.addEventListener('click', () => {
    if(hasCelebrated) return;
    runCelebration();
  });

  replayBtn?.addEventListener('click', () => {
    // reset cake state
    cakeEl?.classList.remove('blown','cut');
    celebrationMsg?.classList.remove('show');
    if(cakeBtnLabel) cakeBtnLabel.textContent = 'Make a Wish & Cut the Cake';
    hasCelebrated = false;
    document.getElementById('page-6')?.scrollIntoView({ behavior:'smooth' });
    setTimeout(runCelebration, 700);
  });

  /* ---- Confetti / balloons / stars celebration burst ---- */
  let confettiPieces = [];
  let confettiRunning = false;
  const ctx2d = canvas ? canvas.getContext('2d') : null;

  function resizeCanvas(){
    if(!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  const confettiColors = ['#c9a227', '#e8caa4', '#b76e79', '#7a1f3d', '#f4e9d8', '#e8c4c4'];

  function launchConfetti(){
    if(!ctx2d) return;
    confettiPieces = [];
    const total = 140;
    for(let i=0;i<total;i++){
      confettiPieces.push({
        x: Math.random()*canvas.width,
        y: -20 - Math.random()*canvas.height*0.3,
        w: 6+Math.random()*6,
        h: 8+Math.random()*8,
        color: confettiColors[Math.floor(Math.random()*confettiColors.length)],
        speedY: 2+Math.random()*3,
        speedX: (Math.random()-0.5)*2,
        rotation: Math.random()*360,
        rotationSpeed: (Math.random()-0.5)*8,
        life: 0,
        maxLife: 260 + Math.random()*80
      });
    }
    if(!confettiRunning){
      confettiRunning = true;
      requestAnimationFrame(animateConfetti);
    }
  }

  function animateConfetti(){
    ctx2d.clearRect(0,0,canvas.width,canvas.height);
    let anyAlive = false;
    confettiPieces.forEach(p => {
      p.life++;
      if(p.life > p.maxLife) return;
      anyAlive = true;
      p.x += p.speedX;
      p.y += p.speedY;
      p.rotation += p.rotationSpeed;
      const fade = 1 - Math.max(0, (p.life - p.maxLife*0.75)/(p.maxLife*0.25));
      ctx2d.save();
      ctx2d.globalAlpha = Math.min(1, fade);
      ctx2d.translate(p.x, p.y);
      ctx2d.rotate(p.rotation*Math.PI/180);
      ctx2d.fillStyle = p.color;
      ctx2d.fillRect(-p.w/2, -p.h/2, p.w, p.h);
      ctx2d.restore();
    });
    if(anyAlive){
      requestAnimationFrame(animateConfetti);
    }else{
      confettiRunning = false;
      ctx2d.clearRect(0,0,canvas.width,canvas.height);
    }
  }

});