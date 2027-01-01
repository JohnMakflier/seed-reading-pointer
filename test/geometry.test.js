import { test } from "node:test";
import assert from "node:assert/strict";
import { placement } from "../geometry.js";

const viewport = { width: 360, height: 640 };
const clip = { left: 0, right: 360, top: 0, bottom: 640 };
const column = { left: 40, right: 320, top: 0, bottom: 600, width: 280, height: 600 };
const line = { left: 48, right: 190, top: 80, bottom: 100 };
const place = (changes = {}, fragments = [line], rtl = false, visible = clip) =>
  placement({ ...column, ...changes }, fragments, visible, viewport, 16, 8, rtl);

test("LTR and RTL choose opposite margins", () => {
  assert.deepEqual(place(), { x: 328, y: 82 });
  assert.deepEqual(place({}, [line], true), { x: 16, y: 82 });
});
test("uses the other margin when the preferred one is tight", () => {
  assert.equal(place({ right: 352 }).x, 16);
  assert.equal(place({ left: 12 }, [line], true).x, 328);
});
test("hides rather than covering text in a full-width column", () => {
  assert.equal(place({ left: 12, right: 352 }), null);
});
test("ignores empty or collapsed content", () => {
  assert.equal(place({}, []), null);
  assert.equal(place({ height: 0 }), null);
  assert.equal(place({ width: 0 }), null);
  assert.equal(place({}, [{ ...line, bottom: line.top }]), null);
});
test("follows the first visible line in a nested scroll area", () => {
  const next = { ...line, top: 101, bottom: 129 };
  assert.deepEqual(place({}, [line, next], false, { ...clip, top: 100 }), { x: 328, y: 107 });
  assert.equal(place({}, [line, next], false, { ...clip, top: 150 }), null);
});
test("partly visible fragments use only their visible height", () => {
  assert.equal(place({}, [line], false, { ...clip, top: 90 }).y, 87);
});
test("hidden horizontal fragments do not leave stale indicators", () => {
  assert.equal(place({}, [line], false, { ...clip, left: 250 }), null);
});
test("reflow retains the requested gap and keeps both edges in bounds", () => {
  for (let room = 0; room <= 50; room++) {
    for (const rtl of [true, false]) {
      const p = place({ left: room, right: 360 - room }, [line], rtl);
      if (room < 24) assert.equal(p, null);
      else {
        assert.ok(p.x >= 0 && p.x + 16 <= 360);
        assert.equal(rtl ? room - p.x - 16 : p.x - 360 + room, 8);
      }
    }
  }
});
