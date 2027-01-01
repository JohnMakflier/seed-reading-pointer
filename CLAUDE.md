# Contributor notes

Use `sh setup.sh` to check syntax and run tests with Node.js 22 or newer.
For tests alone use `node --test`. No dependency installation is required.

- `index.js` owns DOM measurement, frame scheduling, observers and cleanup.
- `geometry.js` computes placement in CSS pixels from rectangle inputs.
- `test/` contains geometry tests and a simulated browser lifecycle.
- `example/index.html` exercises reading direction and keyboard controls.

Keep placement independent of the DOM. Maintain the gap outside the text
column and hide the marker when space runs out. Keep the marker decorative
and transparent to pointer events. Include a regression test with any fix.
Check the example in a browser after changes to rendering or interaction.
