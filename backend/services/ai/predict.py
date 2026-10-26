
from pathlib import Path
import argparse

import torch
from torch import nn
from PIL import Image
from torchvision.models import resnet18, ResNet18_Weights


BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "models" / "bird_classifier.pth"

device = torch.device(
    "cuda" if torch.cuda.is_available() else "cpu"
)

# 1. Receber o caminho da imagem
parser = argparse.ArgumentParser()
parser.add_argument(
    "imagem",
    help="Caminho da fotografia a classificar"
)
args = parser.parse_args()

# 2. Carregar o modelo guardado
checkpoint = torch.load(
    MODEL_PATH,
    map_location=device,
    weights_only=True
)

class_names = checkpoint["class_names"]

model = resnet18(weights=None)
model.fc = nn.Linear(
    model.fc.in_features,
    len(class_names)
)

model.load_state_dict(checkpoint["model_state_dict"])
model = model.to(device)
model.eval()

# 3. Preparar a imagem
transform = ResNet18_Weights.DEFAULT.transforms()

with Image.open(args.imagem) as img:
    imagem = img.convert("RGB")
    tensor = transform(imagem).unsqueeze(0).to(device)

# 4. Fazer a previsão
with torch.no_grad():
    outputs = model(tensor)
    probabilidades = torch.softmax(outputs, dim=1)[0]

# 5. Mostrar as três classes mais prováveis
k = min(3, len(class_names))
valores, indices = torch.topk(probabilidades, k=k)

print("Resultados:")

for valor, indice in zip(valores.tolist(), indices.tolist()):
    print(f"{class_names[indice]}: {valor:.2%}")
