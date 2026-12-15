import sys, json, io, pymupdf
from PIL import Image
pdf, outdir, jsonpath = sys.argv[1:4]
doc = pymupdf.open(pdf)
pages = []
for i, page in enumerate(doc):
    W, H = page.rect.width, page.rect.height
    pix = page.get_pixmap(matrix=pymupdf.Matrix(2.6, 2.6), alpha=False)
    img = Image.open(io.BytesIO(pix.tobytes("png")))
    name = f"page-{i+1}.webp"
    img.save(f"{outdir}/{name}", quality=90, method=6)
    links = []
    for l in page.get_links():
        if l.get("uri"):
            r = l["from"]
            links.append({"href": l["uri"], "x": round(r.x0 / W * 100, 3), "y": round(r.y0 / H * 100, 3),
                          "w": round(r.width / W * 100, 3), "h": round(r.height / H * 100, 3)})
    pages.append({"src": f"/resume/{name}", "width": img.width, "height": img.height, "links": links})
    print(name, img.size, len(links))
json.dump({"pages": pages, "text": "\n".join(p.get_text() for p in doc)}, open(jsonpath, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
