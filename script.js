/* ===== Sell4You - Main JavaScript ===== */

document.addEventListener('DOMContentLoaded', () => {

  /* --- Loader --- */
  const loader = document.querySelector('.loader-wrap');
  if (loader) {
    window.addEventListener('load', () => {
      setTimeout(() => {
        loader.classList.add('hidden');
        setTimeout(() => loader.remove(), 600);
      }, 1800);
    });
  }

  /* --- Sticky Header --- */
  const header = document.querySelector('.header');
  const onScroll = () => {
    if (window.scrollY > 60) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* --- Mobile Menu --- */
  const hamburger = document.querySelector('.hamburger');
  const mobileMenu = document.querySelector('.mobile-menu');

  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      mobileMenu.classList.toggle('open');
      document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : '';
    });

    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        mobileMenu.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  /* --- Active Nav Link on Scroll --- */
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a, .mobile-menu a');

  const highlightNav = () => {
    const scrollY = window.scrollY + 200;
    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');
      if (scrollY >= top && scrollY < top + height) {
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === '#' + id) {
            link.classList.add('active');
          }
        });
      }
    });
  };
  window.addEventListener('scroll', highlightNav, { passive: true });

  /* --- Earnings Simulator (Organic Lerp Animation) --- */
  const slider = document.getElementById('salesSlider');
  const sliderValueDisplay = document.getElementById('sliderValue');
  const simResult = document.getElementById('simResult');

  let targetRevenue = 0;
  let displayedRevenue = 0;
  let isAnimating = false;

  function updateRevenue() {
    const diff = targetRevenue - displayedRevenue;
    if (Math.abs(diff) < 0.5) {
      displayedRevenue = targetRevenue;
      simResult.textContent = Math.round(displayedRevenue).toLocaleString('fr-FR') + ' DHS';
      isAnimating = false;
      return;
    }
    // Easing factor (e.g. 0.15 for smooth organic glide)
    displayedRevenue += diff * 0.15;
    simResult.textContent = Math.round(displayedRevenue).toLocaleString('fr-FR') + ' DHS';
    requestAnimationFrame(updateRevenue);
  }

  if (slider && sliderValueDisplay && simResult) {
    const updateValues = () => {
      const sales = parseInt(slider.value);
      sliderValueDisplay.textContent = sales;
      targetRevenue = sales * 200 * 21;
      if (!isAnimating) {
        isAnimating = true;
        requestAnimationFrame(updateRevenue);
      }
    };

    slider.addEventListener('input', updateValues);

    // Initialize values
    const initialSales = parseInt(slider.value);
    sliderValueDisplay.textContent = initialSales;
    targetRevenue = initialSales * 200 * 21;
    displayedRevenue = targetRevenue;
    simResult.textContent = Math.round(displayedRevenue).toLocaleString('fr-FR') + ' DHS';
  }

  /* --- Intersection Observer Reveal Animations --- */
  const revealElements = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // Apply cascade delay if elements are adjacent card components in a grid
        const parent = entry.target.parentElement;
        if (parent && (
          parent.classList.contains('stats-grid') ||
          parent.classList.contains('services-grid') ||
          parent.classList.contains('advantages-grid') ||
          parent.classList.contains('testimonials-grid')
        )) {
          const index = Array.from(parent.children).indexOf(entry.target);
          entry.target.style.transitionDelay = `${index * 0.1}s`;
        }
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  revealElements.forEach(el => revealObserver.observe(el));

  /* --- Stat Counter Animation --- */
  const statNumbers = document.querySelectorAll('.stat-number');
  const statObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = el.getAttribute('data-count');
        const suffix = el.getAttribute('data-suffix') || '';
        const isPercent = suffix === '%';
        const endVal = parseInt(target);
        let startTime = null;
        const duration = 1500;

        function animateStat(ts) {
          if (!startTime) startTime = ts;
          const progress = Math.min((ts - startTime) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          const current = Math.round(eased * endVal);
          el.textContent = (isPercent ? '' : '+') + current.toLocaleString('fr-FR') + suffix;
          if (progress < 1) requestAnimationFrame(animateStat);
        }
        requestAnimationFrame(animateStat);
        statObserver.unobserve(el);
      }
    });
  }, { threshold: 0.3 });

  statNumbers.forEach(el => statObserver.observe(el));

  /* --- Contact Form Handling --- */
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      // Reset validation states
      contactForm.querySelectorAll('.form-group').forEach(group => {
        group.classList.remove('has-error');
      });

      if (!contactForm.checkValidity()) {
        // Highlight invalid fields
        contactForm.querySelectorAll(':invalid').forEach(input => {
          const group = input.closest('.form-group');
          if (group) group.classList.add('has-error');
        });

        // Focus first invalid element
        const firstInvalid = contactForm.querySelector(':invalid');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const btn = contactForm.querySelector('button[type="submit"]');
      const originalText = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Envoi en cours...';

      // Simulate network request
      setTimeout(() => {
        btn.innerHTML = '<i class="fas fa-check"></i> Message envoyé !';
        btn.style.background = 'linear-gradient(135deg, #00c9a7, #00e6c3)';
        contactForm.reset();
        showToast('Votre message a été envoyé avec succès !', 'success');

        setTimeout(() => {
          btn.innerHTML = originalText;
          btn.style.background = '';
          btn.disabled = false;
        }, 3000);
      }, 1000);
    });

    // Live clear errors on input
    contactForm.querySelectorAll('input, textarea, select').forEach(input => {
      input.addEventListener('input', () => {
        if (input.checkValidity()) {
          const group = input.closest('.form-group');
          if (group) group.classList.remove('has-error');
        }
      });
    });
  }

  /* --- Dark Mode Theme Switcher --- */
  const themeToggle = document.getElementById('themeToggle');
  const metaColorScheme = document.querySelector('meta[name="color-scheme"]');

  function updateToggleIcon(theme) {
    if (!themeToggle) return;
    const icon = themeToggle.querySelector('i');
    if (icon) {
      if (theme === 'dark') {
        icon.className = 'fas fa-sun';
      } else {
        icon.className = 'fas fa-moon';
      }
    }
  }

  // Set initial icon
  const currentTheme = document.documentElement.getAttribute('data-theme') || 
                       (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  updateToggleIcon(currentTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      let theme = document.documentElement.getAttribute('data-theme');
      if (!theme) {
        theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      }
      
      const newTheme = theme === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', newTheme);
      localStorage.setItem('theme', newTheme);
      if (metaColorScheme) metaColorScheme.content = newTheme;
      updateToggleIcon(newTheme);
      showToast(`Mode ${newTheme === 'dark' ? 'sombre' : 'clair'} activé !`, 'info');
    });
  }

  /* --- Floating Back-to-Top Button --- */
  const backToTopBtn = document.getElementById('backToTop');
  if (backToTopBtn) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 300) {
        backToTopBtn.classList.add('visible');
      } else {
        backToTopBtn.classList.remove('visible');
      }
    }, { passive: true });

    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* --- Interactive FAQ Accordion --- */
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const trigger = item.querySelector('.faq-trigger');
    if (trigger) {
      trigger.addEventListener('click', () => {
        const isActive = item.classList.contains('active');
        
        // Close other items
        faqItems.forEach(otherItem => {
          otherItem.classList.remove('active');
        });

        if (!isActive) {
          item.classList.add('active');
        }
      });
    }
  });

  /* --- Toast Notification System --- */
  const toastContainer = document.getElementById('toastContainer');
  function showToast(message, type = 'info') {
    if (!toastContainer) return;
    
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let iconClass = 'fa-info-circle';
    if (type === 'success') iconClass = 'fa-check-circle';
    if (type === 'error') iconClass = 'fa-exclamation-circle';
    
    toast.innerHTML = `
      <i class="fas ${iconClass}"></i>
      <span>${message}</span>
    `;
    
    toastContainer.appendChild(toast);
    
    // Force reflow and add class to trigger CSS transition
    setTimeout(() => {
      toast.classList.add('show');
    }, 10);
    
    // Remove toast after animation out
    setTimeout(() => {
      toast.classList.remove('show');
      toast.addEventListener('transitionend', () => {
        toast.remove();
      });
    }, 4000);
  }

  /* --- Smooth Scroll for all anchor links --- */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (href === '#' || !href) return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        const offset = 80;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

});
