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


def graph(html):
    for block in re.findall(r'<script type="application/ld\+json">(.*?)</script>', html, re.S):
        yield from json.loads(block).get("@graph", [])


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
    if not path.stem.startswith(("review-", "melhores-", "foston-x13-max")):
        continue
    if path.stem in ("review-galaxy-tab-s11", "melhores-ar-condicionados"):
        continue
    html = path.read_text(encoding="utf-8-sig")
    if path.stem.startswith("melhores-"):
        for node in graph(html):
            if node["@type"] == "ItemList":
                ranked.extend(x["item"] for x in node["itemListElement"])
        continue
    slug = path.stem.removeprefix("review-")
    product = next(x for x in graph(html) if x["@type"] == "Product")
    rating = product["review"]["reviewRating"]
    offers = product["offers"]
    url = re.search(r'href="(https://meli\.la/[^"]+)"', html)[1]
    offer = next(x for x in offers.get("offers", [offers]) if x["url"] == url)
    if float(rating["bestRating"]) != 10 or offer["priceCurrency"] != "BRL":
        raise ValueError(path)
    catalog[slug] = dict(nome=NAMES[slug], review="/" + path.stem, ml=url,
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
