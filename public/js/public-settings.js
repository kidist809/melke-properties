import { getCompanySettings } from './supabase.js';

let companySettings = null;

function applyCompanySettings(settings) {
    const isAmharic = document.documentElement.lang === 'am';
    const configuredName = isAmharic
        ? settings.company_name_am || 'መልኬ'
        : settings.company_name || 'Melke';
    const companyName = configuredName.trim()
        .replace(/ሜልኬ/g, 'መልኬ')
        .replace(/\s+(?:Properties|ፕሮፐርቲስ)$/i, '')
        .trim();
    if (companyName) {
        document.querySelectorAll('[data-company-name]').forEach((element) => {
            element.textContent = companyName;
        });
    }

    const phone = settings.phone_primary?.trim();
    if (phone) {
        document.querySelectorAll('[data-phone]').forEach((element) => {
            element.textContent = phone;
            element.href = `tel:${phone.replace(/[^\d+]/g, '')}`;
        });
    }

    const email = settings.email?.trim();
    if (email) {
        document.querySelectorAll('[data-email]').forEach((element) => {
            element.textContent = email;
            element.href = `mailto:${email}`;
        });
    }

    const telegram = settings.telegram_username?.trim().replace(/^@/, '');
    if (telegram) {
        document.querySelectorAll('[data-telegram]').forEach((element) => {
            element.href = `https://t.me/${encodeURIComponent(telegram)}`;
            if (element.textContent.trim().startsWith('@')) element.textContent = `@${telegram}`;
        });
    }
}

getCompanySettings()
    .then((settings) => {
        companySettings = settings;
        applyCompanySettings(companySettings);
        window.addEventListener('melke-language-change', () => applyCompanySettings(companySettings));
    })
    .catch((error) => console.error('Could not apply public company settings:', error));
