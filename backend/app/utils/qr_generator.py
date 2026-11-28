import os
import qrcode
from flask import current_app


def generate_qr_for_copy(accession_number: str) -> str:
    """
    Generates a high-quality QR code image for a physical book copy.
    Returns relative path to saved PNG image.
    """
    qr_dir = current_app.config.get("QR_CODES_FOLDER")
    os.makedirs(qr_dir, exist_ok=True)

    filename = f"{accession_number}.png"
    filepath = os.path.join(qr_dir, filename)

    # Payload includes library copy tracking code
    payload = f"SMART_LIB:{accession_number}"

    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_M,
        box_size=10,
        border=4,
    )
    qr.add_data(payload)
    qr.make(fit=True)

    img = qr.make_image(fill_color="black", back_color="white")
    img.save(filepath)

    return f"uploads/qr_codes/{filename}"

