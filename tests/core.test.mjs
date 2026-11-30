import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import { loadCore } from "../scripts/load-core.mjs";

let C;
beforeAll(() => { C = loadCore(); });
const v0 = () => JSON.parse(fs.readFileSync(new URL("./fixtures/v0-recipe.json", import.meta.url), "utf8"));

describe("quantity scaling", () => {
  it("formats fractions, mixed numbers and large numbers", () => {
    expect(C.fmtNum(0.5)).toBe("½");
    expect(C.fmtNum(1.5)).toBe("1 ½");
    expect(C.fmtNum(0.25 * 3)).toBe("¾");
    expect(C.fmtNum(12.4)).toBe("12");
    expect(C.fmtNum(0)).toBe("0");
  });
  it("scales mixed numbers, unicode fractions and ranges", () => {
    expect(C.splitQty("1 1/2 cups flour", 2)).toEqual({ qty: "3", rest: " cups flour" });
    expect(C.splitQty("½ cup milk", 3)).toEqual({ qty: "1 ½", rest: " cup milk" });
    expect(C.splitQty("2-3 cloves garlic", 2)).toEqual({ qty: "4–6", rest: " cloves garlic" });
    expect(C.splitQty("salt to taste", 2)).toEqual({ qty: "", rest: "salt to taste" });
  });
  it("never prints NaN or an empty quantity", () => {
    for (const line of ["1/2 tsp", "0.5 cup", "1½ cups", "10 g", ".25 cup"]) {
      for (const f of [0.5, 1, 2, 3]) {
        const { qty } = C.splitQty(line, f);
        expect(qty).not.toMatch(/NaN|undefined/);
        expect(qty.length).toBeGreaterThan(0);
      }
    }
  });
});

describe("ingredient text", () => {
  it("round-trips sections through the editor text", () => {
    const groups = [{ section: "", items: ["2 eggs"] }, { section: "Sauce", items: ["1 tbsp soy", "1 tsp honey"] }];
    expect(C.textToIng(C.ingToText(groups))).toEqual(groups);
  });
  it("strips bullets and supports # headings", () => {
    expect(C.textToIng("- 1 onion\n# Topping\n• feta")).toEqual([
      { section: "", items: ["1 onion"] }, { section: "Topping", items: ["feta"] }]);
  });
});

describe("sources", () => {
  it("classifies hosts", () => {
    expect(C.sourceTypeFor("https://www.instagram.com/reel/abc")).toBe("social");
    expect(C.sourceTypeFor("https://someone.substack.com/p/soup")).toBe("substack");
    expect(C.sourceTypeFor("https://www.seriouseats.com/x")).toBe("web");
    expect(C.sourceTypeFor("not a url")).toBe("web");
  });
  it("keeps only https links and safe images", () => {
    expect(C.safeUrl("javascript:alert(1)")).toBe("");
    expect(C.safeUrl("http://x.com")).toBe("");
    expect(C.safeImg("/_blob/abc")).toBe("/_blob/abc");
    expect(C.safeImg("data:image/png;base64,xx")).toBe("");
  });
});

describe("normalizeRecipe — validated reads and the format version", () => {
  it("reads a v0 record (no `v`) without losing anything, and stamps the current version", () => {
    const r = C.normalizeRecipe(v0());
    const src = v0();
    expect(r.v).toBe(C.FORMAT_VERSION);
    for (const k of ["id", "title", "description", "sourceType", "servings", "prepTime", "cookTime", "totalTime", "notes", "course", "cuisine", "createdAt", "example", "favorite"])
      expect(r[k]).toEqual(src[k]);
    expect(r.ingredients).toEqual(src.ingredients);
    expect(r.tags).toEqual(src.tags);
    expect(r.cookbooks).toEqual(src.cookbooks);
  });
  it("refuses a record from a newer format version (returns null, so it is skipped, not overwritten)", () => {
    expect(C.normalizeRecipe({ ...v0(), v: C.FORMAT_VERSION + 1 })).toBeNull();
  });
  it("refuses things that are not records", () => {
    for (const bad of [null, "text", 42, [1, 2]]) expect(C.normalizeRecipe(bad)).toBeNull();
  });
});

describe("normalizeGrocery", () => {
  it("reads a v0 grocery item and stamps the version", () => {
    const g = C.normalizeGrocery({ text: " 2 lemons ", bought: true, boughtAt: 5, recipeId: "r1", recipeTitle: "Tart", createdAt: 3 }, "g1");
    expect(g).toEqual({ id: "g1", text: "2 lemons", bought: true, boughtAt: 5, recipeId: "r1", recipeTitle: "Tart", createdAt: 3, v: C.FORMAT_VERSION });
  });
  it("skips empty, malformed and newer items", () => {
    expect(C.normalizeGrocery({ text: "   " }, "g")).toBeNull();
    expect(C.normalizeGrocery("milk", "g")).toBeNull();
    expect(C.normalizeGrocery({ text: "milk", v: C.FORMAT_VERSION + 1 }, "g")).toBeNull();
  });
});

describe("backup and restore", () => {
  const data = () => ({
    recipes: [C.normalizeRecipe(v0())],
    cookbooks: ["Weeknight"],
    grocery: [C.normalizeGrocery({ text: "milk", createdAt: 1 }, "g1")]
  });
  it("makes a versioned backup that restores to the same data", () => {
    const b = C.makeBackup(data(), Date.UTC(2026, 10, 30));
    expect(b.app).toBe("clip-and-cook");
    expect(b.version).toBe(C.BACKUP_VERSION);
    expect(b.exportedAt).toBe("2026-11-30T00:00:00.000Z");
    const back = C.parseBackup(JSON.stringify(b));
    expect(back.ok).toBe(true);
    expect(back.recipes).toEqual(data().recipes);
    expect(back.cookbooks).toEqual(["Weeknight"]);
    expect(back.grocery).toEqual(data().grocery);
    expect(back.skipped).toBe(0);
  });
  it("refuses a backup from a newer version of the app", () => {
    const b = { ...C.makeBackup(data(), 0), version: C.BACKUP_VERSION + 1 };
    const r = C.parseBackup(JSON.stringify(b));
    expect(r.ok).toBe(false);
    expect(r.error).toMatch(/newer/i);
  });
  it("refuses damaged and foreign files without throwing", () => {
    for (const text of ["", "{not json", "[]", JSON.stringify({ app: "other", version: 1, recipes: [] }), JSON.stringify({ app: "clip-and-cook", version: 1, recipes: "x" })]) {
      const r = C.parseBackup(text);
      expect(r.ok).toBe(false);
      expect(typeof r.error).toBe("string");
    }
  });
  it("skips bad records inside a good file and counts them", () => {
    const b = C.makeBackup(data(), 0);
    b.recipes.push("garbage", { title: "no id" }, { ...v0(), id: "newer", v: 99 });
    b.grocery.push({ id: "g2", text: "" });
    const r = C.parseBackup(JSON.stringify(b));
    expect(r.ok).toBe(true);
    expect(r.recipes.map(x => x.id)).toEqual(["ex-gochujang-noodles"]);
    expect(r.skipped).toBe(4);
  });
});
