import base64
import json
import pathlib
import sys

src = pathlib.Path(sys.argv[1])
out = pathlib.Path(sys.argv[2])
data = json.loads(src.read_text())
if isinstance(data, dict) and "result" in data and isinstance(data["result"], dict):
    data = data["result"]
out.mkdir(parents=True, exist_ok=True)
manifest_path = out / "manifest.json"
manifest = json.loads(manifest_path.read_text()) if manifest_path.exists() else {}
for lang, entry in sorted(data.items()):
    pdf = base64.b64decode(entry["pdf"])
    if not pdf.startswith(b"%PDF"):
        sys.exit(f"{lang}: not a PDF")
    (out / f"{lang}.pdf").write_bytes(pdf)
    manifest[lang] = entry["sha"]
    print(f"{lang}: {len(pdf) // 1024} KiB  {entry['sha'][:12]}")
manifest_path.write_text(json.dumps(manifest, indent=2, sort_keys=True) + "\n")
