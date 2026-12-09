import base64
import json
import pathlib
import sys

TEXT_SUFFIXES = {".sty", ".tex", ".def", ".fd", ".cfg", ".map", ".enc", ".cls", ".clo", ".code.tex"}


def collect(sources):
    files = {}
    for src in sources:
        root = pathlib.Path(src)
        paths = [root] if root.is_file() else sorted(p for p in root.rglob("*") if p.is_file())
        for p in paths:
            if p.suffix == ".lua" or "graphdrawing" in p.parts or p.name == "files.txt":
                continue
            if p.name in files:
                raise SystemExit(f"duplicate file name: {p.name}")
            data = p.read_bytes()
            if p.suffix in TEXT_SUFFIXES:
                files[p.name] = {"t": data.decode("latin-1")}
            else:
                files[p.name] = {"b": base64.b64encode(data).decode()}
    return files


def main():
    out, *sources = sys.argv[1:]
    files = collect(sources)
    pathlib.Path(out).write_text(json.dumps(files, separators=(",", ":")))
    print(f"{len(files)} files -> {out} ({pathlib.Path(out).stat().st_size // 1024} KiB)")


if __name__ == "__main__":
    main()
