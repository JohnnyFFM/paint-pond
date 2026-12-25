# Paint Pond

A painting and colouring app for small children who cannot read yet. Everything works with big symbols and a finger; there are no menus, no words and no settings.

**Open:** https://johnnyffm.github.io/paint-pond/

It can be installed as an app from the browser menu ("Install" / "Add to Home Screen") and then runs fullscreen and offline.

- Three pens (pencil, felt pen, brush), a paint bucket, an eraser, fourteen colours, undo
- Twelve colouring templates. On a template a stroke stays inside the area it began in, and the bucket fills one area
- On the family tablet, parents can add their own templates through KidsPad; they appear as an extra row in the picker and are kept on the tablet only. The format is described in [TEMPLATES.md](TEMPLATES.md)
- A gallery of the child's own pictures: tap one to go on painting. A fresh sheet never deletes anything; a picture is only removed by holding its bin for a second and a half
- Only one finger paints. A hand resting on the glass leaves no mark, and the buttons do nothing while a stroke is being drawn
- Every stroke is saved by itself; after closing, the picture is there again. Pictures stay on the device (IndexedDB), nothing is sent, shared or downloaded
- Nothing is loaded from another address: no fonts, no libraries, no statistics
- On the family tablet a button hands the picture (JPEG, full size) to KidsPad, the children's home screen, at `http://127.0.0.1:47816/pictures`. The button only appears when KidsPad answers there. The templates come from the same place (`/templates`); it is the only other address the app ever contacts

## Development

- `src/` holds the app: `index.html`, `style.css` and the scripts, which are joined in file-name order.
- `node build.js` writes the installable version into `docs/`, which GitHub Pages serves, and raises the version number (`--keep` leaves it). The version is shown small in the gallery.
- `node test-regions.js` checks the area and fill logic without a browser.
- Templates are SVG, written in `src/30-templates.js`: shapes filled white, later ones cover earlier ones.
- `node mock-kidspad.js [folder]` stands in for KidsPad on the desk: it takes pictures and offers the SVG and PNG files of the folder as templates.
- Icons: `node make-icons.js` photographs `docs/index.html#icon` and `#iconm`, then build again.
- The sheet is 1500 x 1200 pixels whatever the screen. Undo keeps only the changed part of each step, at most 24 steps.
- A new version is fetched in the background and used from the next start on; the open page is never reloaded.

## Copyright

© 2026 JohnnyFFM. All rights reserved.

The source is public so the app can be hosted here. No licence is granted to copy, modify or redistribute the code, the name, the characters or the artwork.
