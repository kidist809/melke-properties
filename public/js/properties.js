/**
 * Properties Module
 * Melke Properties - Property Management
 */

import { getImageUrl, supabase } from './supabase.js';
import { t, formatCurrency, formatNumber } from './translations.js';

const escapeHtml = (value = '') => String(value ?? '').replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[character]));

/**
 * Fetch all published properties
 * @param {object} options - Query options
 * @returns {Promise<{data: Array, error: object}>}
 */
export async function getProperties(options = {}) {
  const { 
    featured = false, 
    limit = null, 
    availability = null,
    projectId = null 
  } = options;
  
  let query = supabase
    .from('properties')
    .select(`
      *,
      project:projects(id, name, location, slug)
    `)
    .eq('published', true)
    .order('created_at', { ascending: false });
  
  if (featured) {
    query = query.eq('featured', true);
  }
  
  if (availability) {
    query = query.eq('availability', availability);
  }
  
  if (projectId) {
    query = query.eq('project_id', projectId);
  }
  
  if (limit) {
    query = query.limit(limit);
  }
  
  try {
    const { data, error } = await query;
    if (error) {
      console.error('Error fetching properties:', error);
      return { data: [], error };
    }
    return { data: data || [], error: null };
  } catch (error) {
    console.error('Error fetching properties:', error);
    return { data: [], error };
  }
}

/**
 * Fetch single property by ID
 * @param {string} id 
 * @returns {Promise<{data: object, error: object}>}
 */
export async function getPropertyById(id) {
  const { data, error } = await supabase
    .from('properties')
    .select(`
      *,
      project:projects(id, name, location, slug)
    `)
    .eq('id', id)
    .single();
  
  if (error) {
    console.error('Error fetching property:', error);
    return { data: null, error };
  }
  
  return { data, error: null };
}

/**
 * Create new property (admin)
 * @param {object} propertyData 
 * @returns {Promise<{data: object, error: object}>}
 */
export async function createProperty(propertyData) {
  const { data, error } = await supabase
    .from('properties')
    .insert([propertyData])
    .select();
  
  if (error) {
    console.error('Error creating property:', error);
  }
  
  return { data: data?.[0], error };
}

/**
 * Update property (admin)
 * @param {string} id 
 * @param {object} updates 
 * @returns {Promise<{data: object, error: object}>}
 */
export async function updateProperty(id, updates) {
  const { data, error } = await supabase
    .from('properties')
    .update({
      ...updates,
      updated_at: new Date().toISOString()
    })
    .eq('id', id)
    .select();
  
  if (error) {
    console.error('Error updating property:', error);
  }
  
  return { data: data?.[0], error };
}

/**
 * Delete property (admin)
 * @param {string} id 
 * @returns {Promise<{error: object}>}
 */
export async function deleteProperty(id) {
  const { error } = await supabase
    .from('properties')
    .delete()
    .eq('id', id);
  
  if (error) {
    console.error('Error deleting property:', error);
  }
  
  return { error };
}

/**
 * Calculate total price
 * @param {number} sizeSquareMeters 
 * @param {number} pricePerSquareMeter 
 * @returns {number}
 */
export function calculateTotalPrice(sizeSquareMeters, pricePerSquareMeter) {
  if (!sizeSquareMeters || !pricePerSquareMeter) return 0;
  return sizeSquareMeters * pricePerSquareMeter;
}

/**
 * Get availability badge class
 * @param {string} availability 
 * @returns {string}
 */
export function getAvailabilityClass(availability) {
  const classes = {
    available: 'property-card__status--available',
    reserved: 'property-card__status--reserved',
    sold: 'property-card__status--sold'
  };
  
  return classes[availability] || classes.available;
}

/**
 * Render property card HTML
 * @param {object} property 
 * @returns {string}
 */
export function renderPropertyCard(property) {
  const imageUrl = getImageUrl(property.images?.[0]);
  const title = escapeHtml(property.title);
  const location = escapeHtml(property.project?.location || '');
  const projectName = escapeHtml(property.project?.name || '');
  const projectUrl = property.project?.slug
    ? `/project-details.html?slug=${encodeURIComponent(property.project.slug)}`
    : '';
  const detailUrl = `/property-details.html?id=${encodeURIComponent(property.id)}`;
  const statusLabel = escapeHtml(t(`status_${property.availability}`));
  const priceDisplay = property.total_price != null
    ? formatCurrency(property.total_price)
    : property.price_per_sqm != null
      ? `${formatCurrency(property.price_per_sqm)} / ${t('property_sqm')}`
      : '';

  return `
    <article class="property-card" data-availability="${escapeHtml(property.availability)}">
      <div class="property-card__media">
        ${imageUrl ? `<img src="${escapeHtml(imageUrl)}" alt="${title}" loading="lazy" decoding="async">` : '<div class="property-card__placeholder" aria-hidden="true"></div>'}
        <button class="property-card__fav" type="button" aria-label="Save ${title}" aria-pressed="false">♡</button>
      </div>
      <div class="property-card__body">
        <div class="property-card__top">
          ${location ? `<span class="card__eyebrow">${location}</span>` : '<span class="card__eyebrow"></span>'}
          <span class="property-card__type">${statusLabel}</span>
        </div>
        <h3 class="card__title"><a href="${detailUrl}">${title}</a></h3>
        ${projectName ? `<p class="card__text">${projectUrl ? `<a href="${projectUrl}">${projectName}</a>` : projectName}</p>` : ''}
        <div class="property-card__meta">
          ${property.floor_number != null ? `<span>${escapeHtml(t('property_floor'))} ${escapeHtml(property.floor_number)}</span>` : ''}
          ${property.size_sqm != null ? `<span>${escapeHtml(formatNumber(property.size_sqm))} ${escapeHtml(t('property_sqm'))}</span>` : ''}
          ${property.bedrooms != null ? `<span>${escapeHtml(property.bedrooms)} ${escapeHtml(t('property_bedrooms'))}</span>` : ''}
        </div>
        <div class="property-card__bottom">
          ${priceDisplay ? `<div class="property-card__price"><strong>${escapeHtml(priceDisplay)}</strong></div>` : '<span></span>'}
          <a class="card__link" href="${detailUrl}">${escapeHtml(t('property_view_details'))} <span aria-hidden="true">→</span></a>
        </div>
      </div>
    </article>
  `;
}
/**
 * Render properties grid
 * @param {Array} properties 
 * @param {HTMLElement} container 
 */
export function renderPropertiesGrid(properties, container) {
  if (!container) return;
  
  if (!properties || properties.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <p>${t('properties_empty')}</p>
      </div>
    `;
    return;
  }
  
  container.innerHTML = properties.map(property => renderPropertyCard(property)).join('');
}

/**
 * Filter properties by criteria
 * @param {Array} properties 
 * @param {object} filters 
 * @returns {Array}
 */
export function filterProperties(properties, filters = {}) {
  let filtered = [...properties];
  
  if (filters.availability) {
    filtered = filtered.filter(p => p.availability === filters.availability);
  }
  
  if (filters.minPrice) {
    filtered = filtered.filter(p => p.total_price >= filters.minPrice);
  }
  
  if (filters.maxPrice) {
    filtered = filtered.filter(p => p.total_price <= filters.maxPrice);
  }
  
  if (filters.minSize) {
    filtered = filtered.filter(p => p.size_sqm >= filters.minSize);
  }
  
  if (filters.maxSize) {
    filtered = filtered.filter(p => p.size_sqm <= filters.maxSize);
  }
  
  if (filters.bedrooms) {
    filtered = filtered.filter(p => p.bedrooms === filters.bedrooms);
  }
  
  if (filters.floorNumber) {
    filtered = filtered.filter(p => p.floor_number === filters.floorNumber);
  }
  
  return filtered;
}

/**
 * Sort properties
 * @param {Array} properties 
 * @param {string} sortBy - price, size, floor, date
 * @param {string} order - asc, desc
 * @returns {Array}
 */
export function sortProperties(properties, sortBy = 'date', order = 'desc') {
  const sorted = [...properties];
  
  sorted.sort((a, b) => {
    let aVal, bVal;
    
    switch (sortBy) {
      case 'price':
        aVal = a.total_price || 0;
        bVal = b.total_price || 0;
        break;
      case 'size':
        aVal = a.size_sqm || 0;
        bVal = b.size_sqm || 0;
        break;
      case 'floor':
        aVal = a.floor_number || 0;
        bVal = b.floor_number || 0;
        break;
      case 'date':
      default:
        aVal = new Date(a.created_at);
        bVal = new Date(b.created_at);
        break;
    }
    
    if (order === 'asc') {
      return aVal > bVal ? 1 : -1;
    } else {
      return aVal < bVal ? 1 : -1;
    }
  });
  
  return sorted;
}

/**
 * Get all properties for admin (includes unpublished)
 * @returns {Promise<{data: Array, error: object}>}
 */
export async function getAllPropertiesAdmin() {
  const { data, error } = await supabase
    .from('properties')
    .select(`
      *,
      project:projects(id, name, location, slug)
    `)
    .order('created_at', { ascending: false });
  
  if (error) {
    console.error('Error fetching properties:', error);
    return { data: [], error };
  }
  
  return { data, error: null };
}

/**
 * Get property statistics
 * @returns {Promise<object>}
 */
export async function getPropertyStats() {
  const { data, error } = await supabase
    .from('properties')
    .select('availability, published');
  
  if (error) {
    console.error('Error fetching property stats:', error);
    return {
      total: 0,
      published: 0,
      available: 0,
      reserved: 0,
      sold: 0
    };
  }
  
  const stats = {
    total: data.length,
    published: data.filter(p => p.published).length,
    available: data.filter(p => p.availability === 'available').length,
    reserved: data.filter(p => p.availability === 'reserved').length,
    sold: data.filter(p => p.availability === 'sold').length
  };
  
  return stats;
}

export default {
  getProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  deleteProperty,
  calculateTotalPrice,
  getAvailabilityClass,
  renderPropertyCard,
  renderPropertiesGrid,
  filterProperties,
  sortProperties,
  getAllPropertiesAdmin,
  getPropertyStats
};
