'use strict';

document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  initHeroPhotoFallback();
  initTypingEffect();
  initNavigation();
  initScrollReveal();
  initSkillFilters();
  initProjectModal();
  initCopyButtons();
  initResumeDownload();
  initContactForm();
  initBackToTop();
});

/**
 * Initializes and persists Dark / Light theme preference.
 */
function initThemeToggle() {
  const toggleBtn = document.getElementById('theme-toggle');
  const labelEl = document.getElementById('theme-toggle-label');
  const sunIcon = document.querySelector('.theme-icon-sun');
  const moonIcon = document.querySelector('.theme-icon-moon');
  const root = document.documentElement;

  const applyTheme = (theme) => {
    const isLight = theme === 'light';
    if (isLight) {
      root.setAttribute('data-theme', 'light');
    } else {
      root.removeAttribute('data-theme');
    }

    if (toggleBtn) {
      toggleBtn.setAttribute('aria-pressed', String(isLight));
      toggleBtn.setAttribute(
        'aria-label',
        isLight ? 'Switch to dark mode' : 'Switch to light mode'
      );
    }

    if (labelEl) {
      labelEl.textContent = isLight ? 'Dark' : 'Light';
    }

    if (sunIcon && moonIcon) {
      sunIcon.hidden = isLight;
      moonIcon.hidden = !isLight;
    }
  };

  let savedTheme = 'dark';
  try {
    const stored = window.localStorage.getItem('portfolio-theme');
    if (stored === 'light' || stored === 'dark') {
      savedTheme = stored;
    }
  } catch {
    savedTheme = 'dark';
  }

  applyTheme(savedTheme);

  if (!toggleBtn) return;

  toggleBtn.addEventListener('click', () => {
    const isCurrentlyLight = root.getAttribute('data-theme') === 'light';
    const nextTheme = isCurrentlyLight ? 'dark' : 'light';
    applyTheme(nextTheme);
    try {
      window.localStorage.setItem('portfolio-theme', nextTheme);
    } catch {
      // Ignore storage failures in restricted contexts
    }
  });
}

/**
 * Displays the vector portrait fallback cleanly if assets/jayachandra.jpg is not present.
 */
function initHeroPhotoFallback() {
  const photo = document.getElementById('hero-photo');
  const fallback = document.getElementById('portrait-fallback');
  if (!photo || !fallback) return;

  const showFallback = () => {
    photo.hidden = true;
    fallback.hidden = false;
  };

  photo.addEventListener('error', showFallback);

  if (photo.complete && photo.naturalWidth === 0) {
    showFallback();
  }
}

/**
 * Cycles through roles in the hero section with a smooth typing and deleting animation.
 */
function initTypingEffect() {
  const roleEl = document.getElementById('typing-role');
  const prefixEl = document.getElementById('typing-prefix');
  if (!roleEl || !prefixEl) return;

  const roles = [
    { prefix: "I'm a", title: 'Python Full Stack Developer' },
    { prefix: "I'm an", title: 'AI/ML Engineer' },
  ];

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) {
    prefixEl.textContent = roles[0].prefix;
    roleEl.textContent = roles[0].title;
    return;
  }

  let roleIndex = 0;
  let charIndex = roles[0].title.length;
  let isDeleting = false;

  const tick = () => {
    const current = roles[roleIndex];
    prefixEl.textContent = current.prefix;

    if (!isDeleting) {
      charIndex += 1;
      roleEl.textContent = current.title.slice(0, charIndex);

      if (charIndex >= current.title.length) {
        isDeleting = true;
        window.setTimeout(tick, 1800);
        return;
      }
      window.setTimeout(tick, 75);
    } else {
      charIndex -= 1;
      roleEl.textContent = current.title.slice(0, charIndex);

      if (charIndex <= 0) {
        isDeleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        window.setTimeout(tick, 320);
        return;
      }
      window.setTimeout(tick, 42);
    }
  };

  window.setTimeout(() => {
    isDeleting = true;
    tick();
  }, 1600);
}

/**
 * Handles mobile menu toggling, header scroll styling, and active navigation link highlighting.
 */
function initNavigation() {
  const header = document.getElementById('site-header');
  const menuToggle = document.getElementById('menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  const desktopLinks = Array.from(document.querySelectorAll('.nav-link'));
  const mobileLinks = Array.from(document.querySelectorAll('.mobile-nav-link'));
  const allNavLinks = [...desktopLinks, ...mobileLinks];

  const closeMobileMenu = () => {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    mobileNav.hidden = true;
  };

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isExpanded));
      mobileNav.hidden = isExpanded;
    });

    mobileLinks.forEach((link) => {
      link.addEventListener('click', closeMobileMenu);
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 820) {
        closeMobileMenu();
      }
    });
  }

  const navSectionIds = ['home', 'services', 'skills', 'education', 'experience', 'contact'];
  const sections = navSectionIds
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const setActiveNav = (activeId) => {
    allNavLinks.forEach((link) => {
      const matches = link.getAttribute('data-section') === activeId;
      link.classList.toggle('active', matches);
    });
  };

  const updateActiveSection = () => {
    if (header) {
      header.classList.toggle('scrolled', window.scrollY > 24);
    }

    const scrollPosition = window.scrollY + 140;
    let currentSection = 'home';

    for (const section of sections) {
      if (section.offsetTop <= scrollPosition) {
        currentSection = section.id;
      }
    }

    // Also keep Experience active while viewing Projects/Certificates before Contact
    const projectsEl = document.getElementById('projects');
    const contactEl = document.getElementById('contact');
    if (
      projectsEl &&
      contactEl &&
      scrollPosition >= projectsEl.offsetTop &&
      scrollPosition < contactEl.offsetTop
    ) {
      currentSection = 'experience';
    }

    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24) {
      currentSection = 'contact';
    }

    setActiveNav(currentSection);
  };

  window.addEventListener('scroll', updateActiveSection, { passive: true });
  updateActiveSection();
}

/**
 * Reveals sections and cards smoothly on scroll using IntersectionObserver.
 */
function initScrollReveal() {
  const revealItems = Array.from(document.querySelectorAll('.reveal-item'));
  if (!revealItems.length) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((item) => item.classList.add('is-visible'));
    return;
  }

  document.documentElement.classList.add('js-reveal');

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
  );

  revealItems.forEach((item) => observer.observe(item));
}

/**
 * Filters skill category cards interactively.
 */
function initSkillFilters() {
  const buttons = Array.from(document.querySelectorAll('.filter-btn'));
  const cards = Array.from(document.querySelectorAll('.skill-category-card'));
  if (!buttons.length || !cards.length) return;

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const selected = btn.getAttribute('data-filter');

      buttons.forEach((other) => {
        const isSelected = other === btn;
        other.classList.toggle('active', isSelected);
        other.setAttribute('aria-selected', String(isSelected));
      });

      cards.forEach((card) => {
        const category = card.getAttribute('data-category');
        const shouldShow = selected === 'all' || category === selected;
        card.hidden = !shouldShow;
        if (shouldShow) {
          card.classList.add('is-visible');
        }
      });
    });
  });
}

/**
 * Opens an accessible detail modal for each featured project.
 */
function initProjectModal() {
  const modal = document.getElementById('project-modal');
  const closeBtn = document.getElementById('modal-close');
  const kickerEl = document.getElementById('modal-kicker');
  const titleEl = document.getElementById('modal-title');
  const stackEl = document.getElementById('modal-stack');
  const summaryEl = document.getElementById('modal-summary');
  const highlightsEl = document.getElementById('modal-highlights');
  const triggerButtons = Array.from(document.querySelectorAll('.project-detail-btn'));

  if (!modal || !closeBtn || !titleEl || !highlightsEl) return;

  const projectData = {
    'code-review': {
      kicker: 'Full Stack AI Application',
      title: 'AI Code Review Assistant',
      stack: 'React.js · Node.js · Express.js · Google Gemini API · Markdown',
      summary:
        'A full stack AI web application engineered to accept code submissions in the browser and return structured, Markdown-formatted code quality diagnostics powered by the Google Gemini API.',
      highlights: [
        'Built a full stack AI application that analyzes submitted code and returns actionable feedback using the Google Gemini API.',
        'Developed an in-browser code submission interface with Markdown-rendered AI reviews highlighting code quality issues, bugs, and improvements.',
        'Implemented a scalable route–controller–service architecture to keep backend logic modular, maintainable, and easy to extend.',
      ],
    },
    spotify: {
      kicker: 'Unsupervised Machine Learning · 32,833 Tracks',
      title: 'Spotify Song Recommendation System',
      stack: 'Python · Pandas · NumPy · Scikit-learn · K-Means · Cosine Similarity',
      summary:
        'A content-based music recommendation engine delivered as the major project during the Corizo Edutech AI internship, matching tracks by quantitative audio profiles.',
      highlights: [
        'Developed a machine learning recommendation system that suggests similar songs from audio features such as danceability, energy, and tempo.',
        'Processed and analyzed 32,833 Spotify tracks to identify patterns and group songs with similar musical characteristics.',
        'Implemented K-Means clustering and cosine similarity to generate relevant song recommendations.',
      ],
    },
    cardio: {
      kicker: 'Supervised Classification · 70,000 Records',
      title: 'Cardiovascular Disease Prediction',
      stack: 'Python · Scikit-learn · Pandas · NumPy · Random Forest',
      summary:
        'A clinical risk classification workflow built on 70,000 patient records, systematically benchmarking five supervised algorithms to select and interpret the top-performing model.',
      highlights: [
        'Developed a machine learning model to predict cardiovascular disease risk from patient health and lifestyle data.',
        'Cleaned and prepared a dataset of 70,000 patient records, handling data quality issues and engineering features for model training.',
        'Trained and compared Logistic Regression, KNN, Decision Tree, Random Forest, and SVM models.',
        'Achieved 73.35% test accuracy with the final Random Forest model and analyzed key health factors influencing predictions.',
      ],
    },
  };

  let lastFocusedElement = null;

  const closeModal = () => {
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
    }
  };

  triggerButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-project');
      const details = projectData[key];
      if (!details) return;

      lastFocusedElement = btn;
      kickerEl.textContent = details.kicker;
      titleEl.textContent = details.title;
      stackEl.textContent = details.stack;
      summaryEl.textContent = details.summary;
      highlightsEl.innerHTML = '';

      details.highlights.forEach((point) => {
        const li = document.createElement('li');
        li.textContent = point;
        highlightsEl.appendChild(li);
      });

      modal.hidden = false;
      document.body.style.overflow = 'hidden';
      closeBtn.focus();
    });
  });

  closeBtn.addEventListener('click', closeModal);

  modal.addEventListener('click', (event) => {
    if (event.target === modal) {
      closeModal();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !modal.hidden) {
      closeModal();
    }
  });
}

/**
 * Adds click-to-copy functionality for direct contact details.
 */
function initCopyButtons() {
  const buttons = Array.from(document.querySelectorAll('.copy-btn'));
  buttons.forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy');
      if (!value) return;

      try {
        await navigator.clipboard.writeText(value);
        const original = btn.textContent;
        btn.textContent = 'Copied';
        window.setTimeout(() => {
          btn.textContent = original;
        }, 1600);
      } catch {
        btn.textContent = 'Copy manually';
        window.setTimeout(() => {
          btn.textContent = 'Copy';
        }, 1600);
      }
    });
  });
}

/**
 * Downloads assets/resume.pdf reliably via Blob over HTTP(S) and native download on file://,
 * and wires the Resume Preview modal.
 */
function initResumeDownload() {
  const links = Array.from(document.querySelectorAll('.resume-download-link'));
  const resumeCandidates = [
    './assets/resume.pdf',
  ];

  links.forEach((link) => {
    link.addEventListener('click', async (event) => {
      const label = link.querySelector('.resume-btn-label');
      const original = label ? label.textContent : 'Download Resume';

      if (window.location.protocol === 'file:') {
        if (label) {
          label.textContent = 'Downloading PDF...';
          window.setTimeout(() => {
            label.textContent = original;
          }, 1800);
        }
        return;
      }

      event.preventDefault();
      if (label) {
        label.textContent = 'Preparing PDF...';
      }

      try {
        let response = null;
        for (const candidate of resumeCandidates) {
          const res = await fetch(candidate);
          if (res.ok) {
            response = res;
            break;
          }
        }

        if (!response) {
          throw new Error('Resume PDF could not be fetched.');
        }

        const buffer = await response.arrayBuffer();
        const blob = new Blob([buffer], { type: 'application/pdf' });
        const blobUrl = URL.createObjectURL(blob);

        const tempLink = document.createElement('a');
        tempLink.href = blobUrl;
        tempLink.download = 'Jayachandra_Vaddi_Resume.pdf';
        tempLink.style.display = 'none';
        document.body.appendChild(tempLink);
        tempLink.click();
        tempLink.remove();

        window.setTimeout(() => URL.revokeObjectURL(blobUrl), 4000);
        if (label) {
          label.textContent = 'Resume Downloaded';
        }
      } catch {
        const fallbackLink = document.createElement('a');
        fallbackLink.href = './assets/resume.pdf';
        fallbackLink.download = 'Jayachandra_Vaddi_Resume.pdf';
        fallbackLink.click();
        if (label) {
          label.textContent = original;
        }
      }

      if (label) {
        window.setTimeout(() => {
          label.textContent = original;
        }, 2200);
      }
    });
  });
}

/**
 * Validates the contact form and provides honest mailto/copy dispatch (no fake backend send).
 */
function initContactForm() {
  const form = document.getElementById('contact-form');
  const statusBox = document.getElementById('form-status');
  if (!form || !statusBox) return;

  const fields = {
    name: {
      input: document.getElementById('contact-name'),
      error: document.getElementById('error-name'),
      validate: (val) => {
        if (!val.trim()) return 'Please enter your name.';
        if (val.trim().length < 2) return 'Name must be at least 2 characters.';
        return '';
      },
    },
    email: {
      input: document.getElementById('contact-email'),
      error: document.getElementById('error-email'),
      validate: (val) => {
        const trimmed = val.trim();
        if (!trimmed) return 'Please enter your email address.';
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(trimmed)) return 'Please enter a valid email address.';
        return '';
      },
    },
    subject: {
      input: document.getElementById('contact-subject'),
      error: document.getElementById('error-subject'),
      validate: (val) => {
        if (!val.trim()) return 'Please enter a subject.';
        if (val.trim().length < 3) return 'Subject must be at least 3 characters.';
        return '';
      },
    },
    message: {
      input: document.getElementById('contact-message'),
      error: document.getElementById('error-message'),
      validate: (val) => {
        if (!val.trim()) return 'Please write a message.';
        if (val.trim().length < 10) return 'Message must be at least 10 characters.';
        return '';
      },
    },
  };

  const validateField = (key) => {
    const field = fields[key];
    if (!field || !field.input || !field.error) return true;
    const message = field.validate(field.input.value);
    field.error.textContent = message;
    field.input.setAttribute('aria-invalid', message ? 'true' : 'false');
    return !message;
  };

  Object.keys(fields).forEach((key) => {
    const field = fields[key];
    if (!field.input) return;
    field.input.addEventListener('blur', () => validateField(key));
    field.input.addEventListener('input', () => {
      if (field.input.getAttribute('aria-invalid') === 'true') {
        validateField(key);
      }
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const validResults = Object.keys(fields).map((key) => validateField(key));
    const allValid = validResults.every(Boolean);

    if (!allValid) {
      statusBox.hidden = true;
      const firstInvalid = Object.values(fields).find(
        (f) => f.input && f.input.getAttribute('aria-invalid') === 'true'
      );
      if (firstInvalid && firstInvalid.input) {
        firstInvalid.input.focus();
      }
      return;
    }

    const name = fields.name.input.value.trim();
    const email = fields.email.input.value.trim();
    const subject = fields.subject.input.value.trim();
    const message = fields.message.input.value.trim();

    const formattedBody = `Name: ${name}\nReply-To: ${email}\n\n${message}`;
    const mailtoHref =
      `mailto:jayachandravaddi09@gmail.com` +
      `?subject=${encodeURIComponent(subject)}` +
      `&body=${encodeURIComponent(formattedBody)}`;

    statusBox.innerHTML = '';

    const notice = document.createElement('p');
    notice.textContent =
      'Your details are validated. Because this static portfolio has no backend mail server configured, send your message directly using your email app or copy it below.';

    const actions = document.createElement('div');
    actions.className = 'form-status-actions';

    const mailLink = document.createElement('a');
    mailLink.href = mailtoHref;
    mailLink.className = 'status-action-btn';
    mailLink.textContent = 'Open in Email App';

    const copyMsgBtn = document.createElement('button');
    copyMsgBtn.type = 'button';
    copyMsgBtn.className = 'status-action-btn status-action-secondary';
    copyMsgBtn.textContent = 'Copy Message';
    copyMsgBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(`Subject: ${subject}\n${formattedBody}`);
        copyMsgBtn.textContent = 'Copied to Clipboard';
      } catch {
        copyMsgBtn.textContent = 'Copy Failed';
      }
    });

    actions.appendChild(mailLink);
    actions.appendChild(copyMsgBtn);
    statusBox.appendChild(notice);
    statusBox.appendChild(actions);
    statusBox.hidden = false;
  });
}

/**
 * Scrolls smoothly back to the top of the page.
 */
function initBackToTop() {
  const btn = document.getElementById('back-to-top');
  if (!btn) return;

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}
