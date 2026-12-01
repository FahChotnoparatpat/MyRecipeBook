/* A behaving fake of the claude.ai artifact runtime, for local runs only (http://localhost:4173/?fake=1).
   In-memory db with live onSnapshot, plus downloads. Never shipped: serve.mjs injects it only with ?fake=1.
   Failure injection from the console: window.__fake.failWrites = true (every set/delete rejects),
   or window.__fake.failIds = new Set(["recipes/<id>"]). Saved files land in window.__fake.saved. */
(function () {
  const store = new Map();               // "col/id" -> frozen data
  const listeners = new Set();           // {kind, path, fn}
  const fake = { failWrites: false, failIds: new Set(), saved: [], store, writes: 0 };
  window.__fake = fake;
  const wait = () => new Promise(r => setTimeout(r, 30));
  const snapDoc = (id, data) => ({ id, exists: data !== undefined, data: () => data, metadata: { fromCache: false, hasPendingWrites: false } });
  const notify = () => listeners.forEach(l => l.kind === "col" ? l.fn(colSnap(l.path)) : l.fn(snapDoc(l.path.split("/").pop(), store.get(l.path))));
  const colSnap = col => {
    const docs = [...store.entries()].filter(([k]) => k.startsWith(col + "/") && k.split("/").length === col.split("/").length + 1)
      .map(([k, v]) => snapDoc(k.split("/").pop(), v));
    return { docs, size: docs.length, empty: !docs.length, metadata: { fromCache: false, hasPendingWrites: false }, docChanges: () => [] };
  };
  const check = path => { if (fake.failWrites || fake.failIds.has(path)) throw { code: "unavailable", message: "fake failure" }; };
  const docRef = path => ({
    id: path.split("/").pop(), path,
    async get() { await wait(); return snapDoc(this.id, store.get(path)); },
    async set(data) { await wait(); check(path); fake.writes++; store.set(path, Object.freeze(JSON.parse(JSON.stringify(data)))); notify(); },
    async update(data) { await wait(); check(path); store.set(path, Object.freeze({ ...store.get(path), ...data })); notify(); },
    async delete() { await wait(); check(path); fake.writes++; store.delete(path); notify(); },
    onSnapshot(fn) { const l = { kind: "doc", path, fn }; listeners.add(l); setTimeout(() => fn(snapDoc(this.id, store.get(path))), 0); return () => listeners.delete(l); }
  });
  const db = {
    doc: docRef,
    collection: col => ({
      path: col,
      doc: id => docRef(col + "/" + (id || Math.random().toString(36).slice(2))),
      onSnapshot(fn) { const l = { kind: "col", path: col, fn }; listeners.add(l); setTimeout(() => fn(colSnap(col)), 0); return () => listeners.delete(l); }
    })
  };
  const downloads = { async save({ filename, data }) { fake.saved.push({ filename, data }); return { status: "saved" }; } };
  // Fake Claude: records each prompt in fake.prompts and answers with fake.sampleReply (set it from the console).
  fake.prompts = []; fake.sampleReply = { title: "Fake reply" };
  const sample = Object.assign(async prompt => { fake.prompts.push(prompt); await wait(); return { text: JSON.stringify(fake.sampleReply), truncated: false }; }, {
    json: async prompt => { fake.prompts.push(prompt); await new Promise(r => setTimeout(r, fake.sampleDelay || 30)); return JSON.parse(JSON.stringify(fake.sampleReply)); },
    limits: async () => ({ maxPromptBytes: 262144 })
  });
  // Seed: one readable recipe, one from a "newer" format, one damaged.
  store.set("recipes/seed-1", Object.freeze({ title: "Seed Soup", ingredients: [{ section: "", items: ["1 onion"] }], steps: ["Simmer"], cookbooks: ["Weeknight"], createdAt: 1 }));
  store.set("recipes/seed-newer", Object.freeze({ title: "From the future", v: 99, createdAt: 2 }));
  store.set("recipes/seed-bad", Object.freeze({ title: "Broken", ingredients: [null], remixOf: [null], createdAt: 3 }));
  store.set("meta/cookbooks", Object.freeze({ names: ["Weeknight", "Empty book"], v: 1 }));
  store.set("recipes/seed-tart", Object.freeze({ title: "Lemon Tart", v: 1, createdAt: 4, course: "Dessert", tags: ["citrus"],
    ingredients: [{ section: "Crust", items: ["200 g flour", "100 g butter"] }, { section: "Filling", items: ["3 lemons", "4 eggs"] }],
    steps: ["Make the crust", "Bake blind 15 min", "Fill and bake 25 min"] }));
  store.set("recipes/seed-pie", Object.freeze({ title: "Berry Pie", v: 1, createdAt: 5, course: "Dessert", tags: ["berries"],
    ingredients: [{ section: "", items: ["300 g berries", "2 tbsp sugar"] }], steps: ["Toss the berries with sugar", "Bake 30 min"] }));
  window.claude = { use: async name => ({ db, downloads, sample })[name] || null };
})();
