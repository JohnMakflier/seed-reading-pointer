# Contributing

Bug reports, documentation fixes and examples in new languages are welcome.
For a layout issue, start with a small page using invented text. Include the
browser version, viewport dimensions, writing direction and steps needed
to reproduce the behavior. Remove personal information from screenshots.

## Local checks

1. Use Node.js 22 or newer. Run `sh setup.sh` from the repository root.
2. Add a regression test in `test/` for changes to placement or lifecycle.
3. Serve the [demo](example/index.html) using the [README](README.md).
   Test both writing directions, wrapped text and keyboard navigation.
   Verify that Clear hides the pointer and Next clue restores it.
4. For a change to tracking, check scrolling, a narrow viewport, removal of
   the selected element and cleanup on component removal.

Keep changes focused. Describe what changed, how to reproduce the previous
behavior and what you verified. Identify any browser or device still untested.
Use synthetic examples and keep credentials, private logs and identifying
details out of issues and commits.

Contributions are distributed under the [MIT license](LICENSE).
