# Backend Olondjila

## Arranque local

Na raiz do repositório, instala as dependências da API e inicia o servidor:

```powershell
python -m pip install -r backend/requirements.txt
powershell -NoProfile -ExecutionPolicy Bypass -File backend/start-dev.ps1
```

O script carrega a configuração Supabase de `.env` ou `frontend/.env`, liga o Uvicorn a `0.0.0.0` para permitir acesso do dispositivo na rede de desenvolvimento e autoriza por omissão o Expo Web em `localhost`/`127.0.0.1`, portas 8081 e 8082. Define `CORS_ORIGINS` como uma lista separada por vírgulas para outras origens web. A API não usa cookies.

## Classificação de aves

A classificação requer as dependências de IA e um modelo treinado. Instala tudo no mesmo ambiente Python usado pelo servidor:

```powershell
python -m pip install -r backend/requirements.txt
python -m pip install --extra-index-url https://download.pytorch.org/whl/cpu -r backend/services/ai/requirements.txt
```

Organiza o conjunto de imagens nestas pastas, com pelo menos duas classes iguais nos três conjuntos:

```text
backend/services/ai/data/
  train/<classe>/<imagem>
  val/<classe>/<imagem>
  test/<classe>/<imagem>
  manifest.csv
```

`<classe>` é um identificador estável da espécie. Todas as imagens da classe devem apontar para o mesmo nome científico no manifesto. Mantém imagens do mesmo indivíduo, sequência fotográfica ou origem no mesmo conjunto para reduzir fuga de dados entre treino, validação e teste.

O manifesto tem uma linha por imagem e estas colunas:

```csv
path,scientific_name,source_url,creator,license,rights_verified
```

Adiciona uma linha verificada para cada imagem. Não treines com imagens sem espécie confirmada e direitos de utilização documentados. A auditoria deteta pastas em falta, classes inconsistentes, ficheiros ilegíveis, duplicados binários e metadados ausentes.

Executa a auditoria e só depois treina:

```powershell
python backend/services/ai/audit_dataset.py
python backend/services/ai/train.py
```

O treino escolhe a época pelo resultado de validação e mede as métricas uma vez no conjunto de teste separado. Guarda o checkpoint em `backend/services/ai/models/bird_classifier.pth` e os resultados reais em `backend/services/ai/models/evaluation.json`; ambos ficam em diretório ignorado pelo Git. As métricas incluem accuracy Top-1/Top-5, precision, recall, F1-score, métricas por classe e matriz de confusão. Não existe resultado de treino enquanto os três conjuntos e o manifesto não forem válidos.

O endpoint aceita JPEG, PNG e WebP até 10 MB. Cada previsão inclui a classe, o nome científico registado no manifesto e a confiança do modelo. O catálogo ainda não está ligado à API de classificação para enriquecer o resultado com a ficha científica. Sem o modelo, o endpoint devolve `503`.

## Funcionalidades ainda não ligadas

O catálogo do backend e o registo próprio da API devolvem `501` até serem ligados a uma fonte de dados e ao Supabase Auth. A aplicação móvel atual ainda usa o catálogo local.
