from PIL import Image, ImageDraw
import os

SIZE = 54
GRAY = '#a1a1aa'
INDIGO = '#6366f1'
ICONS_DIR = os.path.dirname(os.path.abspath(__file__))

def make_image():
    return Image.new('RGBA', (SIZE, SIZE), (0, 0, 0, 0))

def hex_to_rgba(hex_color, alpha=255):
    h = hex_color.lstrip('#')
    r, g, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)
    return (r, g, b, alpha)

def draw_home(color):
    img = make_image()
    d = ImageDraw.Draw(img)
    c = hex_to_rgba(color)
    # Roof triangle: points from (4,26) to (27,6) to (50,26)
    d.polygon([(4,26),(27,6),(50,26)], fill=c)
    # Body rectangle: (12,24) to (42,50)
    d.rectangle([12,24,42,50], fill=c)
    # Door: (20,36) to (34,50) — slightly lighter by carving out with transparent
    door = (0,0,0,0)  # transparent
    d.rectangle([20,36,34,50], fill=door)
    return img

def draw_contacts(color):
    img = make_image()
    d = ImageDraw.Draw(img)
    c = hex_to_rgba(color)
    # Secondary person (left, behind)
    # Head: circle at (16, 16), radius 7
    d.ellipse([9,9,23,23], fill=c)
    # Body: ellipse at bottom left
    d.ellipse([4,26,28,50], fill=c)
    # Primary person (right, front) — draw over with white cutout then redraw...
    # Actually just draw both, primary on top
    # Primary head: circle at (33, 14), radius 9
    d.ellipse([24,5,42,23], fill=c)
    # Primary body: ellipse centered around (33, 40)
    d.ellipse([18,28,48,54], fill=c)
    return img

def draw_graph(color):
    img = make_image()
    d = ImageDraw.Draw(img)
    c = hex_to_rgba(color)
    # Three nodes with connecting lines
    # Node positions: top=(27,8), bottom-left=(8,44), bottom-right=(46,44)
    # Draw lines first (behind nodes)
    d.line([(27,8),(8,44)], fill=c, width=3)
    d.line([(27,8),(46,44)], fill=c, width=3)
    d.line([(8,44),(46,44)], fill=c, width=3)
    # Draw nodes (circles)
    r = 7  # node radius
    d.ellipse([27-r, 8-r, 27+r, 8+r], fill=c)
    d.ellipse([8-r, 44-r, 8+r, 44+r], fill=c)
    d.ellipse([46-r, 44-r, 46+r, 44+r], fill=c)
    return img

def draw_search(color):
    img = make_image()
    d = ImageDraw.Draw(img)
    c = hex_to_rgba(color)
    # Circle ring (magnifier glass): center (22,22), outer radius 15, inner radius 10
    # Draw filled circle then carve out center
    d.ellipse([7,7,37,37], fill=c)
    # Carve inner circle transparent
    d.ellipse([12,12,32,32], fill=(0,0,0,0))
    # Handle: thick line from (33,33) to (47,47)
    d.line([(33,33),(47,47)], fill=c, width=5)
    return img

def draw_me(color):
    img = make_image()
    d = ImageDraw.Draw(img)
    c = hex_to_rgba(color)
    d.ellipse([16,8,38,30], fill=c)
    d.rounded_rectangle([10,28,44,50], radius=12, fill=c)
    d.ellipse([20,34,34,50], fill=(0, 0, 0, 0))
    return img

icons = {
    'home': draw_home,
    'contacts': draw_contacts,
    'graph': draw_graph,
    'search': draw_search,
    'me': draw_me,
}

for name, fn in icons.items():
    # Normal (gray)
    img = fn(GRAY)
    path = os.path.join(ICONS_DIR, f'{name}.png')
    img.save(path, 'PNG')
    print(f'Created {path}')

    # Active (indigo)
    img = fn(INDIGO)
    path = os.path.join(ICONS_DIR, f'{name}-active.png')
    img.save(path, 'PNG')
    print(f'Created {path}')

print('Done! Icons created.')
