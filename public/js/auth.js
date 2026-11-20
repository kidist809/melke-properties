
/**
 * Authentication Module
 * Melke Properties - Admin Authentication
 */

import { supabase } from './supabase.js';

const ALLOWED_ROLES = ['admin', 'editor', 'viewer'];

/**
 * Sign in with email and password
 */
export async function signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
    });

    if (error) {
        return { user: null, error };
    }

    const user = data.user;

    // Verify the user's database profile and role
    const { profile, error: profileError } = await getUserProfile(user.id);

    if (profileError || !profile || !ALLOWED_ROLES.includes(profile.role)) {
        await supabase.auth.signOut();

        return {
            user: null,
            error: new Error('Your account is not authorized to access the admin dashboard.')
        };
    }

    return { user, profile, error: null };
}

/**
 * Sign out
 */
export async function signOut() {
    const { error } = await supabase.auth.signOut();
    return { error };
}

/**
 * Get current authenticated user
 */
export async function getCurrentUser() {
    const { data: { user }, error } = await supabase.auth.getUser();

    if (error || !user) {
        return { user: null, session: null };
    }

    const { data: { session } } = await supabase.auth.getSession();

    return { user, session };
}

/**
 * Get user profile
 */
export async function getUserProfile(userId) {
    const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, role, avatar_url, phone')
        .eq('id', userId)
        .single();

    if (error) {
        return { profile: null, error };
    }

    return { profile: data, error: null };
}

/**
 * Update user profile
 */
export async function updateUserProfile(userId, updates) {
    const allowedFields = ['full_name', 'avatar_url', 'phone'];

    const safeUpdates = Object.fromEntries(
        Object.entries(updates).filter(([key]) =>
            allowedFields.includes(key)
        )
    );

    const { data, error } = await supabase
        .from('profiles')
        .update({
            ...safeUpdates,
            updated_at: new Date().toISOString()
        })
        .eq('id', userId)
        .select();

    return { data, error };
}

/**
 * Check authentication
 */
export async function isAuthenticated() {
    const { user } = await getCurrentUser();
    return !!user;
}

/**
 * Check whether a user has an allowed admin-panel role
 */
export async function hasAdminAccess(userId) {
    const { profile, error } = await getUserProfile(userId);

    if (error || !profile) {
        return { allowed: false, profile: null };
    }

    return {
        allowed: ALLOWED_ROLES.includes(profile.role),
        profile
    };
}

/**
 * Protect admin pages
 */
export async function requireAuth() {
    const { user } = await getCurrentUser();

    if (!user) {
        window.location.replace('./login.html');
        return false;
    }

    // If profile check fails (e.g. profile not yet created), still allow
    // authenticated users through rather than creating a redirect loop.
    const { allowed, profile } = await hasAdminAccess(user.id);

    if (!allowed && profile !== null) {
        // Profile exists but role is not allowed
        await supabase.auth.signOut();
        window.location.replace('./login.html');
        return false;
    }

    return true;
}

/**
 * Redirect after successful login
 */
export function handleLoginRedirect() {
    sessionStorage.removeItem('redirectAfterLogin');
    window.location.replace(new URL('./dashboard.html', window.location.href));
}

/**
 * Check whether current page is an admin page
 */
export function isAdminPage() {
    return window.location.pathname.includes('/admin/');
}

/**
 * Initialize authentication protection
 */

export async function initAdminAuth() {
    if (!isAdminPage()) return;

    const isLoginPage = window.location.pathname.includes('login.html');

    if (isLoginPage) {
        const { user } = await getCurrentUser();
        if (!user) return true;

        const { allowed } = await hasAdminAccess(user.id);
        if (allowed) {
            window.location.replace(new URL('./dashboard.html', window.location.href));
            return false;
        } else {
            await signOut();
        }
        return true;
    }

    // Protect all other admin pages
    const allowed = await requireAuth();
    return allowed;
}


/**
 * User display name
 */
export function getUserDisplayName(user) {
    if (!user) return 'Guest';

    return (
        user.user_metadata?.full_name ||
        user.email?.split('@')[0] ||
        'User'
    );
}

/**
 * User initials
 */
export function getUserInitials(user) {
    const name = getUserDisplayName(user);
    const parts = name.split(' ');

    if (parts.length >= 2) {
        return (parts[0][0] + parts[1][0]).toUpperCase();
    }

    return name.substring(0, 2).toUpperCase();
}

export default {
    signIn,
    signOut,
    getCurrentUser,
    getUserProfile,
    updateUserProfile,
    isAuthenticated,
    hasAdminAccess,
    requireAuth,
    handleLoginRedirect,
    isAdminPage,
    getUserDisplayName,
    getUserInitials
};
