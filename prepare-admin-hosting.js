const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
const publicRoot = path.join(root, 'public');
const outputRoot = path.join(root, 'admin-hosting');
const publicSite = new URL(process.env.PUBLIC_SITE_URL || 'https://melke-properties.web.app');
if (publicSite.protocol !== 'https:' || publicSite.pathname !== '/') {
  throw new Error('PUBLIC_SITE_URL must be an HTTPS origin without a path');
}
const publicSiteUrl = publicSite.origin;

fs.rmSync(outputRoot, { recursive: true, force: true });
fs.mkdirSync(outputRoot, { recursive: true });
fs.cpSync(path.join(publicRoot, 'admin'), path.join(outputRoot, 'admin'), { recursive: true });
fs.cpSync(path.join(publicRoot, 'js'), path.join(outputRoot, 'js'), { recursive: true });
fs.mkdirSync(path.join(outputRoot, 'css'), { recursive: true });
fs.copyFileSync(
  path.join(publicRoot, 'css', 'admin-mobile.css'),
  path.join(outputRoot, 'css', 'admin-mobile.css')
);

const dashboardPath = path.join(outputRoot, 'admin', 'dashboard.html');
const dashboard = fs.readFileSync(dashboardPath, 'utf8');
if (!dashboard.includes('href="../index.html"')) {
  throw new Error('Could not find the public-site link in admin/dashboard.html');
}
fs.writeFileSync(
  dashboardPath,
  dashboard.replace('href="../index.html"', `href="${publicSiteUrl}/"`)
);

const projectsPath = path.join(outputRoot, 'admin', 'projects.html');
const projects = fs.readFileSync(projectsPath, 'utf8');
if (!projects.includes('href="../projects.html"') || !projects.includes('href="../property-details.html')) {
  throw new Error('Could not find the public preview links in admin/projects.html');
}
fs.writeFileSync(
  projectsPath,
  projects
    .replace(/href="\.\.\/projects\.html"/g, `href="${publicSiteUrl}/projects.html"`)
    .replace(/href="\.\.\/property-details\.html/g, `href="${publicSiteUrl}/property-details.html`)
);

fs.writeFileSync(
  path.join(outputRoot, 'index.html'),
  '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=/admin/login.html"><title>Admin</title></head><body><a href="/admin/login.html">Admin login</a></body></html>\n'
);

console.log(`Prepared admin Hosting files in ${outputRoot}`);
