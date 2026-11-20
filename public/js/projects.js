/**
 * Projects Module
 * Melke Properties - Project Management
 */

import { getImageUrl, supabase } from './supabase.js';
import { t } from './translations.js';

const escapeHtml = (value = '') => String(value ?? '').replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[character]));

/**
 * Fetch all published projects
 * @param {object} options - Query options
 * @returns {Promise<{data: Array, error: object}>}
 */
export async function getProjects(options = {}) {
  const { featured = false, limit = null } = options;
  
  // This schema uses status as its publication control; planning stays private.
  let query = supabase
    .from('projects')
    .select('*')
    .in('status', ['active', 'completed'])
    .order('created_at', { ascending: false });
  
  if (featured) {
    query = query.eq('featured', true);
  }
  
  if (limit) {
    query = query.limit(limit);
  }
  
  try {
    const { data, error } = await query;
    if (error) {
      console.error('Error fetching projects:', error);
      return { data: [], error };
    }
    return { data: data || [], error: null };
  } catch (error) {
    console.error('Error fetching projects:', error);
    return { data: [], error };
  }
}

/**
 * Fetch single project by slug
 * @param {string} slug 
 * @returns {Promise<{data: object, error: object}>}
 */
export async function getProjectBySlug(slug) {
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .eq('slug', slug)
    .single();
  
  if (error) {
    console.error('Error fetching project:', error);
    return { data: null, error };
  }
  
  return { data, error: null };
}

/**
 * Fetch project by ID
 * @param {string} id 
 * @returns {Promise<{data: object, error: object}>}
 */
export async function getProjectById(id) {
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .eq('id', id)
    .single();
  
  if (error) {
    console.error('Error fetching project:', error);
    return { data: null, error };
  }
  
  return { data, error: null };
}

/**
 * Fetch properties for a project
 * @param {string} projectId 
 * @returns {Promise<{data: Array, error: object}>}
 */
export async function getProjectProperties(projectId) {
  const { data, error } = await supabase
    .from('properties')
    .select('*')
    .eq('project_id', projectId)
    .eq('published', true)
    .order('floor_number', { ascending: true });
  
  if (error) {
    console.error('Error fetching project properties:', error);
    return { data: [], error };
  }
  
  return { data, error: null };
}

/**
 * Create new project (admin)
 * @param {object} projectData 
 * @returns {Promise<{data: object, error: object}>}
 */
export async function createProject(projectData) {
  const { data, error } = await supabase
    .from('projects')
    .insert([projectData])
    .select();
  
  if (error) {
    console.error('Error creating project:', error);
  }
  
  return { data: data?.[0], error };
}

/**
 * Update project (admin)
 * @param {string} id 
 * @param {object} updates 
 * @returns {Promise<{data: object, error: object}>}
 */
export async function updateProject(id, updates) {
  const { data, error } = await supabase
    .from('projects')
    .update({
      ...updates,
      updated_at: new Date().toISOString()
    })
    .eq('id', id)
    .select();
  
  if (error) {
    console.error('Error updating project:', error);
  }
  
  return { data: data?.[0], error };
}

/**
 * Delete project (admin)
 * @param {string} id 
 * @returns {Promise<{error: object}>}
 */
export async function deleteProject(id) {
  const { error } = await supabase
    .from('projects')
    .delete()
    .eq('id', id);
  
  if (error) {
    console.error('Error deleting project:', error);
  }
  
  return { error };
}

/**
 * Generate project slug from name
 * @param {string} name 
 * @returns {string}
 */
export function generateSlug(name) {
  return name
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

/**
 * Render project card HTML
 * @param {object} project 
 * @returns {string}
 */
export function renderProjectCard(project) {
  const imageUrl = getImageUrl(project.main_image);
  const name = escapeHtml(project.name);
  const location = escapeHtml(project.location);
  const description = escapeHtml(project.description);
  const status = escapeHtml(project.status);
  const detailUrl = `/project-details.html?slug=${encodeURIComponent(project.slug || '')}`;
  
  return `
    <article class="project-card">
      <div class="project-card__media">
        ${imageUrl ? `<img src="${escapeHtml(imageUrl)}" alt="${name}" loading="lazy" decoding="async">` : '<div class="project-card__placeholder" aria-hidden="true"></div>'}
        ${status ? `<span class="project-card__tag">${status === 'active' ? escapeHtml(t('status_active')) : escapeHtml(t('status_completed'))}</span>` : ''}
      </div>
      <div class="project-card__body">
        ${location ? `<span class="card__eyebrow">${location}</span>` : ''}
        <h3 class="card__title"><a href="${detailUrl}">${name}</a></h3>
        ${description ? `<p class="card__text">${description}</p>` : ''}
        <a href="${detailUrl}" class="card__link">${escapeHtml(t('project_view_details'))} <span aria-hidden="true">→</span></a>
      </div>
    </article>
  `;
}

/**
 * Render projects grid
 * @param {Array} projects 
 * @param {HTMLElement} container 
 */
export function renderProjectsGrid(projects, container) {
  if (!container) return;
  
  if (!projects || projects.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <p>${t('projects_empty')}</p>
      </div>
    `;
    return;
  }
  
  container.innerHTML = projects.map(project => renderProjectCard(project)).join('');
}

/**
 * Get project statistics
 * @param {string} projectId 
 * @returns {Promise<object>}
 */
export async function getProjectStats(projectId) {
  const { data: properties, error } = await supabase
    .from('properties')
    .select('availability')
    .eq('project_id', projectId);
  
  if (error) {
    console.error('Error fetching project stats:', error);
    return {
      total: 0,
      available: 0,
      reserved: 0,
      sold: 0
    };
  }
  
  const stats = {
    total: properties.length,
    available: properties.filter(p => p.availability === 'available').length,
    reserved: properties.filter(p => p.availability === 'reserved').length,
    sold: properties.filter(p => p.availability === 'sold').length
  };
  
  return stats;
}

/**
 * Get all projects for admin (includes all statuses)
 * @returns {Promise<{data: Array, error: object}>}
 */
export async function getAllProjectsAdmin() {
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .order('created_at', { ascending: false });
  
  if (error) {
    console.error('Error fetching projects:', error);
    return { data: [], error };
  }
  
  return { data, error: null };
}

export default {
  getProjects,
  getProjectBySlug,
  getProjectById,
  getProjectProperties,
  createProject,
  updateProject,
  deleteProject,
  generateSlug,
  renderProjectCard,
  renderProjectsGrid,
  getProjectStats,
  getAllProjectsAdmin
};
