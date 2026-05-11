#!/usr/bin/env python3
"""
Generate premium app icon matching the Progress Companion splash screen.
- Dark gradient background (#0a0f0d → #0d1512)
- Rounded rectangle with emerald→teal→cyan gradient
- White dumbbell/barbell icon inside
- Premium outer glow
- Glass shine overlay
"""

from PIL import Image, ImageDraw, ImageFilter, ImageFont
import math
import os

OUTPUT_DIR = "/home/z/my-project/download"
SIZE = 1024

def create_gradient_bg(size):
    """Dark green-black gradient background matching splash screen."""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 255))
    draw = ImageDraw.Draw(img)
    for y in range(size):
        ratio = y / size
        # #0a0f0d → #0d1512
        r = int(10 + ratio * 3)
        g = int(15 + ratio * 6)
        b = int(13 + ratio * 5)
        draw.line([(0, y), (size, y)], fill=(r, g, b, 255))
    return img

def create_rounded_rect_gradient(size, padding, corner_radius):
    """Rounded rectangle with emerald→teal→cyan diagonal gradient."""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    x1, y1 = padding, padding
    x2, y2 = size - padding, size - padding
    
    # Draw rounded rectangle pixel by pixel with gradient
    for y in range(size):
        for x in range(size):
            # Check if inside rounded rectangle
            in_rect = True
            
            # Distance from center for gradient calculation
            cx, cy = size / 2, size / 2
            
            # Simple rounded rect check
            dx = 0
            dy = 0
            if x < x1 + corner_radius:
                dx = x1 + corner_radius - x
            elif x > x2 - corner_radius:
                dx = x - (x2 - corner_radius)
            if y < y1 + corner_radius:
                dy = y1 + corner_radius - y
            elif y > y2 - corner_radius:
                dy = y - (y2 - corner_radius)
            
            if dx > 0 and dy > 0:
                if dx*dx + dy*dy > corner_radius*corner_radius:
                    in_rect = False
            elif x < x1 or x > x2 or y < y1 or y > y2:
                in_rect = False
            
            if in_rect:
                # Diagonal gradient: #10b981 → #14b8a6 → #06b6d4
                # 135-degree angle (top-left to bottom-right)
                diag = (x - x1 + y - y1) / ((x2 - x1) + (y2 - y1))
                diag = max(0, min(1, diag))
                
                if diag < 0.5:
                    t = diag * 2
                    r = int(16 + t * (20 - 16))
                    g = int(185 + t * (184 - 185))
                    b = int(129 + t * (166 - 129))
                else:
                    t = (diag - 0.5) * 2
                    r = int(20 + t * (6 - 20))
                    g = int(184 + t * (182 - 184))
                    b = int(166 + t * (212 - 166))
                
                draw.point((x, y), fill=(r, g, b, 255))
    
    return img

def create_rounded_rect_fast(size, padding, corner_radius):
    """Fast rounded rectangle with gradient using draw operations."""
    # Create base rounded rect mask
    mask = Image.new('L', (size, size), 0)
    mask_draw = ImageDraw.Draw(mask)
    x1, y1 = padding, padding
    x2, y2 = size - padding, size - padding
    mask_draw.rounded_rectangle([x1, y1, x2, y2], radius=corner_radius, fill=255)
    
    # Create gradient image
    gradient = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    grad_draw = ImageDraw.Draw(gradient)
    
    # Diagonal gradient
    for y in range(y1, y2 + 1):
        for x in range(x1, x2 + 1):
            diag = (x - x1 + y - y1) / ((x2 - x1) + (y2 - y1))
            diag = max(0.0, min(1.0, diag))
            
            if diag < 0.5:
                t = diag * 2
                r = int(16 + t * 4)
                g = int(185 - t * 1)
                b = int(129 + t * 37)
            else:
                t = (diag - 0.5) * 2
                r = int(20 - t * 14)
                g = int(184 - t * 2)
                b = int(166 + t * 46)
            
            grad_draw.point((x, y), fill=(r, g, b, 255))
    
    # Apply mask
    result = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    result.paste(gradient, mask=mask)
    return result

def create_dumbbell_icon(size, center_x, center_y, icon_size):
    """Draw white dumbbell/barbell SVG-like icon matching splash screen."""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    s = icon_size  # scale factor
    cx, cy = center_x, center_y
    
    # Scale from 32x32 viewBox to icon_size
    scale = s / 32
    
    white = (255, 255, 255, 255)
    light_white = (255, 255, 255, 178)  # 0.7 opacity
    
    # Left weight plate: rect x=3 y=10 w=4 h=12 rx=1
    x1 = cx + int(3 * scale)
    y1 = cy + int(10 * scale)
    x2 = cx + int((3 + 4) * scale)
    y2 = cy + int((10 + 12) * scale)
    r = int(1 * scale)
    draw.rounded_rectangle([x1, y1, x2, y2], radius=r, fill=white)
    
    # Left inner plate: rect x=8 y=12 w=2 h=8 rx=0.5
    x1 = cx + int(8 * scale)
    y1 = cy + int(12 * scale)
    x2 = cx + int((8 + 2) * scale)
    y2 = cy + int((12 + 8) * scale)
    r = max(1, int(0.5 * scale))
    draw.rounded_rectangle([x1, y1, x2, y2], radius=r, fill=white)
    
    # Bar: rect x=10 y=14 w=12 h=4 rx=1
    x1 = cx + int(10 * scale)
    y1 = cy + int(14 * scale)
    x2 = cx + int((10 + 12) * scale)
    y2 = cy + int((14 + 4) * scale)
    r = int(1 * scale)
    draw.rounded_rectangle([x1, y1, x2, y2], radius=r, fill=white)
    
    # Right inner plate: rect x=22 y=12 w=2 h=8 rx=0.5
    x1 = cx + int(22 * scale)
    y1 = cy + int(12 * scale)
    x2 = cx + int((22 + 2) * scale)
    y2 = cy + int((12 + 8) * scale)
    r = max(1, int(0.5 * scale))
    draw.rounded_rectangle([x1, y1, x2, y2], radius=r, fill=white)
    
    # Right weight plate: rect x=25 y=10 w=4 h=12 rx=1
    x1 = cx + int(25 * scale)
    y1 = cy + int(10 * scale)
    x2 = cx + int((25 + 4) * scale)
    y2 = cy + int((10 + 12) * scale)
    r = int(1 * scale)
    draw.rounded_rectangle([x1, y1, x2, y2], radius=r, fill=white)
    
    # Accent line - progress indicator: rect x=12 y=24 w=8 h=1.5 rx=0.75 opacity=0.6
    x1 = cx + int(12 * scale)
    y1 = cy + int(24 * scale)
    x2 = cx + int((12 + 8) * scale)
    y2 = cy + int((24 + 1.5) * scale)
    r = max(1, int(0.75 * scale))
    draw.rounded_rectangle([x1, y1, x2, y2], radius=r, fill=light_white)
    
    return img

def create_glow(size, padding, corner_radius, color, blur_radius, expand):
    """Create outer glow effect around the rounded rect."""
    x1, y1 = padding - expand, padding - expand
    x2, y2 = size - padding + expand, size - padding + expand
    cr = corner_radius + expand
    
    glow = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    glow_draw = ImageDraw.Draw(glow)
    glow_draw.rounded_rectangle([x1, y1, x2, y2], radius=cr, fill=color)
    
    # Blur for glow effect
    glow = glow.filter(ImageFilter.GaussianBlur(radius=blur_radius))
    return glow

def create_glass_shine(size, padding, corner_radius):
    """Glass shine overlay on top half of rounded rect."""
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    x1, y1 = padding, padding
    x2, y2 = size - padding, size - padding
    mid_y = y1 + (y2 - y1) * 0.45  # Shine covers top 45%
    
    # Create a temporary mask for the rounded rect
    mask = Image.new('L', (size, size), 0)
    mask_draw = ImageDraw.Draw(mask)
    mask_draw.rounded_rectangle([x1, y1, x2, y2], radius=corner_radius, fill=255)
    
    # Draw white gradient on top half
    for y in range(y1, int(mid_y)):
        ratio = (y - y1) / (mid_y - y1)
        # Fade from 25% white at top to 0% at middle
        alpha = int(255 * 0.25 * (1 - ratio))
        for x in range(x1, x2 + 1):
            if mask.getpixel((x, y)) > 0:
                img.putpixel((x, y), (255, 255, 255, alpha))
    
    return img

def generate_icon(size, output_path):
    """Generate a complete app icon at given size."""
    padding = int(size * 0.12)  # 12% padding
    corner_radius = int(size * 0.22)  # 22% corner radius
    icon_size = int(size * 0.45)  # dumbbell size
    
    # 1. Background
    bg = create_gradient_bg(size)
    
    # 2. Outer glow (emerald)
    glow1 = create_glow(size, padding, corner_radius, (16, 185, 129, 40), 
                        blur_radius=int(size * 0.06), expand=int(size * 0.08))
    glow2 = create_glow(size, padding, corner_radius, (20, 184, 166, 30), 
                        blur_radius=int(size * 0.04), expand=int(size * 0.04))
    
    # 3. Main rounded rect with gradient
    main_rect = create_rounded_rect_fast(size, padding, corner_radius)
    
    # 4. Dumbbell icon
    center_x = size // 2 - int(icon_size * 0.5)
    center_y = size // 2 - int(icon_size * 0.5)
    dumbbell = create_dumbbell_icon(size, center_x, center_y, icon_size)
    
    # 5. Glass shine
    shine = create_glass_shine(size, padding, corner_radius)
    
    # Compose
    result = bg.convert('RGBA')
    result = Image.alpha_composite(result, glow1)
    result = Image.alpha_composite(result, glow2)
    result = Image.alpha_composite(result, main_rect)
    result = Image.alpha_composite(result, dumbbell)
    result = Image.alpha_composite(result, shine)
    
    result.save(output_path, 'PNG')
    print(f"Generated: {output_path} ({size}x{size})")
    return result

def generate_android_foreground(size, output_path):
    """Generate Android adaptive icon foreground (no background, transparent)."""
    padding = int(size * 0.16)  # More padding for safe zone
    corner_radius = int(size * 0.22)
    icon_size = int(size * 0.42)
    
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    
    # Outer glow
    glow1 = create_glow(size, padding, corner_radius, (16, 185, 129, 40),
                        blur_radius=int(size * 0.06), expand=int(size * 0.08))
    
    # Main rounded rect with gradient
    main_rect = create_rounded_rect_fast(size, padding, corner_radius)
    
    # Dumbbell
    center_x = size // 2 - int(icon_size * 0.5)
    center_y = size // 2 - int(icon_size * 0.5)
    dumbbell = create_dumbbell_icon(size, center_x, center_y, icon_size)
    
    # Glass shine
    shine = create_glass_shine(size, padding, corner_radius)
    
    img = Image.alpha_composite(img, glow1)
    img = Image.alpha_composite(img, main_rect)
    img = Image.alpha_composite(img, dumbbell)
    img = Image.alpha_composite(img, shine)
    
    img.save(output_path, 'PNG')
    print(f"Generated: {output_path} ({size}x{size})")

def generate_android_background(size, output_path):
    """Generate Android adaptive icon background (just the dark gradient)."""
    bg = create_gradient_bg(size)
    bg.save(output_path, 'PNG')
    print(f"Generated: {output_path} ({size}x{size})")

# ═══ MAIN ═══
os.makedirs(OUTPUT_DIR, exist_ok=True)

# Master icon (1024x1024)
master = generate_icon(1024, os.path.join(OUTPUT_DIR, "app-icon-1024.png"))

# Web icons
for sz in [192, 512]:
    resized = master.resize((sz, sz), Image.LANCZOS)
    resized.save(os.path.join(OUTPUT_DIR, f"icon-{sz}.png"), 'PNG')
    print(f"Generated: icon-{sz}.png ({sz}x{sz})")

# Favicon (32x32)
favicon = master.resize((32, 32), Image.LANCZOS)
favicon.save(os.path.join(OUTPUT_DIR, "favicon-32.png"), 'PNG')
print(f"Generated: favicon-32.png (32x32)")

# Apple touch icon (180x180)
apple = master.resize((180, 180), Image.LANCZOS)
apple.save(os.path.join(OUTPUT_DIR, "apple-touch-icon-180.png"), 'PNG')
print(f"Generated: apple-touch-icon-180.png (180x180)")

# Android adaptive icon foreground (432x432)
generate_android_foreground(432, os.path.join(OUTPUT_DIR, "ic_launcher_foreground.png"))

# Android adaptive icon background (432x432)
generate_android_background(432, os.path.join(OUTPUT_DIR, "ic_launcher_background.png"))

# iOS icons (all required sizes from Contents.json)
ios_sizes = {
    "iTunesArtwork@2x.png": 1024,
    "icon_20pt@2x.png": 40,
    "icon_20pt@3x.png": 60,
    "icon_29pt.png": 29,
    "icon_29pt@2x.png": 58,
    "icon_29pt@3x.png": 87,
    "icon_38pt@2x.png": 76,
    "icon_40pt@2x.png": 80,
    "icon_40pt@3x.png": 120,
    "icon_60pt@2x.png": 120,
    "icon_60pt@3x.png": 180,
    "icon_64pt@2x.png": 128,
    "icon_64pt@3x.png": 192,
    "icon_68pt@2x.png": 136,
    "icon_76pt.png": 76,
    "icon_76pt@2x.png": 152,
    "icon_83.5pt@2x.png": 167,
}

ios_dir = os.path.join(OUTPUT_DIR, "ios-icons")
os.makedirs(ios_dir, exist_ok=True)
for filename, sz in ios_sizes.items():
    resized = master.resize((sz, sz), Image.LANCZOS)
    resized.save(os.path.join(ios_dir, filename), 'PNG')
    print(f"Generated iOS: {filename} ({sz}x{sz})")

print("\n✅ All icons generated!")
