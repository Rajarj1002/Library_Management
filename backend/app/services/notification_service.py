from app.extensions import db
from app.models.notification import Notification


def get_user_notifications(user_id: int, unread_only: bool = False):
    """Retrieves notifications for a specific user."""
    query = Notification.query.filter_by(user_id=user_id)
    if unread_only:
        query = query.filter_by(is_read=False)
    items = query.order_by(Notification.created_at.desc()).limit(30).all()
    unread_count = Notification.query.filter_by(user_id=user_id, is_read=False).count()
    return {
        "notifications": [n.to_dict() for n in items],
        "unread_count": unread_count
    }


def mark_notification_as_read(notification_id: int, user_id: int):
    """Marks a single alert as read."""
    notif = db.session.get(Notification, notification_id)
    if not notif or notif.user_id != user_id:
        return False, "Notification not found."
    notif.is_read = True
    db.session.commit()
    return True, None


def mark_all_user_notifications_read(user_id: int):
    """Marks all alerts as read for user."""
    Notification.query.filter_by(user_id=user_id, is_read=False).update({"is_read": True})
    db.session.commit()
    return True

