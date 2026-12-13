"""Calculate WCAG contrast for the Al Hadiqah palette and each action surface."""

from pathlib import Path
import re

site = Path(__file__).resolve().parents[1]
root = re.search(r":root\s*\{([^}]+)", (site / "site.css").read_text())[1]
colors = dict(re.findall(r"--([\w-]+):\s*(#[\da-fA-F]{6})\s*;", root))

for key, r, g, b in re.findall(r"--([\w-]+):\s*rgb\((\d+) (\d+) (\d+)\)", root):
    colors[key] = "#%02X%02X%02X" % (int(r), int(g), int(b))


def luminance(hex_value):
    rgb = [int(hex_value[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    linear = [v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in rgb]
    return sum(v * w for v, w in zip(linear, (0.2126, 0.7152, 0.0722)))


required={'paper':'#F5F2EA','sand':'#ECE7DB','sage':'#E3E7DD','ink':'#15302D','deep-moss':'#4A5730',
          'slate':'#43514C','moss':'#8C9B6A','silver':'#A3B5AF','river':'#1E4542','lichen':'#CFE0C8'}
assert all(colors.get(k)==v for k,v in required.items())
pairs = [
    (token,token,'paper sand sage',4.5)
    for token in ('ink','deep-moss','slate')
] + [('Button','paper','river ink',4.5),('Light accent','lichen','river',4.5)]
rows = [
    "# Al Hadiqah palette contrast",
    "",
    "| Element | FG | BG | Ratio | Needs | Pass |",
    "|---|---|---|---:|---:|---|",
]
failed = False
lowest = (float("inf"), "", "")
for role, fg, surfaces, needs in pairs:
    for bg in surfaces.split():
        low, high = sorted(map(luminance, (colors[fg], colors[bg])))
        ratio = (high + 0.05) / (low + 0.05)
        lowest = min(lowest, (ratio, fg, bg))
        failed |= ratio < needs
        rows.append(
            f"| {role} | {fg} {colors[fg]} | {bg} {colors[bg]} | {ratio:.2f}:1 | {needs}:1 | {'Yes' if ratio >= needs else 'No'} |"
        )
names = {'ink':'teal ink','paper':'riverstone parchment','sand':'mineral sand','sage':'pale sage','deep-moss':'deep moss','slate':'slate green'}
ratio, fg, bg = lowest
rows += ["", f"Lowest specified text pair: {names.get(fg,fg)} on {names.get(bg,bg)}, {ratio:.2f}:1."]
(site / "contrast.md").write_text("\n".join(rows) + "\n")
print("\n".join(rows))
raise SystemExit(int(failed))
