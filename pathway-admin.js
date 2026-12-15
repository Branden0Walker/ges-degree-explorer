'use strict';
(() => {
  const $ = id => document.getElementById(id);
  let courses = [];
  let pathways = {};
  let original = {};
  let selectedCourse = '';
  const clone = value => JSON.parse(JSON.stringify(value));
  const isValidName = name => typeof name === 'string' && name.trim().length > 0 && name.trim().length <= 100;
  const option = (value, text) => { const o = document.createElement('option'); o.value = value; o.textContent = text; return o; };
  const courseExists = code => courses.some(c => c.code === code);
  const unique = codes => [...new Set(codes)];
  const names = () => Object.keys(pathways);
  const showMessage = (id, text) => { $(id).textContent = text; };

  function renderCourseOptions() {
    const query = $('courseSearch').value.trim().toLowerCase();
    const filtered = courses.filter(c => (c.code + ' ' + c.title).toLowerCase().includes(query));
    const selector = $('courseSelect');
    selector.replaceChildren();
    for (const c of filtered) selector.append(option(c.code, c.code + ' · ' + c.title));
    if (filtered.some(c => c.code === selectedCourse)) selector.value = selectedCourse;
    else selectedCourse = filtered[0]?.code || '';
    renderChecks();
  }

  function renderChecks() {
    selectedCourse = $('courseSelect').value || '';
    const course = courses.find(c => c.code === selectedCourse);
    $('courseInfo').textContent = course ? `${course.code} · ${course.title}` : 'No matching course.';
    const host = $('themeChecks'); host.replaceChildren();
    for (const name of names()) {
      const label = document.createElement('label');
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox'; checkbox.value = name;
      checkbox.checked = (pathways[name] || []).includes(selectedCourse);
      checkbox.disabled = !selectedCourse;
      label.append(checkbox, document.createTextNode(name)); host.append(label);
    }
  }

  function applyCourse() {
    if (!selectedCourse || !courseExists(selectedCourse)) return showMessage('courseMessage', 'Select a valid course first.');
    const checked = new Set([...$('themeChecks').querySelectorAll('input:checked')].map(x => x.value));
    for (const name of names()) {
      const previous = pathways[name].filter(code => code !== selectedCourse);
      if (checked.has(name)) previous.push(selectedCourse);
      pathways[name] = unique(previous);
    }
    showMessage('courseMessage', `${selectedCourse} assigned to ${checked.size} theme(s) locally. Download pathways.json to publish.`);
    renderThemeCourses(); renderSummary();
  }

  function renderThemeOptions(preferred) {
    const selector = $('themeSelect'); selector.replaceChildren();
    for (const name of names()) selector.append(option(name, name));
    if (preferred && Object.hasOwn(pathways, preferred)) selector.value = preferred;
    renderThemeCourses(); renderChecks(); renderSummary();
  }

  function renderThemeCourses() {
    const name = $('themeSelect').value;
    $('renameTheme').value = name || '';
    const host = $('themeCourses'); host.replaceChildren();
    for (const code of pathways[name] || []) {
      const row = document.createElement('li');
      const course = courses.find(c => c.code === code);
      const title = document.createElement('span'); title.textContent = course ? `${code} · ${course.title}` : `${code} · Not in current course catalogue`;
      const button = document.createElement('button'); button.type = 'button'; button.className = 'secondary'; button.textContent = 'Remove';
      button.addEventListener('click', () => {
        pathways[name] = pathways[name].filter(x => x !== code);
        renderThemeCourses(); renderChecks(); renderSummary();
        showMessage('themeMessage', `${code} removed from ${name} locally.`);
      });
      row.append(title, button); host.append(row);
    }
    if (!host.children.length) { const p = document.createElement('li'); p.textContent = 'No courses assigned.'; host.append(p); }
  }

  function createTheme() {
    const name = $('newTheme').value.trim();
    if (!isValidName(name)) return showMessage('themeMessage', 'Enter a theme name of 1–100 characters.');
    if (names().some(n => n.toLowerCase() === name.toLowerCase())) return showMessage('themeMessage', 'That theme already exists.');
    pathways[name] = []; $('newTheme').value = '';
    renderThemeOptions(name); showMessage('themeMessage', `Created ${name} locally.`);
  }

  function renameTheme() {
    const oldName = $('themeSelect').value, newName = $('renameTheme').value.trim();
    if (!oldName) return showMessage('themeMessage', 'Select a theme first.');
    if (!isValidName(newName)) return showMessage('themeMessage', 'Enter a valid theme name.');
    if (newName !== oldName && names().some(n => n.toLowerCase() === newName.toLowerCase())) return showMessage('themeMessage', 'That name already exists.');
    if (newName === oldName) return;
    const next = {};
    for (const [name, codes] of Object.entries(pathways)) next[name === oldName ? newName : name] = codes;
    pathways = next; renderThemeOptions(newName);
    showMessage('themeMessage', `Renamed ${oldName} to ${newName} locally.`);
  }

  function deleteTheme() {
    const name = $('themeSelect').value;
    if (!name) return;
    if (!confirm(`Delete "${name}" and its ${pathways[name].length} course assignments?`)) return;
    delete pathways[name]; renderThemeOptions(); showMessage('themeMessage', `Deleted ${name} locally.`);
  }

  function renderSummary() {
    const n = names().length, links = Object.values(pathways).reduce((sum, list) => sum + list.length, 0);
    $('summary').textContent = `${n} Areas of Interest · ${links} course-theme assignments. A course may belong to multiple themes.`;
  }

  function download() {
    // Preserve the original schema: object of theme names -> arrays of course codes.
    const cleaned = {};
    for (const [name, codes] of Object.entries(pathways)) cleaned[name] = unique(codes);
    const blob = new Blob([JSON.stringify(cleaned, null, 2) + '\n'], {type:'application/json'});
    const url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = 'pathways.json'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showMessage('downloadMessage', 'Downloaded pathways.json. Upload it to data/pathways.json in GitHub after review.');
  }

  async function start() {
    try {
      const [cr, pr] = await Promise.all([fetch('data/courses.json', {cache:'no-store'}), fetch('data/pathways.json', {cache:'no-store'})]);
      if (!cr.ok || !pr.ok) throw Error(`Failed to load data: courses=${cr.status}, pathways=${pr.status}`);
      courses = await cr.json(); pathways = await pr.json();
      if (!Array.isArray(courses) || !pathways || Array.isArray(pathways) || typeof pathways !== 'object') throw Error('Invalid JSON data format');
      if (Object.values(pathways).some(v => !Array.isArray(v))) throw Error('Every pathway must contain an array of course codes');
      original = clone(pathways); courses.sort((a,b) => a.code.localeCompare(b.code));
      $('courseSelect').addEventListener('change', renderChecks);
      $('courseSearch').addEventListener('input', renderCourseOptions);
      $('applyCourse').addEventListener('click', applyCourse);
      $('themeSelect').addEventListener('change', renderThemeCourses);
      $('createTheme').addEventListener('click', createTheme);
      $('renameButton').addEventListener('click', renameTheme);
      $('deleteButton').addEventListener('click', deleteTheme);
      $('download').addEventListener('click', download);
      $('reset').addEventListener('click', () => { pathways = clone(original); renderThemeOptions(); renderCourseOptions(); showMessage('downloadMessage', 'Local edits discarded.'); });
      renderCourseOptions(); renderThemeOptions();
    } catch (error) { showMessage('courseMessage', 'Could not load course/pathway data: ' + error.message); }
  }
  start();
})();
