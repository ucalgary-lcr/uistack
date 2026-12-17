/*------------------------------------*\
****************************************
  LCR Interactive UI Functions
  Vanilla JS — portable across WordPress
  and static/non-WP LCR properties.
  Hardened for Accessibility (WCAG 2.2 AA),
  Security (no innerHTML sinks), and
  Performance (passive listeners, deferred load).
****************************************
\*------------------------------------*/

document.addEventListener('DOMContentLoaded', function () {
  'use strict';

  /*------------------------------------*\
    #TOGGLE-BUTTONS (Toolbox, Alert, Main Menu, Dropdowns, Share)
  \*------------------------------------*/

  // Toolbox toggle (Accessibility: manages aria-expanded, inert, and roving tabindex per WCAG 2.4.3 / 4.1.2)
  const buttonToolbox = document.querySelector('.js-toolbox__button');
  const contentToolbox = document.querySelector('.js-toolbox__content');

  function setToolboxLinksFocusable(isOpen) {
    if (!contentToolbox) {
      return;
    }
    contentToolbox.inert = !isOpen;
    contentToolbox.querySelectorAll('a, button').forEach(function (el) {
      const inSubmenu = el.closest('.c-header__toolbox-topsites-list-two');
      if (!isOpen) {
        el.setAttribute('tabindex', '-1');
      } else if (inSubmenu) {
        const parentSubmenu = inSubmenu.closest('.has-submenu');
        const subOpen = parentSubmenu && parentSubmenu.classList.contains('has-submenu--active');
        el.setAttribute('tabindex', subOpen ? '0' : '-1');
      } else {
        el.setAttribute('tabindex', '0');
      }
    });
  }

  if (buttonToolbox && contentToolbox) {
    setToolboxLinksFocusable(contentToolbox.classList.contains('js-toolbox__content--open'));
    buttonToolbox.addEventListener('click', function () {
      const isOpen = contentToolbox.classList.toggle('js-toolbox__content--open');
      buttonToolbox.classList.toggle('js-toolbox__button--open', isOpen);
      buttonToolbox.setAttribute('aria-expanded', String(isOpen));
      setToolboxLinksFocusable(isOpen);
    });
  }

  // Alert toggles (delegated so dynamic replacements stay interactive)
  function setAlertLinksFocusable(isOpen) {
    document.querySelectorAll('.js-alert__content').forEach(function (content) {
      content.inert = !isOpen;
      content.querySelectorAll('a, button').forEach(function (el) {
        el.setAttribute('tabindex', isOpen ? '0' : '-1');
      });
    });
  }

  setAlertLinksFocusable(false);

  document.addEventListener('click', function (event) {
    const btn = event.target.closest('.js-alert__button');
    if (btn) {
      event.stopPropagation();
      const isOpen = btn.classList.toggle('js-alert__button--open');
      btn.setAttribute('aria-expanded', String(isOpen));
      document.querySelectorAll('.js-alert__content').forEach(function (content) {
        content.classList.toggle('js-alert__content--open', isOpen);
      });
      setAlertLinksFocusable(isOpen);
      return;
    }

    if (!event.target.closest('.js-alert__content')) {
      document.querySelectorAll('.js-alert__content').forEach(function (el) {
        el.classList.remove('js-alert__content--open');
      });
      document.querySelectorAll('.js-alert__button').forEach(function (alertBtn) {
        alertBtn.classList.remove('js-alert__button--open');
        alertBtn.setAttribute('aria-expanded', 'false');
      });
      setAlertLinksFocusable(false);
    }
  });

  // Main mobile navigation toggle
  const buttonMainMenu = document.querySelector('.js-main-menu__button');
  const contentMainMenu = document.querySelector('.js-main-menu__content');
  if (buttonMainMenu && contentMainMenu) {
    buttonMainMenu.addEventListener('click', function () {
      const isOpen = contentMainMenu.classList.toggle('js-main-menu__content--open');
      buttonMainMenu.classList.toggle('js-main-menu__button--open', isOpen);
      buttonMainMenu.setAttribute('aria-expanded', String(isOpen));
    });
  }

  // Dropdown toggles
  const dropdownButtons = document.querySelectorAll('.js-dropdown__button');
  const dropdownContents = document.querySelectorAll('.js-dropdown__content');
  dropdownButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const isOpen = btn.classList.toggle('js-dropdown__button--open');
      btn.setAttribute('aria-expanded', String(isOpen));
      dropdownContents.forEach(function (cd) {
        cd.classList.toggle('js-dropdown__content--open', isOpen);
      });
    });
  });

  // Share toggles
  const shareButtons = document.querySelectorAll('.js-share__button');
  const shareContents = document.querySelectorAll('.js-share__content');
  shareButtons.forEach(function (btn) {
    btn.addEventListener('click', function (event) {
      event.stopPropagation();
      const isOpen = btn.classList.toggle('js-share__button--open');
      btn.setAttribute('aria-expanded', String(isOpen));
      shareContents.forEach(function (cs) {
        cs.classList.toggle('js-share__content--open', isOpen);
      });
    });
  });

  // Close transient panels on outside click
  document.addEventListener('click', function (event) {
    if (!event.target.closest('.js-share__button') && !event.target.closest('.js-share__content')) {
      shareContents.forEach(function (el) {
        el.classList.remove('js-share__content--open');
      });
      shareButtons.forEach(function (btn) {
        btn.classList.remove('js-share__button--open');
        btn.setAttribute('aria-expanded', 'false');
      });
    }
  });

  /*------------------------------------*\
    #STICKY-ROW-NAV-JS (Performance: passive scroll listener, scrollY)
  \*------------------------------------*/
  const headerRowNav = document.querySelector('.c-header__row-nav');
  if (headerRowNav) {
    const stickyOffset = headerRowNav.offsetTop;
    window.addEventListener(
      'scroll',
      function () {
        if (window.scrollY > stickyOffset) {
          headerRowNav.classList.add('js-sticky');
        } else {
          headerRowNav.classList.remove('js-sticky');
        }
      },
      { passive: true }
    );
  }

  /*------------------------------------*\
    #MULTI-LEVEL-NAV-DROPDOWNS-JS
  \*------------------------------------*/
  const desktopMQ = window.matchMedia('(min-width: 992px)');
  const primaryMenu = document.getElementById('primary-menu');
  const menus = document.querySelectorAll('.has-menu');
  const submenuItems = document.querySelectorAll('.has-submenu');

  function getDirectTrigger(item) {
    return item.querySelector(':scope > a[aria-haspopup], :scope > button[aria-haspopup], :scope > a, :scope > button, :scope > span');
  }

  function setSubmenuState(item, active) {
    item.classList.toggle('has-submenu--active', active);
    const trigger = getDirectTrigger(item);
    if (trigger && trigger.hasAttribute('aria-expanded')) {
      trigger.setAttribute('aria-expanded', String(active));
    }
    if (contentToolbox && contentToolbox.contains(item)) {
      const subList = item.querySelector(':scope > .c-header__toolbox-topsites-list-two');
      if (subList) {
        subList.inert = !active;
        subList.querySelectorAll('a, button').forEach(function (el) {
          el.setAttribute('tabindex', active ? '0' : '-1');
        });
      }
    }
  }

  function closeAllSubmenus(scope) {
    const root = scope || document;
    root.querySelectorAll('.has-submenu--active').forEach(function (activeItem) {
      setSubmenuState(activeItem, false);
    });
  }

  function resetMainNavState() {
    if (!primaryMenu) {
      return;
    }
    primaryMenu.querySelectorAll('.has-submenu--active').forEach(function (li) {
      setSubmenuState(li, false);
    });
    primaryMenu.querySelectorAll('li.has-submenu > a[aria-expanded]').forEach(function (a) {
      a.setAttribute('aria-expanded', 'false');
      delete a.dataset.lcrTouchOpen;
    });
    if (contentMainMenu && contentMainMenu.classList.contains('js-main-menu__content--open')) {
      contentMainMenu.classList.remove('js-main-menu__content--open');
      if (buttonMainMenu) {
        buttonMainMenu.classList.remove('js-main-menu__button--open');
        buttonMainMenu.setAttribute('aria-expanded', 'false');
      }
    }
  }

  if (typeof desktopMQ.addEventListener === 'function') {
    desktopMQ.addEventListener('change', resetMainNavState);
  } else if (typeof desktopMQ.addListener === 'function') {
    desktopMQ.addListener(resetMainNavState);
  }

  submenuItems.forEach(function (item) {
    const trigger = getDirectTrigger(item);
    const childList = item.querySelector(':scope > ul');
    if (!trigger || !childList) {
      return;
    }

    const isPrimaryNavItem = Boolean(primaryMenu && primaryMenu.contains(item));

    if (isPrimaryNavItem) {
      // Desktop (>= 992px): sync aria-expanded on hover/focus (uistack opens via :hover / :focus-within).
      item.addEventListener('mouseenter', function () {
        if (!desktopMQ.matches) {
          return;
        }
        trigger.setAttribute('aria-expanded', 'true');
      });

      item.addEventListener('mouseleave', function () {
        if (!desktopMQ.matches) {
          return;
        }
        if (trigger.dataset.lcrTouchOpen === '1' && document.activeElement === trigger) {
          delete trigger.dataset.lcrTouchOpen;
          trigger.blur();
        }
        if (!item.contains(document.activeElement)) {
          trigger.setAttribute('aria-expanded', 'false');
        }
      });

      item.addEventListener('focusin', function () {
        if (!desktopMQ.matches) {
          return;
        }
        trigger.setAttribute('aria-expanded', 'true');
      });

      item.addEventListener('focusout', function (event) {
        if (!desktopMQ.matches) {
          return;
        }
        if (!item.contains(event.relatedTarget)) {
          delete trigger.dataset.lcrTouchOpen;
          if (!item.matches(':hover')) {
            trigger.setAttribute('aria-expanded', 'false');
          }
        }
      });

      trigger.addEventListener('click', function (event) {
        const href = trigger.getAttribute('href');
        if (desktopMQ.matches) {
          // On desktop, never apply .has-submenu--active to primary nav (prevents hover/click state leaks).
          // For '#' placeholder triggers (e.g. touch-desktop), toggle focus so CSS :focus-within opens/closes.
          if (!href || href === '#') {
            event.preventDefault();
            if (trigger.dataset.lcrTouchOpen === '1') {
              delete trigger.dataset.lcrTouchOpen;
              trigger.blur();
              trigger.setAttribute('aria-expanded', 'false');
            } else {
              trigger.dataset.lcrTouchOpen = '1';
              trigger.focus();
              trigger.setAttribute('aria-expanded', 'true');
            }
          }
          return;
        }

        // Mobile (< 992px): prevent navigation and drill down one level without collapsing parent levels.
        event.preventDefault();
        event.stopPropagation();
        const isActive = item.classList.contains('has-submenu--active');
        const parentList = item.parentElement;
        if (parentList && !isActive) {
          parentList.querySelectorAll(':scope > .has-submenu--active').forEach(function (sibling) {
            if (sibling !== item) {
              closeAllSubmenus(sibling);
              setSubmenuState(sibling, false);
            }
          });
        }
        if (isActive) {
          closeAllSubmenus(item);
        }
        setSubmenuState(item, !isActive);
      });
    } else {
      // Non-primary menus (e.g., UCalgary Toolbox "Faculty Websites" or legacy menus) use click-toggled .has-submenu--active.
      trigger.addEventListener('click', function (event) {
        const href = trigger.getAttribute('href');
        if (!href || href === '#' || href.indexOf('javascript:') === 0 || trigger.tagName === 'BUTTON' || trigger.tagName === 'SPAN' || !desktopMQ.matches) {
          event.preventDefault();
        }
        event.stopPropagation();
        const isActive = item.classList.contains('has-submenu--active');
        const parentList = item.parentElement;
        if (parentList && !isActive) {
          parentList.querySelectorAll(':scope > .has-submenu--active').forEach(function (sibling) {
            if (sibling !== item) {
              setSubmenuState(sibling, false);
            }
          });
        }
        setSubmenuState(item, !isActive);
      });

      if (trigger.tagName !== 'BUTTON') {
        trigger.addEventListener('keydown', function (event) {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            trigger.click();
          }
        });
      }
    }
  });

  // Mobile submenu "Back" controls (attached once per element; supports click, Enter, and Space).
  function handleSubmenuBack(event, backBtn) {
    event.preventDefault();
    event.stopPropagation();
    const parentSubmenu = backBtn.closest('.has-submenu');
    if (parentSubmenu) {
      closeAllSubmenus(parentSubmenu);
      setSubmenuState(parentSubmenu, false);
      const parentTrigger = getDirectTrigger(parentSubmenu);
      if (parentTrigger) {
        parentTrigger.focus();
      }
    }
  }

  document.querySelectorAll('.js-submenu-back').forEach(function (backBtn) {
    backBtn.addEventListener('click', function (event) {
      handleSubmenuBack(event, backBtn);
    });
    backBtn.addEventListener('keydown', function (event) {
      if (event.key === ' ' || event.key === 'Enter') {
        handleSubmenuBack(event, backBtn);
      }
    });
  });

  document.addEventListener('click', function (event) {
    menus.forEach(function (m) {
      if (!m.contains(event.target)) {
        closeAllSubmenus(m);
        if (m === primaryMenu && desktopMQ.matches) {
          primaryMenu.querySelectorAll('li.has-submenu > a[aria-expanded="true"]').forEach(function (a) {
            delete a.dataset.lcrTouchOpen;
            a.setAttribute('aria-expanded', 'false');
          });
        }
      }
    });
  });

  // Escape key closes open menus, toolboxes, and modals (WCAG 2.1.1 / 1.4.13)
  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') {
      return;
    }

    // Primary nav Escape handling (desktop :focus-within exit vs. mobile step-back).
    if (primaryMenu) {
      if (desktopMQ.matches) {
        if (primaryMenu.contains(document.activeElement)) {
          primaryMenu.setAttribute('tabindex', '-1');
          primaryMenu.focus({ preventScroll: true });
          primaryMenu.querySelectorAll('li.has-submenu > a[aria-expanded]').forEach(function (a) {
            delete a.dataset.lcrTouchOpen;
            a.setAttribute('aria-expanded', 'false');
          });
        }
      } else {
        const activePrimarySubmenus = primaryMenu.querySelectorAll('.has-submenu--active');
        if (activePrimarySubmenus.length > 0) {
          const deepest = activePrimarySubmenus[activePrimarySubmenus.length - 1];
          setSubmenuState(deepest, false);
          const deepestTrigger = getDirectTrigger(deepest);
          if (deepestTrigger) {
            deepestTrigger.focus();
          }
          return;
        }
        if (contentMainMenu && contentMainMenu.classList.contains('js-main-menu__content--open')) {
          contentMainMenu.classList.remove('js-main-menu__content--open');
          if (buttonMainMenu) {
            buttonMainMenu.classList.remove('js-main-menu__button--open');
            buttonMainMenu.setAttribute('aria-expanded', 'false');
            buttonMainMenu.focus();
          }
        }
      }
    }

    // Close non-primary submenus (e.g., Toolbox "Faculty Websites").
    menus.forEach(function (m) {
      if (m !== primaryMenu) {
        closeAllSubmenus(m);
      }
    });

    if (contentToolbox && contentToolbox.classList.contains('js-toolbox__content--open')) {
      contentToolbox.classList.remove('js-toolbox__content--open');
      setToolboxLinksFocusable(false);
      if (buttonToolbox) {
        buttonToolbox.classList.remove('js-toolbox__button--open');
        buttonToolbox.setAttribute('aria-expanded', 'false');
        buttonToolbox.focus();
      }
    }
    document.querySelectorAll('.c-modal, .c-modal__image--container, .c-img-gallery__image--container').forEach(function (modal) {
      if (modal.style.display === 'block') {
        modal.style.display = 'none';
      }
    });
  });

  /*------------------------------------*\
    #ACCORDIONS-JS
  \*------------------------------------*/
  const accordionButtons = document.querySelectorAll('.c-accordion__button');
  const accordionSections = document.querySelectorAll('.c-accordion__panel');

  accordionSections.forEach(function (section) {
    section.setAttribute('aria-hidden', 'true');
    section.classList.remove('js-accordion__panel--open');
  });

  accordionButtons.forEach(function (button) {
    button.setAttribute('aria-expanded', 'false');
    const titleEl = button.closest('.c-accordion__title') || button.parentElement;
    const siblingPanel = titleEl ? titleEl.nextElementSibling : null;
    const controlsId = button.getAttribute('aria-controls');
    let associatedSection = null;
    if (siblingPanel && siblingPanel.classList.contains('c-accordion__panel')) {
      associatedSection = siblingPanel;
    } else if (controlsId) {
      associatedSection = document.getElementById(controlsId);
    }
    if (!associatedSection && button.id) {
      const number = button.id.split('-').pop();
      associatedSection = document.getElementById('c-accordion__panel-' + number);
    }

    if (!associatedSection) {
      return;
    }

    button.addEventListener('click', function () {
      const isOpen = button.classList.toggle('js-accordion__button--open');
      associatedSection.classList.toggle('js-accordion__panel--open', isOpen);
      button.setAttribute('aria-expanded', String(isOpen));
      associatedSection.setAttribute('aria-hidden', String(!isOpen));
    });
  });

  /*------------------------------------*\
    #MODAL-JS (Uses addEventListener; does not clobber window.onclick)
  \*------------------------------------*/
  document.querySelectorAll('.c-modal__btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const modalId = btn.getAttribute('data-modal');
      const modalEl = modalId ? document.getElementById(modalId) : null;
      if (modalEl) {
        modalEl.style.display = 'block';
      }
    });
  });

  document.querySelectorAll('.c-modal__close').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const modal = btn.closest('.c-modal');
      if (modal) {
        modal.style.display = 'none';
      }
    });
  });

  /*------------------------------------*\
    #IMAGE-MODAL-JS
  \*------------------------------------*/
  document.querySelectorAll('.c-modal__image--btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const modalId = btn.getAttribute('data-modal');
      const modalEl = modalId ? document.getElementById(modalId) : null;
      if (!modalEl) {
        return;
      }
      modalEl.style.display = 'block';
      const modalImg = modalEl.querySelector('.c-modal__image') || document.querySelector('.c-modal__image');
      if (modalImg) {
        modalImg.setAttribute('src', btn.getAttribute('src') || '');
        modalImg.setAttribute('alt', btn.getAttribute('alt') || '');
      }
    });
  });

  document.querySelectorAll('.c-modal__image--close').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const modal = btn.closest('.c-modal__image--container');
      if (modal) {
        modal.style.display = 'none';
      }
    });
  });

  /*------------------------------------*\
    #IMAGE-GALLERY-JS (Security: DOM API + textContent, zero innerHTML sink)
  \*------------------------------------*/
  document.querySelectorAll('.c-img-gallery__img').forEach(function (imgBtn) {
    imgBtn.addEventListener('click', function () {
      const popupId = imgBtn.getAttribute('data-popup');
      const popupEl = popupId ? document.getElementById(popupId) : null;
      if (!popupEl) {
        return;
      }
      popupEl.style.display = 'block';

      const popupImg = popupEl.querySelector('.c-img-gallery__image--popup');
      if (popupImg) {
        popupImg.setAttribute('src', imgBtn.getAttribute('src') || '');
        popupImg.setAttribute('alt', imgBtn.getAttribute('alt') || '');
      }

      const captionContainer = popupEl.querySelector('.c-img-gallery__image--caption');
      if (captionContainer) {
        captionContainer.textContent = '';
        const captionText = imgBtn.getAttribute('data-caption');
        if (captionText) {
          const wrapper = document.createElement('div');
          wrapper.className = 'c-img-gallery__image--caption-content';
          const paragraph = document.createElement('p');
          paragraph.textContent = captionText;
          wrapper.appendChild(paragraph);
          captionContainer.appendChild(wrapper);
        }
      }

      const closeButton = popupEl.querySelector('.c-img-gallery__image--close');
      if (closeButton) {
        closeButton.focus();
      }
    });
  });

  document.querySelectorAll('.c-img-gallery__image--close').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const modal = btn.closest('.c-img-gallery__image--container');
      if (modal) {
        modal.style.display = 'none';
      }
    });
  });

  // Backdrop click dismissal for all modal types
  window.addEventListener('click', function (event) {
    if (
      event.target.classList &&
      (event.target.classList.contains('c-modal') ||
        event.target.classList.contains('c-modal__image--container') ||
        event.target.classList.contains('c-img-gallery__image--container'))
    ) {
      event.target.style.display = 'none';
    }
  });

  /*------------------------------------*\
    #MAGNIFIER-GLASS-JS
  \*------------------------------------*/
  function magnify(zoom) {
    const images = document.querySelectorAll('.c-img__zoom');
    images.forEach(function (img) {
      if (!img.parentElement) {
        return;
      }
      const glass = document.createElement('div');
      glass.setAttribute('class', 'img-magnifier-glass');
      glass.setAttribute('aria-hidden', 'true');
      img.parentElement.insertBefore(glass, img);

      glass.style.backgroundImage = "url('" + img.src + "')";
      glass.style.backgroundRepeat = 'no-repeat';
      glass.style.backgroundSize = img.width * zoom + 'px ' + img.height * zoom + 'px';
      const bw = 3;
      const w = glass.offsetWidth / 2;
      const h = glass.offsetHeight / 2;

      function getCursorPos(e) {
        const rect = img.getBoundingClientRect();
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        return { x: clientX - rect.left, y: clientY - rect.top };
      }

      function moveMagnifier(e) {
        e.preventDefault();
        const pos = getCursorPos(e);
        const x = Math.min(Math.max(pos.x, w / zoom), img.width - w / zoom);
        const y = Math.min(Math.max(pos.y, h / zoom), img.height - h / zoom);
        glass.style.left = x - w + 'px';
        glass.style.top = y - h + 'px';
        glass.style.backgroundPosition = '-' + (x * zoom - w + bw) + 'px -' + (y * zoom - h + bw) + 'px';
      }

      glass.addEventListener('mousemove', moveMagnifier);
      img.addEventListener('mousemove', moveMagnifier);
      glass.addEventListener('touchmove', moveMagnifier, { passive: false });
      img.addEventListener('touchmove', moveMagnifier, { passive: false });
    });
  }

  magnify(3);

  /*------------------------------------*\
    #COOKIE-BANNER (30-day consent)
  \*------------------------------------*/
  const cookieBanner = document.getElementById('cookie-element');
  const cookieButton = document.getElementById('cookie-banner-button');
  if (cookieBanner) {
    const hasConsent = document.cookie.split(';').some(function (pair) {
      return pair.trim().indexOf('lcr_cookie_consent=1') === 0;
    });

    if (hasConsent) {
      cookieBanner.remove();
    } else if (cookieButton) {
      cookieButton.addEventListener('click', function () {
        const maxAge = 30 * 24 * 60 * 60;
        const secure = window.location.protocol === 'https:' ? '; Secure' : '';
        document.cookie = 'lcr_cookie_consent=1; max-age=' + maxAge + '; path=/; SameSite=Lax' + secure;
        cookieBanner.remove();
      });
    }
  }

  /*------------------------------------*\
    #BACK-TO-TOP-BANNER
  \*------------------------------------*/
  const backToTopBtn = document.querySelector('.c-top__banner-button');
  if (backToTopBtn) {
    const prefooterEl = document.querySelector('.c-prefooter');

    const updateBackToTop = function () {
      const threshold = document.body.scrollHeight / 3;
      const shouldShow = window.scrollY > threshold;

      if (shouldShow) {
        backToTopBtn.hidden = false;
        backToTopBtn.style.display = 'block';
      } else {
        backToTopBtn.hidden = true;
        backToTopBtn.style.display = 'none';
      }

      if (shouldShow && prefooterEl) {
        const prefooterRect = prefooterEl.getBoundingClientRect();
        const buttonRect = backToTopBtn.getBoundingClientRect();
        if (buttonRect.bottom >= prefooterRect.top) {
          backToTopBtn.classList.remove('c-top__banner-button--fixed');
          backToTopBtn.classList.add('c-top__banner-button--sticky');
        } else {
          backToTopBtn.classList.remove('c-top__banner-button--sticky');
          backToTopBtn.classList.add('c-top__banner-button--fixed');
        }
      }
    };

    window.addEventListener('scroll', updateBackToTop, { passive: true });
    window.addEventListener('resize', updateBackToTop, { passive: true });

    backToTopBtn.addEventListener('click', function () {
      const prefersReduced =
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({
        top: 0,
        behavior: prefersReduced ? 'auto' : 'smooth',
      });
    });

    updateBackToTop();
  }

  /*------------------------------------*\
    #SLIDER-JS (CSlider)
  \*------------------------------------*/
  class CSlider {
    constructor(el) {
      this.slider = el;
      this.track = el.querySelector('.c-slider__track');
      this.dots = el.querySelector('.c-slider__dots');
      if (!this.track) {
        return;
      }
      this.cards = Array.from(this.track.querySelectorAll('.c-slider__card'));
      this.loopMode = el.classList.contains('c-slider--loop');
      this.currentIndex = 0;
      this.isDragging = false;
      this.wasDragged = false;
      this.startPos = 0;
      this.alignmentOffset = 16;
      this.gap = 0;

      this.setupEvents();
      this.measure();
      this.createPagination();
      this.update();
    }

    measure() {
      const style = window.getComputedStyle(this.track);
      this.gap = parseFloat(style.gap) || 0;
    }

    setupEvents() {
      const prevBtn = this.slider.querySelector('.c-slider__btn--prev');
      const nextBtn = this.slider.querySelector('.c-slider__btn--next');
      if (prevBtn) {
        prevBtn.addEventListener('click', () => this.slide(-1));
      }
      if (nextBtn) {
        nextBtn.addEventListener('click', () => this.slide(1));
      }

      const start = (e) => {
        this.isDragging = true;
        this.wasDragged = false;
        this.startPos = e.type.includes('touch')
          ? e.touches[0].clientX
          : e.clientX;
        this.track.style.transition = 'none';
      };

      const move = (e) => {
        if (!this.isDragging) {
          return;
        }
        const x = e.type.includes('touch')
          ? e.touches[0].clientX
          : e.clientX;
        const walk = x - this.startPos;
        if (Math.abs(walk) > 6) {
          this.wasDragged = true;
        }

        let currentOffset = 0;
        for (let i = 0; i < this.currentIndex; i++) {
          currentOffset +=
            this.cards[i].getBoundingClientRect().width + this.gap;
        }

        const translate = -currentOffset + this.alignmentOffset + walk;
        this.track.style.transform = 'translateX(' + translate + 'px)';
      };

      const end = (e) => {
        if (!this.isDragging) {
          return;
        }
        this.isDragging = false;
        const x = e.type.includes('touch')
          ? e.changedTouches[0].clientX
          : e.clientX;
        const movedBy = x - this.startPos;

        this.track.style.transition = 'transform 0.3s ease';
        if (Math.abs(movedBy) > 50) {
          this.slide(movedBy > 0 ? -1 : 1);
        } else {
          this.update();
        }
      };

      this.track.addEventListener('mousedown', start);
      this.track.addEventListener('touchstart', start, { passive: true });
      this.track.addEventListener('click', (e) => {
        if (this.wasDragged) {
          e.preventDefault();
          this.wasDragged = false;
        }
      });
      window.addEventListener('mousemove', move);
      window.addEventListener('touchmove', move, { passive: true });
      window.addEventListener('mouseup', end);
      window.addEventListener('touchend', end);

      window.addEventListener('resize', () => {
        clearTimeout(this.resizeTimer);
        this.resizeTimer = setTimeout(() => {
          this.measure();
          this.update();
        }, 150);
      });
    }

    createPagination() {
      if (!this.dots || this.cards.length === 0) {
        return;
      }
      this.dots.textContent = '';
      this.cards.forEach((_, i) => {
        const dot = document.createElement('button');
        dot.className = 'c-slider__dot';
        dot.setAttribute('aria-label', 'Page ' + (i + 1));
        dot.dataset.index = String(i);
        this.dots.appendChild(dot);
      });

      this.dots.addEventListener('click', (e) => {
        const dot = e.target.closest('.c-slider__dot');
        if (dot) {
          this.goToCard(parseInt(dot.dataset.index, 10));
        }
      });
    }

    slide(dir) {
      if (this.cards.length === 0) {
        return;
      }
      let next = this.currentIndex + dir;
      if (this.loopMode) {
        next = (next + this.cards.length) % this.cards.length;
      } else {
        next = Math.max(0, Math.min(next, this.cards.length - 1));
      }
      this.goToCard(next);
    }

    goToCard(index) {
      this.currentIndex = index;
      this.update();
    }

    update() {
      if (this.cards.length === 0) {
        return;
      }
      let cumulativeOffset = 0;
      for (let i = 0; i < this.currentIndex; i++) {
        cumulativeOffset +=
          this.cards[i].getBoundingClientRect().width + this.gap;
      }

      const finalTranslate = -cumulativeOffset + this.alignmentOffset;
      this.track.style.transform = 'translateX(' + finalTranslate + 'px)';

      if (this.dots) {
        this.dots.querySelectorAll('.c-slider__dot').forEach((dot, i) => {
          dot.classList.toggle('c-slider__dot--active', i === this.currentIndex);
        });
      }

      if (!this.loopMode) {
        const prevBtn = this.slider.querySelector('.c-slider__btn--prev');
        const nextBtn = this.slider.querySelector('.c-slider__btn--next');
        if (prevBtn) {
          prevBtn.disabled = this.currentIndex === 0;
        }
        if (nextBtn) {
          nextBtn.disabled = this.currentIndex === this.cards.length - 1;
        }
      }
    }
  }

  const initSlider = (el) => {
    if (!el.dataset.lcrSliderInit) {
      el.dataset.lcrSliderInit = '1';
      el.lcrSliderInstance = new CSlider(el);
    }
  };

  const sliderEls = document.querySelectorAll('.c-slider');
  if (sliderEls.length > 0) {
    if ('IntersectionObserver' in window) {
      const sliderObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              initSlider(entry.target);
              sliderObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1 }
      );
      sliderEls.forEach((el) => sliderObserver.observe(el));
    } else {
      sliderEls.forEach(initSlider);
    }
  }
});
