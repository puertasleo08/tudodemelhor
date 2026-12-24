#!/usr/bin/env python3
"""Validador de qualidade editorial, imagens de blog (/assets/produtos/BLOG/) e anti-CLS."""

import json
import os
import re
import sys
from collections import defaultdict

ROOT = os.path.dirname(os.path.abspath(__file__))
BLOG_PREFIX = "/assets/produtos/BLOG/"
ABS_BLOG_PREFIX = "https://www.tudodemelhor.com.br/assets/produtos/BLOG/"

NON_GUIDE_EXACT = {
    "index.html",
    "categorias.html",
    "guias.html",
    "reviews.html",
    "comparador.html",
    "sobre.html",
    "contato.html",
    "privacidade.html",
    "trocas.html",
    "foston-x13-max.html",
    "scooter-eletrica-x13.html",
    "guia-bicicleta-eletrica-1000w.html",
}


def is_guide_file(filename: str) -> bool:
    if not filename.endswith(".html"):
        return False
    if filename in NON_GUIDE_EXACT:
        return False
    if filename.startswith(("lp-", "melhores-", "review-")):
        return False
    return True


def check_disk_path(rel_url: str) -> bool:
    rel = rel_url.lstrip("/").replace("/", os.sep)
    return os.path.isfile(os.path.join(ROOT, rel))


def validate() -> int:
    guides = sorted(f for f in os.listdir(ROOT) if is_guide_file(f))
    broken_images = []
    still_ranking = []
    sync_errors = []
    cls_errors = []
    gtag_errors = []
    image_to_guides = defaultdict(list)

    for fname in guides:
        slug = fname[:-5]
        path = os.path.join(ROOT, fname)
        html = open(path, encoding="utf-8").read()

        if "gtag(" not in html:
            gtag_errors.append(fname)

        if "</head>" not in html:
            sync_errors.append(f"{fname}: tag </head> ausente")
            continue

        head, body = html.split("</head>", 1)

        # Cover img in body
        m_cover = re.search(
            r'<img\s+[^>]*src="(/assets/produtos/(?:BLOG|RANKING)/[^"]+)"[^>]*>', body
        )
        if not m_cover:
            broken_images.append(f"{fname}: nenhuma imagem de capa encontrada no corpo")
            cover_src = None
        else:
            cover_tag = m_cover.group(0)
            cover_src = m_cover.group(1)

            if "/assets/produtos/RANKING/" in cover_src:
                still_ranking.append(f"{fname} -> {cover_src}")
            elif cover_src.startswith(BLOG_PREFIX):
                image_to_guides[cover_src].append(slug)
                if not check_disk_path(cover_src):
                    broken_images.append(f"{fname} (capa <img>): {cover_src} não existe em disco")

            if not (re.search(r'width="\d+"', cover_tag) and re.search(r'height="\d+"', cover_tag)):
                cls_errors.append(f"{fname}: capa sem width/height explícitos")
            for req_cls in ("aspect-video", "object-cover", "object-center"):
                if req_cls not in cover_tag:
                    cls_errors.append(f"{fname}: capa sem classe '{req_cls}'")

        # Preload, og:image, twitter:image
        m_pre = re.search(r'<link\s+rel="preload"\s+as="image"\s+href="([^"]+)"', head)
        m_og = re.search(r'<meta\s+property="og:image"\s+content="([^"]+)"', head)
        m_tw = re.search(r'<meta\s+name="twitter:image"\s+content="([^"]+)"', head)

        if cover_src:
            expected_abs = f"https://www.tudodemelhor.com.br{cover_src}"
            if not m_pre or m_pre.group(1) != cover_src:
                sync_errors.append(f"{fname}: <link rel='preload'> dessincronizado ({m_pre.group(1) if m_pre else 'ausente'})")
            if not m_og or m_og.group(1) != expected_abs:
                sync_errors.append(f"{fname}: og:image dessincronizado ({m_og.group(1) if m_og else 'ausente'})")
            if not m_tw or m_tw.group(1) != expected_abs:
                sync_errors.append(f"{fname}: twitter:image dessincronizado ({m_tw.group(1) if m_tw else 'ausente'})")

            # Check JSON-LD
            m_ld = re.search(r'<script type="application/ld\+json">(.*?)</script>', head, re.S)
            if not m_ld:
                sync_errors.append(f"{fname}: JSON-LD ausente")
            else:
                try:
                    data = json.loads(m_ld.group(1))
                    nodes = data.get("@graph", [data] if isinstance(data, dict) else data)
                    wp_imgs = [
                        n.get("primaryImageOfPage", {}).get("url")
                        for n in nodes
                        if n.get("@type") == "WebPage"
                    ]
                    art_imgs = []
                    for n in nodes:
                        if n.get("@type") == "Article":
                            img_val = n.get("image")
                            if isinstance(img_val, list):
                                art_imgs.extend(img_val)
                            elif isinstance(img_val, str):
                                art_imgs.append(img_val)
                    if expected_abs not in wp_imgs:
                        sync_errors.append(f"{fname}: WebPage.primaryImageOfPage não aponta para {expected_abs}")
                    if expected_abs not in art_imgs:
                        sync_errors.append(f"{fname}: Article.image não aponta para {expected_abs}")
                except json.JSONDecodeError as exc:
                    sync_errors.append(f"{fname}: JSON-LD inválido ({exc})")

        # Any other /assets/produtos/BLOG/ references in file
        for ref in re.findall(r'(/assets/produtos/BLOG/[^"\'\s<>]+)', html):
            if not check_disk_path(ref):
                broken_images.append(f"{fname}: referência quebrada {ref}")

    # Validate guias.html thumbnails
    guias_path = os.path.join(ROOT, "guias.html")
    if os.path.isfile(guias_path):
        guias_html = open(guias_path, encoding="utf-8").read()
        if "id=\"guides-bento\"" in guias_html:
            bento = guias_html.split('id="guides-bento"', 1)[1].split("</section>", 1)[0]
            for card in re.findall(r"<article[^>]*>.*?</article>", bento, re.S):
                m_href = re.search(r'<h2[^>]*>.*?<a\s+href="/([^"]+)"', card, re.S)
                m_img = re.search(r'<img\s+[^>]*src="([^"]+)"[^>]*>', card)
                if not m_href:
                    continue
                c_slug = m_href.group(1).strip()
                if not m_img:
                    sync_errors.append(f"guias.html: card '/{c_slug}' sem thumbnail <img>")
                else:
                    c_src = m_img.group(1)
                    if "/assets/produtos/RANKING/" in c_src:
                        still_ranking.append(f"guias.html (/{c_slug}) -> {c_src}")
                    elif c_src.startswith(BLOG_PREFIX) and not check_disk_path(c_src):
                        broken_images.append(f"guias.html (/{c_slug}): {c_src} não existe em disco")
                    # Check match with guide page cover
                    guide_owners = [s for src, slugs in image_to_guides.items() if c_slug in slugs for s in [src]]
                    if guide_owners and guide_owners[0] != c_src:
                        sync_errors.append(f"guias.html (/{c_slug}): thumbnail {c_src} difere da capa do guia ({guide_owners[0]})")

    # Shared / wildcard images report
    shared_groups = {src: slugs for src, slugs in sorted(image_to_guides.items()) if len(slugs) > 1}

    print(f"=== RELATÓRIO DE AUDITORIA DE IMAGENS DO BLOG ({len(guides)} guias) ===")
    print(f"1. Imagens quebradas/faltantes em /assets/produtos/BLOG/: {len(broken_images)}")
    for item in broken_images:
        print(f"   [ERRO] {item}")

    print(f"2. Páginas ainda usando capas de /RANKING/: {len(still_ranking)}")
    for item in still_ranking:
        print(f"   [ALERTA] {item}")

    print(f"3. Imagens coringas/duplicadas compartilhadas: {len(shared_groups)} imagem(ns)")
    for src, slugs in shared_groups.items():
        owner_slug = os.path.basename(src).rsplit(".", 1)[0]
        extras = [s for s in slugs if s != owner_slug]
        print(f"   - {src} compartilhada por {len(slugs)} guias:")
        if owner_slug in slugs:
            print(f"     * Titular: {owner_slug}.html")
        for ex in extras:
            print(f"     * Gerar capa exclusiva futura -> assets/produtos/BLOG/{ex}.webp (para {ex}.html)")

    if sync_errors or cls_errors or gtag_errors:
        print(f"4. Erros de sincronização/CLS/tracking:")
        for e in sync_errors + cls_errors:
            print(f"   [ERRO] {e}")
        for g in gtag_errors:
            print(f"   [ERRO] {g}: tracking gtag ausente")

    has_failures = bool(broken_images or still_ranking or sync_errors or cls_errors or gtag_errors)
    print("RESULTADO:", "FALHOU" if has_failures else "APROVADO (0 erros críticos)")
    return 1 if has_failures else 0


if __name__ == "__main__":
    sys.exit(validate())
