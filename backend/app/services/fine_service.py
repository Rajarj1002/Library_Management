import uuid
from datetime import datetime
from app.extensions import db
from app.models.fine import Fine
from app.models.payment import Payment
from app.models.notification import Notification
from app.utils.audit import log_activity


def record_fine_payment(fine_id: int, amount: float, payment_method: str = "cash", recorded_by_user_id: int = None):
    """Processes cash or online payment towards an outstanding fine balance."""
    fine = db.session.get(Fine, fine_id)
    if not fine:
        return None, "Fine record not found."

    if fine.status in ["paid", "waived"]:
        return None, f"Fine is already marked as {fine.status}."

    try:
        amount_float = round(float(amount), 2)
    except (ValueError, TypeError):
        return None, "Invalid payment amount."

    if amount_float <= 0:
        return None, "Payment amount must be greater than zero."

    current_balance = float(fine.balance_amount)
    if amount_float > current_balance:
        return None, f"Payment amount (₹{amount_float}) exceeds current balance (₹{current_balance})."

    try:
        # Generate unique receipt number
        receipt_code = f"REC-{datetime.utcnow().strftime('%Y%m%d')}-{uuid.uuid4().hex[:6].upper()}"

        payment = Payment(
            fine_id=fine.fine_id,
            student_id=fine.student_id,
            amount=amount_float,
            payment_date=datetime.utcnow(),
            payment_method=payment_method,
            receipt_number=receipt_code,
            recorded_by=recorded_by_user_id
        )
        db.session.add(payment)

        # Update fine status and balance
        fine.apply_payment(amount_float)

        # Send notification to student
        notif = Notification(
            user_id=fine.student.user_id,
            title="Fine Payment Receipt",
            message=f"Received payment of ₹{amount_float} ({payment_method}). Receipt #{receipt_code}. Remaining balance: ₹{fine.balance_amount}.",
            notification_type="payment"
        )
        db.session.add(notif)

        db.session.commit()

        log_activity(
            user_id=recorded_by_user_id,
            action="FINE_PAYMENT_RECORDED",
            table_name="payments",
            record_id=payment.payment_id,
            details={"receipt": receipt_code, "amount": amount_float, "fine_id": fine_id}
        )

        return {
            "payment": payment.to_dict(),
            "fine": fine.to_dict()
        }, None

    except Exception as e:
        db.session.rollback()
        return None, str(e)


def waive_fine_balance(fine_id: int, actor_user_id: int, reason: str = None):
    """Admin-only: Waive an outstanding overdue fine."""
    fine = db.session.get(Fine, fine_id)
    if not fine:
        return None, "Fine record not found."

    try:
        fine.waive()
        db.session.commit()

        log_activity(
            user_id=actor_user_id,
            action="FINE_WAIVED",
            table_name="fines",
            record_id=fine.fine_id,
            details={"reason": reason or "Administrative Waiver"}
        )

        return fine.to_dict(), None
    except Exception as e:
        db.session.rollback()
        return None, str(e)

