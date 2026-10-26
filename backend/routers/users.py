from fastapi import APIRouter

router = APIRouter(prefix="/api/users", tags=["users"])

@router.post("/register")
def register():
    # TODO: ligar ao Supabase Auth depois
    return {"status": "ok"}
