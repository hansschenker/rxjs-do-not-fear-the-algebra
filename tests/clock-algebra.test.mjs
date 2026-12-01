import test from 'node:test';
import assert from 'node:assert/strict';
import { add, advance, angle, concept, concepts, displayHour, inverse, mod, nextBeat, point } from '../components/clock-algebra.mjs';

for (const size of [12, 5]) {
  test('Clock algebra modulo ' + size + ': closure, identity, inverses, commutativity, associativity', () => {
    for (let a = 1; a <= size; a++) {
      assert.equal(add(a, size, size), a);
      assert.equal(add(size, a, size), a);
      assert.equal(add(a, inverse(a, size), size), size);
      assert.equal(add(inverse(a, size), a, size), size);
      for (let b = 1; b <= size; b++) {
        const result = add(a, b, size);
        assert.ok(result >= 1 && result <= size);
        assert.equal(result, add(b, a, size));
        for (let c = 1; c <= size; c++) {
          assert.equal(add(result, c, size), add(a, add(b, c, size), size));
        }
      }
    }
  });
}
test('The two opening puzzles use the same modular addition rule', () => {
  assert.equal(add(9, 5, 12), 2);
  assert.equal(add(1, 2, 5), 3);
  assert.equal(concept(1), 'Description');
  assert.equal(concept(2), 'Connection');
  assert.equal(concept(3), 'Execution');
  assert.equal(concept(4), 'Distribution');
  assert.equal(concept(5), 'Consumption');
  assert.equal(add(4, 1, 5), 5);
  assert.equal(add(5, 2, 5), 2);
  assert.equal(displayHour(0, 5), 5);
  assert.equal(mod(-1, 5), 4);
});
test('Clock orientation preserves arithmetic and places Description at 12 o’clock', () => {
  assert.equal(angle(12, 12, 12), 0);
  assert.equal(angle(1, 5, 1), 0);
  assert.equal(angle(2, 5, 1), 2 * Math.PI / 5);
  assert.deepEqual(point(1, 5, 1, 100), { x: 240, y: 90 });
  assert.deepEqual(point(12, 12, 12, 100), { x: 240, y: 90 });
});
test('Five-beat rhythm returns to the start; reset is explicit', () => {
  let hour = 1;
  const visited = [];
  for (let i = 0; i < 5; i++) {
    visited.push(concept(hour));
    hour = advance(hour, 'step');
  }
  assert.deepEqual(visited, concepts);
  assert.equal(hour, 1);
  assert.equal(nextBeat(5), 1);
  assert.equal(advance(4, 'reset'), 1);
});
