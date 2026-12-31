# Pull Apart

Click a muscle and it comes off the body. You see its parts, what each one does, and how to train it with no gear, dumbbells or a full gym.

![The back taken apart: trapezius, rhomboids, lats and erectors](preview.jpg)

## What it does

- 9 muscle groups, each splits into its real parts with a short note
- 108 exercises: 4 per group for each kind of equipment
- "My week": add a muscle to a day and it lights up on the body. The plan stays in your browser
- Click the logo to take the whole body apart
- Drag to turn, scroll to zoom, Esc to go back. Works on a phone

No build step, no account, no tracking.

## Run it

The page has to be served over http, opening the file directly will not work:

```
python -m http.server 8000
```

Then open http://localhost:8000. The model is about 22 MB, so the first load takes a moment.

To put it online, turn on GitHub Pages in the repository settings (branch `main`, folder `/`).

## Change it

- `data.js`: muscles, notes, exercises, how far each piece moves
- `body3d.js`: the muscle fibre shader
- `app.js`: camera, clicks, week plan
- `model/build.py`: how the model was made from the original files

## Model and licences

The 3D model is based on **BodyParts3D, © The Database Center for Life Science, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)**. Source: https://dbarchive.biosciencedbc.jp/en/bodyparts3d/

Changes: selected parts, simplified and smoothed meshes, closed open ends, added shading data. The rectus abdominis and the latissimus dorsi are not in the original files. They were modelled for this project and are approximations, as is the plain cover over the pelvis.

The files in `model/body.*.bin` and `model/body.json` stay under CC BY 4.0. three.js is MIT, see `vendor/three-LICENSE`. The rest of the code is MIT, see `LICENSE`.

## Not medical advice

Sets and reps are common starting points, not a plan made for you. If something hurts, stop and ask a professional.
