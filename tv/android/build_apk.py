"""Build the TV edition from the packaged game and Android SDK 35."""
import argparse
import hashlib
import os
from pathlib import Path
import subprocess
import tempfile
import zipfile


ROOT = Path(__file__).resolve().parent
ASSET_TYPES = {".html", ".css", ".js", ".json", ".png", ".jpg", ".jpeg", ".webp",
               ".avif", ".svg", ".woff2", ".mp3", ".ogg", ".webm", ".mp4"}


def run(*command):
    subprocess.run([str(arg) for arg in command], check=True)


def assets_in(directory):
    if not (directory / "index.html").is_file():
        raise SystemExit(f"Build the TV game at {directory} before packaging.")
    assets = []
    for path in sorted(directory.rglob("*")):
        if path.is_symlink():
            raise SystemExit(f"Unexpected symlink in game assets: {path}")
        if path.is_file():
            name = path.relative_to(directory).as_posix()
            if path.suffix.lower() not in ASSET_TYPES or any(p.startswith(".") for p in name.split("/")):
                raise SystemExit(f"Unexpected file in game assets: {name}")
            assets.append((path, "assets/" + name))
    return assets


def package(args, work):
    platform = args.sdk / "platforms/android-35/android.jar"
    tools = args.sdk / "build-tools/35.0.0"
    assets = assets_in(args.assets)
    classes = work / "classes"
    classes.mkdir()
    # Launch javac via its standard JDK module so both full and modular JDKs work.
    boot_classpath = os.pathsep.join([str(tools / "core-lambda-stubs.jar"), str(platform)])
    run("java", "-m", "jdk.compiler/com.sun.tools.javac.Main", "-source", "8", "-target", "8",
        "-Xlint:-options", "-bootclasspath", boot_classpath, "-d", classes,
        *sorted((ROOT / "src").glob("*.java")))
    run(tools / "d8", "--release", "--min-api", "26", "--lib", platform, "--output", work,
        *sorted(classes.rglob("*.class")))
    run(tools / "aapt2", "compile", "--dir", ROOT / "res", "-o", work / "resources.zip")
    unsigned = work / "unsigned.apk"
    run(tools / "aapt2", "link", "-I", platform, "--manifest", ROOT / "AndroidManifest.xml",
        "-o", unsigned, work / "resources.zip")
    with zipfile.ZipFile(unsigned, "a") as apk:
        # ZipInfo gives each entry a fixed timestamp so identical builds compare byte for byte.
        apk.writestr(zipfile.ZipInfo("classes.dex"), (work / "classes.dex").read_bytes())
        for path, name in assets:
            # Keep image atlases seekable and avoid inflating them in the TV process.
            method = (zipfile.ZIP_DEFLATED if path.suffix in {".html", ".js", ".css", ".json", ".svg"}
                      else zipfile.ZIP_STORED)
            apk.writestr(zipfile.ZipInfo(name), path.read_bytes(), compress_type=method)
    aligned, signed = work / "aligned.apk", work / "signed.apk"
    run(tools / "zipalign", "-f", "4", unsigned, aligned)
    run(tools / "apksigner", "sign", "--ks", args.keystore, "--ks-pass", "file:" + str(args.password_file),
        "--v4-signing-enabled", "false", "--out", signed, aligned)
    run(tools / "zipalign", "-c", "4", signed)
    run(tools / "apksigner", "verify", "--verbose", "--print-certs", signed)
    run(tools / "aapt", "dump", "badging", signed)
    with zipfile.ZipFile(signed) as apk:
        for path, name in assets:
            if apk.read(name) != path.read_bytes():
                raise SystemExit(f"Packaged game differs from the source: {name}")
    signed.replace(args.output)
    print(f"Verified {len(assets)} game files. {args.output}: {args.output.stat().st_size:,} bytes")
    print(f"SHA-256 {hashlib.sha256(args.output.read_bytes()).hexdigest()}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--sdk", type=Path, default=os.environ.get("ANDROID_HOME"))
    parser.add_argument("--assets", type=Path, default=ROOT.parent / "dist")
    parser.add_argument("--keystore", type=Path, required=True)
    parser.add_argument("--password-file", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    if not args.sdk:
        parser.error("Specify --sdk or set ANDROID_HOME.")
    if args.output.suffix != ".apk" or args.output.resolve().is_relative_to(args.assets.resolve()):
        parser.error("Choose an .apk output path outside the game assets.")
    args.output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=args.output.parent) as work:
        package(args, Path(work))


if __name__ == "__main__":
    main()
