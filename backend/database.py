from sqlalchemy import create_engine, Column, String, Integer, Boolean, Text
from sqlalchemy.orm import declarative_base, sessionmaker
import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "propvault.db")
UPLOAD_DIR = os.path.join(BASE_DIR, "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

SQLALCHEMY_DATABASE_URL = f"sqlite:///{DB_PATH}"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False}
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


class User(Base):
    __tablename__ = "users"
    id = Column(String, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    role = Column(String, default="user")


class Property(Base):
    __tablename__ = "properties"
    id = Column(String, primary_key=True, index=True)
    ownerId = Column(String, nullable=True)
    name = Column(String, nullable=False)
    address = Column(String, nullable=False)
    type = Column(String, default="Residential")
    status = Column(String, default="Active")
    lastAccessed = Column(String, nullable=True)


class Document(Base):
    __tablename__ = "documents"
    id = Column(String, primary_key=True, index=True)
    propertyId = Column(String, index=True, nullable=False)
    name = Column(String, nullable=False)
    fileName = Column(String, nullable=False)
    filePath = Column(String, nullable=True)
    category = Column(String, default="Other")
    size = Column(Integer, default=0)
    mime = Column(String, default="application/octet-stream")
    uploadedAt = Column(String, nullable=False)
    hash = Column(String, nullable=True)
    hashBasis = Column(String, default="file")
    verified = Column(Boolean, default=False)
    analyzed = Column(Boolean, default=False)
    ownerId = Column(String, nullable=True)
    encrypted = Column(Boolean, default=True)


class Analysis(Base):
    __tablename__ = "analyses"
    id = Column(String, primary_key=True, index=True)
    docId = Column(String, index=True, nullable=False)
    docName = Column(String, nullable=False)
    propertyId = Column(String, nullable=True)
    category = Column(String, nullable=False)
    confidence = Column(Integer, default=80)
    extractedText = Column(Text, default="")
    keyFields = Column(Text, default="[]")  # JSON string
    summary = Column(Text, default="")
    ocrEngine = Column(String, default="Rule-based")
    analyzedAt = Column(String, nullable=False)
    ownerId = Column(String, nullable=True)


class Verification(Base):
    __tablename__ = "verifications"
    id = Column(String, primary_key=True, index=True)
    docId = Column(String, index=True, nullable=False)
    docName = Column(String, nullable=False)
    result = Column(String, nullable=False)
    storedHash = Column(String, nullable=True)
    computedHash = Column(String, nullable=True)
    mode = Column(String, default="stored file")
    simulated = Column(Boolean, default=False)
    note = Column(Text, default="")
    timestamp = Column(String, nullable=False)
    ownerId = Column(String, nullable=True)


class Share(Base):
    __tablename__ = "shares"
    id = Column(String, primary_key=True, index=True)
    propertyId = Column(String, nullable=True)
    propertyName = Column(String, nullable=True)
    docIds = Column(Text, default="[]")  # JSON string
    docNames = Column(Text, default="[]")  # JSON string
    recipientName = Column(String, nullable=False)
    recipientEmail = Column(String, nullable=False)
    permission = Column(String, default="View")
    expiresAt = Column(String, nullable=True)
    createdAt = Column(String, nullable=False)
    revoked = Column(Boolean, default=False)
    token = Column(String, nullable=True)
    ownerId = Column(String, nullable=True)


class Activity(Base):
    __tablename__ = "activity"
    id = Column(String, primary_key=True, index=True)
    userId = Column(String, nullable=True)
    user = Column(String, nullable=True)
    action = Column(String, nullable=False)
    target = Column(String, nullable=True)
    status = Column(String, default="Success")
    timestamp = Column(String, nullable=False)


class UserSettings(Base):
    __tablename__ = "user_settings"
    userId = Column(String, primary_key=True, index=True)
    displayName = Column(String, nullable=False, default="")
    defaultPermission = Column(String, nullable=False, default="View only")
    defaultExpiryDays = Column(Integer, nullable=False, default=7)
    autoVerifyOnUpload = Column(Boolean, nullable=False, default=True)


def init_db():
    Base.metadata.create_all(bind=engine)
    # Safe SQLite migration for existing databases
    with engine.connect() as conn:
        for table, col, col_def in [
            ("documents", "ownerId", "TEXT"),
            ("documents", "encrypted", "INTEGER DEFAULT 0"),
            ("analyses", "ownerId", "TEXT"),
            ("verifications", "ownerId", "TEXT"),
            ("shares", "ownerId", "TEXT"),
        ]:
            try:
                conn.exec_driver_sql(f"ALTER TABLE {table} ADD COLUMN {col} {col_def}")
            except Exception:
                pass
        conn.commit()
