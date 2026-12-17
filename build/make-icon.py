# Генерация иконки SmartOrchard: тёмно-зелёный скруглённый квадрат + светлый листок
from PIL import Image, ImageDraw
import math

S = 512  # базовый холст

img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
d = ImageDraw.Draw(img)

# фон: вертикальный градиент тёмно-зелёного
top, bottom = (22, 68, 42), (9, 34, 22)
bg = Image.new("RGBA", (S, S))
px = bg.load()
for y in range(S):
    t = y / (S - 1)
    r = int(top[0] + (bottom[0] - top[0]) * t)
    g = int(top[1] + (bottom[1] - top[1]) * t)
    b = int(top[2] + (bottom[2] - top[2]) * t)
    for x in range(S):
        px[x, y] = (r, g, b, 255)

# скруглённая маска
mask = Image.new("L", (S, S), 0)
md = ImageDraw.Draw(mask)
md.rounded_rectangle([8, 8, S - 8, S - 8], radius=110, fill=255)
img.paste(bg, (0, 0), mask)

# листок: эллипс, повёрнутый на -35°, светло-зелёный
leaf = Image.new("RGBA", (S, S), (0, 0, 0, 0))
ld = ImageDraw.Draw(leaf)
cx, cy = S // 2, S // 2 + 10
lw, lh = 150, 250  # полуоси
ld.ellipse([cx - lw, cy - lh, cx + lw, cy + lh], fill=(134, 197, 118, 255))
leaf = leaf.rotate(35, resample=Image.BICUBIC, center=(cx, cy))
img.alpha_composite(leaf)

# прожилка листка
vein = Image.new("RGBA", (S, S), (0, 0, 0, 0))
vd = ImageDraw.Draw(vein)
vd.line([cx - 90, cy + 190, cx + 60, cy - 210], fill=(232, 245, 226, 255), width=16)
vd.line([cx - 30, cy + 40, cx + 55, cy + 10], fill=(232, 245, 226, 220), width=10)
vd.line([cx - 5, cy - 40, cx + 70, cy - 70], fill=(232, 245, 226, 220), width=10)
vein = vein.rotate(35, resample=Image.BICUBIC, center=(cx, cy))
img.alpha_composite(vein)

img.save(r"C:\Users\Lukin\OneDrive\Documents\kimi\tasks\2026-12-17\22-01-45-95fb44b8\app\build\icon.ico",
         sizes=[(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)])
# PNG 256 для возможного использования в README
img.resize((256, 256), Image.LANCZOS).save(r"C:\Users\Lukin\OneDrive\Documents\kimi\tasks\2026-12-17\22-01-45-95fb44b8\app\build\icon.png")
print("иконка сохранена")
