/* ACCS - Ultra-Fast Instant VIP Gold Cursor (No Delay Ring) */
document.addEventListener('DOMContentLoaded', () => {
  try {
    initPagePopEntrance();
    initInstantGoldCursor();
    init3DTiltCards();
    initIconHoverEffects();
    initPopExitTransitions();
  } catch (err) {
    console.warn("ACCS FX Warning:", err);
  }
});

/* 1. Fast Modern Pop-In Page Entrance Transition */
function initPagePopEntrance() {
  document.body.classList.add('page-pop-enter');
  requestAnimationFrame(() => {
    document.body.classList.add('page-pop-enter-active');
  });
}

/* 2. Instant VIP Gold Core Cursor (No Lag/Delay Ring) */
function initInstantGoldCursor() {
  if ('ontouchstart' in window || window.innerWidth < 768 || window.matchMedia('(pointer: coarse)').matches) return;

  // Remove existing ring if present
  const oldRing = document.getElementById('custom-cursor-ring');
  if (oldRing) oldRing.remove();

  let dot = document.getElementById('custom-cursor-dot');

  if (!dot) {
    dot = document.createElement('div');
    dot.id = 'custom-cursor-dot';
    dot.className = 'fixed top-0 left-0 w-3.5 h-3.5 rounded-full bg-amber-400 pointer-events-none z-[9999] shadow-[0_0_12px_rgba(230,194,117,0.95)] transition-transform duration-75';
    document.body.appendChild(dot);
  }

  let mouseX = -100, mouseY = -100;
  let isHovered = false;
  let lastSparkleTime = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    if (dot) {
      dot.style.transform = `translate3d(${mouseX - 7}px, ${mouseY - 7}px, 0) scale(${isHovered ? 1.75 : 1})`;
    }

    const now = Date.now();
    if (now - lastSparkleTime > 70) {
      lastSparkleTime = now;
      spawnGoldSparkle(mouseX, mouseY);
    }
  });

  function spawnGoldSparkle(x, y) {
    const sparkle = document.createElement('div');
    sparkle.className = 'cursor-sparkle';
    
    const size = Math.random() * 4 + 3;
    const dx = (Math.random() - 0.5) * 25;
    const dy = (Math.random() - 0.5) * 25 - 10;

    sparkle.style.width = `${size}px`;
    sparkle.style.height = `${size}px`;
    sparkle.style.left = `${x - size / 2}px`;
    sparkle.style.top = `${y - size / 2}px`;
    sparkle.style.setProperty('--dx', `${dx}px`);
    sparkle.style.setProperty('--dy', `${dy}px`);

    document.body.appendChild(sparkle);
    setTimeout(() => sparkle.remove(), 600);
  }

  const interactiveElements = document.querySelectorAll('a, button, input, select, textarea, .glass-card, [role="button"]');
  interactiveElements.forEach(el => {
    el.addEventListener('mouseenter', () => {
      isHovered = true;
      if (dot) dot.classList.add('bg-amber-300', 'shadow-[0_0_18px_rgba(212,175,55,1)]');
    });
    el.addEventListener('mouseleave', () => {
      isHovered = false;
      if (dot) dot.classList.remove('bg-amber-300', 'shadow-[0_0_18px_rgba(212,175,55,1)]');
    });
  });

  const observer = new MutationObserver(() => {
    const newElements = document.querySelectorAll('a, button, input, select, textarea, .glass-card, [role="button"]');
    newElements.forEach(el => {
      el.addEventListener('mouseenter', () => isHovered = true);
      el.addEventListener('mouseleave', () => isHovered = false);
    });
  });
  observer.observe(document.body, { childList: true, subtree: true });
}

/* 3. 3D Tilt Parallax Effect on Cards */
function init3DTiltCards() {
  if (window.innerWidth < 768) return;

  const tiltCards = document.querySelectorAll('.glass-card, .tilt-card');
  tiltCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotateX = ((y - centerY) / centerY) * -4;
      const rotateY = ((x - centerX) / centerX) * 4;

      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(4px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
      card.style.transition = 'transform 0.4s ease-out';
    });

    card.addEventListener('mouseenter', () => {
      card.style.transition = 'none';
    });
  });
}

/* 4. Icon Dynamic Pop Animation on Nearby Hover */
function initIconHoverEffects() {
  const icons = document.querySelectorAll('.ri-user-star-line, .ri-calendar-event-line, .ri-trophy-line, .ri-hand-coin-line, .ri-group-line, .ri-qr-code-line, .ri-timer-flash-line');

  icons.forEach(icon => {
    const parent = icon.parentElement;
    if (parent) {
      parent.addEventListener('mouseenter', () => {
        icon.style.transform = 'scale(1.25) rotate(6deg)';
        icon.style.transition = 'transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)';
        icon.style.color = '#800020';
      });

      parent.addEventListener('mouseleave', () => {
        icon.style.transform = 'scale(1) rotate(0deg)';
        icon.style.color = '';
      });
    }
  });
}

/* 5. Modern Smooth Exit Transition on Link Clicks */
function initPopExitTransitions() {
  const links = document.querySelectorAll('a[href]:not([target="_blank"]):not([href^="#"]):not([href^="javascript"]):not([href^="mailto"]):not([href^="tel"])');

  links.forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (!href || href === '#' || href.startsWith('#')) return;

      e.preventDefault();
      document.body.classList.add('page-pop-exit');

      setTimeout(() => {
        window.location.href = href;
      }, 150);
    });
  });
}
