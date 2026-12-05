/**
 * Main JavaScript Module
 * Melke Properties - Public Website
 */

import { t, setLanguage, translatePage, getCurrentLang } from './translations.js';
import { getCompanySettings } from './supabase.js';

// Global state
let companySettings = {};

/**
 * Initialize the application
 */
async function init() {
  try {
    // Load company settings
    companySettings = await getCompanySettings();
    
    // Initialize navigation
    initNavigation();
    
    // Initialize language switcher
    initLanguageSwitcher();
    
    // Initialize scroll effects
    initScrollEffects();
    
    // Initialize smooth scrolling
    initSmoothScrolling();
    
    // Initialize mobile menu
    initMobileMenu();
    
    // Update dynamic content
    updateDynamicContent();
    
  } catch (error) {
    console.error('Initialization error:', error);
  }
}

/**
 * Initialize navigation highlighting
 */
function initNavigation() {
  const currentPath = window.location.pathname;
  const navLinks = document.querySelectorAll('.nav__link');
  
  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPath || (currentPath === '/' && href === '/index.html')) {
      link.classList.add('active');
    }
  });
}

/**
 * Initialize language switcher
 */
function initLanguageSwitcher() {
  const langButtons = document.querySelectorAll('.lang-btn');
  
  langButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const lang = btn.getAttribute('data-lang');
      setLanguage(lang);
      translatePage();
    });
  });
  
  // Listen for language change events
  window.addEventListener('languagechange', () => {
    updateDynamicContent();
  });
}

/**
 * Initialize scroll effects
 */
function initScrollEffects() {
  const header = document.querySelector('.header');
  
  if (!header) return;
  
  let lastScroll = 0;
  
  window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    
    // Add scrolled class
    if (currentScroll > 100) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
    
    lastScroll = currentScroll;
  });
}

/**
 * Initialize smooth scrolling
 */
function initSmoothScrolling() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (href === '#') return;
      
      e.preventDefault();
      
      const target = document.querySelector(href);
      if (target) {
        const headerHeight = document.querySelector('.header')?.offsetHeight || 0;
        const targetPosition = target.offsetTop - headerHeight;
        
        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
      }
    });
  });
}

/**
 * Initialize mobile menu
 */
function initMobileMenu() {
  const menuToggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');
  
  if (!menuToggle || !nav) return;
  
  menuToggle.addEventListener('click', () => {
    nav.classList.toggle('active');
    menuToggle.classList.toggle('active');
    
    // Animate toggle button
    const spans = menuToggle.querySelectorAll('span');
    if (menuToggle.classList.contains('active')) {
      spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
      spans[1].style.opacity = '0';
      spans[2].style.transform = 'rotate(-45deg) translate(7px, -6px)';
    } else {
      spans[0].style.transform = 'none';
      spans[1].style.opacity = '1';
      spans[2].style.transform = 'none';
    }
  });
  
  // Close menu when clicking outside
  document.addEventListener('click', (e) => {
    if (!nav.contains(e.target) && !menuToggle.contains(e.target)) {
      nav.classList.remove('active');
      menuToggle.classList.remove('active');
      
      const spans = menuToggle.querySelectorAll('span');
      spans[0].style.transform = 'none';
      spans[1].style.opacity = '1';
      spans[2].style.transform = 'none';
    }
  });
  
  // Close menu when clicking a link
  nav.querySelectorAll('.nav__link').forEach(link => {
    link.addEventListener('click', () => {
      nav.classList.remove('active');
      menuToggle.classList.remove('active');
      
      const spans = menuToggle.querySelectorAll('span');
      spans[0].style.transform = 'none';
      spans[1].style.opacity = '1';
      spans[2].style.transform = 'none';
    });
  });
}

/**
 * Update dynamic content with company settings
 */
function updateDynamicContent() {
  const lang = getCurrentLang();
  
  // Update company name
  const configuredName = lang === 'am'
    ? companySettings.company_name_am || 'መልኬ'
    : companySettings.company_name || 'Melke';
  const companyName = configuredName.trim()
    .replace(/ሜልኬ/g, 'መልኬ')
    .replace(/\s+(?:Properties|ፕሮፐርቲስ)$/i, '')
    .trim();
  
  document.querySelectorAll('[data-company-name]').forEach(el => {
    el.textContent = companyName;
  });
  
  // Update contact information
  const phone = companySettings.phone_primary || '';
  const email = companySettings.email || '';
  const telegram = companySettings.telegram_username || '';
  
  document.querySelectorAll('[data-phone]').forEach(el => {
    el.textContent = phone;
    el.href = `tel:${phone}`;
  });
  
  document.querySelectorAll('[data-email]').forEach(el => {
    el.textContent = email;
    el.href = `mailto:${email}`;
  });
  
  document.querySelectorAll('[data-telegram]').forEach(el => {
    if (telegram) {
      el.href = `https://t.me/${telegram}`;
    }
  });
}

/**
 * Show notification
 * @param {string} message 
 * @param {string} type - success, error, warning
 */
export function showNotification(message, type = 'success') {
  const notification = document.createElement('div');
  notification.className = `notification notification--${type}`;
  notification.textContent = message;
  
  document.body.appendChild(notification);
  
  // Remove after 3 seconds
  setTimeout(() => {
    notification.remove();
  }, 3000);
}

/**
 * Format date
 * @param {string} dateString 
 * @returns {string}
 */
export function formatDate(dateString) {
  if (!dateString) return '';
  
  const date = new Date(dateString);
  const lang = getCurrentLang();
  
  return date.toLocaleDateString(lang === 'am' ? 'am-ET' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

/**
 * Generate Telegram inquiry link
 * @param {string} propertyTitle 
 * @param {string} projectName 
 * @returns {string}
 */
export function getTelegramInquiryLink(propertyTitle, projectName = '') {
  const telegram = companySettings.telegram_username;
  if (!telegram) return '#';
  
  const lang = getCurrentLang();
  const message = lang === 'am' 
    ? `ሰላም፣ ${propertyTitle}${projectName ? ` (${projectName})` : ''} ስለ ይህ ንብረት መረጃ መጠየቅ እፈልጋለሁ።`
    : `Hello, I would like to inquire about ${propertyTitle}${projectName ? ` at ${projectName}` : ''}.`;
  
  return `https://t.me/${telegram}?text=${encodeURIComponent(message)}`;
}

/**
 * Handle image loading error
 * @param {HTMLImageElement} img 
 */
export function handleImageError(img) {
  img.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"%3E%3Crect fill="%23f0f0f0" width="400" height="300"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="18" fill="%23999"%3EImage not available%3C/text%3E%3C/svg%3E';
}

/**
 * Debounce function
 * @param {Function} func 
 * @param {number} wait 
 * @returns {Function}
 */
export function debounce(func, wait = 300) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Get query parameter from URL
 * @param {string} param 
 * @returns {string|null}
 */
export function getQueryParam(param) {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get(param);
}

/**
 * Truncate text
 * @param {string} text 
 * @param {number} length 
 * @returns {string}
 */
export function truncateText(text, length = 100) {
  if (!text) return '';
  if (text.length <= length) return text;
  return text.substring(0, length) + '...';
}

/**
 * Check if element is in viewport
 * @param {HTMLElement} element 
 * @returns {boolean}
 */
export function isInViewport(element) {
  const rect = element.getBoundingClientRect();
  return (
    rect.top >= 0 &&
    rect.left >= 0 &&
    rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
    rect.right <= (window.innerWidth || document.documentElement.clientWidth)
  );
}

/**
 * Lazy load images
 */
export function initLazyLoading() {
  const images = document.querySelectorAll('img[data-src]');
  
  const imageObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        img.src = img.dataset.src;
        img.removeAttribute('data-src');
        observer.unobserve(img);
      }
    });
  });
  
  images.forEach(img => imageObserver.observe(img));
}

// Initialize on DOM load
if (typeof window !== 'undefined') {
  window.addEventListener('DOMContentLoaded', init);
}

// Export for use in other modules
export default {
  init,
  showNotification,
  formatDate,
  getTelegramInquiryLink,
  handleImageError,
  debounce,
  getQueryParam,
  truncateText,
  isInViewport,
  initLazyLoading
};
