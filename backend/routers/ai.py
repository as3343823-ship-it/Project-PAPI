import os
import subprocess
from fastapi import APIRouter, UploadFile, File

router = APIRouter(prefix="/api/ai", tags=["ai"])

@router.post("/classify")
async def classify(file: UploadFile = File(...)):
    os.makedirs("C:\\Users\\HP\\Project(PAPI)_Olondjila(mobile)\\backend\\uploads", exist_ok=True)
    suffix = os.path.splitext(file.filename)[1] or ".jpg"
    tmp_path = f"C:\\Users\\HP\\Project(PAPI)_Olondjila(mobile)\\backend\\uploads\\foto{suffix}"

    with open(tmp_path, "wb") as f:
        f.write(await file.read())

    result = subprocess.run(
        [
            r"C:\Users\HP\Project(PAPI)_Olondjila(mobile)\backend\services\ai\.venv\Scripts\python.exe",
            r"C:\Users\HP\Project(PAPI)_Olondjila(mobile)\backend\services\ai\predict.py",
            tmp_path,
        ],
        capture_output=True,
        text=True,
    )
    return {"stdout": result.stdout, "stderr": result.stderr}
