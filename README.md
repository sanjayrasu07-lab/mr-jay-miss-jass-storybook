# Our Little Messy Forever

A responsive photo museum and storybook for Mr. Jay and Miss. Jass, built with plain HTML, CSS and JavaScript. No build step or JavaScript packages are needed.

## Open the website

Open `index.html` in a modern browser. For a local web address, open a terminal in this folder and run:

```text
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## What's inside

- A cover using the user's favourite red-saree and green-shirt couple photo (`images/uploads/upload-25.jpg`).
- An introduction using the natural-smile photo with Mr. Jay in a white shirt and glasses (`images/uploads/upload-02.jpg`).
- 126 distinct gallery entries: 63 directly attached photographs and 63 selected photo pages from the 108-page PDF. Reattached photos already in the gallery were not duplicated. Uploaded images are copied as JPEGs; PDF pages are kept as cropped JPEG exports. See `photo-selection.md` for the source index.
- One unified, uncropped scrapbook gallery with “Just us,” “Friends & groups,” and “Silly & sweet” topic filters. Silly photos appear only when that topic is selected.
- Three supplied videos in `videos/`.
- Two optional, gently brightened copies in `images/enhanced/` (`pdf-002.jpg` and `pdf-042.jpg`). The toggle switches to these copies for those two gallery items; it does not alter originals.
- A responsive story timeline, photo lightbox with previous/next controls, reduced-motion support, mobile navigation, and heart-shaped quote ending that leads from a birthday wish to the wife proposal and glowing ring reveal.
- The birthday wish and proposal message are fixed keepsake text, centered above the birthday surprise and acceptance buttons. Tapping either button sends a small flutter of butterflies; accepting still opens the glowing ring reveal. A slim, angled illustrated finger with a ring follows the pointer.

The original photos and PDF in the user's source folder were left untouched. No extra videos or invented photos were added. Google Fonts improve typography when online; system fonts are used offline.
