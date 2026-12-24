"""Empaqueta solo los archivos de despliegue registrados en Git."""
from pathlib import Path
import subprocess
import sys
import zipfile

root = Path(__file__).resolve().parents[1]
output = Path(sys.argv[1] if len(sys.argv)>1 else 'SkyLuxe-Actualizar.zip')
private = {'private/.htaccess', 'private/academy.php', 'private/connections.php'}
tracked = subprocess.check_output(['git', 'ls-files', 'public_html'], cwd=root, text=True)
files = sorted(private | set(tracked.splitlines()))
for name in files:
    path = root / name
    if not path.is_file() or path.is_symlink() or path.name in {'.env','config.php','config.example.php'}:
        raise ValueError(name)
with zipfile.ZipFile(output, 'w', compression=zipfile.ZIP_DEFLATED) as archive:
    for name in files:
        archive.write(root / name, name)
with zipfile.ZipFile(output) as archive:
    assert archive.testzip() is None
    assert all(archive.read(name)==(root/name).read_bytes() for name in files)
print(output, len(files))
