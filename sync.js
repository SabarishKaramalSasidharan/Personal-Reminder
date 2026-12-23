'use strict';

/*
 * A per-account cache holds the last server snapshot and pending edits together.
 * The app reads their combined view immediately and syncs in the background.
 */
window.createEllieSync = function createEllieSync({ read, write, onItems, onStatus }) {
  const config = window.ELLIE_SYNC_CONFIG;
  const firebase = window.EllieFirebase;
  if (!config?.apiKey || !config.projectId || !firebase) return null;

  const app = firebase.initializeApp(config);
  const auth = firebase.initializeAuth(app, { persistence: firebase.browserLocalPersistence });
  // SDK error logs can include the full write payload.
  firebase.setLogLevel('silent');
  const database = firebase.getFirestore(app);
  const cacheKey = id => `ellie.firebase.${config.projectId}.${id}`;
  const load = id => read(cacheKey(id), { rows: [], pending: [] });
  let account = null;
  let running = null;
  let lastItems = '';
  let lastStatus = '';
  let confirmedCount = null;
  let confirmedVaccinationCount = 0;

  function publish() {
    if (!account) {
      lastItems = '';
      onItems(null);
      return;
    }
    const { rows, pending } = load(account.id);
    const byId = new Map(rows.map(row => [row.id, row.item]));
    pending.forEach(change => byId.set(change.id, change.item));
    const items = [...byId.values()].filter(Boolean).sort((a, b) => a.id.localeCompare(b.id));
    const snapshot = JSON.stringify(items);
    if (snapshot !== lastItems) {
      lastItems = snapshot;
      onItems(items);
    }
  }

  function status(message) {
    lastStatus = message;
    onStatus(account, message);
  }

  function setAccount(user) {
    const next = user?.emailVerified ? { id: user.uid, email: user.email } : null;
    if (next?.id !== account?.id) {
      account = next;
      confirmedCount = null;
      confirmedVaccinationCount = 0;
      lastItems = '';
      publish();
    }
    if (next) {
      if (confirmedCount === null) status('Connecting…');
      void refresh();
    } else {
      status(user ? 'Verify your email to turn on sync.' : 'Sign in with the same account on each device to sync your milestones.');
    }
  }

  function recordKey(id) {
    // Preserve old backup IDs, including characters Firestore paths cannot contain.
    return 'm-' + id.split('').map(char => char.charCodeAt(0).toString(16).padStart(4, '0')).join('');
  }

  async function exchange(id, pending) {
    const records = firebase.collection(database, 'ellieAccounts', id, 'milestones');
    for (let start = 0; start < pending.length; start += 200) {
      const group = pending.slice(start, start + 200);
      await firebase.runTransaction(database, async transaction => {
        const refs = group.map(change => firebase.doc(records, recordKey(change.id)));
        const saved = await Promise.all(refs.map(ref => transaction.get(ref)));
        group.forEach((change, index) => {
          const existing = saved[index].data();
          if (!existing || change.changed_at > existing.changed_at
              || (change.changed_at > 0 && change.changed_at === existing.changed_at && change.operation > existing.operation)) {
            transaction.set(refs[index], change);
          }
        });
      });
    }
    const snapshot = await firebase.getDocs(records);
    return snapshot.docs.map(record => record.data());
  }

  async function refresh() {
    if (!account) return false;
    if (!navigator.onLine) {
      status('Offline. Changes will sync when you reconnect.');
      return false;
    }
    if (running) return running;

    const id = account.id;
    running = (async () => {
      try {
        const { pending } = load(id);
        if (pending.length) status('Syncing…');

        // Send a snapshot of the queue. Edits made while this request runs stay queued.
        const data = await exchange(id, pending);
        if (account?.id !== id) return false;

        const sent = new Map(pending.map(change => [change.id, change]));
        const remaining = load(id).pending.filter(change => {
          const previous = sent.get(change.id);
          return !previous || previous.changed_at !== change.changed_at || previous.operation !== change.operation;
        });
        if (!write(cacheKey(id), { rows: data, pending: remaining })) {
          status('Couldn’t save the synced data on this device.');
          return false;
        }
        confirmedCount = data.filter(row => row.item !== null).length;
        confirmedVaccinationCount = data.filter(row => window.EllieVaccinations.isRecord(row.item)).length;
        publish();
        status(remaining.length ? 'Changes waiting to sync' : 'All changes synced');
        if (remaining.length) setTimeout(() => { void refresh(); }, 0);
        return remaining.length === 0;
      } catch {
        if (account?.id === id) status('Sync is unavailable. Your changes are saved on this device.');
        return false;
      }
    })();
    try {
      return await running;
    } finally {
      running = null;
      if (account && account.id !== id) void refresh();
    }
  }

  function saveChanges(next, adopting = false) {
    if (!account) return false;
    const id = account.id;
    const current = load(id);
    const pending = new Map(current.pending.map(change => [change.id, change]));
    const rows = new Map(current.rows.map(row => [row.id, row]));
    const before = new Map(current.rows.map(row => [row.id, row.item]));
    pending.forEach(change => before.set(change.id, change.item));
    const visible = [...before.values()].filter(Boolean);
    const after = new Map(next(visible).map(item => [item.id, item]));
    const ids = new Set([...before.keys(), ...after.keys()]);
    let changed = false;
    ids.forEach(entryId => {
      const item = after.get(entryId) || null;
      if (JSON.stringify(before.get(entryId) || null) === JSON.stringify(item)) return;
      const previousTime = Math.max(pending.get(entryId)?.changed_at || 0, rows.get(entryId)?.changed_at || 0);
      pending.set(entryId, {
        id: entryId,
        item,
        changed_at: adopting ? 0 : Math.max(Date.now(), previousTime + 1),
        operation: crypto.randomUUID(),
      });
      changed = true;
    });
    if (!changed) return true;
    if (!write(cacheKey(id), { rows: current.rows, pending: [...pending.values()] })) return false;
    publish();
    status(navigator.onLine ? 'Changes waiting to sync' : 'Offline. Changes will sync when you reconnect.');
    void refresh();
    return true;
  }

  status('Checking sign-in…');
  firebase.onAuthStateChanged(auth, setAccount);

  window.addEventListener('online', () => { void refresh(); });
  window.addEventListener('offline', () => {
    if (account) status('Offline. Changes will sync when you reconnect.');
  });
  window.addEventListener('storage', event => {
    if (account && event.key === cacheKey(account.id)) publish();
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) void refresh();
  });
  setInterval(() => {
    if (!document.hidden) void refresh();
  }, 20000);

  return {
    get signedIn() { return Boolean(account); },
    get needsVerification() { return Boolean(auth.currentUser && !auth.currentUser.emailVerified); },
    get canSetPassword() {
      const user = auth.currentUser;
      return Boolean(user?.emailVerified && user.uid === account?.id
        && user.providerData.some(info => info.providerId === 'google.com'));
    },
    get email() { return auth.currentUser?.email; },
    get status() { return lastStatus; },
    get confirmedCount() { return confirmedCount; },
    get confirmedVaccinationCount() { return confirmedVaccinationCount; },
    updateItems: saveChanges,
    async adopt(items) {
      const id = account?.id;
      if (!id || !await refresh() || account?.id !== id) return null;

      const queued = saveChanges(current => {
        const existing = new Set(current.map(item => item.id));
        return [...current, ...items.filter(item => !existing.has(item.id))];
      }, true);
      if (!queued || !await refresh() || account?.id !== id) return null;

      const remote = new Map(load(id).rows.map(row => [row.id, row.item]));
      const fields = [
        'title', 'date', 'category', 'mode', 'notes', 'intervalNum', 'intervalUnit', 'createdAt',
        'kind', 'child', 'color', 'status', 'dueDate', 'givenDate', 'dose', 'brand', 'batch', 'site',
      ];
      return items.filter(item => {
        const copy = remote.get(item.id);
        return copy && fields.every(field => copy[field] === item[field])
          && (copy.appointmentDate || '') === (item.appointmentDate || '')
          && Boolean(copy.planWithinWeek) === Boolean(item.planWithinWeek);
      }).length;
    },
    async signIn(email, password) {
      const { user } = await firebase.signInWithEmailAndPassword(auth, email, password);
      setAccount(user);
    },
    async signInWithGoogle() {
      const provider = new firebase.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const { user } = await firebase.signInWithPopup(auth, provider, firebase.browserPopupRedirectResolver);
      setAccount(user);
    },
    async setPassword(password) {
      const user = auth.currentUser;
      if (!user?.emailVerified || user.uid !== account?.id) throw new Error('Sign in to Ellie first');
      await firebase.updatePassword(user, password);
    },
    async createAccount(email, password) {
      const { user } = await firebase.createUserWithEmailAndPassword(auth, email, password);
      setAccount(user);
      await firebase.sendEmailVerification(user);
    },
    async checkVerification() {
      const user = auth.currentUser;
      if (!user) return false;
      await firebase.reload(user);
      if (user.emailVerified) await firebase.getIdToken(user, true);
      setAccount(user);
      return user.emailVerified;
    },
    async resendVerification() {
      await firebase.sendEmailVerification(auth.currentUser);
    },
    async resetPassword(email) {
      await firebase.sendPasswordResetEmail(auth, email);
    },
    async signOut() {
      const id = account?.id;
      if (id && load(id).pending.length) {
        await refresh();
        if (load(id).pending.length) throw new Error('Unsynced changes');
      }
      await firebase.signOut(auth);
      setAccount(null);
      if (id) write(cacheKey(id), { rows: [], pending: [] });
    },
  };
};
