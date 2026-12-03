from PIL import Image, ImageDraw, ImageFont, ImageFilter
import os

width = 440
height = 280

scale = 2
W = width * scale
H = height * scale

img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
draw = ImageDraw.Draw(img)

top_color = (13, 17, 38)
bottom_color = (20, 27, 65)

for y in range(H):
    factor = y / float(H)
    r = int(top_color[0] + factor * (bottom_color[0] - top_color[0]))
    g = int(top_color[1] + factor * (bottom_color[1] - top_color[1]))
    b = int(top_color[2] + factor * (bottom_color[2] - top_color[2]))
    draw.line([(0, y), (W, y)], fill=(r, g, b, 255))

glow1 = Image.new("RGBA", (W, H), (0, 0, 0, 0))
g1_draw = ImageDraw.Draw(glow1)
g1_draw.ellipse([(-80, -80), (450, 450)], fill=(40, 70, 250, 70))
glow1 = glow1.filter(ImageFilter.GaussianBlur(80))
img = Image.alpha_composite(img, glow1)

glow2 = Image.new("RGBA", (W, H), (0, 0, 0, 0))
g2_draw = ImageDraw.Draw(glow2)
g2_draw.ellipse([(W - 400, H - 350), (W + 150, H + 150)], fill=(120, 40, 240, 50))
glow2 = glow2.filter(ImageFilter.GaussianBlur(80))
img = Image.alpha_composite(img, glow2)

logo_path = "resumeur128.png"
if os.path.exists(logo_path):
    logo = Image.open(logo_path).convert("RGBA")
    logo_size = 110 * scale
    logo = logo.resize((logo_size, logo_size), Image.Resampling.LANCZOS)
    
    logo_x = 38 * scale
    logo_y = int((H - logo_size) / 2)
    
    bg_circle = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    bg_circle_draw = ImageDraw.Draw(bg_circle)
    bg_circle_draw.ellipse(
        [(logo_x - 12 * scale, logo_y - 12 * scale), 
         (logo_x + logo_size + 12 * scale, logo_y + logo_size + 12 * scale)], 
        fill=(255, 255, 255, 18),
        outline=(90, 130, 255, 120),
        width=2 * scale
    )
    img = Image.alpha_composite(img, bg_circle)
    img.paste(logo, (logo_x, logo_y), logo)

draw = ImageDraw.Draw(img)

font_dir = os.path.join(os.environ.get('WINDIR', 'C:\\Windows'), 'Fonts')
font_bold_path = os.path.join(font_dir, 'segoeuib.ttf')
font_reg_path = os.path.join(font_dir, 'segoeui.ttf')

font_badge = ImageFont.truetype(font_bold_path, 11 * scale)
font_title = ImageFont.truetype(font_bold_path, 25 * scale)
font_sub = ImageFont.truetype(font_reg_path, 13 * scale)
font_pill = ImageFont.truetype(font_bold_path, 10 * scale)

text_x = 175 * scale

pill_text = "EXTENSION CHROME"
pill_box = font_badge.getbbox(pill_text)
pill_w = pill_box[2] - pill_box[0] + 16 * scale
pill_h = 20 * scale
pill_y = 48 * scale

draw.rounded_rectangle(
    [(text_x, pill_y), (text_x + pill_w, pill_y + pill_h)],
    radius=10 * scale,
    fill=(255, 255, 255, 25),
    outline=(80, 140, 255, 180),
    width=int(1.2 * scale)
)
draw.text((text_x + 8 * scale, pill_y + 3 * scale), pill_text, font=font_badge, fill=(150, 205, 255, 255))

title_y = pill_y + pill_h + 12 * scale
draw.text((text_x, title_y), "Gemini", font=font_title, fill=(255, 255, 255, 255))
title_gemini_w = font_title.getbbox("Gemini ")[2] - font_title.getbbox("Gemini ")[0]
draw.text((text_x + title_gemini_w, title_y), "Resumeur", font=font_title, fill=(90, 150, 255, 255))

sub_y = title_y + 36 * scale
draw.text((text_x, sub_y), "Résumez vos sélections en 1 clic.", font=font_sub, fill=(215, 225, 245, 240))
draw.text((text_x, sub_y + 19 * scale), "Directement dans votre navigateur.", font=font_sub, fill=(160, 175, 205, 220))

tags = ["En direct", "FR / EN", "Clé locale"]
tag_x = text_x
tag_y = sub_y + 46 * scale

for tag in tags:
    tag_box = font_pill.getbbox(tag)
    tag_w = tag_box[2] - tag_box[0] + 14 * scale
    tag_h = 21 * scale
    
    draw.rounded_rectangle(
        [(tag_x, tag_y), (tag_x + tag_w, tag_y + tag_h)],
        radius=5 * scale,
        fill=(255, 255, 255, 18),
        outline=(255, 255, 255, 45),
        width=1 * scale
    )
    draw.text((tag_x + 7 * scale, tag_y + 4 * scale), tag, font=font_pill, fill=(230, 238, 255, 230))
    tag_x += tag_w + 8 * scale

final_img = img.resize((width, height), Image.Resampling.LANCZOS)

out_path = "promo_small_440x280.png"
final_img.save(out_path, format="PNG", optimize=True)
print("SUCCESS_SAVED:", os.path.abspath(out_path))