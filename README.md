# Seed Reading Pointer

Give readers a visual cue beside a highlighted phrase. As a passage wraps or
scrolls, a small dot follows the first visible line of the phrase. The dot
stays outside the text column and lets clicks and taps pass through.

[Início rápido em português](#início-rápido-em-português) · [Demo source](example/index.html) · [Contributing](CONTRIBUTING.md)

## Try the demo

Serve this checkout over HTTP so the browser can import the ES modules.
From the repository root, one option with Python 3 is

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the demo](http://127.0.0.1:8000/example/) and select **Next clue**.
The highlight moves from *Some* to *all*. Narrow the window to make the words
land on different lines. Switch to Arabic to move the dot to the left margin.
**Clear** hides the dot and removes the highlight in this example.

## Use it in a page

Copy `index.js` and `geometry.js` into the same directory as your HTML file.
The library has no runtime dependencies, build step, keys or network calls.
Serve the following page over HTTP.

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Reading clue</title>
<style>
  :root { --seed-pointer-color: #126475; }
  body { margin: 32px; }
  #passage { max-width: 38ch; line-height: 1.6; }
</style>
<p id="passage"><mark>Some</mark> seeds sprouted in the shade.</p>
<p>The observation concerns only part of the group.</p>
<button id="toggle">Hide pointer</button>
<script type="module">
  import { createReadingPointer } from "./index.js";

  const passage = document.querySelector("#passage");
  const target = passage.querySelector("mark");
  const toggle = document.querySelector("#toggle");
  const pointer = createReadingPointer(passage);
  let shown = true;
  pointer.pointTo(target);
  toggle.onclick = () => {
    shown = !shown;
    if (shown) pointer.pointTo(target);
    else pointer.clear();
    toggle.textContent = shown ? "Hide pointer" : "Show pointer";
  };
</script>
</html>
```

## API

`createReadingPointer(column, { size = 16, gap = 8 } = {})` accepts a DOM
element after the document body exists. The diameter and spacing are finite
numbers in CSS pixels. Size must be positive and gap must be nonnegative.

| Method | Behavior |
| --- | --- |
| `pointTo(element)` | Select a descendant of the column. An unrelated element or the column itself raises a TypeError. |
| `refresh()` | Schedule a measurement on the next animation frame. Multiple requests share a frame. |
| `clear()` | Cancel the pending draw and hide the dot. You can select another target later. |
| `destroy()` | Remove the dot, disconnect observers and release listeners. Safe to repeat. Future calls to `pointTo` throw. |

The marker is a fixed-position span attached to the document body. Set
`--seed-pointer-color` on the root or body to change its color. It is hidden
from assistive technology. Provide the highlight, a textual clue and
keyboard-accessible controls in the host page. Use a status region for
changing guidance as shown in the demo.

### Layout and limits

- Reserve an empty margin of at least `size + gap` (24 px by default).
  The pointer tries the right side for left-to-right text and the left
  side for right-to-left text. It tries the opposite side if necessary and
  hides if neither side fits in the viewport. The host page must keep other
  controls out of this space.
- The pointer uses the visible portions of the target's client rectangles.
  For a multi-line phrase use an inline element such as `mark`. A block
  element usually has one rectangle for the whole block.
- Scroll, resize, observed changes inside the column and completed font
  loads schedule updates. Call `refresh()` after layout changes elsewhere
  that shift the column without resizing it. Call `destroy()` when removing
  the component.
- Use a modern browser with ResizeObserver and MutationObserver. The
  geometry assumes horizontal text and ordinary rectangular clipping.
  Transformed ancestors, overlapping panels, vertical writing and complex
  clipping can affect placement.

## Tests

From a checkout with Node.js 22 or newer, run `sh setup.sh` for syntax
checks and the test suite, or `node --test` for the suite alone. The tests
exercise geometry and the pointer lifecycle with simulated DOM objects.
Use the interactive demo for actual browser rendering.

## Início rápido em português

O marcador acompanha a primeira linha visível do trecho destacado. O texto
e as pistas ficam sob o controle da página que usa o módulo.

1. Na pasta do projeto, execute `python3 -m http.server 8000 --bind 127.0.0.1`.
2. Abra [a demonstração](http://127.0.0.1:8000/example/). Use **Next clue**
   para mudar a pista e **Clear** para limpar a indicação. Alterne para o
   árabe e confira a posição do marcador na margem esquerda.
3. Para integrar o módulo, copie `index.js` e `geometry.js` juntos. Reserve
   ao menos 24 px livres na lateral para o tamanho padrão. Passe a coluna
   a `createReadingPointer` e o trecho destacado a `pointTo`.
4. Se outro componente deslocar o texto, chame `refresh()`. Use `clear()`
   para ocultar o marcador e `destroy()` ao desmontar a tela.
5. Para validar o código, use Node.js 22 ou mais recente e rode `sh setup.sh`.

## License

[MIT](LICENSE)
