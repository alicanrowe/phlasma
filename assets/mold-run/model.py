from build123d import *
import math

# --- Casting: outer frustum minus inner cavity frustum ---
outer = Cone(25, 30, 50, align=(Align.CENTER, Align.CENTER, Align.MIN))
inner = Pos(0, 0, 6) * Cone(19, 25, 44, align=(Align.CENTER, Align.CENTER, Align.MIN))
casting = outer - inner

# --- Mold block: 90 x 90 x 50 with the outer frustum cut out ---
block = Pos(0, 0, 25) * Box(90, 90, 50)
mold_block = block - outer

# --- Split on the X = 0 plane ---
mold_a = mold_block & (Pos(-22.5, 0, 25) * Box(45, 90, 50))
mold_b = mold_block & (Pos(22.5, 0, 25) * Box(45, 90, 50))

# --- Core: cavity frustum (Z 6→50) joined to cap plate (Z 50→58) ---
# Frustum extended 1 mm past Z 50 so it overlaps the cap for a clean union
core_frustum = Pos(0, 0, 6) * Cone(19, 25, 45, align=(Align.CENTER, Align.CENTER, Align.MIN))
core_cap = Pos(0, 0, 54) * Box(90, 90, 8)
core = core_frustum + core_cap
