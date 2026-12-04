import base64
import json
from pathlib import Path
import sys
import tempfile
import unittest

from cryptography.exceptions import InvalidTag
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from encrypt_posts import publish  # noqa: E402


def decode(value):
    return base64.urlsafe_b64decode(value + "=" * (-len(value) % 4))


class PublisherTest(unittest.TestCase):
    def test_partial_pair_preserves_public_text_and_encrypts_private_text(self):
        with tempfile.TemporaryDirectory() as temp:
            source = Path(temp) / "drafts"
            output = Path(temp) / "posts"
            source.mkdir()
            for lang in ("en", "vi"):
                (source / f"sample.{lang}.md").write_text(
                    f"---\ntitle: Test {lang}\nsummary: Public summary\ndate: 2026-12-01\ntags: [life]\nencryption: partial\n---\n"
                    f"Public {lang}.\n\n[encrypted]\nPrivate {lang} detail.\n[/encrypted]\n",
                    encoding="utf-8",
                )
            paths = publish("sample", source, output, "test-key")
            self.assertEqual(len(paths), 2)
            for path in paths:
                published = path.read_text(encoding="utf-8")
                self.assertIn("Public ", published)
                self.assertNotIn("Private ", published)
                marker = published.split("[[encrypted:", 1)[1].split("]]", 1)[0]
                payload = json.loads(decode(marker))
                kdf = PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=decode(payload["salt"]), iterations=payload["iter"])
                key = kdf.derive(b"test-key")
                plaintext = AESGCM(key).decrypt(decode(payload["nonce"]), decode(payload["ciphertext"]), None).decode()
                self.assertIn("Private ", plaintext)
                with self.assertRaises(InvalidTag):
                    AESGCM(bytes(32)).decrypt(decode(payload["nonce"]), decode(payload["ciphertext"]), None)


if __name__ == "__main__":
    unittest.main()
