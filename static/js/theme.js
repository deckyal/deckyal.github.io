const selector = document.getElementById('theme');
let preference = 'auto';
try { preference = localStorage.getItem('personal-theme') || 'auto'; } catch (_) {}
if (!['auto','light','dark'].includes(preference)) preference = 'auto';
function applyTheme(value) {
  if (value === 'auto') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = value;
}
selector.value = preference;
applyTheme(preference);
selector.addEventListener('change', () => {
  applyTheme(selector.value);
  try { localStorage.setItem('personal-theme', selector.value); } catch (_) {}
});
