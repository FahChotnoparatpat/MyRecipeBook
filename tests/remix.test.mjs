import { describe, it, expect, beforeAll } from "vitest";
import { loadCore } from "../scripts/load-core.mjs";

let C;
beforeAll(() => { C = loadCore(); });
const plain = v => JSON.parse(JSON.stringify(v)); // objects from the core's context -> plain objects
const A = { id: "a", title: "Lemon Tart", ingredients: [
  { section: "Crust", items: ["200 g flour", "100 g butter"] },
  { section: "Filling", items: ["3 lemons", "4 eggs"] }], steps: ["Make crust", "Bake blind", "Fill and bake"] };
const B = { id: "b", title: "Berry Pie", ingredients: [
  { section: "", items: ["300 g berries", "2 tbsp sugar"] }], steps: ["Toss berries", "Bake"] };

describe("combinePicks", () => {
  it("takes whole sections from different recipes, labelled by source", () => {
    const out = plain(C.combinePicks([A, B], [
      { r: 0, k: "i", g: 0, i: 0 }, { r: 0, k: "i", g: 0, i: 1 },   // all of A's Crust
      { r: 1, k: "i", g: 0, i: 0 }, { r: 1, k: "i", g: 0, i: 1 },   // all of B's (unnamed) section
      { r: 0, k: "s", i: 0 }, { r: 1, k: "s", i: 1 }]));
    expect(out.ingredients).toEqual([
      { section: "Crust (Lemon Tart)", items: ["200 g flour", "100 g butter"] },
      { section: "Berry Pie", items: ["300 g berries", "2 tbsp sugar"] }]);
    expect(out.steps).toEqual(["Make crust", "Bake"]);
    expect(out.used).toEqual([{ id: "a", title: "Lemon Tart" }, { id: "b", title: "Berry Pie" }]);
  });
  it("keeps the original section names when only one recipe contributes ingredients", () => {
    const out = plain(C.combinePicks([A, B], [{ r: 0, k: "i", g: 1, i: 0 }, { r: 1, k: "s", i: 0 }]));
    expect(out.ingredients).toEqual([{ section: "Filling", items: ["3 lemons"] }]);
    expect(out.used.map(u => u.id)).toEqual(["a", "b"]);
  });
  it("lists only the recipes something was taken from", () => {
    const out = plain(C.combinePicks([A, B], [{ r: 1, k: "i", g: 0, i: 1 }]));
    expect(out.used).toEqual([{ id: "b", title: "Berry Pie" }]);
  });
  it("ignores picks that point nowhere, and duplicates", () => {
    const out = plain(C.combinePicks([A], [{ r: 5, k: "i", g: 0, i: 0 }, { r: 0, k: "i", g: 9, i: 0 }, { r: 0, k: "s", i: 99 },
      { r: 0, k: "s", i: 1 }, { r: 0, k: "s", i: 1 }, null, "x"]));
    expect(out.ingredients).toEqual([]);
    expect(out.steps).toEqual(["Bake blind"]);
  });
});
