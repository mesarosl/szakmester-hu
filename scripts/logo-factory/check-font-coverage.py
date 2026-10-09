"""Read-only TrueType cmap check: no dependency or silent missing-glyph fallback."""
import json, struct
from pathlib import Path

config = json.loads(Path("scripts/slogan-engine/config.json").read_text())
words = [row[1] for row in config["domains"].values()] + [config["austrian"][1]]
brands = ["".join(parts) + "®" for parts in config["brands"].values()]

def glyphs(path):
    data = Path(path).read_bytes()
    u16 = lambda offset: struct.unpack_from(">H", data, offset)[0]
    u32 = lambda offset: struct.unpack_from(">I", data, offset)[0]
    table = None
    for i in range(u16(4)):
        at = 12 + i * 16
        if data[at:at+4] == b"cmap":
            table = u32(at + 8)
            break
    if table is None:
        raise RuntimeError("Missing cmap")
    found = set()
    for i in range(u16(table + 2)):
        at = table + 4 + i * 8
        sub = table + u32(at + 4)
        fmt = u16(sub)
        if fmt == 4:
            count = u16(sub + 6) // 2
            ends, starts = sub + 14, sub + 16 + count * 2
            deltas, offsets = starts + count * 2, starts + count * 4
            for seg in range(count):
                for cp in range(u16(starts + seg * 2), u16(ends + seg * 2) + 1):
                    delta, offset = u16(deltas + seg * 2), u16(offsets + seg * 2)
                    if offset:
                        g = u16(offsets + seg * 2 + offset + (cp - u16(starts + seg * 2)) * 2)
                        g = (g + delta) & 0xffff if g else 0
                    else:
                        g = (cp + delta) & 0xffff
                    if g:
                        found.add(cp)
        elif fmt == 12:
            for group in range(u32(sub + 12)):
                at = sub + 16 + group * 12
                start, end, g = u32(at), u32(at + 4), u32(at + 8)
                found.update(range(start + (1 if g == 0 else 0), end + 1))
    return found

for font, texts in [("Inter-Black.ttf", brands), ("Caveat.ttf", words)]:
    supported = glyphs("scripts/logo-factory/fonts/" + font)
    needed = set("".join(texts)) - {" "}
    missing = sorted(c for c in needed if ord(c) not in supported)
    if missing:
        raise RuntimeError(font + " missing native uppercase glyphs: " + "".join(missing))
    print("PASS:", font, "covers every active native uppercase glyph, including accented letters.")
