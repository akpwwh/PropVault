import hashlib
import io
import json
import os
import uuid
from datetime import datetime, timezone
from typing import Any, Dict, Optional

from fastapi import Depends, FastAPI, File, Form, HTTPException, Query, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from sqlalchemy.orm import Session

from database import (
    UPLOAD_DIR,
    Activity,
    Analysis,
    Document,
    Property,
    SessionLocal,
    Share,
    User,
    UserSettings,
    Verification,
    init_db,
)
from ocr_utils import analyze_document_text, extract_text_from_bytes
from security import (
    MAGIC_HEADER,
    create_access_token,
    decode_access_token,
    decrypt_bytes,
    encrypt_bytes,
    hash_password,
    verify_password,
)

app = FastAPI(title="PropVault API", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()


def get_current_user(
    request: Request,
    token: Optional[str] = Query(None),
    db: Session = Depends(get_db),
) -> User:
    auth_header = request.headers.get("Authorization", "")
    jwt_token = None
    if auth_header.startswith("Bearer "):
        jwt_token = auth_header[7:].strip()
    elif token:
        jwt_token = token.strip()

    if not jwt_token:
        raise HTTPException(status_code=401, detail="Authentication required.")

    payload = decode_access_token(jwt_token)
    if not payload or not payload.get("sub"):
        raise HTTPException(status_code=401, detail="Invalid or expired token.")

    user = db.query(User).filter(User.id == payload["sub"]).first()
    if not user:
        raise HTTPException(status_code=401, detail="User not found.")
    return user


def seed_demo_users(db: Session):
    demos = [
        ("u1", "Ananya Rao", "user@propvault.demo", "User@1234", "user"),
        ("a1", "Administrator", "admin@propvault.demo", "Admin@1234", "admin"),
    ]
    for uid, name, email, pwd, role in demos:
        existing = db.query(User).filter(User.email == email).first()
        if not existing:
            db.add(User(id=uid, name=name, email=email, password_hash=hash_password(pwd), role=role))
        elif not (existing.password_hash.startswith("$2b$") or existing.password_hash.startswith("$2a$")):
            # Migrate legacy SHA-256 demo account to bcrypt
            existing.password_hash = hash_password(pwd)
    db.commit()


def migrate_plaintext_uploads(db: Session):
    """Safely encrypt any existing plaintext files in uploads/ without data loss."""
    docs = db.query(Document).all()
    for doc in docs:
        if not doc.filePath or not os.path.exists(doc.filePath):
            continue
        with open(doc.filePath, "rb") as f:
            raw = f.read()
        if raw.startswith(MAGIC_HEADER):
            if not doc.encrypted:
                doc.encrypted = True
            continue
        encrypted = encrypt_bytes(raw)
        # Verify round-trip decryption before replacing original
        if decrypt_bytes(encrypted) != raw:
            continue
        tmp_path = doc.filePath + ".enc.tmp"
        with open(tmp_path, "wb") as f:
            f.write(encrypted)
        os.replace(tmp_path, doc.filePath)
        doc.encrypted = True
    db.commit()


@app.on_event("startup")
def on_startup():
    init_db()
    db = SessionLocal()
    try:
        seed_demo_users(db)
        migrate_plaintext_uploads(db)
    finally:
        db.close()


# ---------- Auth ----------
class LoginRequest(BaseModel):
    email: str
    password: str
    role: Optional[str] = None


class RegisterRequest(BaseModel):
    name: str
    email: str
    password: str
    role: str = "user"


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.post("/api/auth/login")
def login(req: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == req.email.strip().lower()).first()
    if not user:
        raise HTTPException(status_code=401, detail="Invalid email or password.")
    ok, needs_rehash = verify_password(req.password, user.password_hash)
    if not ok:
        raise HTTPException(status_code=401, detail="Invalid email or password.")
    if req.role and user.role != req.role:
        raise HTTPException(status_code=401, detail="Invalid email or password for this account type.")
    if needs_rehash:
        user.password_hash = hash_password(req.password)
        db.commit()
    access_token = create_access_token(user.id, user.email, user.role)
    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "role": user.role,
        "access_token": access_token,
        "token_type": "bearer",
    }


@app.post("/api/auth/register")
def register(req: RegisterRequest, db: Session = Depends(get_db)):
    email = req.email.strip().lower()
    if db.query(User).filter(User.email == email).first():
        raise HTTPException(status_code=400, detail="An account with this email already exists.")
    if len(req.password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters.")
    user = User(
        id=f"u_{uuid.uuid4().hex[:8]}",
        name=req.name.strip() or email.split("@")[0],
        email=email,
        password_hash=hash_password(req.password),
        role=req.role if req.role in ("user", "admin") else "user",
    )
    db.add(user)
    db.commit()
    access_token = create_access_token(user.id, user.email, user.role)
    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "role": user.role,
        "access_token": access_token,
        "token_type": "bearer",
    }


# ---------- Data Sync (Scoped to Authenticated User) ----------
def _serialize_user_data(db: Session, user_id: str) -> Dict[str, Any]:
    props = [
        {
            "id": p.id,
            "ownerId": p.ownerId,
            "name": p.name,
            "address": p.address,
            "type": p.type,
            "status": p.status,
            "lastAccessed": p.lastAccessed,
        }
        for p in db.query(Property).filter(Property.ownerId == user_id).all()
    ]
    docs = [
        {
            "id": d.id,
            "propertyId": d.propertyId,
            "ownerId": d.ownerId,
            "name": d.name,
            "fileName": d.fileName,
            "category": d.category,
            "size": d.size,
            "mime": d.mime,
            "uploadedAt": d.uploadedAt,
            "hash": d.hash,
            "hashBasis": d.hashBasis,
            "verified": d.verified,
            "analyzed": d.analyzed,
        }
        for d in db.query(Document).filter(Document.ownerId == user_id).all()
    ]
    analyses = [
        {
            "id": a.id,
            "docId": a.docId,
            "docName": a.docName,
            "propertyId": a.propertyId,
            "category": a.category,
            "confidence": a.confidence,
            "extractedText": a.extractedText,
            "keyFields": json.loads(a.keyFields or "[]"),
            "summary": a.summary,
            "ocrEngine": a.ocrEngine,
            "analyzedAt": a.analyzedAt,
        }
        for a in db.query(Analysis).filter(Analysis.ownerId == user_id).all()
    ]
    verifications = [
        {
            "id": v.id,
            "docId": v.docId,
            "docName": v.docName,
            "result": v.result,
            "storedHash": v.storedHash,
            "computedHash": v.computedHash,
            "mode": v.mode,
            "simulated": v.simulated,
            "note": v.note,
            "timestamp": v.timestamp,
        }
        for v in db.query(Verification).filter(Verification.ownerId == user_id).all()
    ]
    shares = [
        {
            "id": s.id,
            "propertyId": s.propertyId,
            "propertyName": s.propertyName,
            "docIds": json.loads(s.docIds or "[]"),
            "docNames": json.loads(s.docNames or "[]"),
            "recipientName": s.recipientName,
            "recipientEmail": s.recipientEmail,
            "permission": s.permission,
            "expiresAt": s.expiresAt,
            "createdAt": s.createdAt,
            "revoked": s.revoked,
            "token": s.token,
        }
        for s in db.query(Share).filter(Share.ownerId == user_id).all()
    ]
    activity = [
        {
            "id": act.id,
            "userId": act.userId,
            "user": act.user,
            "action": act.action,
            "target": act.target,
            "status": act.status,
            "timestamp": act.timestamp,
        }
        for act in db.query(Activity).filter(Activity.userId == user_id).all()
    ]
    return {
        "properties": props,
        "documents": docs,
        "analyses": analyses,
        "verifications": verifications,
        "shares": shares,
        "activity": activity,
    }


@app.get("/api/data")
def get_all_data(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return _serialize_user_data(db, current_user.id)


@app.put("/api/data")
def save_all_data(
    payload: Dict[str, Any],
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    uid = current_user.id
    existing_docs = {
        d.id: (d.filePath, d.encrypted)
        for d in db.query(Document).filter(Document.ownerId == uid).all()
    }

    db.query(Property).filter(Property.ownerId == uid).delete()
    for p in payload.get("properties", []):
        db.add(
            Property(
                id=p["id"],
                ownerId=uid,
                name=p["name"],
                address=p.get("address", ""),
                type=p.get("type", "Residential"),
                status=p.get("status", "Active"),
                lastAccessed=p.get("lastAccessed"),
            )
        )

    db.query(Document).filter(Document.ownerId == uid).delete()
    for d in payload.get("documents", []):
        fpath, enc = existing_docs.get(d["id"], (None, True))
        db.add(
            Document(
                id=d["id"],
                propertyId=d["propertyId"],
                ownerId=uid,
                name=d["name"],
                fileName=d.get("fileName", d["name"]),
                filePath=fpath,
                category=d.get("category", "Other"),
                size=d.get("size", 0),
                mime=d.get("mime", "application/octet-stream"),
                uploadedAt=d.get("uploadedAt", utc_now()),
                hash=d.get("hash"),
                hashBasis=d.get("hashBasis", "file"),
                verified=bool(d.get("verified", False)),
                analyzed=bool(d.get("analyzed", False)),
                encrypted=bool(enc),
            )
        )

    db.query(Analysis).filter(Analysis.ownerId == uid).delete()
    for a in payload.get("analyses", []):
        db.add(
            Analysis(
                id=a["id"],
                docId=a["docId"],
                ownerId=uid,
                docName=a.get("docName", ""),
                propertyId=a.get("propertyId"),
                category=a.get("category", "Other"),
                confidence=int(a.get("confidence", 80)),
                extractedText=a.get("extractedText", ""),
                keyFields=json.dumps(a.get("keyFields", [])),
                summary=a.get("summary", ""),
                ocrEngine=a.get("ocrEngine", "Rule-based"),
                analyzedAt=a.get("analyzedAt", utc_now()),
            )
        )

    db.query(Verification).filter(Verification.ownerId == uid).delete()
    for v in payload.get("verifications", []):
        db.add(
            Verification(
                id=v["id"],
                docId=v["docId"],
                ownerId=uid,
                docName=v.get("docName", ""),
                result=v.get("result", "Match"),
                storedHash=v.get("storedHash"),
                computedHash=v.get("computedHash"),
                mode=v.get("mode", "stored file"),
                simulated=bool(v.get("simulated", False)),
                note=v.get("note", ""),
                timestamp=v.get("timestamp", utc_now()),
            )
        )

    db.query(Share).filter(Share.ownerId == uid).delete()
    for s in payload.get("shares", []):
        db.add(
            Share(
                id=s["id"],
                ownerId=uid,
                propertyId=s.get("propertyId"),
                propertyName=s.get("propertyName"),
                docIds=json.dumps(s.get("docIds", [])),
                docNames=json.dumps(s.get("docNames", [])),
                recipientName=s.get("recipientName", ""),
                recipientEmail=s.get("recipientEmail", ""),
                permission=s.get("permission", "View only"),
                expiresAt=s.get("expiresAt"),
                createdAt=s.get("createdAt", utc_now()),
                revoked=bool(s.get("revoked", False)),
                token=s.get("token"),
            )
        )

    db.query(Activity).filter(Activity.userId == uid).delete()
    for act in payload.get("activity", []):
        db.add(
            Activity(
                id=act["id"],
                userId=uid,
                user=act.get("user", current_user.name),
                action=act.get("action", ""),
                target=act.get("target"),
                status=act.get("status", "Success"),
                timestamp=act.get("timestamp", utc_now()),
            )
        )

    db.commit()
    return {"ok": True}


# ---------- Documents: Upload, Download, Analyze, Verify (Encrypted at Rest) ----------
def _get_owned_doc(doc_id: str, user_id: str, db: Session) -> Document:
    doc = db.query(Document).filter(Document.id == doc_id).first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found.")
    if doc.ownerId and doc.ownerId != user_id:
        raise HTTPException(status_code=403, detail="Access denied.")
    return doc


@app.post("/api/documents/upload")
async def upload_document(
    file: UploadFile = File(...),
    propertyId: str = Form(...),
    name: str = Form(""),
    category: str = Form("Other"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    doc_id = f"d_{uuid.uuid4().hex[:8]}"
    safe_name = os.path.basename(file.filename or "document")
    stored_path = os.path.join(UPLOAD_DIR, f"{doc_id}_{safe_name}")

    plaintext = await file.read()
    sha256 = hashlib.sha256(plaintext).hexdigest()
    encrypted_data = encrypt_bytes(plaintext)
    with open(stored_path, "wb") as f:
        f.write(encrypted_data)

    now = utc_now()
    doc = Document(
        id=doc_id,
        propertyId=propertyId,
        ownerId=current_user.id,
        name=name.strip() or safe_name,
        fileName=safe_name,
        filePath=stored_path,
        category=category or "Other",
        size=len(plaintext),
        mime=file.content_type or "application/octet-stream",
        uploadedAt=now,
        hash=sha256,
        hashBasis="file",
        verified=True,
        analyzed=False,
        encrypted=True,
    )
    db.add(doc)
    db.commit()

    return {
        "id": doc.id,
        "propertyId": doc.propertyId,
        "ownerId": doc.ownerId,
        "name": doc.name,
        "fileName": doc.fileName,
        "category": doc.category,
        "size": doc.size,
        "mime": doc.mime,
        "uploadedAt": doc.uploadedAt,
        "hash": doc.hash,
        "hashBasis": doc.hashBasis,
        "verified": doc.verified,
        "analyzed": doc.analyzed,
    }


@app.get("/api/documents/{doc_id}/download")
def download_document(
    doc_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    doc = _get_owned_doc(doc_id, current_user.id, db)
    if not doc.filePath or not os.path.exists(doc.filePath):
        raise HTTPException(status_code=404, detail="File not found on server.")
    with open(doc.filePath, "rb") as f:
        plaintext = decrypt_bytes(f.read())
    return StreamingResponse(
        io.BytesIO(plaintext),
        media_type=doc.mime,
        headers={"Content-Disposition": f'inline; filename="{doc.fileName}"'},
    )


@app.post("/api/documents/{doc_id}/analyze")
def analyze_document(
    doc_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    doc = _get_owned_doc(doc_id, current_user.id, db)
    if not doc.filePath or not os.path.exists(doc.filePath):
        raise HTTPException(status_code=400, detail="Original file is not stored on the server.")

    with open(doc.filePath, "rb") as f:
        plaintext = decrypt_bytes(f.read())
    text, engine = extract_text_from_bytes(plaintext, doc.fileName, doc.mime)
    result = analyze_document_text(text, doc.fileName)

    analysis_id = f"an_{uuid.uuid4().hex[:8]}"
    now = utc_now()
    analysis = Analysis(
        id=analysis_id,
        docId=doc.id,
        ownerId=current_user.id,
        docName=doc.name,
        propertyId=doc.propertyId,
        category=result["category"],
        confidence=result["confidence"],
        extractedText=result["extractedText"],
        keyFields=json.dumps(result["keyFields"]),
        summary=result["summary"],
        ocrEngine=engine,
        analyzedAt=now,
    )
    doc.analyzed = True
    db.add(analysis)
    db.commit()

    return {
        "id": analysis.id,
        "docId": analysis.docId,
        "docName": analysis.docName,
        "propertyId": analysis.propertyId,
        "category": analysis.category,
        "confidence": analysis.confidence,
        "extractedText": analysis.extractedText,
        "keyFields": result["keyFields"],
        "summary": analysis.summary,
        "ocrEngine": analysis.ocrEngine,
        "analyzedAt": analysis.analyzedAt,
    }


@app.post("/api/documents/{doc_id}/verify")
async def verify_document(
    doc_id: str,
    file: Optional[UploadFile] = File(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    doc = _get_owned_doc(doc_id, current_user.id, db)
    now = utc_now()
    if file is not None:
        content = await file.read()
        computed = hashlib.sha256(content).hexdigest()
        mode = "comparison file"
    elif doc.filePath and os.path.exists(doc.filePath):
        with open(doc.filePath, "rb") as f:
            plaintext = decrypt_bytes(f.read())
        computed = hashlib.sha256(plaintext).hexdigest()
        mode = "stored file"
    else:
        return {
            "result": "Unavailable",
            "storedHash": doc.hash,
            "computedHash": None,
            "simulated": False,
            "mode": "stored file",
            "timestamp": now,
            "note": "Original file is not stored on the server. Upload a comparison file to verify.",
        }

    if not doc.hash:
        doc.hash = computed
        doc.verified = True
        result = "Baseline recorded"
        note = "No earlier hash existed, so this SHA-256 hash is now recorded as the baseline."
    elif computed == doc.hash:
        doc.verified = True
        result = "Match"
        note = "SHA-256 hash matches the stored baseline."
    else:
        doc.verified = False
        result = "Mismatch"
        note = "SHA-256 hash does NOT match the stored baseline. File may have been modified."

    ver = Verification(
        id=f"v_{uuid.uuid4().hex[:8]}",
        docId=doc.id,
        ownerId=current_user.id,
        docName=doc.name,
        result=result,
        storedHash=doc.hash,
        computedHash=computed,
        mode=mode,
        simulated=False,
        note=note,
        timestamp=now,
    )
    db.add(ver)
    db.commit()

    return {
        "id": ver.id,
        "docId": ver.docId,
        "docName": ver.docName,
        "result": ver.result,
        "storedHash": ver.storedHash,
        "computedHash": ver.computedHash,
        "mode": ver.mode,
        "simulated": ver.simulated,
        "note": ver.note,
        "timestamp": ver.timestamp,
    }


# ---------- Public Share Access (Backend-Enforced) ----------
def _validate_share(token: str, db: Session) -> Share:
    share = db.query(Share).filter(Share.token == token).first()
    if not share:
        raise HTTPException(status_code=404, detail="Share link not found.")
    if share.revoked:
        raise HTTPException(status_code=403, detail="This share link has been revoked.")
    if share.expiresAt:
        try:
            exp = datetime.fromisoformat(share.expiresAt.replace("Z", "+00:00"))
            if exp < datetime.now(timezone.utc):
                raise HTTPException(status_code=403, detail="This share link has expired.")
        except ValueError:
            pass
    return share


class VerifyShareEmailRequest(BaseModel):
    email: str


@app.get("/api/shares/{token}")
def get_shared_bundle(token: str, db: Session = Depends(get_db)):
    share = _validate_share(token, db)
    doc_ids = json.loads(share.docIds or "[]")
    docs = db.query(Document).filter(Document.id.in_(doc_ids)).all() if doc_ids else []
    # Do NOT expose recipientEmail in public response
    return {
        "id": share.id,
        "propertyName": share.propertyName,
        "recipientName": share.recipientName,
        "permission": share.permission,
        "requiresEmailVerification": share.permission == "Restricted access",
        "expiresAt": share.expiresAt,
        "createdAt": share.createdAt,
        "documents": [
            {
                "id": d.id,
                "name": d.name,
                "fileName": d.fileName,
                "category": d.category,
                "size": d.size,
                "mime": d.mime,
                "uploadedAt": d.uploadedAt,
                "hash": d.hash,
                "verified": d.verified,
            }
            for d in docs
        ],
    }


@app.post("/api/shares/{token}/verify-email")
def verify_share_email(token: str, req: VerifyShareEmailRequest, db: Session = Depends(get_db)):
    share = _validate_share(token, db)
    if req.email.strip().lower() != (share.recipientEmail or "").strip().lower():
        raise HTTPException(status_code=403, detail="Email does not match the intended recipient.")
    return {"ok": True}


@app.get("/api/shares/{token}/documents/{doc_id}")
def get_shared_document_file(
    token: str,
    doc_id: str,
    download: int = 0,
    email: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    share = _validate_share(token, db)
    if share.permission == "Restricted access":
        if not email or email.strip().lower() != (share.recipientEmail or "").strip().lower():
            raise HTTPException(status_code=403, detail="Recipient email verification required.")
    doc_ids = json.loads(share.docIds or "[]")
    if doc_id not in doc_ids:
        raise HTTPException(status_code=403, detail="Document is not part of this share.")
    if download and share.permission != "Download":
        raise HTTPException(status_code=403, detail="Download is not permitted for this share link.")
    doc = db.query(Document).filter(Document.id == doc_id).first()
    if not doc or not doc.filePath or not os.path.exists(doc.filePath):
        raise HTTPException(status_code=404, detail="File not found on server.")
    with open(doc.filePath, "rb") as f:
        plaintext = decrypt_bytes(f.read())
    disposition = "attachment" if download else "inline"
    return StreamingResponse(
        io.BytesIO(plaintext),
        media_type=doc.mime,
        headers={"Content-Disposition": f'{disposition}; filename="{doc.fileName}"'},
    )


# ---------- User Settings (Protected) ----------
class SettingsPayload(BaseModel):
    displayName: str = ""
    defaultPermission: str = "View only"
    defaultExpiryDays: int = 7
    autoVerifyOnUpload: bool = True


@app.get("/api/settings/{user_id}")
def get_settings(
    user_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.id != user_id:
        raise HTTPException(status_code=403, detail="Access denied.")
    s = db.query(UserSettings).filter(UserSettings.userId == user_id).first()
    if not s:
        return {
            "userId": user_id,
            "displayName": current_user.name,
            "defaultPermission": "View only",
            "defaultExpiryDays": 7,
            "autoVerifyOnUpload": True,
        }
    return {
        "userId": s.userId,
        "displayName": s.displayName,
        "defaultPermission": s.defaultPermission,
        "defaultExpiryDays": s.defaultExpiryDays,
        "autoVerifyOnUpload": s.autoVerifyOnUpload,
    }


@app.put("/api/settings/{user_id}")
def save_settings(
    user_id: str,
    payload: SettingsPayload,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.id != user_id:
        raise HTTPException(status_code=403, detail="Access denied.")
    s = db.query(UserSettings).filter(UserSettings.userId == user_id).first()
    if not s:
        s = UserSettings(userId=user_id)
        db.add(s)
    s.displayName = payload.displayName.strip()
    s.defaultPermission = payload.defaultPermission
    s.defaultExpiryDays = max(1, min(365, payload.defaultExpiryDays))
    s.autoVerifyOnUpload = payload.autoVerifyOnUpload

    if s.displayName:
        current_user.name = s.displayName

    db.commit()
    return {
        "userId": s.userId,
        "displayName": s.displayName,
        "defaultPermission": s.defaultPermission,
        "defaultExpiryDays": s.defaultExpiryDays,
        "autoVerifyOnUpload": s.autoVerifyOnUpload,
    }
