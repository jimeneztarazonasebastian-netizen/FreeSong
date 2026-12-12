"""Comprueba el paquete de iPhone contra la versión web de este repositorio."""
import pathlib
import plistlib
import re
import sys
import zipfile

root = pathlib.Path(__file__).resolve().parents[1]
html = (root / "www/index.html").read_text(encoding="utf-8")
version = re.search(r'app\.min\.js\?v=(\d+\.\d+\.\d+)"', html).group(1)
with zipfile.ZipFile(sys.argv[1]) as ipa:
    members = ipa.namelist()
    if ipa.testzip() or any(name.lower().endswith(".ipa") for name in members):
        sys.exit("IPA dañado o con otro instalador en su interior")
    app = "Payload/App.app/"
    if [name for name in members if re.fullmatch(r"Payload/[^/]+\.app/Info.plist", name)] != [app + "Info.plist"]:
        sys.exit("Se esperaba una única app FreeSong")
    info = plistlib.loads(ipa.read(app + "Info.plist"))
    if info["CFBundleIdentifier"] != "com.freesong.app" or not ipa.getinfo(app + info["CFBundleExecutable"]).file_size:
        sys.exit("Identificador o ejecutable incorrecto")
    if info["CFBundleShortVersionString"] != version or str(info["CFBundleVersion"]) != sys.argv[2]:
        sys.exit("La versión del IPA no coincide con la web o con la compilación solicitada")
    print(f"FreeSong {version} ({sys.argv[2]}) verificado")
