from fastapi import APIRouter

router = APIRouter(prefix="/api/birds", tags=["birds"])

CATALOGO = [
    {"id": 1, "name": "Águia", "scientific_name": "Aquila spp.", "habitat": "Montanhas e áreas abertas", "rarity": "N/A"},
]

@router.get("/")
def list_birds():
    return CATALOGO

@router.get("/{bird_id}")
def get_bird(bird_id: int):
    for bird in CATALOGO:
        if bird["id"] == bird_id:
            return bird
    return {"error": "Não encontrado"}
