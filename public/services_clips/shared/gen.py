# Writes index.html for each clip (shell only; the scene lives in assets/scene.js) and copies lib.js.
import shutil, pathlib
CLIPS = {"colocation": (1600, 900, 12), "security": (1280, 640, 12), "technical": (1280, 640, 11),
         "acquisition": (1280, 640, 12), "connectivity": (1280, 640, 12)}
root = pathlib.Path(__file__).resolve().parent.parent
for n, (W, H, DUR) in CLIPS.items():
    fs = 46 if W == 1600 else 38
    html = f'''<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width={W}, height={H}" />
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@600&display=block" rel="stylesheet" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/gsap.min.js"></script>
    <script src="assets/lib.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ width: {W}px; height: {H}px; overflow: hidden; background: #0b1220; }}
      #root {{ position: relative; width: {W}px; height: {H}px; background: #0b1220; overflow: hidden; }}
      #art {{ position: absolute; left: 0; top: 0; }}
      .lab {{ position: absolute; display: flex; align-items: center; gap: 0.45em; font-family: "Poppins", sans-serif; font-weight: 600;
        font-size: {fs}px; letter-spacing: 0.12em; color: #e3e9f0; white-space: nowrap; line-height: 1; visibility: hidden; }}
      .lab i {{ display: block; width: 0.34em; height: 0.34em; border-radius: 2px; flex: none; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{DUR + 1/30:.5f}" data-width="{W}" data-height="{H}" data-fps="30">
      <svg id="art" width="{W}" height="{H}" viewBox="0 0 {W} {H}"></svg>
    </div>
    <script>window.DUR = {DUR}; window.W = {W}; window.H = {H};</script>
    <script src="assets/scene.js"></script>
  </body>
</html>
'''
    (root / n / "index.html").write_text(html)
    shutil.copy(root / "shared" / "lib.js", root / n / "assets" / "lib.js")
print("ok")
