'use strict';

window.EllieVaccinations = (() => {
  const kind = 'vaccination';
  const groups = [
    { value: 'scheduled', label: 'Scheduled' },
    { value: 'review', label: 'Check card' },
    { value: 'given', label: 'Given' },
  ];
  const isRecord = item => item?.kind === kind;
  const text = (value, limit) => typeof value === 'string' ? value.trim().slice(0, limit) : '';

  function normalizeRecord(item, parseDate) {
    const title = text(item.title, 60);
    const child = text(item.child, 40);
    const { status } = item;
    const dueDate = item.dueDate || '';
    const givenDate = item.givenDate || '';
    const given = parseDate(givenDate);
    if (!title || !child || !groups.some(group => group.value === status)) {
      throw new Error('Enter a child, a vaccine or visit name, and a status.');
    }
    if ((dueDate && !parseDate(dueDate)) || (givenDate && !given)) {
      throw new Error('Enter valid dates from the vaccination card.');
    }
    if (given && given > new Date()) throw new Error('The date given must be today or earlier.');
    if (status === 'given' && !given) throw new Error('Enter the date this dose was given.');
    if (status === 'scheduled' && (!dueDate || given)) {
      throw new Error('For a scheduled dose, enter its due date. Choose Given if the dose was administered.');
    }
    return {
      id: item.id, kind, title, child,
      color: ['blue', 'pink'].includes(item.color) ? item.color : 'other',
      status, dueDate, givenDate, date: givenDate || dueDate,
      category: 'baby', mode: 'elapsed',
      dose: text(item.dose, 40), brand: text(item.brand, 100), batch: text(item.batch, 60),
      site: text(item.site, 60), notes: text(item.notes, 400),
      createdAt: Number.isFinite(item.createdAt) ? item.createdAt : Date.now(),
    };
  }

  function setup({ getItems, updateItems, accountEmail, redraw, parseDate, fmtDate, newId, announce }) {
    const $ = selector => document.querySelector(selector);
    const form = $('#vaccinationForm');
    const sheet = $('#vaccinationSheet');
    const childNav = $('#vaccinationChildren');
    const childrenList = $('#vaccinationChildNames');
    const importStatus = $('#vaccinationImportStatus');
    const formError = $('#vaccinationFormError');
    const records = () => getItems().filter(isRecord);
    let selectedChild = '';
    let editingId = null;
    let opener = null;

    function makeCard(item) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'vaccination-card';
      card.dataset.color = item.color;
      card.dataset.vaccination = item.id;
      const title = document.createElement('strong');
      title.textContent = item.title;
      const detail = document.createElement('span');
      detail.className = 'vaccination-card__detail';
      detail.textContent = [item.child, item.dose, item.brand].filter(Boolean).join(' · ');
      const date = document.createElement('span');
      date.className = 'vaccination-card__date';
      const due = parseDate(item.dueDate);
      const given = parseDate(item.givenDate);
      date.textContent = item.status === 'given' && given ? fmtDate(given)
        : item.status === 'scheduled' && due ? fmtDate(due) : 'Review details';
      card.append(title, detail, date);
      card.addEventListener('click', () => open(item, card));
      return card;
    }

    function render() {
      const all = records();
      const children = new Map(all.map(item => [item.child, item.color]));
      const focused = childNav.contains(document.activeElement) ? document.activeElement.dataset.child : undefined;
      if (!children.has(selectedChild)) selectedChild = '';
      childNav.hidden = !children.size;
      const filters = [['', 'other'], ...children.entries()].map(([child, color]) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'seg vaccination-filter';
        button.dataset.child = child;
        button.dataset.color = color;
        button.setAttribute('aria-pressed', String(child === selectedChild));
        button.textContent = child || 'All children';
        button.addEventListener('click', () => {
          selectedChild = child;
          render();
        });
        return button;
      });
      childNav.replaceChildren(...filters);
      if (focused !== undefined) filters.find(button => button.dataset.child === focused)?.focus();
      childrenList.replaceChildren(...Array.from(children.keys(), name => new Option(name)));

      const visible = all.filter(item => !selectedChild || item.child === selectedChild);
      const sections = [];
      for (const group of groups) {
        const rows = visible.filter(item => item.status === group.value);
        if (!rows.length) continue;
        rows.sort((first, second) => group.value === 'given'
          ? second.givenDate.localeCompare(first.givenDate) : first.dueDate.localeCompare(second.dueDate));
        const section = document.createElement('section');
        const heading = document.createElement('h2');
        heading.textContent = group.label;
        const list = document.createElement('div');
        list.className = 'list';
        list.replaceChildren(...rows.map(makeCard));
        section.append(heading, list);
        sections.push(section);
      }
      $('#vaccinationGroups').replaceChildren(...sections);
      $('#vaccinationEmpty').hidden = Boolean(sections.length);
    }

    function open(item, source = $('#addBtn')) {
      opener = source;
      editingId = item?.id ?? null;
      const child = item?.child || selectedChild;
      const color = item?.color || records().find(record => record.child === child)?.color || 'blue';
      form.reset();
      for (const [name, value] of Object.entries({ ...item, child, color })) {
        const field = form.elements.namedItem(name);
        if (field) field.value = value;
      }
      $('#vaccinationSheetTitle').textContent = item ? 'Edit vaccination' : 'New vaccination';
      $('#deleteVaccinationBtn').hidden = !item;
      formError.hidden = true;
      sheet.showModal();
      form.scrollTop = 0;
      $('#vaccinationSheetTitle').focus();
    }

    form.elements.namedItem('child').addEventListener('change', event => {
      const entered = event.target.value.trim().toLocaleLowerCase();
      const existing = records().find(item => item.child.toLocaleLowerCase() === entered);
      if (!existing) return;
      event.target.value = existing.child;
      form.elements.namedItem('color').value = existing.color;
    });
    form.addEventListener('input', () => { formError.hidden = true; });
    form.addEventListener('submit', event => {
      event.preventDefault();
      let record;
      try {
        const existing = records().find(item => item.id === editingId);
        if (editingId && !existing) throw new Error('This record was removed on another device.');
        const fields = Object.fromEntries(new FormData(form));
        record = normalizeRecord({ ...fields, id: existing?.id ?? newId(), createdAt: existing?.createdAt }, parseDate);
        const saved = updateItems(current => existing
          ? current.map(item => item.id === editingId ? record : item) : [...current, record]);
        if (!saved) throw new Error('Ellie couldn’t save the vaccination record. Try again.');
      } catch (error) {
        formError.textContent = error.message;
        formError.hidden = false;
        return;
      }
      if (selectedChild && record.child !== selectedChild) selectedChild = record.child;
      redraw();
      sheet.close();
      announce('Vaccination record saved');
    });
    $('#cancelVaccinationBtn').addEventListener('click', () => sheet.close());
    $('#deleteVaccinationBtn').addEventListener('click', () => {
      if (!editingId || !confirm('Delete this vaccination record?')) return;
      if (!updateItems(current => current.filter(item => item.id !== editingId))) {
        formError.textContent = 'Ellie couldn’t delete the vaccination record. Try again.';
        formError.hidden = false;
        return;
      }
      redraw();
      sheet.close();
      announce('Vaccination record deleted');
    });
    sheet.addEventListener('close', () => {
      if (opener?.isConnected) opener.focus();
      else {
        const recordButton = [...$('#vaccinationGroups').querySelectorAll('button')]
          .find(button => button.dataset.vaccination === editingId);
        (recordButton || $('#addBtn')).focus();
      }
    });

    function reportImport(message, isError = false) {
      importStatus.textContent = message;
      importStatus.hidden = false;
      importStatus.toggleAttribute('data-error', isError);
    }

    async function importFile(file) {
      let incoming;
      try {
        const data = JSON.parse(await file.text());
        if (data?.app !== 'ellie-vaccinations' || !Array.isArray(data.items) || !data.items.length
          || !data.items.every(item => isRecord(item) && typeof item.id === 'string' && item.id.length > 0 && item.id.length <= 120)) {
          throw new Error('Invalid vaccination import');
        }
        incoming = [...new Map(data.items.map(item => [item.id, normalizeRecord(item, parseDate)])).values()];
      } catch {
        reportImport('Choose an Ellie vaccination records file with valid entries.', true);
        return;
      }
      const existing = new Set(getItems().map(item => item.id));
      const additions = incoming.filter(item => !existing.has(item.id));
      if (!additions.length) {
        reportImport('These records are already in Ellie.');
        return;
      }
      const email = accountEmail();
      const destination = email ? `your account (${email})` : 'this device';
      const label = `${additions.length} vaccination ${additions.length === 1 ? 'record' : 'records'}`;
      if (!confirm(`Import ${label} into ${destination}?`)) return;
      if (!updateItems(current => {
        const ids = new Set(current.map(item => item.id));
        return [...current, ...additions.filter(item => !ids.has(item.id))];
      })) {
        reportImport('Ellie couldn’t save the vaccination records. Try again.', true);
        return;
      }
      selectedChild = '';
      redraw();
      reportImport(`Imported ${label}.`);
    }

    const fileInput = $('#vaccinationFile');
    $('#importVaccinationsBtn').addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', () => {
      const [file] = fileInput.files;
      if (file) void importFile(file);
      fileInput.value = '';
    });
    return { open, render };
  }

  return { isRecord, normalizeRecord, setup };
})();
