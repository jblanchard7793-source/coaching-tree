# Player models

These scripts make `src/bodies.js`, the four player bodies in the game.
`src/players.js` puts them on the field.

Use a Python that has `bpy`, `scikit-image`, `scipy` and `pillow`. For each
body (`lean`, `athlete`, `power`, `big`), set `BODY` to its name and run:

1. `t1.py` (sculpt)
2. `cloth.py jersey` and `cloth.py pants` (cloth simulation)
3. `bake.py 1024` (small models and wrinkle map)
4. `export.py` (writes `body_NAME.js`)

Then join the four `body_*.js` files into `src/bodies.js`.

`gear.py` rebuilds only the hair, neck and gear shapes. `team.js` and
`compare.js` draw test pictures and need the local test helper.
