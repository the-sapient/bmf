(() => {
  document.documentElement.classList.add('js-enabled');

  // Reading progress indicator
  const progressBar = document.getElementById('scrollProgress');
  const updateProgress = () => {
    if (!progressBar) return;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrolled = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
    progressBar.style.width = `${Math.min(100, Math.max(0, scrolled))}%`;
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  // Scroll reveal animations
  const revealNodes = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.04, rootMargin: '0px 0px -30px 0px' }
    );

    revealNodes.forEach((node) => {
      const rect = node.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.95) {
        node.classList.add('is-visible');
      } else {
        observer.observe(node);
      }
    });
  } else {
    revealNodes.forEach((node) => node.classList.add('is-visible'));
  }

  // Click-to-copy for discount code & account number
  document.querySelectorAll('.copy-chip').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy');
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        btn.classList.add('is-copied');
        setTimeout(() => btn.classList.remove('is-copied'), 1200);
      } catch {
        // Clipboard permission unavailable; ignore silently
      }
    });
  });

  // Discount code input (40% off -> pay 60%: 5,970 / $5.40)
  const discountInput = document.getElementById('discountCodeInput');
  const applyDiscountBtn = document.getElementById('applyDiscountBtn');
  const discountFeedback = document.getElementById('discountFeedback');
  const checkoutPriceDisplay = document.getElementById('checkoutPriceDisplay');
  const directPayLine = document.getElementById('directPayLine');
  const secondaryDirectPayLine = document.getElementById('secondaryDirectPayLine');
  const primaryBankBox = document.getElementById('primaryBankBox');
  const secondaryBankBox = document.getElementById('secondaryBankBox');

  const VALID_DISCOUNT_CODES = new Set(['BM40%D', 'BM40', 'BMF40']);

  const applyDiscount = () => {
    if (!discountInput || !discountFeedback) return;
    const rawCode = discountInput.value.trim().toUpperCase();

    discountFeedback.hidden = false;
    discountFeedback.classList.remove('discount-feedback--success', 'discount-feedback--error');

    if (VALID_DISCOUNT_CODES.has(rawCode)) {
      if (checkoutPriceDisplay) {
        checkoutPriceDisplay.innerHTML =
          '<span class="price-original">$9 {9,950 }</span><strong>$5.40 {5,970 }</strong>';
      }
      if (directPayLine) {
        directPayLine.innerHTML =
          '40% discount applied! Make direct payment of <strong>5,970</strong> (60%) - here';
      }
      if (secondaryDirectPayLine) {
        secondaryDirectPayLine.innerHTML =
          '….make direct payment of <strong>5,970</strong> (40% off) - here';
      }
      if (primaryBankBox) primaryBankBox.classList.add('bank-box--discounted');
      if (secondaryBankBox) secondaryBankBox.classList.add('bank-box--discounted');

      discountFeedback.textContent =
        '40% discount applied! You pay 60% (5,970 / $5.40). Complete your bank transfer below.';
      discountFeedback.classList.add('discount-feedback--success');
    } else {
      discountFeedback.textContent =
        'Invalid discount code. Enter BM40%D for 40% off (pay 5,970).';
      discountFeedback.classList.add('discount-feedback--error');
    }
  };

  if (applyDiscountBtn) {
    applyDiscountBtn.addEventListener('click', applyDiscount);
  }
  if (discountInput) {
    discountInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        applyDiscount();
      }
    });
  }

  // Image lightbox for screenshots & portraits
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxClose = document.getElementById('lightboxClose');

  const closeLightbox = () => {
    if (!lightbox || !lightboxImg) return;
    lightbox.hidden = true;
    lightboxImg.src = '';
    lightboxImg.alt = '';
    document.body.style.overflow = '';
  };

  document.querySelectorAll('.proof-frame img, .portrait-frame img').forEach((img) => {
    img.addEventListener('click', () => {
      if (!lightbox || !lightboxImg) return;
      lightboxImg.src = img.currentSrc || img.src;
      lightboxImg.alt = img.alt || '';
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox && !lightbox.hidden) {
      closeLightbox();
    }
  });
})();
