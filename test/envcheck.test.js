const test = require("node:test");
const assert = require("node:assert");
const { parseEnv, compare } = require("../bin/envcheck.js");

test("parses comments, export, quotes and inline comments", () => {
  const m = parseEnv('# c\nexport A=1\nB="two words"\nC=x # note\nD=\n');
  assert.deepStrictEqual(
    [...m],
    [
      ["A", "1"],
      ["B", "two words"],
      ["C", "x"],
      ["D", ""],
    ],
  );
});
test("finds missing, empty and extra", () => {
  const r = compare(parseEnv("A=\nB=\nC="), parseEnv("A=1\nB=\nZ=9"));
  assert.deepStrictEqual(r, { missing: ["C"], empty: ["B"], extra: ["Z"] });
});
