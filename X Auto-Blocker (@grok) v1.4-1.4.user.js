// ==UserScript==
// @name         X Auto-Blocker (@grokblock) v1.5
// @namespace    http://tampermonkey.net/
// @version      1.5
// @description  Auto-blocks @grok mentions. Draggable, styled UI.
// @author       Observation with Cheese
// @match        https://twitter.com/*
// @match        https://x.com/*
// @grant        none
// ==/UserScript==

(async () => {
  let isRunning = false;
  let totalBlocked = 0;
  let autoScrollEnabled = false;

  // Position state for persistence
  let uiTop = '20px';
  let uiLeft = '20px';

  // Colour palette - edit here to retheme the UI
  const COLORS = {
    panelBg:    'rgb(215,219,220,255)', // panel body (I use dark theme)
    headerBg:   '#f8f9fa',             // drag handle / counter background
    headerText: '#0f1419',             // drag handle / counter text
    border:     '#e1e8ed',             // dividers and outline
    labelText:  '#0f1419',             // scroll toggle label text
    btnStop:   '#f45221',             // Stop button
    btnStart:    '#00ba7c',             // Start button
    btnText:    'white',               // button label
  };

  // Build UI Container
  const container = document.createElement('div');
  container.id = 'grok-blocker-ui';
  Object.assign(container.style, {
    position: 'fixed',
    top: uiTop,
    left: uiLeft,
    zIndex: '9999',
    display: 'flex',
    flexDirection: 'column',
    fontFamily: 'sans-serif',
    fontSize: '13px',
    width: '150px',
    background: COLORS.panelBg,
    borderRadius: '16px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
    border: `1px solid ${COLORS.border}`,
    overflow: 'hidden'
  });

  // Drag Handle (Counter)
  const counterEl = document.createElement('div');
  Object.assign(counterEl.style, {
    background: COLORS.headerBg,
    color: COLORS.headerText,
    padding: '12px',
    fontWeight: 'bold',
    borderBottom: `1px solid ${COLORS.border}`,
    cursor: 'grab',
    userSelect: 'none'
  });
  counterEl.textContent = `Blocked: 0`;
  container.appendChild(counterEl);

  // Drag Logic
  let isDragging = false;
  let dragOffsetX = 0;
  let dragOffsetY = 0;

  counterEl.addEventListener('mousedown', (e) => {
    isDragging = true;
    counterEl.style.cursor = 'grabbing';
    const rect = container.getBoundingClientRect();
    dragOffsetX = e.clientX - rect.left;
    dragOffsetY = e.clientY - rect.top;
  });

  document.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    uiLeft = `${e.clientX - dragOffsetX}px`;
    uiTop = `${e.clientY - dragOffsetY}px`;
    container.style.left = uiLeft;
    container.style.top = uiTop;
  });

  document.addEventListener('mouseup', () => {
    if (isDragging) {
      isDragging = false;
      counterEl.style.cursor = 'grab';
    }
  });

  // Scroll Toggle
  const scrollLabel = document.createElement('label');
  Object.assign(scrollLabel.style, {
    color: COLORS.labelText,
    padding: '10px 12px',
    borderBottom: `1px solid ${COLORS.border}`,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  });

  const scrollCheck = document.createElement('input');
  scrollCheck.type = 'checkbox';
  scrollCheck.checked = false;
  scrollCheck.addEventListener('change', (e) => {
    autoScrollEnabled = e.target.checked;
    if (isRunning && autoScrollEnabled) {
      requestAnimationFrame(smoothScroll);
    }
  });

  scrollLabel.appendChild(scrollCheck);
  scrollLabel.appendChild(document.createTextNode('Smooth Scroll'));
  container.appendChild(scrollLabel);

  // Toggle Button
  const toggleBtn = document.createElement('button');
  toggleBtn.textContent = 'Start';
  Object.assign(toggleBtn.style, {
    padding: '12px',
    background: COLORS.btnStart,
    color: COLORS.btnText,
    border: 'none',
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: '14px',
    transition: 'background 0.2s'
  });

  toggleBtn.addEventListener('click', () => {
    isRunning = !isRunning;
    toggleBtn.textContent = isRunning ? 'Stop' : 'Start';
    toggleBtn.style.background = isRunning ? COLORS.btnStop : COLORS.btnStart;
    if (isRunning) {
      scanTimeline();
      if (autoScrollEnabled) {
        requestAnimationFrame(smoothScroll);
      }
    }
  });
  container.appendChild(toggleBtn);

  // Persistent Injection
  function ensureUI() {
    if (!document.getElementById('grok-blocker-ui')) {
      container.style.top = uiTop;
      container.style.left = uiLeft;
      document.body.appendChild(container);
    }
  }
  setInterval(ensureUI, 1000);

  // Logic
  const delay = (ms) => new Promise(res => setTimeout(res, ms));

  function smoothScroll() {
    if (!isRunning || !autoScrollEnabled) return;
    window.scrollBy(0, 1.5);
    requestAnimationFrame(smoothScroll);
  }

  async function scanTimeline() {
    while (isRunning) {
      const tweets = document.querySelectorAll('article[data-testid="tweet"]:not([data-grok-checked="true"])');

      for (let tweet of tweets) {
        if (!isRunning) break;
        tweet.setAttribute('data-grok-checked', 'true');

        const textEl = tweet.querySelector('div[data-testid="tweetText"]');
        if (textEl && textEl.textContent.toLowerCase().includes('@grok')) {

          const caret = tweet.querySelector('[data-testid="caret"]');
          if (caret) {
            caret.click();
            await delay(300);

            const blockBtn = document.querySelector('[data-testid="block"]');
            if (blockBtn) {
              blockBtn.click();
              await delay(300);

              const confirmBtn = document.querySelector('[data-testid="confirmationSheetConfirm"]');
              if (confirmBtn) {
                confirmBtn.click();
                totalBlocked++;
                counterEl.textContent = `Blocked: ${totalBlocked}`;
                await delay(800);
              }
            } else {
              document.body.click();
              await delay(200);
            }
          }
        }
      }
      await delay(500);
    }
  }
})();