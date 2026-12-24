"""Atualiza o catálogo a partir das fichas locais. Execute com Python 3.10+."""
import json
import re
from html import unescape
from pathlib import Path

ROOT = Path(__file__).resolve().parent
# Rótulos curtos das variantes. A página scooter-eletrica-x13 é um hub.
NAMES = {
    "foston-x13-max": "Foston X13 Max",
    "bike-dobravel-350w": "Bike dobrável 350W",
    "bike-dobravel-400w": "Bike dobrável 400W",
    "foston-s09-pro-bluetooth": "Foston S09 Pro Bluetooth",
    "hitway-h18": "Hitway H18",
    "honeywhale-b20": "Honeywhale B20",
    "honeywhale-g3-pro": "Honeywhale G3 Pro",
    "honeywhale-m2-max-b": "Honeywhale M2 MAX-B",
    "honeywhale-s6-s": "Honeywhale S6-S",
    "inow-v40-pro": "Inow V40 Pro",
    "moto-eletrica-chopper": "Chopper 1000W 48V",
    "moto-eletrica-gt600": "GT600 Off-road",
    "nado-k3": "Nado K3",
    "oimotoo-a9": "Oimotoo A9",
    "oimotoo-patinete-350w": "Patinete Oimotoo 350W",
    "oimotoo-s6": "Oimotoo S6",
    "ouxi-gt2000": "Ouxi GT2000",
    "ouxi-v8-pro": "Ouxi V8 Pro",
    "scooter-1000w-48v": "Scooter 1000W 48V",
    "scooter-azm-x13": "AZM X13",
    "scooter-eletrico-dx5": "Dx5",
    "scooter-x13-60v": "X13 60V Azul",
    "scooter-x13-ex-foston": "Foston X13 EX",
    "v9-max": "V9 Max",
    "verdevento-1000w-60v": "Verdevento 1000W 60V",
    "xroymexroy-eb5": "Xroymexroy EB5",
    "xroymexroy-ucitys": "Xroymexroy UCITYS",
}


PHOTOS = {
    "scooter-x13-ex-foston": "LP/x13-ex-capa-poster.webp",
    "foston-x13-max": "LP/x13-max-capa-poster.webp",
    "v9-max": "LP/v9-max-capa-poster.webp",
    "scooter-azm-x13": "REVIEW/azm-x13-vermelha-mini.webp",
    "ouxi-v8-pro": "REVIEW/bike-v8-pro/capa-v8-pro.jpeg",
}
ALT = {
    "bike-dobravel-350w": "Dobrável preta de perfil com aros iluminados em azul",
    "bike-dobravel-400w": "Dobrável cinza com bagageiro e farol dianteiro",
    "foston-s09-pro-bluetooth": "S09 Pro de perfil com detalhes vermelhos nas rodas",
    "hitway-h18": "Patinete preto com pneus largos e descanso lateral",
    "honeywhale-b20": "B20 preta com farol e banco ajustável",
    "honeywhale-g3-pro": "G3 Pro com detalhes amarelos e acessórios ao lado",
    "honeywhale-m2-max-b": "Patinete com banco, molas laranja e painel em destaque",
    "honeywhale-s6-s": "S6-S branca de pneus largos vista de lado",
    "inow-v40-pro": "V40 Pro preta com retrovisores e banco alongado",
    "moto-eletrica-chopper": "Chopper preta com assento e encosto marrons",
    "moto-eletrica-gt600": "GT600 cinza com paralama alto e pneus de trilha",
    "nado-k3": "K3 preta vista de frente com bagageiro traseiro",
    "oimotoo-a9": "A9 preta com suspensão dianteira dourada",
    "oimotoo-patinete-350w": "Patinete com rodas iluminadas nas posições aberta e dobrada",
    "oimotoo-s6": "S6 com detalhe vermelho no guidão e rodas iluminadas",
    "ouxi-gt2000": "GT2000 preta com farol circular e acessórios",
    "scooter-1000w-48v": "Scooter branca com guidão alto e encosto traseiro",
    "scooter-eletrico-dx5": "Dx5 com retrovisores e detalhes marrons no quadro",
    "scooter-x13-60v": "X13 azul com banco marrom e encosto",
    "verdevento-1000w-60v": "Verdevento preta de perfil com suporte traseiro",
    "xroymexroy-eb5": "EB5 com banco marrom e pneus largos",
    "xroymexroy-ucitys": "UCITYS com quadro baixo e bagageiro",
    "scooter-x13-ex-foston": "Foston X13 EX escura estacionada na rua, vista de lado",
    "foston-x13-max": "Detalhe do cesto, farol e roda dianteira da X13 Max branca",
    "v9-max": "Ciclista na V9 Max de pneus largos junto a um muro",
    "scooter-azm-x13": "AZM X13 vermelha com cesto frontal e encosto traseiro",
    "ouxi-v8-pro": "Duas bicicletas Ouxi V8 Pro com selim marrom sobre fundo escuro",
}


def graph(html):
    for block in re.findall(r'<script type="application/ld\+json">(.*?)</script>', html, re.S):
        data = json.loads(block)
        yield from data if isinstance(data, list) else data.get("@graph", [data])


def specs(html):
    # Apenas a primeira coluna de valores, sem misturar outras lojas ou lotes.
    table = html.split("<table", 1)[1].split("</table>", 1)[0]
    result = {}
    for row in re.findall(r"<tr\b.*?>(.*?)</tr>", table, re.S):
        cells = [" ".join(unescape(re.sub("<[^>]+>", " ", c)).split())
                 for c in re.findall(r"<t[dh]\b.*?>(.*?)</t[dh]>", row, re.S)]
        if len(cells) < 2:
            continue
        key, value = cells[:2]
        if key.startswith(("Motor", "Potência")):
            # Primeiro número em W, nunca o pico da GT600.
            result["watts"] = int(re.search(r"([\d.]+)\s*W", value)[1].replace(".", ""))
        elif key.startswith(("Peso suportado", "Peso máximo", "Carga máxima")):
            if m := re.match(r"(?:Até )?(\d+) kg", value):
                result["cargaKg"] = int(m[1])
        elif key.startswith("Velocidade") and re.match(r"(Até )?~?\d+ km/h", value):
            result["velocidade"] = value.split(" (confira")[0]
        elif key.startswith("Autonomia") and re.match(r"(Até )?~?\d+", value):
            result["autonomia"] = value.split(" (")[0]
        elif key.startswith("Bateria") and re.match(r"(Bateria )?(\d+V|Íon|Lítio)", value):
            result["bateria"] = value.removeprefix("Bateria ").split(" —")[0].split(" (cerca")[0]
            if " típico" in value:
                result["bateria"] = value.split()[0]
        elif key in ("Freio", "Freios") and value.startswith(("Disco", "Hidráulicos")):
            result["freios"] = value.split(" (")[0]
        elif key in ("Partida", "NFC"):
            result["partida"] = value if key == "Partida" else "NFC (confirme no lote)"
    return result


catalog = {}
ranked = []
for path in sorted(ROOT.glob("*.html")):
    if path.stem.startswith("lp-") or path.stem == "scooter-eletrica-x13":
        continue
    html = path.read_text(encoding="utf-8-sig")
    if re.search(r"<meta\b[^>]*\bnoindex\b", html, re.I):
        continue
    nodes = list(graph(html))
    if path.stem.startswith(("melhores-bicicletas", "melhores-patinetes", "melhores-motos", "melhores-scooters")):
        for node in nodes:
            if node["@type"] == "ItemList":
                ranked.extend(x["item"] for x in node["itemListElement"])
        continue
    product = next((x for x in nodes if x.get("@type") == "Product"), None)
    if not product:
        continue
    slug = path.stem.removeprefix("review-")
    pillar = next((x["itemListElement"][1]["name"].lower() for x in nodes
                   if x.get("@type") == "BreadcrumbList" and len(x["itemListElement"]) > 1), "")
    category = next((key for word, key in (("bicicleta", "bikes"), ("scooter", "scooters"),
                     ("patinete", "patinetes"), ("moto", "motos")) if word in pillar), None)
    if slug == "scooter-1000w-48v":
        category = "scooters"  # O breadcrumb aponta para o guia geral de 1000 W.
    if category is None:
        continue
    photo = "/assets/produtos/" + PHOTOS.get(slug, f"COMPARADOR/{slug}.webp")
    if not (ROOT / photo[1:]).is_file() or slug not in ALT:
        raise ValueError(f"Verificar miniatura e texto alternativo de {slug}")
    rating = product["review"]["reviewRating"]
    offers = product["offers"]
    url = re.search(r'href="(https://meli\.la/[^"]+)"', html)[1]
    offer = next(x for x in offers.get("offers", [offers]) if x["url"] == url)
    if float(rating["bestRating"]) != 10 or offer["priceCurrency"] != "BRL":
        raise ValueError(path)
    catalog[slug] = dict(nome=NAMES.get(slug, product["name"]), categoria=category,
                         marca=product.get("brand", {}).get("name", ""), imagem=photo, alt=ALT[slug],
                         review="/" + path.stem, ml=url,
                         nota=float(rating["ratingValue"]), preco=float(offer["price"]), **specs(html))

# Havendo mais de um anúncio, manter o preço, a nota e o link da review juntos.
aliases = {"OIMOTOO S6": "oimotoo-s6", "AZM X13": "scooter-azm-x13"}
for item in ranked:
    if not any(m["ml"] == item["offers"]["url"] for m in catalog.values()):
        if not any(k in item["name"].upper() and v in catalog for k, v in aliases.items()):
            print("Revisar item sem correspondência:", item["name"])
out = ROOT / "assets/data/comparador-modelos.json"
out.parent.mkdir(exist_ok=True, parents=True)
out.write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(len(catalog), "modelos e", len(ranked), "posições nos rankings")
