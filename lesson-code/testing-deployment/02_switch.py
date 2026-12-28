# Keep every release. A small file says which one is current.
import os
import tempfile
from pathlib import Path


def make_release(root, version, text):
    folder = root / "releases" / version
    folder.mkdir(parents=True)
    (folder / "program.txt").write_text(text)


def use(root, version):
    """Point at a release. The pointer is replaced in one step, never half written."""
    new = root / "current.new"
    new.write_text(version)
    os.replace(new, root / "current")


def running(root):
    version = (root / "current").read_text()
    return version, (root / "releases" / version / "program.txt").read_text()


with tempfile.TemporaryDirectory() as name:
    root = Path(name)
    make_release(root, "1.0.0", "stop at 30 cm")
    use(root, "1.0.0")
    print("start:     ", running(root))
    make_release(root, "1.1.0", "stop at 3 cm")
    use(root, "1.1.0")
    print("deploy:    ", running(root))
    use(root, "1.0.0")
    print("roll back: ", running(root))
