/**
 * Admin Module
 * Melke Properties - Admin Dashboard Functions
 */

import { supabase, uploadImage, deleteImage } from './supabase.js';
import { getCurrentUser, getUserDisplayName, getUserInitials, signOut } from './auth.js';
import { getAllProjectsAdmin, getProjectStats } from './projects.js';
import { getAllPropertiesAdmin, getPropertyStats } from './properties.js';

/**
 * Initialize admin dashboard
 */
export async function initAdminDashboard() {
  try {
    // Load user info
    await loadUserInfo();
    
    // Load dashboard stats
    await loadDashboardStats();
    
    // Setup logout button
    setupLogoutButton();
    
  } catch (error) {
    console.error('Dashboard initialization error:', error);
  }
}

/**
 * Load and display user information
 */
async function loadUserInfo() {
  const { user } = await getCurrentUser();
  
  if (!user) return;
  
  // Update user display
  const userName = getUserDisplayName(user);
  const userInitials = getUserInitials(user);
  
  document.querySelectorAll('[data-user-name]').forEach(el => {
    el.textContent = userName;
  });
  
  document.querySelectorAll('[data-user-initials]').forEach(el => {
    el.textContent = userInitials;
  });
  
  document.querySelectorAll('[data-user-email]').forEach(el => {
    el.textContent = user.email;
  });
}

/**
 * Load dashboard statistics
 */
async function loadDashboardStats() {
  try {
    // Fetch projects
    const { data: projects } = await getAllProjectsAdmin();
    
    // Fetch property stats
    const propertyStats = await getPropertyStats();
    
    // Update stat cards
    updateStatCard('total-projects', projects?.length || 0);
    updateStatCard('total-properties', propertyStats.total);
    updateStatCard('available-properties', propertyStats.available);
    updateStatCard('sold-properties', propertyStats.sold);
    
  } catch (error) {
    console.error('Error loading dashboard stats:', error);
  }
}

/**
 * Update stat card value
 * @param {string} id 
 * @param {number} value 
 */
function updateStatCard(id, value) {
  const element = document.getElementById(id);
  if (element) {
    element.textContent = value;
  }
}

/**
 * Setup logout button
 */
function setupLogoutButton() {
  document.querySelectorAll('[data-logout]').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      
      const confirmed = confirm('Are you sure you want to logout?');
      if (!confirmed) return;
      
      const { error } = await signOut();
      
      if (error) {
        showNotification('Logout failed. Please try again.', 'error');
        return;
      }
      
      window.location.replace(new URL('./login.html', window.location.href));
    });
  });
}

/**
 * Show notification
 * @param {string} message 
 * @param {string} type - success, error
 */
export function showNotification(message, type = 'success') {
  const notification = document.createElement('div');
  notification.className = `notification notification--${type}`;
  notification.textContent = message;
  
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.remove();
  }, 3000);
}

/**
 * Show loading state
 * @param {HTMLElement} element 
 */
export function showLoading(element) {
  if (!element) return;
  element.innerHTML = '<div class="loading"></div>';
}

/**
 * Handle form submission
 * @param {HTMLFormElement} form 
 * @param {Function} onSubmit 
 */
export function handleFormSubmit(form, onSubmit) {
  if (!form) return;
  
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Disable submit button
    const submitBtn = form.querySelector('[type="submit"]');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Saving...';
    }
    
    try {
      const formData = new FormData(form);
      await onSubmit(formData);
      
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Save';
      }
    } catch (error) {
      console.error('Form submission error:', error);
      showNotification('An error occurred. Please try again.', 'error');
      
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Save';
      }
    }
  });
}

/**
 * Handle image upload
 * @param {File} file 
 * @param {string} folder 
 * @returns {Promise<string>} - Image URL
 */
export async function handleImageUpload(file, folder = 'images') {
  if (!file) return '';
  
  // Validate file type
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (!validTypes.includes(file.type)) {
    throw new Error('Invalid file type. Please upload JPG, PNG, or WebP images.');
  }
  
  // Validate file size (max 5MB)
  const maxSize = 5 * 1024 * 1024;
  if (file.size > maxSize) {
    throw new Error('File size too large. Maximum size is 5MB.');
  }
  
  const { data, error } = await uploadImage(file, folder);
  
  if (error) {
    throw new Error('Failed to upload image: ' + error.message);
  }
  
  return data.publicUrl;
}

/**
 * Handle multiple image uploads
 * @param {FileList} files 
 * @param {string} folder 
 * @returns {Promise<Array<string>>} - Array of image URLs
 */
export async function handleMultipleImageUploads(files, folder = 'images') {
  const urls = [];
  
  for (let i = 0; i < files.length; i++) {
    const url = await handleImageUpload(files[i], folder);
    if (url) {
      urls.push(url);
    }
  }
  
  return urls;
}

/**
 * Preview images before upload
 * @param {FileList} files 
 * @param {HTMLElement} container 
 */
export function previewImages(files, container) {
  if (!container) return;
  
  container.innerHTML = '';
  
  Array.from(files).forEach((file, index) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      const preview = document.createElement('div');
      preview.className = 'image-preview__item';
      preview.innerHTML = `
        <img src="${e.target.result}" alt="Preview ${index + 1}">
        <button type="button" class="image-preview__remove" data-index="${index}">×</button>
      `;
      
      container.appendChild(preview);
    };
    
    reader.readAsDataURL(file);
  });
}

/**
 * Create modal
 * @param {string} title 
 * @param {string} content 
 * @param {Function} onConfirm 
 * @returns {HTMLElement}
 */
export function createModal(title, content, onConfirm = null) {
  const modal = document.createElement('div');
  modal.className = 'modal';
  modal.innerHTML = `
    <div class="modal__content">
      <div class="modal__header">
        <h3 class="modal__title">${title}</h3>
        <button class="modal__close" type="button">×</button>
      </div>
      <div class="modal__body">
        ${content}
      </div>
      ${onConfirm ? `
        <div class="modal__footer">
          <button type="button" class="btn btn--outline" data-modal-cancel>Cancel</button>
          <button type="button" class="btn btn--primary" data-modal-confirm>Confirm</button>
        </div>
      ` : ''}
    </div>
  `;
  
  document.body.appendChild(modal);
  
  // Show modal
  setTimeout(() => modal.classList.add('active'), 10);
  
  // Close handlers
  const closeBtn = modal.querySelector('.modal__close');
  const cancelBtn = modal.querySelector('[data-modal-cancel]');
  
  const closeModal = () => {
    modal.classList.remove('active');
    setTimeout(() => modal.remove(), 300);
  };
  
  closeBtn?.addEventListener('click', closeModal);
  cancelBtn?.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  
  // Confirm handler
  if (onConfirm) {
    const confirmBtn = modal.querySelector('[data-modal-confirm]');
    confirmBtn?.addEventListener('click', async () => {
      await onConfirm();
      closeModal();
    });
  }
  
  return modal;
}

/**
 * Confirm dialog
 * @param {string} message 
 * @returns {Promise<boolean>}
 */
export function confirmDialog(message) {
  return new Promise((resolve) => {
    const modal = createModal(
      'Confirm Action',
      `<p>${message}</p>`,
      () => resolve(true)
    );
    
    const cancelBtn = modal.querySelector('[data-modal-cancel]');
    const closeBtn = modal.querySelector('.modal__close');
    
    cancelBtn?.addEventListener('click', () => resolve(false));
    closeBtn?.addEventListener('click', () => resolve(false));
    modal.addEventListener('click', (e) => {
      if (e.target === modal) resolve(false);
    });
  });
}

/**
 * Format form data to object
 * @param {FormData} formData 
 * @returns {object}
 */
export function formDataToObject(formData) {
  const obj = {};
  
  for (let [key, value] of formData.entries()) {
    // Handle checkboxes
    if (value === 'on') {
      obj[key] = true;
    } else if (value === '') {
      obj[key] = null;
    } else {
      obj[key] = value;
    }
  }
  
  return obj;
}

/**
 * Validate required fields
 * @param {object} data 
 * @param {Array<string>} requiredFields 
 * @returns {object} - {valid: boolean, errors: Array}
 */
export function validateRequired(data, requiredFields) {
  const errors = [];
  
  requiredFields.forEach(field => {
    if (!data[field] || data[field].trim() === '') {
      errors.push(`${field} is required`);
    }
  });
  
  return {
    valid: errors.length === 0,
    errors
  };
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
 * Format date for input
 * @param {string} dateString 
 * @returns {string}
 */
export function formatDateForInput(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toISOString().split('T')[0];
}

/**
 * Initialize sidebar navigation
 */
export function initSidebarNav() {
  const currentPath = window.location.pathname;
  const sidebarLinks = document.querySelectorAll('.sidebar__menu-link');
  
  sidebarLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (currentPath.includes(href.replace('.html', ''))) {
      link.classList.add('active');
    }
  });
}

/**
 * Toggle sidebar on mobile
 */
export function initMobileSidebar() {
  const sidebar = document.querySelector('.sidebar');
  const toggleBtn = document.querySelector('[data-sidebar-toggle]');
  
  if (!toggleBtn || !sidebar) return;
  
  toggleBtn.addEventListener('click', () => {
    sidebar.classList.toggle('open');
  });
  
  // Close sidebar when clicking outside on mobile
  document.addEventListener('click', (e) => {
    if (window.innerWidth <= 768) {
      if (!sidebar.contains(e.target) && !toggleBtn.contains(e.target)) {
        sidebar.classList.remove('open');
      }
    }
  });
}

// Initialize admin features on load
if (typeof window !== 'undefined') {
  window.addEventListener('DOMContentLoaded', () => {
    initSidebarNav();
    initMobileSidebar();
  });
}

export default {
  initAdminDashboard,
  showNotification,
  showLoading,
  handleFormSubmit,
  handleImageUpload,
  handleMultipleImageUploads,
  previewImages,
  createModal,
  confirmDialog,
  formDataToObject,
  validateRequired,
  debounce,
  formatDateForInput,
  initSidebarNav,
  initMobileSidebar
};
