# Paint Pond colouring templates, format version 1

A template is a line drawing: black outlines on white. Paint Pond turns it into pixels, finds the areas between the outlines by itself and lets the child colour them. Nothing else has to be described; there is no list of areas and no metadata.

Templates of the parents' own arrive through KidsPad (see "How a template reaches the tablet" below). Artwork of third parties, such as film or comic characters, must stay out of this public repository and can only come in that way.

## File

- **SVG (preferred)** or **PNG**.
  - SVG is what to ask for whenever the picture is drawn or generated: a file is a few kilobytes, stays sharp, and can be corrected in a text editor.
  - PNG is for everything that only exists as pixels, such as a scan or a downloaded colouring page. 8-bit, no transparency (flattened onto white). Never convert from JPEG: its smudges become specks.
- **Size:** 1500 × 1200, landscape (5:4). SVG: `width="1500" height="1200" viewBox="0 0 1500 1200"`. PNG: exactly 1500 × 1200 pixels. A picture of another shape is fitted onto the sheet whole, with white at the sides; it is not stretched, but it is smaller than it could be.
- **Name:** lowercase letters, digits and hyphens, at most 64 characters, for example `fire-truck.svg`. The name without the ending is the template's id: it must be unique and must not change later, because the child's pictures remember which template they colour in.
- **Weight:** at most 8 MB (Paint Pond refuses more). An SVG is usually under 10 KB, a PNG around 100 KB.

## SVG rules

- Only shapes: `path`, `rect`, `circle`, `ellipse`, `line`, `polyline`, `polygon`, `g`. No text, no fonts, no embedded or linked images, no scripts, no styles that load anything, no links.
- A white rectangle over the whole sheet as the first element.
- The simple way to closed areas is the sticker method, which the built-in templates use too: every shape is filled white and outlined black, and later shapes cover earlier ones. Lines that only divide a shape have `fill="none"`.

## Drawing

- **Colours:** pure black lines (`#000000`) on pure white (`#ffffff`). No grey, shading, hatching, gradients or texture. Paint Pond shows the lines in its own dark brown.
- **Lines:** an even 8 to 12 pixels wide, with round ends and corners.
- **Closed outlines:** every area a child should colour must be fully enclosed. A gap of a few pixels lets the paint run into the neighbouring area.
- **Area size:** at least about 60 pixels across, so a small finger can hit it. An area of fewer than 160 pixels in total is swallowed into the outline.
- **Number of areas:** about 10 to 40. Fewer and bigger suits five-year-olds best.
- **Solid black:** only for small details such as pupils or a nose; it cannot be coloured.
- **Edges:** keep the subject about 40 pixels away from the border. Background lines such as a horizon or hills run past the edge, so the areas close there.
- **No text:** no letters, numbers, signatures, watermarks or frames.

## Check before delivering

- At 100 % the lines look crisp. Soft edges from anti-aliasing are fine.
- Flood-fill a few areas in any paint program. If the colour spills into the background, an outline is open.
- Or try it in the app: `node mock-kidspad.js <folder with the files>`, then open Paint Pond from `docs/` on the same computer. The templates appear in the picker.

## How a template reaches the tablet

Paint Pond asks KidsPad, the children's home screen, on the tablet itself. No other address is contacted.

    GET http://127.0.0.1:47816/templates
        200, application/json
        {"templates":[{"id":"fire-truck","type":"svg","rev":"3f9a12"},{"id":"castle","type":"png","rev":"77b0c4"}]}

    GET http://127.0.0.1:47816/templates/fire-truck
        200, image/svg+xml or image/png, the file itself

- `id` is the file name without its ending, `type` is `svg` or `png`, `rev` is any short text that changes when the file changes (a hash, for example). The order of the list is the order in the picker.
- Paint Pond asks for the list at its start and whenever it comes back to the screen. It fetches a file once, keeps it on the tablet and fetches it again only when `rev` changes.
- A template that is no longer in the list disappears from the picker. It stays on the tablet as long as one of the child's pictures colours it in, so that picture keeps its outlines.
- When KidsPad does not answer, the templates fetched earlier are still there.
- Like `/pictures`, both addresses must answer the browser's question first (`OPTIONS`, with `Access-Control-Allow-Origin` and `Access-Control-Allow-Private-Network: true`) and send `Access-Control-Allow-Origin` with every answer.
