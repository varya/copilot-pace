(function () {
  const SELECTOR =
    '.d-flex.flex-items-center.flex-row.flex-1.flex-justify-end';

  function addSecondBar(original) {
    // Avoid double-injecting if the script runs more than once
    if (original.dataset.usagePlusApplied === 'true') return;
    original.dataset.usagePlusApplied = 'true';

    // Wrap in a column container so the two bars stack
    const wrapper = document.createElement('div');
    wrapper.className = 'd-flex flex-column flex-1';
    original.parentNode.replaceChild(wrapper, original);
    wrapper.appendChild(original);

    // Clone for the "month elapsed" bar
    const clone = original.cloneNode(true);
    clone.classList.add('mt-1');
    wrapper.appendChild(clone);

    // Rows shouldn't compete for flex space anymore
    original.classList.remove('flex-1');
    clone.classList.remove('flex-1');
    original.style.width = '100%';
    original.style.maxWidth = '100%';
    clone.style.width = '100%';
    clone.style.maxWidth = '100%';

    // --- Data logic ---
    const usageEl = original.querySelector('.color-fg-muted');
    if (!usageEl) return;
    const usage = parseFloat(usageEl.textContent);

    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    const monthProgress = ((now - start) / (end - start)) * 100;

    // Update clone's label + width, keep it neutral/grey
    const cloneLabel = clone.querySelector('.color-fg-muted');
    if (cloneLabel) {
      cloneLabel.textContent = `${monthProgress.toFixed(0)}% elapsed`;
    }

    const clonedBar = clone.querySelector('.Progress-item');
    if (clonedBar) {
      clonedBar.style.width = `${monthProgress}%`;
      clonedBar.classList.remove(
        'color-bg-accent-emphasis',
        'color-bg-success-emphasis',
        'color-bg-attention-emphasis',
        'color-bg-danger-emphasis'
      );
      clonedBar.classList.add('color-bg-neutral-emphasis');
    }

    // --- Apply status color to the ORIGINAL (usage) bar instead ---
    const originalBar = original.querySelector('.Progress-item');
    if (originalBar) {
      originalBar.classList.remove(
        'color-bg-accent-emphasis',
        'color-bg-success-emphasis',
        'color-bg-attention-emphasis',
        'color-bg-danger-emphasis',
        'color-bg-neutral-emphasis'
      );

      const tolerance = 2;
      if (usage < monthProgress - tolerance) {
        originalBar.classList.add('color-bg-success-emphasis');
      } else if (usage > monthProgress + tolerance) {
        originalBar.classList.add('color-bg-danger-emphasis');
      } else {
        originalBar.classList.add('color-bg-attention-emphasis');
      }
    }
  }

  function tryInject() {
    const original = document.querySelector(SELECTOR);
    if (original) {
      addSecondBar(original);
      return true;
    }
    return false;
  }

  // GitHub's billing page can render async, so retry via MutationObserver
  if (!tryInject()) {
    const observer = new MutationObserver(() => {
      if (tryInject()) {
        observer.disconnect();
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });

    // Safety timeout: stop observing after 15s so it doesn't run forever
    setTimeout(() => observer.disconnect(), 15000);
  }
})();
