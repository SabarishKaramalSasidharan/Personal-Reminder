'use strict';

window.EllieVaccinations = (() => {
  const kind = 'vaccination';
  const reminderLead = 10;
  const statuses = ['scheduled', 'review', 'given'];
  const isRecord = item => item?.kind === kind;
  const text = (value, limit) => typeof value === 'string' ? value.trim().slice(0, limit) : '';

  function weekAfter(date) {
    const result = new Date(date);
    result.setDate(result.getDate() + 7);
    return result;
  }

  function normalizeRecord(item, parseDate) {
    const title = text(item.title, 60);
    const child = text(item.child, 40);
    const { status } = item;
    const dueDate = item.dueDate || '';
    const givenDate = item.givenDate || '';
    const appointmentDate = item.appointmentDate || '';
    const given = parseDate(givenDate);
    if (!title || !child || !statuses.includes(status)) {
      throw new Error('Enter a child, a vaccine or visit name, and a status.');
    }
    if ((dueDate && !parseDate(dueDate)) || (givenDate && !given) || (appointmentDate && !parseDate(appointmentDate))) {
      throw new Error('Enter valid dates for the vaccination record.');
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
      appointmentDate, planWithinWeek: item.planWithinWeek === true || item.planWithinWeek === 'yes',
      category: 'baby', mode: 'elapsed',
      dose: text(item.dose, 40), brand: text(item.brand, 100), batch: text(item.batch, 60),
      site: text(item.site, 60), notes: text(item.notes, 400),
      createdAt: Number.isFinite(item.createdAt) ? item.createdAt : Date.now(),
    };
  }

  function schedule(items, day, parseDate, daysBetween) {
    return items.filter(item => isRecord(item) && item.status === 'scheduled')
      .map(item => ({ item, due: parseDate(item.dueDate) }))
      .filter(entry => entry.due)
      .map(({ item, due }) => {
        const booking = new Date(due);
        booking.setDate(booking.getDate() - reminderLead);
        booking.setHours(9, 0, 0, 0);
        const appointment = parseDate(item.appointmentDate);
        const planningEnd = item.planWithinWeek ? weekAfter(due) : null;
        const date = appointment || due;
        const days = daysBetween(day, date);
        const active = days >= 0 || Boolean(!appointment && planningEnd && planningEnd >= day);
        return { item, due, booking, appointment, planningEnd, date, days, active };
      })
      .sort((first, second) => first.date - second.date || first.item.child.localeCompare(second.item.child));
  }

  function calendarAlert(entry, uid, now = new Date()) {
    const ymd = `${entry.due.getFullYear()}${String(entry.due.getMonth() + 1).padStart(2, '0')}${String(entry.due.getDate()).padStart(2, '0')}`;
    const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    return [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Ellie//Vaccination Reminders//EN',
      'BEGIN:VEVENT', `UID:${uid}@ellie`, `DTSTAMP:${stamp}`, `DTSTART:${ymd}T090000`,
      `DTEND:${ymd}T091500`, 'SUMMARY:Vaccination due', 'TRANSP:TRANSPARENT', 'CLASS:PRIVATE',
      'DESCRIPTION:Open Ellie for the vaccination details.',
      'BEGIN:VALARM', `TRIGGER:-P${reminderLead}D`, 'ACTION:DISPLAY', 'DESCRIPTION:Book the vaccine appointment in advance.',
      'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', '',
    ].join('\r\n');
  }

  function setup({ getItems, updateItems, accountEmail, redraw, today, parseDate, daysBetween, fmtDate, newId, announce, showVaccines }) {
    const $ = selector => document.querySelector(selector);
    const form = $('#vaccinationForm');
    const sheet = $('#vaccinationSheet');
    const childNav = $('#vaccinationChildren');
    const childrenList = $('#vaccinationChildNames');
    const importStatus = $('#vaccinationImportStatus');
    const formError = $('#vaccinationFormError');
    const records = () => getItems().filter(isRecord);
    const getSchedule = items => schedule(items, today(), parseDate, daysBetween);
    let selectedChild = '';
    let editingId = null;
    let opener = null;
    let next = null;
    const canSaveCalendarAlert = entry => Boolean(entry && !entry.appointment && entry.booking > new Date());

    async function saveCalendarAlert(entry) {
      if (!canSaveCalendarAlert(entry)) return;
      const file = new File([calendarAlert(entry, newId())], 'ellie-vaccine-reminder.ics', { type: 'text/calendar' });
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file] });
          return;
        } catch (error) {
          if (error.name === 'AbortError') return;
        }
      }
      const url = URL.createObjectURL(file);
      const link = document.createElement('a');
      link.href = url;
      link.download = file.name;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      announce('Open the downloaded file in Calendar to add the alert.');
    }

    function renderNext(upcoming) {
      const feature = $('#nextVaccination');
      feature.hidden = !next;
      if (!next) delete feature.dataset.vaccination;
      if (next) {
        const { item, due, booking, appointment, planningEnd, days } = next;
        feature.dataset.color = item.color;
        feature.dataset.vaccination = item.id;
        $('#nextVaccinationTitle').textContent = item.title;
        setRecordIdentity($('#nextVaccinationChild'), item, [item.dose]);
        $('#nextVaccinationCountdown').textContent = appointment ? 'Appointment booked' : days < 0 ? 'Ready to book'
          : days === 0 ? 'Today' : `In ${days} ${days === 1 ? 'day' : 'days'}`;
        $('#nextVaccinationDue').textContent = fmtDate(due);
        const canSetAlert = canSaveCalendarAlert(next);
        const viewRecord = $('#nextVaccinationDetails');
        $('#nextVaccinationPlanLabel').textContent = appointment ? 'Booked appointment' : planningEnd ? 'Planning target' : 'Booking reminder';
        $('#nextVaccinationBooking').textContent = appointment ? fmtDate(appointment) : planningEnd ? `By ${fmtDate(planningEnd)}`
          : canSetAlert ? fmtDate(booking) : 'Book now';
        $('#nextVaccinationCalendar').hidden = !canSetAlert;
        viewRecord.className = canSetAlert ? 'text-button' : 'primary-button';
        viewRecord.textContent = appointment ? 'View record' : 'Plan appointment';
        $('#nextVaccinationHint').textContent = canSetAlert ? 'Add the file to Calendar for an alert 10 days before the due date.' : '';
        $('#nextVaccinationHint').hidden = !canSetAlert;
      }
      const home = $('#homeVaccination');
      const first = upcoming[0];
      home.hidden = !first;
      if (first) {
        $('#homeVaccinationTitle').textContent = first.item.title;
        const timing = first.appointment ? `Booked ${fmtDate(first.appointment)}`
          : first.days < 0 && first.planningEnd ? `Plan by ${fmtDate(first.planningEnd)}` : fmtDate(first.due);
        $('#homeVaccinationDate').textContent = `${first.item.child} · ${timing}`;
      }
    }

    function setRecordIdentity(container, item, fields) {
      const child = document.createElement('span');
      child.className = 'vaccination-child-label';
      child.textContent = item.child;
      container.replaceChildren(child);
      const details = fields.filter(Boolean).join(' · ');
      if (details) {
        const context = document.createElement('span');
        context.textContent = details;
        container.append(context);
      }
    }

    function makeCard(item) {
      const card = document.createElement('article');
      card.className = 'vaccination-card';
      card.dataset.color = item.color;
      const record = document.createElement('button');
      record.type = 'button';
      record.className = 'vaccination-card__record';
      record.dataset.vaccination = item.id;
      const title = document.createElement('strong');
      title.textContent = item.title;
      const detail = document.createElement('span');
      detail.className = 'vaccination-card__detail vaccination-identity';
      setRecordIdentity(detail, item, [item.dose, item.brand]);
      const date = document.createElement('span');
      date.className = 'vaccination-card__date';
      const due = parseDate(item.dueDate);
      const given = parseDate(item.givenDate);
      const appointment = parseDate(item.appointmentDate);
      date.textContent = item.status === 'given' && given ? fmtDate(given)
        : item.status === 'scheduled' && appointment ? `Booked ${fmtDate(appointment)}`
        : item.status === 'scheduled' && due ? fmtDate(due) : 'Review details';
      record.append(title, detail, date);
      record.addEventListener('click', () => open(item, record));
      card.append(record);
      if (item.status === 'scheduled') {
        const done = document.createElement('button');
        done.type = 'button';
        done.className = 'text-button vaccination-card__done';
        done.textContent = 'Mark as done';
        done.setAttribute('aria-label', `Mark as done for ${item.child}, ${item.title}`);
        done.addEventListener('click', () => openGivenForm(item, done));
        card.append(done);
      }
      return card;
    }

    function makeTimelineRecord(item) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'timeline-record';
      button.dataset.vaccination = item.id;
      button.dataset.color = item.color;
      const name = document.createElement('strong');
      name.textContent = item.title;
      const detail = document.createElement('span');
      detail.className = 'timeline-record__detail vaccination-identity';
      setRecordIdentity(detail, item, [item.dose, item.brand]);
      button.append(name, detail);
      button.addEventListener('click', () => open(item, button));
      return button;
    }

    function renderTimeline(items) {
      const byMonth = new Map();
      const given = items.filter(item => item.status === 'given' && parseDate(item.givenDate))
        .sort((first, second) => second.givenDate.localeCompare(first.givenDate));
      for (const item of given) {
        const month = item.givenDate.slice(0, 7);
        if (!byMonth.has(month)) byMonth.set(month, new Map());
        const dates = byMonth.get(month);
        if (!dates.has(item.givenDate)) dates.set(item.givenDate, []);
        dates.get(item.givenDate).push(item);
      }
      const months = [...byMonth].map(([month, dates]) => {
        const section = document.createElement('section');
        section.className = 'timeline-month';
        const heading = document.createElement('h3');
        heading.textContent = parseDate(`${month}-01`).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
        const list = document.createElement('ol');
        list.className = 'timeline-days';
        for (const [date, rows] of dates) {
          const day = document.createElement('li');
          const time = document.createElement('time');
          const parsed = parseDate(date);
          time.dateTime = date;
          time.textContent = parsed.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
          time.setAttribute('aria-label', fmtDate(parsed));
          const records = document.createElement('div');
          records.className = 'timeline-day__records';
          records.replaceChildren(...rows.map(makeTimelineRecord));
          day.append(time, records);
          list.append(day);
        }
        section.append(heading, list);
        return section;
      });
      $('#vaccinationTimelineMonths').replaceChildren(...months);
      $('#vaccinationTimeline').hidden = !months.length;
    }

    function render() {
      const all = records();
      const children = new Map(all.map(item => [item.child, item.color]));
      const focused = childNav.contains(document.activeElement) ? document.activeElement.dataset.child : undefined;
      if (!children.has(selectedChild)) selectedChild = '';
      $('#view-vaccinations').toggleAttribute('data-all-children', !selectedChild);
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
          importStatus.hidden = true;
          render();
        });
        return button;
      });
      childNav.replaceChildren(...filters);
      if (focused !== undefined) filters.find(button => button.dataset.child === focused)?.focus();
      childrenList.replaceChildren(...Array.from(children.keys(), name => new Option(name)));

      const visible = all.filter(item => !selectedChild || item.child === selectedChild);
      const plan = getSchedule(all);
      const visiblePlan = plan.filter(({ item }) => !selectedChild || item.child === selectedChild);
      const upcoming = plan.filter(entry => entry.active);
      next = visiblePlan.find(entry => entry.active) ?? null;
      renderNext(upcoming);
      $('#vaccinationPlanEmpty').hidden = !visible.length || Boolean(next);
      $('#vaccinationEmpty').hidden = Boolean(visible.length);

      const previous = new Map([...$('#vaccinationGroups').querySelectorAll('details')].map(section => [section.dataset.group, section.open]));
      const sections = [];
      const sectionsToRender = [
        { value: 'past', label: 'Past dates to check', rows: visiblePlan.filter(entry => !entry.active).map(entry => entry.item).reverse() },
        { value: 'upcoming', label: 'Later appointments and due dates', collapsible: true, rows: visiblePlan.filter(entry => entry.active && entry !== next).map(entry => entry.item) },
        { value: 'review', label: 'Check card', collapsible: true, rows: visible.filter(item => item.status === 'review') },
      ];
      for (const { value, label, rows, collapsible } of sectionsToRender) {
        if (!rows.length) continue;
        const section = document.createElement(collapsible ? 'details' : 'section');
        const heading = document.createElement(collapsible ? 'summary' : 'h2');
        heading.textContent = collapsible ? `${label} (${rows.length})` : label;
        if (collapsible) {
          section.dataset.group = value;
          section.open = previous.get(value) ?? false;
        }
        const list = document.createElement('div');
        list.className = 'list';
        list.replaceChildren(...rows.map(makeCard));
        section.append(heading, list);
        sections.push(section);
      }
      $('#vaccinationGroups').replaceChildren(...sections);
      renderTimeline(visible);
      return upcoming;
    }

    $('#homeVaccination').addEventListener('click', () => {
      selectedChild = '';
      showVaccines();
      render();
      $('#nextVaccinationDetails').focus();
    });
    $('#nextVaccinationDetails').addEventListener('click', event => {
      if (next) open(next.item, event.currentTarget);
    });
    $('#nextVaccinationGiven').addEventListener('click', event => {
      if (next) openGivenForm(next.item, event.currentTarget);
    });
    $('#nextVaccinationCalendar').addEventListener('click', () => saveCalendarAlert(next));
    $('#vaccinationCalendarBtn').addEventListener('click', () => {
      void saveCalendarAlert(getSchedule(records()).find(entry => entry.item.id === editingId));
    });

    function open(item, source = $('#addBtn')) {
      opener = source;
      editingId = item?.id ?? null;
      const child = item?.child || selectedChild;
      const color = item?.color || records().find(record => record.child === child)?.color || 'blue';
      form.reset();
      for (const [name, value] of Object.entries({ ...item, child, color })) {
        const field = form.elements.namedItem(name);
        if (!field) continue;
        if (field.type === 'checkbox') field.checked = value === true;
        else field.value = value;
      }
      $('#vaccinationSheetTitle').textContent = item ? 'Edit vaccination' : 'New vaccination';
      $('#deleteVaccinationBtn').hidden = !item;
      const planned = item && getSchedule([item])[0];
      $('#vaccinationCalendarBtn').hidden = !canSaveCalendarAlert(planned);
      refreshPlanFields();
      formError.hidden = true;
      sheet.showModal();
      form.scrollTop = 0;
      $('#vaccinationSheetTitle').focus();
    }

    function refreshPlanFields() {
      const mode = form.elements.namedItem('status').value;
      const scheduled = mode === 'scheduled';
      const completing = mode === 'given' && records().find(item => item.id === editingId)?.status !== 'given';
      const due = parseDate(form.elements.namedItem('dueDate').value);
      const allowWeek = form.elements.namedItem('planWithinWeek').checked;
      $('#vaccinationWeekOption').hidden = !scheduled;
      $('#vaccinationPlanTarget').hidden = !scheduled || !due || !allowWeek;
      if (due && allowWeek) $('#vaccinationPlanTarget').textContent = `Your planning target is ${fmtDate(weekAfter(due))}.`;
      $('#recordVaccinationGiven').hidden = !editingId || mode === 'given';
      $('#vaccinationSaveBtn').textContent = completing ? 'Confirm given' : 'Save';
    }

    function recordGivenDraft() {
      form.elements.namedItem('status').value = 'given';
      $('#vaccinationCalendarBtn').hidden = true;
      refreshPlanFields();
      form.elements.namedItem('givenDate').focus();
    }

    function openGivenForm(item, source) {
      open(item, source);
      recordGivenDraft();
    }

    $('#recordVaccinationGiven').addEventListener('click', recordGivenDraft);
    form.addEventListener('change', refreshPlanFields);

    form.elements.namedItem('child').addEventListener('change', event => {
      const entered = event.target.value.trim().toLocaleLowerCase();
      const existing = records().find(item => item.child.toLocaleLowerCase() === entered);
      if (!existing) return;
      event.target.value = existing.child;
      form.elements.namedItem('color').value = existing.color;
    });
    form.addEventListener('input', () => {
      formError.hidden = true;
      $('#vaccinationCalendarBtn').hidden = true;
    });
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
      if (opener?.isConnected && !opener.closest('[hidden]')) opener.focus();
      else {
        const recordButton = [...$('#view-vaccinations').querySelectorAll('button[data-vaccination]')]
          .find(button => button.dataset.vaccination === editingId && !button.closest('details:not([open])'));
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

  return { isRecord, normalizeRecord, setup, reminderLead, schedule, calendarAlert };
})();
