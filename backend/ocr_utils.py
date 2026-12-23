import io
import os
import re
import shutil
from typing import Tuple, List, Dict

import fitz  # PyMuPDF
from PIL import Image

try:
    import pytesseract
    # Check common Windows install path if not on PATH
    if not shutil.which("tesseract"):
        win_path = r"C:\Program Files\Tesseract-OCR\tesseract.exe"
        if os.path.exists(win_path):
            pytesseract.pytesseract.tesseract_cmd = win_path
    TESSERACT_AVAILABLE = bool(
        shutil.which("tesseract")
        or os.path.exists(getattr(pytesseract.pytesseract, "tesseract_cmd", ""))
    )
except Exception:
    pytesseract = None
    TESSERACT_AVAILABLE = False


CATEGORY_RULES: List[Tuple[str, List[str]]] = [
    ("Sale Deed", ["sale deed", "conveyance", "vendor", "purchaser", "consideration", "sub-registrar", "registered deed"]),
    ("Property Tax Receipt", ["property tax", "tax receipt", "municipal", "assessment", "bbmp", "mcd", "chalan", "tax paid"]),
    ("Encumbrance Certificate", ["encumbrance", "ec ", "nil encumbrance", "form 15", "form 16", "lien", "mortgage"]),
    ("Title / Mutation Record", ["title deed", "mutation", "khata", "patta", "rtc", "7/12", "record of rights", "jamabandi"]),
    ("Floor Plan / Survey", ["floor plan", "survey", "site plan", "blueprint", "sq ft", "sq.ft", "dimension", "elevation"]),
    ("Lease / Rental Agreement", ["lease", "rental agreement", "tenant", "landlord", "lessee", "lessor", "monthly rent"]),
    ("NOC / Clearance", ["noc", "no objection", "clearance", "occupancy certificate", "completion certificate", "rera"]),
    ("ID / Address Proof", ["aadhaar", "passport", "pan card", "voter id", "driving licence", "identity", "address proof"]),
]


def extract_text_from_bytes(data: bytes, filename: str = "", mime_type: str = "") -> Tuple[str, str]:
    """Extract text from in-memory PDF, image, or plain text bytes."""
    if not data:
        return ("", "Empty file")

    ext = os.path.splitext(filename or "")[1].lower()
    mime = (mime_type or "").lower()

    # 1. Plain text files
    if ext in {".txt", ".csv", ".json", ".md"} or mime.startswith("text/"):
        try:
            return (data.decode("utf-8", errors="ignore").strip(), "Plain Text Reader")
        except Exception as e:
            return (f"Could not read text file: {e}", "Plain Text Reader")

    # 2. PDF files
    if ext == ".pdf" or "pdf" in mime:
        try:
            doc = fitz.open(stream=data, filetype="pdf")
            pages_text = []
            used_ocr = False
            for page in doc:
                txt = page.get_text("text").strip()
                if not txt and TESSERACT_AVAILABLE and pytesseract is not None:
                    pix = page.get_pixmap(dpi=150)
                    img = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
                    txt = pytesseract.image_to_string(img).strip()
                    if txt:
                        used_ocr = True
                if txt:
                    pages_text.append(txt)
            doc.close()
            combined = "\n\n".join(pages_text).strip()
            if not combined:
                note = "No selectable text found in PDF."
                if not TESSERACT_AVAILABLE:
                    note += " (Tesseract OCR is not installed on this system for scanned PDFs.)"
                return (note, "PyMuPDF")
            engine = "PyMuPDF + Tesseract OCR" if used_ocr else "PyMuPDF"
            return (combined, engine)
        except Exception as e:
            return (f"PDF extraction failed: {e}", "PyMuPDF")

    # 3. Image files
    if ext in {".png", ".jpg", ".jpeg", ".webp", ".bmp", ".tiff", ".tif"} or mime.startswith("image/"):
        if TESSERACT_AVAILABLE and pytesseract is not None:
            try:
                img = Image.open(io.BytesIO(data))
                txt = pytesseract.image_to_string(img).strip()
                if not txt:
                    txt = "No readable text detected in image."
                return (txt, "Tesseract OCR")
            except Exception as e:
                return (f"Image OCR failed: {e}", "Tesseract OCR")
        return (
            "Image uploaded successfully, but Tesseract OCR is not installed on this machine. "
            "Install Tesseract OCR to extract text from images.",
            "Tesseract Unavailable (Fallback)",
        )

    return ("Unsupported file format for text extraction.", "Unsupported")


def extract_text_from_file(file_path: str, mime_type: str = "") -> Tuple[str, str]:
    """Extract text from PDF, image, or plain text file. Returns (text, engine_used)."""
    if not file_path or not os.path.exists(file_path):
        return ("", "File not found on server")

    ext = os.path.splitext(file_path)[1].lower()
    mime = (mime_type or "").lower()

    # 1. Plain text files
    if ext in {".txt", ".csv", ".json", ".md"} or mime.startswith("text/"):
        try:
            with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
                return (f.read().strip(), "Plain Text Reader")
        except Exception as e:
            return (f"Could not read text file: {e}", "Plain Text Reader")

    # 2. PDF files
    if ext == ".pdf" or "pdf" in mime:
        try:
            doc = fitz.open(file_path)
            pages_text = []
            used_ocr = False
            for page in doc:
                txt = page.get_text("text").strip()
                if not txt and TESSERACT_AVAILABLE and pytesseract is not None:
                    pix = page.get_pixmap(dpi=150)
                    img = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
                    txt = pytesseract.image_to_string(img).strip()
                    if txt:
                        used_ocr = True
                if txt:
                    pages_text.append(txt)
            doc.close()
            combined = "\n\n".join(pages_text).strip()
            if not combined:
                note = "No selectable text found in PDF."
                if not TESSERACT_AVAILABLE:
                    note += " (Tesseract OCR is not installed on this system for scanned PDFs.)"
                return (note, "PyMuPDF")
            engine = "PyMuPDF + Tesseract OCR" if used_ocr else "PyMuPDF"
            return (combined, engine)
        except Exception as e:
            return (f"PDF extraction failed: {e}", "PyMuPDF")

    # 3. Image files
    if ext in {".png", ".jpg", ".jpeg", ".webp", ".bmp", ".tiff", ".tif"} or mime.startswith("image/"):
        if TESSERACT_AVAILABLE and pytesseract is not None:
            try:
                img = Image.open(file_path)
                txt = pytesseract.image_to_string(img).strip()
                if not txt:
                    txt = "No readable text detected in image."
                return (txt, "Tesseract OCR")
            except Exception as e:
                return (f"Image OCR failed: {e}", "Tesseract OCR")
        return (
            "Image uploaded successfully, but Tesseract OCR is not installed on this machine. "
            "Install Tesseract OCR to extract text from images.",
            "Tesseract Unavailable (Fallback)",
        )

    return ("Unsupported file format for text extraction.", "Unsupported")


def analyze_document_text(text: str, filename: str = "") -> Dict:
    """Rule-based category detection and key-field extraction."""
    combined_lower = f"{filename}\n{text}".lower()

    best_category = "Other"
    best_score = 0
    for cat, keywords in CATEGORY_RULES:
        score = sum(1 for kw in keywords if kw in combined_lower)
        if score > best_score:
            best_score = score
            best_category = cat

    confidence = min(96, 65 + best_score * 10) if best_score > 0 else 55

    # Extract simple key fields via regex
    key_fields = []
    dates = re.findall(r"\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b", text)
    if dates:
        key_fields.append({"label": "Dates Found", "value": ", ".join(dict.fromkeys(dates[:3]))})

    amounts = re.findall(r"(?:Rs\.?|INR|₹|\$)\s?[\d,]+(?:\.\d{1,2})?", text, re.IGNORECASE)
    if amounts:
        key_fields.append({"label": "Amounts", "value": ", ".join(dict.fromkeys(amounts[:3]))})

    survey_nums = re.findall(r"(?:survey|plot|flat|khata|doc)\s*(?:no\.?|number|#)?\s*[:\-]?\s*[A-Za-z0-9/-]+", text, re.IGNORECASE)
    if survey_nums:
        key_fields.append({"label": "Reference Numbers", "value": ", ".join(dict.fromkeys(survey_nums[:3]))})

    word_count = len(text.split())
    key_fields.append({"label": "Word Count", "value": str(word_count)})

    summary = (
        f"Classified as {best_category} ({confidence}% confidence) using rule-based keyword matching. "
        f"Extracted {word_count} words."
    )

    return {
        "category": best_category,
        "confidence": confidence,
        "extractedText": text[:8000],
        "keyFields": key_fields,
        "summary": summary,
    }
