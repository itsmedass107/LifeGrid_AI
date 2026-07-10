from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.models.user import User, UserRole
from app.models.audit_log import AuditLog
from app.core.deps import get_current_user, require_role
from app.core.security import hash_password
from app.schemas.auth import UserOut, RegisterRequest
from app.schemas.analytics import AuditLogOut

router = APIRouter(prefix="/api/admin", tags=["Admin"])


@router.get("/users", response_model=list[UserOut])
def list_users(db: Session = Depends(get_db), current_user: User = Depends(require_role(UserRole.admin))):
    return db.query(User).order_by(User.id).all()


@router.post("/users", response_model=UserOut)
def create_user(payload: RegisterRequest, db: Session = Depends(get_db),
                 current_user: User = Depends(require_role(UserRole.admin))):
    if db.query(User).filter(User.email == payload.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")
    user = User(full_name=payload.full_name, email=payload.email,
                hashed_password=hash_password(payload.password), role=payload.role)
    db.add(user)
    db.add(AuditLog(user_id=current_user.id, actor_name=current_user.full_name,
                     action="USER_CREATED", detail=f"Created user {payload.email}"))
    db.commit()
    db.refresh(user)
    return user


@router.patch("/users/{user_id}/role", response_model=UserOut)
def update_role(user_id: int, role: UserRole, db: Session = Depends(get_db),
                 current_user: User = Depends(require_role(UserRole.admin))):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.role = role
    db.add(AuditLog(user_id=current_user.id, actor_name=current_user.full_name,
                     action="USER_ROLE_CHANGED", detail=f"User #{user_id} -> {role.value}"))
    db.commit()
    db.refresh(user)
    return user


@router.patch("/users/{user_id}/deactivate", response_model=UserOut)
def deactivate_user(user_id: int, db: Session = Depends(get_db),
                     current_user: User = Depends(require_role(UserRole.admin))):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.is_active = not user.is_active
    db.add(AuditLog(user_id=current_user.id, actor_name=current_user.full_name,
                     action="USER_STATUS_TOGGLED", detail=f"User #{user_id} active={user.is_active}"))
    db.commit()
    db.refresh(user)
    return user


@router.get("/audit-logs", response_model=list[AuditLogOut])
def audit_logs(limit: int = 100, db: Session = Depends(get_db),
                current_user: User = Depends(require_role(UserRole.admin))):
    logs = db.query(AuditLog).order_by(AuditLog.created_at.desc()).limit(limit).all()
    return [
        AuditLogOut(
            id=l.id, actor_name=l.actor_name, action=l.action, detail=l.detail,
            ip_address=l.ip_address, created_at=l.created_at.isoformat(),
        ) for l in logs
    ]
