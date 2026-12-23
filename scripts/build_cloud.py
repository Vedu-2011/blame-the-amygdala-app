"""Makes public/brain.bin: 24,000 reported points picked at random (fixed seed) from the NeuroQuery table.
Each point is 3 signed bytes: x, y, z in millimeters (MNI space). It is a picture, not a result."""
import csv, gzip, random, sys, os
from collections import Counter
src = os.path.join(sys.argv[1], "data-neuroquery_version-1_coordinates.tsv.gz")
pts = set()
busy = Counter()
with gzip.open(src, "rt") as f:
    for r in csv.DictReader(f, delimiter="\t"):
        x, y, z = (round(float(r[k])) for k in "xyz")
        # The table has a few points outside any head; keep an egg-shaped box around the brain.
        if (x / 74) ** 2 + ((y + 17) / 92) ** 2 + ((z - 8) / 74) ** 2 <= 1:
            pts.add((x, y, z)); busy[(x // 5, y // 5, z // 5)] += 1
# Stray points make the outline fuzzy: keep a point only if its 5 mm block has at least 14 reported points.
pts = {p for p in pts if busy[(p[0] // 5, p[1] // 5, p[2] // 5)] >= 14}
pts = sorted(pts); random.Random(2026).shuffle(pts)
with open("public/brain.bin", "wb") as f:
    for p in pts[:24000]: f.write(bytes((v + 256) % 256 for v in p))
print(len(pts), "points in busy blocks; kept 24000")
