import { test } from "node:test";
import assert from "node:assert/strict";
import { createReadingPointer } from "../index.js";

function fixture() {
  const listeners = new Map();
  const frames = new Map();
  const observers = [];
  let seq = 0;
  const events = {
    addEventListener: (k, callback) => listeners.set(k, callback),
    removeEventListener(k, callback) {
      assert.equal(listeners.get(k), callback);
      listeners.delete(k);
    }
  };
  class Observer {
    constructor(cb) { this.cb = cb; observers.push(this); }
    observe() {}
    unobserve() {}
    disconnect() { this.stopped = true; }
  }
  class Element {}
  const dot = { style: {}, setAttribute(key, value) { this[key] = value; }, remove() { this.removed = true; } };
  const doc = {
    body: { append: el => assert.equal(el, dot) },
    createElement: () => dot,
    fonts: events,
    documentElement: { clientWidth: 360, clientHeight: 640 },
    defaultView: {
      ...events, Element, MutationObserver: Observer, ResizeObserver: Observer,
      getComputedStyle: () => ({ direction: "ltr", visibility: "visible", overflowX: "visible", overflowY: "visible" }),
      requestAnimationFrame(fn) { frames.set(++seq, fn); return seq; },
      cancelAnimationFrame: id => frames.delete(id)
    }
  };
  const target = Object.assign(new Element(), {
    isConnected: true, y: 90,
    getClientRects() { return [{ top: this.y, bottom: this.y + 16, left: 60, right: 190 }]; }
  });
  const column = Object.assign(new Element(), {
    ownerDocument: doc, contains: el => el === target,
    getBoundingClientRect: () => ({ left: 40, right: 320, top: 0, bottom: 600, height: 600, width: 280 })
  });
  target.parentElement = column;
  function flush() {
    const jobs = [...frames.values()];
    frames.clear();
    jobs.forEach(fn => fn());
  }
  return { dot, target, column, listeners, frames, observers, flush };
}

test("follows a moving highlight without intercepting input", () => {
  const f = fixture();
  const pointer = createReadingPointer(f.column);
  pointer.pointTo(f.target);
  pointer.refresh();
  assert.equal(f.frames.size, 1);
  f.flush();
  assert.equal(f.dot["aria-hidden"], "true");
  assert.equal(f.dot.style.pointerEvents, "none");
  assert.equal(f.dot.style.transform, "translate(328px,90px)");
  f.target.y = 140;
  f.listeners.get("scroll")();
  f.flush();
  assert.equal(f.dot.style.transform, "translate(328px,140px)");
  f.target.isConnected = false;
  f.observers[1].cb();
  f.flush();
  assert.equal(f.dot.style.display, "none");
  pointer.destroy();
});
test("clear cancels work and destroy releases listeners and observers", () => {
  const f = fixture();
  const pointer = createReadingPointer(f.column);
  pointer.pointTo(f.target);
  pointer.clear();
  assert.equal(f.frames.size, 0);
  pointer.pointTo(f.target);
  pointer.destroy();
  pointer.destroy();
  assert.equal(f.dot.removed, true);
  assert.equal(f.frames.size, 0);
  assert.equal(f.listeners.size, 0);
  assert.ok(f.observers.every(o => o.stopped));
  assert.throws(() => pointer.pointTo(f.target), /destroyed/);
});
test("rejects invalid options and targets outside the column", () => {
  const f = fixture();
  assert.throws(() => createReadingPointer(null), TypeError);
  assert.throws(() => createReadingPointer(f.column, { size: 0 }), RangeError);
  assert.throws(() => createReadingPointer(f.column, { gap: -1 }), RangeError);
  const pointer = createReadingPointer(f.column);
  assert.throws(() => pointer.pointTo(f.column), TypeError);
  assert.throws(() => pointer.pointTo({}), TypeError);
  pointer.destroy();
});
