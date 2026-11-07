
from pathlib import Path

import torch
from torch import nn
from torch.utils.data import DataLoader
from torchvision import datasets, transforms
from torchvision.models import resnet18, ResNet18_Weights


# 1. Definir os caminhos
BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
MODEL_DIR = BASE_DIR / "models"
MODEL_DIR.mkdir(exist_ok=True)

TRAIN_DIR = DATA_DIR / "train"
VAL_DIR = DATA_DIR / "val"

# 2. Escolher o dispositivo
device = torch.device(
    "cuda" if torch.cuda.is_available() else "cpu"
)
print("Dispositivo:", device)

# 3. Definir as transformações das imagens
weights = ResNet18_Weights.DEFAULT
normalizacao = weights.transforms()

train_transform = transforms.Compose([
    transforms.RandomResizedCrop(224),
    transforms.RandomHorizontalFlip(),
    transforms.ToTensor(),
    transforms.Normalize(
        mean=normalizacao.mean,
        std=normalizacao.std
    )
])

val_transform = normalizacao

# 4. Carregar os conjuntos de dados
train_dataset = datasets.ImageFolder(
    TRAIN_DIR,
    transform=train_transform
)

val_dataset = datasets.ImageFolder(
    VAL_DIR,
    transform=val_transform
)

if train_dataset.classes != val_dataset.classes:
    raise ValueError(
        "As classes de treino e validação são diferentes."
    )

class_names = train_dataset.classes
num_classes = len(class_names)

if num_classes < 2:
    raise ValueError("São necessárias pelo menos 2 classes.")

print("Classes:", class_names)
print("Imagens de treino:", len(train_dataset))
print("Imagens de validação:", len(val_dataset))

train_loader = DataLoader(
    train_dataset,
    batch_size=16,
    shuffle=True,
    num_workers=0
)

val_loader = DataLoader(
    val_dataset,
    batch_size=16,
    shuffle=False,
    num_workers=0
)

# 5. Carregar a ResNet18 pré-treinada
model = resnet18(weights=weights)

# 6. Congelar as camadas já treinadas
for param in model.parameters():
    param.requires_grad = False

# 7. Substituir a camada de classificação
num_features = model.fc.in_features

model.fc = nn.Linear(
    num_features,
    num_classes
)

model = model.to(device)

# 8. Definir como o modelo aprende
criterion = nn.CrossEntropyLoss()

optimizer = torch.optim.Adam(
    model.fc.parameters(),
    lr=0.001
)

# 9. Treinar e validar
epochs = 5
best_accuracy = 0.0

for epoch in range(epochs):
    model.train()
    train_loss = 0.0

    for images, labels in train_loader:
        images = images.to(device)
        labels = labels.to(device)

        optimizer.zero_grad()

        outputs = model(images)
        loss = criterion(outputs, labels)

        loss.backward()
        optimizer.step()

        train_loss += loss.item() * images.size(0)

    train_loss /= len(train_dataset)

    model.eval()
    correct = 0
    total = 0

    with torch.no_grad():
        for images, labels in val_loader:
            images = images.to(device)
            labels = labels.to(device)

            outputs = model(images)
            predictions = outputs.argmax(dim=1)

            correct += (predictions == labels).sum().item()
            total += labels.size(0)

    accuracy = correct / total if total else 0.0

    print(
        f"Época {epoch + 1}/{epochs} | "
        f"Perda: {train_loss:.4f} | "
        f"Precisão de validação: {accuracy:.2%}"
    )

    if accuracy > best_accuracy:
        best_accuracy = accuracy

        torch.save(
            {
                "model_state_dict": model.state_dict(),
                "class_names": class_names
            },
            MODEL_DIR / "bird_classifier.pth"
        )

print("Melhor precisão de validação:", f"{best_accuracy:.2%}")
print("Modelo guardado em:", MODEL_DIR)
