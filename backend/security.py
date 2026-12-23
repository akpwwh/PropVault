import os
import base64
from datetime import datetime, timedelta, timezone
from typing import Optional

import bcrypt
from jose import JWTError, jwt
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass

# Require secrets from environment variables (no insecure hardcoded fallbacks)
JWT_SECRET = os.environ.get("PROPVAULT_JWT_SECRET", "").strip()
if not JWT_SECRET or len(JWT_SECRET) < 16:
    raise RuntimeError(
        "PROPVAULT_JWT_SECRET is missing or too short (minimum 16 characters). "
        "Set it in your environment or .env file."
    )
JWT_ALGORITHM = "HS256"
JWT_EXPIRE_MINUTES = int(os.environ.get("PROPVAULT_JWT_EXPIRE_MINUTES", "1440"))

# 32-byte AES-256 key (base64-encoded 32 bytes in env)
_raw_aes_key = os.environ.get("PROPVAULT_AES_KEY", "").strip()
if not _raw_aes_key:
    raise RuntimeError(
        "PROPVAULT_AES_KEY is missing. Generate a base64-encoded 32-byte key with: "
        'python -c "import os, base64; print(base64.b64encode(os.urandom(32)).decode())"'
    )
try:
    AES_KEY = base64.b64decode(_raw_aes_key, validate=True)
except Exception as exc:
    raise RuntimeError("PROPVAULT_AES_KEY must be valid base64.") from exc
if len(AES_KEY) != 32:
    raise RuntimeError("PROPVAULT_AES_KEY must decode to exactly 32 bytes (256 bits).")


# ---------- Password Hashing (bcrypt + safe SHA-256 migration) ----------
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(password: str, stored_hash: str) -> tuple[bool, bool]:
    """Returns (is_valid, needs_rehash)."""
    if stored_hash.startswith("$2b$") or stored_hash.startswith("$2a$"):
        try:
            ok = bcrypt.checkpw(password.encode("utf-8"), stored_hash.encode("utf-8"))
            return ok, False
        except Exception:
            return False, False
    # Legacy unsalted SHA-256 migration
    legacy = hashlib.sha256(password.encode("utf-8")).hexdigest()
    if legacy == stored_hash:
        return True, True
    return False, False


# ---------- JWT ----------
def create_access_token(user_id: str, email: str, role: str) -> str:
    expire = datetime.now(timezone.utc) + timedelta(minutes=JWT_EXPIRE_MINUTES)
    payload = {
        "sub": user_id,
        "email": email,
        "role": role,
        "exp": expire,
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


def decode_access_token(token: str) -> Optional[dict]:
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
    except JWTError:
        return None


# ---------- AES-256-GCM File Encryption ----------
MAGIC_HEADER = b"PVENC1"


def encrypt_bytes(plaintext: bytes) -> bytes:
    nonce = os.urandom(12)
    aesgcm = AESGCM(AES_KEY)
    ct = aesgcm.encrypt(nonce, plaintext, None)
    return MAGIC_HEADER + nonce + ct


def decrypt_bytes(data: bytes) -> bytes:
    if not data.startswith(MAGIC_HEADER):
        # Legacy plaintext file (before encryption migration)
        return data
    nonce = data[len(MAGIC_HEADER) : len(MAGIC_HEADER) + 12]
    ct = data[len(MAGIC_HEADER) + 12 :]
    aesgcm = AESGCM(AES_KEY)
    return aesgcm.decrypt(nonce, ct, None)
