#!/usr/bin/env python3
"""Gera os ícones PNG do PWA a partir de icon.svg e atualiza as referências.

O iOS não aceita SVG como apple-touch-icon: sem um PNG, o atalho na Tela
de Início cai para a letra inicial do nome ("D"). Este script gera
apple-touch-icon.png (180x180), icon-192.png, icon-512.png e
icon-maskable-512.png, aponta index.html e manifest.webmanifest para eles
e faz o cache bust do service worker.

Uso: pip install cairosvg pillow && python tools/generate_icons.py
(ou rode o workflow "Gerar ícones PNG do PWA" no GitHub Actions.)
"""

import json
import re
from pathlib import Path

import cairosvg
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
CACHE_NAME = "doce-pomar-v3"
PNG_ASSETS = ["./apple-touch-icon.png", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png"]


def icon_variants():
    svg = (ROOT / "icon.svg").read_text(encoding="utf-8")
    # iOS/Android aplicam a própria máscara de cantos: o PNG precisa ser
    # quadrado e opaco, sem os cantos arredondados (transparentes) do SVG.
    full_bleed = svg.replace('rx="96"', 'rx="0"', 1)
    assert full_bleed != svg, "fundo arredondado do icon.svg não encontrado"
    # Maskable: arte reduzida para a zona segura central (~78%) sobre o
    # fundo verde integral, para nenhum recorte cortar maçã/frutas/texto.
    background = '<rect width="512" height="512" rx="0" fill="url(#bg)"/>'
    inset = '<g transform="translate(56.32 56.32) scale(0.78)"><rect width="512" height="512" rx="96" fill="url(#bg)"/>'
    maskable = full_bleed.replace(background, background + inset, 1).replace("</svg>", "</g></svg>", 1)
    assert "<g transform=" in maskable
    return full_bleed, maskable


def render_pngs():
    full_bleed, maskable = icon_variants()
    outputs = [("apple-touch-icon.png", 180, full_bleed), ("icon-192.png", 192, full_bleed), ("icon-512.png", 512, full_bleed), ("icon-maskable-512.png", 512, maskable)]
    for name, size, source in outputs:
        cairosvg.svg2png(bytestring=source.encode("utf-8"), write_to=str(ROOT / name), output_width=size, output_height=size)
        with Image.open(ROOT / name) as image:
            assert image.size == (size, size), (name, image.size)
            assert image.convert("RGBA").getpixel((0, 0))[3] == 255, (name, "canto transparente")
            print(f"{name}: {size}x{size}, opaco")


def update_index():
    path = ROOT / "index.html"
    html = path.read_text(encoding="utf-8")
    apple = '<link rel="apple-touch-icon" sizes="180x180" href="apple-touch-icon.png" />'
    html = re.sub(r'<link rel="apple-touch-icon"[^>]*/>', apple, html, count=1)
    favicon = '<link rel="icon" href="icon.svg" type="image/svg+xml" />'
    png_favicon = favicon + '\n    <link rel="icon" href="icon-192.png" sizes="192x192" type="image/png" />'
    html = html if 'href="icon-192.png"' in html else html.replace(favicon, png_favicon, 1)
    assert apple in html and 'href="icon-192.png"' in html
    path.write_text(html, encoding="utf-8")
    print("index.html: apple-touch-icon -> apple-touch-icon.png (180x180)")


def update_manifest():
    path = ROOT / "manifest.webmanifest"
    manifest = json.loads(path.read_text(encoding="utf-8"))
    manifest["icons"] = [
        {"src": "icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any"},
        {"src": "icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any"},
        {"src": "icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"},
        {"src": "apple-touch-icon.png", "sizes": "180x180", "type": "image/png", "purpose": "any"},
        {"src": "icon.svg", "sizes": "any", "type": "image/svg+xml", "purpose": "any"},
    ]
    path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("manifest.webmanifest: ícones PNG 192/512/maskable + SVG")


def update_service_worker():
    path = ROOT / "service-worker.js"
    worker = path.read_text(encoding="utf-8")
    worker, count = re.subn(r"const CACHE = 'doce-pomar-v\d+';", f"const CACHE = '{CACHE_NAME}';", worker, count=1)
    assert count == 1, "nome do cache não encontrado"
    missing = [asset for asset in PNG_ASSETS if f"'{asset}'" not in worker]
    lines = "".join(f"  '{asset}',\n" for asset in missing)
    worker, count = re.subn(r"([ \t]*'\./icon\.svg',\n)", r"\1" + lines, worker, count=1)
    assert count == 1, "linha do icon.svg não encontrada nos assets"
    assert all(f"'{asset}'" in worker for asset in PNG_ASSETS)
    path.write_text(worker, encoding="utf-8")
    print(f"service-worker.js: cache {CACHE_NAME} com os PNGs")


if __name__ == "__main__":
    render_pngs()
    update_index()
    update_manifest()
    update_service_worker()
