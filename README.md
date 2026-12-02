# Birthday Surprise Website 🎂

A responsive, single-page birthday website with:
- Password gate (clue: birth year; password: **2010**)
- Welcome / “something special is waiting” screen
- Full-screen hero wallpaper
- Photo slideshow with previous/next and dots
- Interactive 3D-style CSS cake with a cut-slice animation
- Birthday letter and final gratitude message

## Run it
1. Extract the ZIP.
2. Open `index.html` in a modern browser.
3. For the best experience, use VS Code with the **Live Server** extension and choose “Open with Live Server”.

No build tools or dependencies are required. Google Fonts loads online; system fallbacks are included.

## Add your own photos
Open the `assets` folder and replace the sample images:
- `wallpaper.jpg` — the main hero background image (use a landscape photo if possible).
- `photo-1.jpg`, `photo-2.jpg`, `photo-3.jpg`, `photo-4.jpg` — slideshow images.

Keep the filenames exactly the same, or update the `photos` array in `script.js`.
You can add more photos by adding entries to that array, for example:
```js
{ src: "assets/photo-5.jpg", caption: "Your own caption here" }
```

The ZIP includes attractive local placeholder images so the layout is visible immediately. Replace them with the birthday girl's photos.

## Personalize the letter
Edit the text in the `<article class="letter">` section of `index.html`. You can change the sign-off and the final message too.

## Change the password
In `script.js`, change:
```js
const PASSWORD = "2010";
```

**Note:** This is a fun front-end surprise gate, not secure authentication. The password is visible in the site's JavaScript source.
