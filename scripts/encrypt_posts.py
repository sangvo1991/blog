#!/usr/bin/env python3
"""Publish encrypted, bilingual Markdown without committing readable private drafts."""

from __future__ import annotations

import argparse
import base64
import getpass
import json
import os
from pathlib import Path
import re

import yaml
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes

ROOT = Path(__file__).resolve().parents[1]
ITERATIONS = 200_000
BLOCK = re.compile(r"\[encrypted\](.*?)\[/encrypted\]", re.DOTALL)
SLUG = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*\Z")


def b64(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).decode("ascii").rstrip("=")


def encrypt_text(text: str, secret: str) -> str:
    salt = os.urandom(16)
    nonce = os.urandom(12)
    kdf = PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=salt, iterations=ITERATIONS)
    key = kdf.derive(secret.encode("utf-8"))
    ciphertext = AESGCM(key).encrypt(nonce, text.encode("utf-8"), None)
    payload = {
        "v": 1,
        "alg": "AES-GCM",
        "kdf": "PBKDF2-SHA256",
        "iter": ITERATIONS,
        "salt": b64(salt),
        "nonce": b64(nonce),
        "ciphertext": b64(ciphertext),
    }
    return f"[[encrypted:{b64(json.dumps(payload, separators=(',', ':')).encode('utf-8'))}]]"


def read_draft(path: Path) -> tuple[dict, str]:
    text = path.read_text(encoding="utf-8")
    if not text.startswith("---\n"):
        raise ValueError(f"{path}: missing YAML frontmatter")
    try:
        frontmatter, body = text[4:].split("\n---\n", 1)
    except ValueError as exc:
        raise ValueError(f"{path}: unclosed YAML frontmatter") from exc
    data = yaml.safe_load(frontmatter)
    if not isinstance(data, dict):
        raise ValueError(f"{path}: frontmatter must be a mapping")
    for key in ("title", "summary", "date", "tags", "encryption"):
        if key not in data:
            raise ValueError(f"{path}: missing {key}")
    if data["encryption"] not in ("partial", "full"):
        raise ValueError(f"{path}: encryption must be partial or full")
    return data, body


def publish_body(body: str, mode: str, secret: str) -> str:
    if mode == "full":
        if "[encrypted]" in body or "[/encrypted]" in body:
            raise ValueError("Full posts must not contain encrypted block markers")
        if not body.strip():
            raise ValueError("Cannot encrypt an empty post")
        return encrypt_text(body, secret) + "\n"
    blocks = list(BLOCK.finditer(body))
    if not blocks or any(not match.group(1).strip() for match in blocks):
        raise ValueError("Partial posts need nonempty [encrypted]...[/encrypted] blocks")
    residue = BLOCK.sub("", body)
    if "[encrypted]" in residue or "[/encrypted]" in residue:
        raise ValueError("Unmatched or nested encrypted block markers")
    return BLOCK.sub(lambda match: "\n" + encrypt_text(match.group(1).strip(), secret) + "\n", body)


def publish(slug: str, source: Path, output: Path, secret: str) -> list[Path]:
    if not SLUG.fullmatch(slug):
        raise ValueError("Slug must contain lowercase letters, digits, and hyphens")
    if not secret:
        raise ValueError("Secret cannot be empty")
    drafts = {lang: read_draft(source / f"{slug}.{lang}.md") for lang in ("en", "vi")}
    en, vi = drafts["en"][0], drafts["vi"][0]
    for key in ("date", "tags", "encryption"):
        if en[key] != vi[key]:
            raise ValueError(f"{slug}: {key} differs between languages")
    rendered = {}
    for lang, (data, body) in drafts.items():
        encrypted_body = publish_body(body, data["encryption"], secret)
        frontmatter = yaml.safe_dump(data, allow_unicode=True, sort_keys=False).strip()
        rendered[lang] = f"---\n{frontmatter}\n---\n{encrypted_body}"
    output.mkdir(parents=True, exist_ok=True)
    paths = []
    for lang, text in rendered.items():
        path = output / f"{slug}.{lang}.md"
        path.write_text(text, encoding="utf-8")
        paths.append(path)
    return paths


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("slug", help="Shared slug of the English and Vietnamese draft files")
    parser.add_argument("--source", type=Path, default=ROOT / "private-drafts")
    parser.add_argument("--output", type=Path, default=ROOT / "posts")
    args = parser.parse_args()
    secret = getpass.getpass("Post secret: ")
    for path in publish(args.slug, args.source, args.output, secret):
        print(f"Published {path}")


if __name__ == "__main__":
    main()
