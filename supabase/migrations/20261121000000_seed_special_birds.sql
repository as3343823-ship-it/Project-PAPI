-- Catálogo: aves especiais de Angola
-- Fonte: Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola.
--         Go-Away-Birding, Cape Town. Secção Species Accounts, pp. 33–103.
-- 72 fichas transcritas do guia. verified_at fica NULL: não houve revisão
-- científica independente para além da transcrição da fonte publicada.
-- conservation_status e rarity são derivados do campo "Estatuto" do guia.
-- Não inclui imagens: os direitos das fotografias do livro não foram concedidos.
-- Idempotente: insere apenas espécies cujo scientific_name ainda não existe.
-- IDs determinísticos (UUIDv5) para coincidirem com o fallback local do app.

WITH source (
  id, name, scientific_name, habitat, distribution, description,
  conservation_status, endemic, rarity, scientific_source
) AS (
  VALUES
    ('855e5535-8ee3-58ca-ba34-083e558960dd'::uuid, $seed$Francolim de Finsch$seed$, $seed$Scleroptila finschi$seed$, $seed$Pradaria alta e/ou densa, adjacente ao miombo, frequentemente em áreas rochosas$seed$, $seed$Oeste de Angola, sudeste do Gabão, oeste do Congo e oeste da RD do Congo, com >50% da distribuição em Angola. Em Angola, restrito ao planalto e terras altas$seed$, $seed$Nome inglês: Finsch's Francolin.

Identificação: francolim de tamanho médio com asas vermelhas visíveis em voo. Garganta branca e lados da cabeça ruivos. Sem manchas pretas e brancas na cabeça ou peito. Patas amarelas, bico preto com mandíbula inferior amarelada. Sexos idênticos.

Espécies semelhantes: o Francolim-d´asa-vermelha tem o peito e colar preto e branco. O Francolim-de-gola-vermelha é maior e mais acastanhanhado, com as pernas vermelhas e pele nua vermelha nas faces e pescoço. O Francolim-das-pedras é menor e tem o peito e barriga barradas.

Hábitos: terrestre. Ocorre em pares ou em pequenos grupos. Geralmente permanece bem escondido.

Voz: alto, rápido e repetitivo uit-iu-uit, audível a grandes distâncias.

Dieta: escaravelhos, larvas de insectos e sementes.

Reprodução: registos em Jun– Ago. Nidifica no solo.

Estatuto no guia: raro e localizado.$seed$, NULL, false, $seed$Rara$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 33.$seed$),
    ('7c27a5f6-453f-547c-bc6d-886fa86b994c'::uuid, $seed$Francolim-de-estrias-cinzentas$seed$, $seed$Pternistis griseostriatus$seed$, $seed$Matos, florestas e florestas de galeria$seed$, $seed$Endémico do oeste de Angola, onde ocorre ao longo e junto à escarpa do Uíge a Benguela$seed$, $seed$Nome inglês: Grey-striped Francolin.

Identificação: francolim de tamanho médio com patas e bico vermelho. Estrias castanho-claro, cinzentas e canela. Os machos são maiores e mais coloridos.

Espécies semelhantes: o Francolim-de-gola-vermelha é mais escuro e tem a pele do rosto e pescoço de um vermelho mais garrido.

Hábitos: terrestre. Casais e pequenos grupos vivem em zonas densas, pelo que são muito difíceis de ver. A chamada é mais frequente à noite, especialmente logo após o pôr-do-sol.

Voz: muito semelhante ao do Francolim-malhado, que nunca foi registado a sul do rio Congo. O canto é um dueto, com o que deve ser o macho emitindo um shuuii rouco ascendente seguido de perto por um estridente ke-ke-ke-ke da segunda ave. O grito de alarme é um alto e agudo “ke”.

Dieta: insectos e outros artrópodes, rebentos, sementes.

Reprodução: Jul–Ago.

Estatuto no guia: comum e amplamente distribuído.$seed$, NULL, true, $seed$Comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 34.$seed$),
    ('d99cb566-9b9a-5efc-89bf-a3753dae3968'::uuid, $seed$Francolim-da-montanha$seed$, $seed$Pternistis swierstrai$seed$, $seed$Mato denso, orla de florestas e pequenos fragmentos florestais$seed$, $seed$Endémico do oeste de Angola, onde apenas ocorre acima de 1900 m nas montanhas do Huambo, Kwanza Sul e Huíla$seed$, $seed$Nome inglês: Swierstra's Francolin.

Identificação: francolim grande, geralmente castanho em cima e esbranquiçado em baixo, com bico e patas vermelhos, e colar e flancos pretos. A fêmea é menor e menos marcada.

Espécies semelhantes: o Francolim-de-gola-vermelha e o Francolim de Finsch são as únicas duas espécies que ocorrem nos mesmos locais e são fáceis de distinguir.

Hábitos: terrestre. Pares e pequenos grupos familiares alimentam-se em cobertura densa.

Voz: canto é um cacarejar que aumenta em volume e depois desvanece.

Dieta: insectos, erva e sementes de leguminosas.

Reprodução: provavelmente Maio-Setembro mas nunca foram encontrados ninhos.

Estatuto no guia: Em Perigo; altamente localizado, embora localmente bastante comum no Morro do Moco e nas montanhas de Namba.

Notas: é o endémico mais raro de Angola.$seed$, $seed$Em Perigo$seed$, true, $seed$Comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 35.$seed$),
    ('a7bc951a-a0c9-5443-90a9-9734185404dc'::uuid, $seed$Turaco de Angola$seed$, $seed$Tauraco erythrolophus$seed$, $seed$Floresta e floresta de galeria$seed$, $seed$Endémico do oeste de Angola, onde está associado à escarpa norte e central. Um registo dos Camarões é provavelmente incorrecto$seed$, $seed$Nome inglês: Red-crested Turaco.

Identificação: ave inconfundível com asas vermelho vivo visíveis em voo, uma crista vermelha, bico amarelo, faces brancas e corpo verde. Sexos idênticos.

Espécies semelhantes: os outros Turacos presentes em Angola não têm a crista vermelha.

Hábitos: arborícola. Solitário ou em pares, mas podem agrupar-se junto a comida.

Voz: uma nota introdutória seguida de uma série de notas lentas e roucas, típicas de turacos.

Dieta: provavelmente frutas mas não é conhecida.

Reprodução: sem informação.

Estatuto no guia: bastante comum e amplamente distribuído.

Notas: é a ave nacional de Angola.$seed$, NULL, true, $seed$Comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 36.$seed$),
    ('35aa85df-fafc-5ac5-87f0-dd90781e1fb8'::uuid, $seed$Cucal do Gabão$seed$, $seed$Centropus anselli$seed$, $seed$Floresta, floresta secundária e matos$seed$, $seed$Do sul dos Camarões ao oeste de Angola e centro da RD do Congo. Em Angola restrito à escarpa central e norte$seed$, $seed$Nome inglês: Gabon Coucal.

Identificação: um cucal grande com as partes de baixo laranja pálido. Sexos idênticos.

Espécies semelhantes: todos os outros cucais angolanos têm as partes inferiores brancas.

Hábitos: prefere matos densos; maior parte do tempo no chão. Difícil de ver.

Voz: uma série lenta e profunda de uuts , mais baixos e mais profundo do que os da maioria dos outros cucais.

Dieta: invertebrados e pequenos vertebrados.

Reprodução: sem informação.

Estatuto no guia: comum e amplamente distribuído.$seed$, NULL, false, $seed$Comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 37.$seed$),
    ('414ff6df-9b96-5650-991a-d4e710b0b6ac'::uuid, $seed$Andorinhão de Bioko$seed$, $seed$Apus barbatus sladeniae$seed$, $seed$Alimenta-se sobre a floresta e pradarias$seed$, $seed$Bioko, Monte Camarões e Morro do Moco em Angola, confirmado apenas por dois espécimenes$seed$, $seed$Nome inglês: Fernando Po Swift.

Identificação: andorinhão grande escuro com secundárias internas pálidas contrastando com o dorso. Sexos idênticos.

Espécies semelhantes: quase indistinguível do Andorinhão-preto-africano, mas supostamente mais escuro e com menos cinzento na garganta e testa; Andorinhão-preto-europeu não tem as secundárias internas pálidas.

Hábitos: provavelmente ocorre em pequenos bandos.

Voz: provavelmente um grito agudo idêntico ao do Andorinhão-preto-africano.

Dieta: presume-se que pequenos insectos aéreos.

Reprodução: sem informação.

Estatuto no guia: Dados Insuficientes. Em Angola os andorinhões pretos que nidificam nas falésias no Morro do Moco podem ser desta espécie.

Notas: deve ser tratado como subespécie do Andorinhão-preto-africano.$seed$, $seed$Dados Insuficientes$seed$, false, NULL, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 37.$seed$),
    ('e648c025-922d-5516-87a2-6f98c09dea70'::uuid, $seed$Noitibó de Angola$seed$, $seed$Caprimulgus ruwenzorii koesteri$seed$, $seed$Orla da floresta de montanha$seed$, $seed$Endémico das montanhas de Angola. Outras subespécies de Noitibó-da-montanha ocorrem nas montanhas da Tanzânia e do Albertine Rift$seed$, $seed$Nome inglês: Angola Mountain Nightjar.

Identificação: um noitibó escuro pequeno com cerca de um terço do comprimento das penas exteriores da cauda brancas. A fêmea tem menos branco na cauda.

Espécies semelhantes: noitibós semelhantes distinguem-se pelo canto.

Hábitos: nocturno. Frequentemente caça de um poleiro elevado na orla da floresta.

Voz: canto agudo melodioso idêntico ao do Noitibó-da-montanha.

Dieta: presume-se que insectos.

Reprodução: sem informação, mas provavelmente no fim da estação seca, quando vocaliza mais (Set–Out).

Estatuto no guia: pouco comum e localizado.

Notas: quase sempre tratado como população do Noitibó-da-montanha, mas às vezes a subespécie guttifer da Tanzânia é dividida, e o Noitibó-da-montanha (ruwenzorii) é considerado endémico do Albertine Rift, o que obriga a que koesteri tenha de ser considerada como uma espécie distinta.$seed$, NULL, true, $seed$Pouco comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 38.$seed$),
    ('a4370e16-81a7-5e22-b8de-b5bf34aef3f1'::uuid, $seed$Andorinhão da Loanda$seed$, $seed$Apus horus toulsoni/fuscobrunneus$seed$, $seed$Zonas costeiras áridas (fuscobrunneus) ou como o Andorinhão-das-barreiras (toulsoni )$seed$, $seed$Endémico de Angola, embora existam registos não confirmados no Gabão. Confirmado nas zonas costeiras do Namibe (fuscobrunneus) a Cabinda (toulsoni )$seed$, $seed$Nome inglês: Loanda Swift.

Identificação: andorinhão castanho de tamanho médio e com cauda ligeiramente forcada. Sexos idênticos.

Espécies semelhantes: Andorinhão-das-barreiras é idêntico em forma e tamanho mas tem um uropígio branco. Andorinhão-preto-europeu, Andorinhão-preto-africano e Andorinhão de Bradfield são todos maiores mas nem sempre fáceis de identificar.

Hábitos: alimenta-se em pequenos bandos.

Voz: desconhecida.

Dieta: provavelmente insectos aéreos.

Reprodução: sem informação.

Estatuto no guia: incerto. Espécie não reconhecida pelo IOC.

Notas: as duas subespécies, fuscobrunneus e toulsoni , podem não ser aparentadas; toulsoni poderá representar uma variação de cor do Andorinhão-das-barreiras.$seed$, NULL, true, NULL, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 39.$seed$),
    ('7065b0cc-c686-5f8a-9201-afed6160c523'::uuid, $seed$Rabo-de-junco de Angola$seed$, $seed$Colius castanotus$seed$, $seed$Jardins, matos e florestas de galeria$seed$, $seed$Endémico de Angola, onde ocorre ao longo da planície costeira e marginalmente no planalto do oeste de Angola, da foz do Rio Congo até ao Lubango$seed$, $seed$Nome inglês: Red-backed Mousebird.

Identificação: rabo-de-junco típico, com uma cauda longa e poupa curta. Face preta, bochechas brancas, olho pálido. A cor arruivada do dorso só pode ser vista em voo. Os lados da base da cauda são brancos. Sexos idênticos.

Espécies semelhantes: o Rabo-de-junco-de-faces-vermelhas é mais cinzento e tem o rosto e a base do bico vermelhos vivo. O Rabo-de-junco-de-peito-barrado é muito parecido mas não tem o dorso arruivado e a base branca da cauda.

Hábitos: ocorre em pequenos bandos. Voador fraco.

Voz: gorjeios de contacto agudos, baixos. Grito de alarme: tchi tchi tchi seco.

Dieta: folhas, flores e frutos.

Reprodução: registada em Janeiro. O ninho é uma taça volumosa colocada em folhagem densa.

Estatuto no guia: comum e amplamente distribuído.$seed$, NULL, true, $seed$Comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 40.$seed$),
    ('79f09020-4912-584d-8bb9-1ffb234f78f8'::uuid, $seed$Barbaças-de-garganta-pálida$seed$, $seed$Gymnobucco calvus vernayi$seed$, $seed$Floresta$seed$, $seed$Endémico do oeste de Angola, onde está confinado à escarpa central e montanhas altas$seed$, $seed$Nome inglês: Angola Naked-faced Barbet.

Identificação: um barbaças castanho e cinzento com tufos nasais conspícuos. Sexos idênticos.

Espécies semelhantes: nenhuma outra espécie de Gymnobucco ocorre na área. Diferente do Barbaças-careca porque tem tufos nasais mais curtos e esbranquiçados (e não amarelados), garganta creme (e não cinzento-acastanhado), estrias esbranquiçadas mais extensas na barriga e flancos, e partes inferiores geralmente mais pálidas. Barbaças-de-cerdas-nasais é mais escuro e tem tufos nasais mais compridos e levantados.

Hábitos: pouco conhecido, detectado pelos chamamentos.

Voz: um grito agudo, alto, semelhante ao do Barbaças-careca.

Dieta: frutas e insectos.

Reprodução: provavelmente Ago–Out mas nenhum ninho observado.

Estatuto no guia: não avaliado oficialmente, mas no mínimo 'Em Perigo'; raro e localizado.

Notas: considerado pela BirdLife como Barbaças-de-garganta-pálida, mas tratado como uma subespécie do Barbaças-careca por outras autoridades.$seed$, NULL, true, $seed$Rara$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 41.$seed$),
    ('46c8eaae-0281-56b8-a2f4-1fd1b8f6de3f'::uuid, $seed$Barbaças de Anchieta$seed$, $seed$Stactolaema anchietae$seed$, $seed$Miombo$seed$, $seed$Metade da distribuição no centro e este de Angola, a outra metade no sul da RD do Congo e norte da Zâmbia. Em Angola ocorre em todo o planalto interior$seed$, $seed$Nome inglês: Anchieta's Barbet.

Identificação: barbaças castanho de tamanho médio, com um bico preto robusto e face amarela-pálida. Sexos idênticos.

Espécies semelhantes: em Angola, quando bem observado, é inconfundível.

Hábitos: solitário ou em pares. Discreto, passa desapercebido.

Voz: Geralmente silencioso. Emite uma série de suaves uuu , difíceis de ouvir. Também um parlar mais alto.

Dieta: frutas e insectos.

Reprodução: Ago–Out. Ninhos num buraco de árvore. Casais podem ter ajudantes.

Estatuto no guia: geralmente localizado e pouco comum.

Notas: duas subespécies presentes em Angola, anchietae do centro sul de Angola até ao oeste da Zâmbia e rex no centro-oeste de Angola.$seed$, NULL, false, $seed$Pouco comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 42.$seed$),
    ('f35e7fc6-d639-50aa-ae4c-aac1e4c09738'::uuid, $seed$Barbaças-de-barriga-branca$seed$, $seed$Lybius [leucocephalus] leucogaster$seed$, $seed$Miombo e orla de floresta, especialmente onde há figueiras$seed$, $seed$Endémico do sudoeste de Angola, onde foi apenas registado perto do Lubango e da Serra da Neve$seed$, $seed$Nome inglês: Angola White-headed Barbet.

Identificação: um barbaças grande, encorpado, com um bico robusto preto, corpo branco e cauda e asas castanho-escuro. Tem uma barra branca nas escapulares. As coberturas inferiores das asas são brancas. Sexos idênticos.

Espécies semelhantes: pouco provável ser confundido com outras espécies de Angola, Muito semelhante ao Barbaças-de-cabeça-branca (espécie vizinha) mas a combinação de corpo branco, cauda e asas escuras e barra escapular branca é única.

Hábitos: ocorre em pares ou em pequenos grupos familiares.

Voz: desconhecida, provavelmente semelhante ao tagarelar áspero dos outros barbaças-de-cabeça-branca.

Dieta: frutos e insectos.

Reprodução: Sep–Fev. Presume-se que nidifica em buracos de árvores.

Estatuto no guia: deve ser actualmente raro e muito localizado devendo estar, no mínimo, 'Em Perigo'.

Notas: geralmente tratado como uma subespécie do Barbaças-de-cabeça-branca.$seed$, NULL, true, $seed$Rara$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 43.$seed$),
    ('c0d55971-0c9f-5474-8bbd-7b0679aa0bf7'::uuid, $seed$Pita-africana$seed$, $seed$Pitta [angolensis] angolensis$seed$, $seed$Floresta densa e matos, geralmente entre os 300 e 700 m de altitude$seed$, $seed$Amplamente distribuída nas regiões tropicais de África fora da Bacia do Congo. Migra para sul para nidificar na escarpa central e norte de Angola$seed$, $seed$Nome inglês: West African Pitta.

Identificação: inconfundível. A subespécie angolensis tem as partes de cima verde-azuladas, flancos vermelhos e um tom verde-azeitona no peito e asas muito mais curtas do que a subespécie longipennis (máx 124 mm vs máx 131 mm). Sexos idênticos.

Espécies semelhantes: inconfudível quando bem observado.

Hábitos: faz paradas nupciais ao chegar aos locais de nidificação sendo este o melhor momento para vê-la. Caso contrário alimentam-se sozinhos e em silêncio no chão da floresta.

Voz: um coaxar grave semelhante ao de um sapo quando está a fazer a parada.

Dieta: insectos e outros invertebrados.

Reprodução: Nov–Fev. O ninho é uma cúpula grande, trapalhona, normalmente colocada em matos baixos.

Estatuto no guia: migrador nidificante (Out–Mar) bastante comum mas localizado.

Notas: o espécimene tipo é de Angola.$seed$, NULL, false, $seed$Comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 44.$seed$),
    ('600e4630-5fdc-5cdb-a682-53410b9f1fb6'::uuid, $seed$Batis-da Margaret$seed$, $seed$Batis margaritae$seed$, $seed$Sub-bosque das florestas de montanha$seed$, $seed$Oeste da Zâmbia, extremo sudoeste da RD do Congo e centro-oeste de Angola. A subespécie nominal é endémica das terras altas do oeste de Angola$seed$, $seed$Nome inglês: Margaret's Batis.

Identificação: um batis típico mas com uma faixa preta no peito em ambos os sexos e uma sobrancelha pouco marcada. O macho tem uma barra branca na asa; a fêmea uma barra avermelhada.

Espécies semelhantes: as fêmeas do Batis-comum e do Batis de Angola têm uma faixa avermelhada no peito e a do Batis-comum tem um queixo ruivo. O macho do Batis-comum é muito semelhante mas distingue-se pela banda peitoral mais larga e uma sobrancelha muito pouco marcada.

Hábitos: ocorre em pares. Alimenta-se principalmente nos estratos inferiores e médio.

Voz: um assobio suave e um chocalhar duro.

Dieta: pequenos insectos.

Reprodução: Jul–Ago.

Estatuto no guia: residente altamente localizado e pouco comum.

Notas: o espécimene tipo foi colhido no Morro do Moco onde também foi registado o primeiro ninho.$seed$, NULL, false, $seed$Pouco comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 45.$seed$),
    ('019d694d-69b6-5b94-9a05-8493d13fe1bf'::uuid, $seed$Batis-de Angola$seed$, $seed$Batis minulla$seed$, $seed$Floresta e matos húmidos$seed$, $seed$Oeste de Angola, sudoeste da RD do Congo, Congo e sudeste de Gabão, com >50% da distribuição em Angola, onde está presente ao longo da escarpa, do Lubango até ao Uíge$seed$, $seed$Nome inglês: Angola Batis.

Identificação: um pequeno batis com uma sobrancelha branca curta. A banda peitoral é preta nos machos e arruivada nas fêmeas.

Espécies semelhantes: o Batis-comum tem uma sobrancelha mais comprida e a fêmea tem uma mancha castanha no queixo. A fêmea do Batis da Margaret tem o painel da asa avermelhado e o macho tem uma faixa peitoral mais ampla.

Hábitos: ocorre em pares. Alimenta-se nos estratos médio e superior.

Voz: uma série de 4–50 notas puras que baixam progressivamente de volume.

Dieta: insectos.

Reprodução: não há registos para Angola. Constrói um pequeno ninho em forma de taça.

Estatuto no guia: localmente bastante comum.$seed$, NULL, false, $seed$Comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 46.$seed$),
    ('f6a3fd5f-504d-556a-a2de-5ce93a89fa17'::uuid, $seed$Olho-de-carúncula de Angola$seed$, $seed$Platysteira albifrons$seed$, $seed$Matos e floresta de galeria. Discreto e raramente vocal$seed$, $seed$Endémico de Angola, onde ocorre ao longo da planície costeira, da foz do rio Congo até Benguela$seed$, $seed$Nome inglês: White-fronted Wattle-eye.

Identificação: um olho-de-carúncula preto-e-branco com a carúncula vermelha e a faixa do peito preta. As listas lorais são brancas. A fêmea não tem a faixa do peito e tem as partes de cima ardósia.

Espécies semelhantes: o Olho-de-carúncula-austral não tem a barra das asas brancas e a fêmea tem uma garganta preta. O Olho-de-carúncula-de-garganta-canela tem uma garganta castanha e as partes superiores pretas, mas o macho é muito semelhante, embora mais escuro.

Hábitos: Solitário ou em pares.

Voz: quase sempre um assobio de duas notas mas também notas agudas muito semelhantes às do Olho-de-carúncula-de-garganta-canela.

Dieta: pequenos insectos e outros artrópodes.

Reprodução: provavelmente Ago–Out. Não existem registos.

Estatuto no guia: 'Quase Ameaçado'. Geralmente pouco comum e localizado.$seed$, $seed$Quase Ameaçado$seed$, true, $seed$Pouco comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 47.$seed$),
    ('7e1b6c05-c974-5e83-b778-68c7f55aecb6'::uuid, $seed$Atacador-preto da Gabela$seed$, $seed$Prionops gabela$seed$, $seed$Floresta seca e floresta de galeria na base da escarpa$seed$, $seed$Endémico do oeste de Angola, onde ocorre ao longo da base da escarpa, a partir do norte de Caxito até a fronteira sul do Kwanza Sul$seed$, $seed$Nome inglês: Gabela Helmetshrike.

Identificação: um pequeno Atacador cinzento com a cabeça preta, coberturas infra-caudais brancas; bico, patas e anel ocular vermelhos; olho amarelo. Sexos idênticos.

Espécies semelhantes: o Atacador-preto-de-Retz é maior e muito mais negro, sem a coloração cinza no corpo.

Hábitos: ocorre em pequenos bandos de 2–8 aves.

Voz: o canto é composto por combinações de vários assobios claros, cliques, zumbidos e trinados, muito semelhante ao do Atacador-preto de Retz.

Dieta: insectos.

Reprodução: Jul–Set. Ninho nunca observado.

Estatuto no guia: 'Em Perigo'. Raro e localizado.$seed$, $seed$Em Perigo$seed$, true, $seed$Rara$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 48.$seed$),
    ('1047322e-a8a5-51c6-b14c-732da4d7fc34'::uuid, $seed$Picanço de Monteiro$seed$, $seed$Malaconotus monteiri$seed$, $seed$Florestas secas e húmidas e matas bem desenvolvidas$seed$, $seed$Endémico do oeste de Angola, onde ocorre ao longo da escarpa e junto a esta. Registos dos Camarões requerem confirmação$seed$, $seed$Nome inglês: Monteiro's Bushshrike.

Identificação: um grande picanço de cabeça cinzenta; asas, dorso e cauda verdes; zona ventral amarelada com pinceladas laranja. As listas lorais e mascarilha são brancas e o olho é cinzento. Sexos idênticos.

Espécies semelhantes: o Picanço-de-cabeça-cinzenta tem olhos amarelos e não tem as marcas pálidas junto ao olho mas, à parte isso, é muito semelhante.

Hábitos: solitário ou em pares.

Voz: conjunto de assobios melancólicos praticamente idênticos ao do Picanço-de-cabeça-cinzenta e cliques e gritos ásperos distintos dos desta espécie.

Dieta: provavelmente pequenos vertebrados e grandes invertebrados.

Reprodução: sem informação.

Estatuto no guia: 'Quase Ameaçado'. Pouco comum e localizado.

Notas: a subespécie perspicillatus dos Camarões não deve ser próxima, por isso consideramos esta espécie como endémica.$seed$, $seed$Quase Ameaçado$seed$, true, $seed$Pouco comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 49.$seed$),
    ('fe33eb18-2b04-54e9-9518-e3f7e94fe3b0'::uuid, $seed$Picanço de Perrin$seed$, $seed$Telophorus viridis viridis$seed$, $seed$Floresta e matos$seed$, $seed$Sul do Gabão até ao noroeste da Zâmbia e oeste de Angola. Em Angola, ocorre na escarpa e no planalto$seed$, $seed$Nome inglês: Perrin's Bushshrike.

Identificação: um picanço pequeno e muito colorido, com garganta vermelha, colar preto e corpo e asas esverdeadas. Sexos idênticos.

Espécies semelhantes: quando bem observado é difícil que seja confundido com outras espécies de Angola. Muito semelhante ao Picanço-quadricolor, da qual difere por ser verde e vermelho-acastanhado (e não amarelo e vermelho) abaixo do colar.

Hábitos: solitário ou em pares.

Voz: uma série repetida de dois ou três assobios altos e límpidos. Também gritos duros quando alarmado.

Dieta: insectos e outros invertebrados.

Reprodução: Mar–Maio em Angola, mas pouco conhecido. O ninho é um pequeno prato, feito de paus e outros materiais vegetais.

Estatuto no guia: bastante comum e amplamente distribuído.

Notas: recentemente agrupado com o Picanço-quadricolor pelo IOC, deixando de ser uma espécie prioritária para Angola.$seed$, NULL, false, $seed$Comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 50.$seed$),
    ('93cacd7e-1214-5465-b5c0-72c5504176c1'::uuid, $seed$Picanço de Braun$seed$, $seed$Laniarius brauni$seed$, $seed$Orla da floresta, floresta secundária e matos acima dos 600 m$seed$, $seed$Endémico das florestas da escarpa norte de Angola nas províncias do Uíge e Kwanza Norte$seed$, $seed$Nome inglês: Braun's Bushshrike.

Identificação: um picanço preto-e-branco típico mas com peito laranja, cabeça arruivada e barra alar branca.

Espécies semelhantes: pouco provável ser confundido com outra espécie na sua área de distribuição. O Picanço de Amboim não tem o peito laranja, e o Picanço de Luehder tem a garganta acastanhada.

Hábitos: solitário ou em pares, muitas vezes bem escondido.

Voz: semelhante ao Picanço de Luehder. Muitas vezes um coaxar mas também cliques altos e uuts profundos.

Dieta: provavelmente, insectos e outros pequenos invertebrados.

Reprodução: pensa-se que nidifique na época das chuvas. Ninho desconhecido.

Estatuto no guia: 'Em Perigo'. Localmente bastante comum.$seed$, $seed$Em Perigo$seed$, true, $seed$Comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 51.$seed$),
    ('59641f4f-0e03-5317-af04-25fb4b8f8ebd'::uuid, $seed$Picanço do Amboim$seed$, $seed$Laniarius amboimensis$seed$, $seed$Matos densos, floresta secundária e orla de floresta$seed$, $seed$Endémico das florestas da escarpa central de Angola, de 30 km a norte de Gabela até à fronteira norte da província de Benguela$seed$, $seed$Nome inglês: Gabela Bushshrike.

Identificação: um picanço preto-e-branco típico mas com a cabeça castanha.

Espécies semelhantes: o Picanço-tropical e o Picanço-dos-pântanos não têm a cabeça castanha. O Picanço de Braun tem o peito laranja.

Hábitos: solitário ou em pares, muitas vezes permanecendo bem escondido no mato.

Voz: um coaxar gutural, 'tiques' duros e um duplo iouu-iouu profundo.

Dieta: provavelmente insectos.

Reprodução: desconhecida.

Estatuto no guia: 'Em Perigo'. Pouco comum e localizado.$seed$, $seed$Em Perigo$seed$, true, $seed$Pouco comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 52.$seed$),
    ('ad97e984-8e82-5fc2-a47c-56a85b450832'::uuid, $seed$Tuta-picanço-garganta-amarela$seed$, $seed$Nicator vireo$seed$, $seed$Floresta, incluindo secundária$seed$, $seed$Camarões até oeste do Uganda e para sul até ao oeste de Angola. Em Angola ocorre ao longo da escarpa central e norte, onde é mais fácil de observar$seed$, $seed$Nome inglês: Yellow-throated Nicator.

Identificação: uma pequena tuta-picanço com garganta e sobrancelhas amarelas. As partes superiores são verde-azeitona com pintas brancas bem marcadas nas coberturas das asas.

Espécies semelhantes: as pintas brancas distinguem esta espécie de qualquer espécie de tuta na sua área de distribuição onde não existem outras espécies de tuta-picanço. A tuta-picanço-de-garganta-verde é maior e não tem a garganta e sobrancelhas amarelas.

Hábitos: solitária.

Voz: série de assobios musicais, altos e límpidos.

Dieta: insectos.

Reprodução: registos: Fev, Jul.

Estatuto no guia: comum e amplamente distribuída.$seed$, NULL, false, $seed$Comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 53.$seed$),
    ('c0a22b43-798f-5fbd-a36e-f2cb31240dff'::uuid, $seed$Cotovia de Angola$seed$, $seed$Mirafra angolensis$seed$, $seed$Prados húmidos abertos e áreas de gramíneas no miombo, especialmente em altitudes mais altas$seed$, $seed$Oeste de Angola até ao noroeste da Zâmbia, sul da RD do Congo e extremo sul da Tanzânia. Em Angola, ocorre em todo o planalto central$seed$, $seed$Nome inglês: Angola Lark.

Identificação: uma cotovia escura, castanha com a parte superior do peito riscada, marcas pretas na coroa e nas costas e com as penas exteriores da cauda brancas. Em voo as asas são avermelhadas. Fêmea mais pequena do que o macho.

Espécies semelhantes: muito semelhante à Cotovia-de-nuca-vermelha (maior: >40 g) e à Cotovia-das-castanholas (menor: <33 g), das quais se distingue pelo canto.

Hábitos: solitária ou em pares. Desloca-se no solo mas canta em arbustos e termiteiras. Parada aérea curta com asas 'ronronando' durante a descida.

Voz: série distinta de trinados melodiosos variados.

Dieta: insectos e sementes.

Reprodução: sem registos em Angola; provavelmente Set–Out. Taça pequena feita de ervas colocada no solo.

Estatuto no guia: localmente comum.

Notas: duas subespécies em Angola, angolensis endémica das terras altas e planalto ocidental, e antonii no este de Angola e oeste da Zâmbia.$seed$, NULL, false, $seed$Comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 54.$seed$),
    ('7e803469-dbf6-525c-b115-987397ca1c03'::uuid, $seed$Cotovia-de-bico-comprido do Namibe$seed$, $seed$Certhilauda subcoronata benguelensis$seed$, $seed$Planícies áridas$seed$, $seed$Noroeste da Namíbia e sudoeste de Angola, com cerca de metade da distribuição em cada país. Em Angola, confinada à zona árida costeira nas províncias do Namibe e Benguela$seed$, $seed$Nome inglês: Benguela Long-billed Lark.

Identificação: uma cotovia grande de cor arenosa e bico curvo comprido. Partes inferiores esbranquiçadas com o peito riscado de preto.

Espécies semelhantes: a Cotovia-esporada, mais pequena, tem um bico similarmente longo e curvo mas tem uma cauda muito mais curta com pontas brancas. A Cotovia-sabota tem um bico mais curto e recto.

Hábitos: solitária ou em pares. Usa o bico para cavar o chão à procura de alimento.

Voz: principalmente um assobio piiiuuuuu alto e descendente, semelhante ao de outras espécies de cotovias-de-bico-longo.

Dieta: escaravelhos, outros invertebrados e sementes.

Reprodução: Abr–Mai.

Estatuto no guia: residente bastante comum.

Notas: apesar de tender a ser mais pálida do que a Cotovia-de-bico-comprido do Karoo, só se consegue distinguir desta pela genética.$seed$, NULL, false, $seed$Comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 55.$seed$),
    ('c28e4305-2a98-5a36-8eea-f22097ec7c31'::uuid, $seed$Tuta de Falkenstein$seed$, $seed$Chlorocichla falkensteini$seed$, $seed$Floresta, floresta secundária e orla de florestas$seed$, $seed$Sul dos Camarões até ao oeste de Angola, onde ocorre ao longo da escarpa norte e central. É mais comum e facilmente observada em Angola$seed$, $seed$Nome inglês: Yellow-necked Greenbul.

Identificação: uma tuta típica, verde-azeitona por cima, branco-acinzentado em baixo e com a garganta amarela. O olho é vermelho. Sexos idênticos.

Espécies semelhantes: uma tuta de identificação relativamente simples graças à sua combinação única de cores, mas como com qualquer tuta requer uma observação cuidada.

Hábitos: solitária mas pode agrupar-se junto a fontes de alimento.

Voz: um chilreio agradável e nasal.

Dieta: bagas, frutas, lagartas e térmitas aladas.

Reprodução: desconhecida em Angola. O ninho é um copo raso colocado na bifurcação de ramos de um arbusto.

Estatuto no guia: comum e amplamente distribuída.$seed$, NULL, false, $seed$Comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 56.$seed$),
    ('4f436660-cabc-56e7-bc63-65e976f768b9'::uuid, $seed$Tuta de Angola$seed$, $seed$Phyllastrephus fulviventris$seed$, $seed$Matagais densos e sub-bosque$seed$, $seed$Escarpa ocidental de Angola até ao Lubango e RD do Congo vizinha$seed$, $seed$Nome inglês: Pale-olive Greenbul.

Identificação: uma tuta grande, indistinta, com o anel do olho pálido, partes superiores castanho-azeitona, partes inferiores amarelo-acastanhadas, e um bico longo rosado.

Espécies semelhantes: é necessário cuidado para a distinguir de outras tutas; sem amarelo na plumagem.

Hábitos: ocorre em pares ou em pequenos grupos.

Voz: a vocalização mais distinta é um tsique-tschirr-tschirr alto e áspero; também faz um chilreio típico de tutas.

Dieta: insectos.

Reprodução: provavelmente Ago–Sep; não se conhece o seu ninho.

Estatuto no guia: bastante comum.$seed$, NULL, false, $seed$Comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 57.$seed$),
    ('05dbac7c-4866-560e-b215-a4c5b4655a05'::uuid, $seed$Tuta-de-cabeça-verde$seed$, $seed$Phyllastrephus [albigularis] viridiceps$seed$, $seed$Floresta tropical$seed$, $seed$Confinada à escarpa norte, havendo registos antigos da escarpa central$seed$, $seed$Nome inglês: Angola White-throated Greenbul.

Identificação: uma tuta típica com garganta esbranquiçada, partes inferiores amareladas, asas e cauda acastanhadas, parte superior da cabeça esverdeada e olho pálido. Sexos idênticos.

Espécies semelhantes: é necessário cuidado para a distinguir de outras tutas da mesma região. As vocalizações são determinantes.

Hábitos: solitária ou em pares.

Voz: chamamentos nasalados como o da Tuta-de-garganta-branca, mas também alguns assobios límpidos.

Dieta: provavelmente insectos.

Reprodução: sem dados.

Estatuto no guia: rara e localizada.

Notas: invariavelmente considerada uma subespécie da Tuta-de-garganta-branca, mas esta população isolada tem chamamentos e a cor da cabeça diferentes, e tem sido sugerido ser mais próxima da Tuta de Xavier.$seed$, NULL, false, $seed$Rara$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 58.$seed$),
    ('8ecaa0d9-5b93-5af3-b999-d973ec09b445'::uuid, $seed$Bulbul-picanço$seed$, $seed$Neolestes torquatus$seed$, $seed$Prados altos e savana aberta$seed$, $seed$Sudeste do Gabão até noroeste da Zâmbia e as planícies e planalto do oeste de Angola$seed$, $seed$Nome inglês: Black-collared Bulbul.

Identificação: uma tuta notável e peculiar, com colar preto, garganta branca, costas e asas esverdeadas e cabeça cinzenta. Sexos idênticos.

Espécies semelhantes: se bem observada é incondundível.

Hábitos: solitário, aos pares ou em pequenos grupos.

Voz: uma sequência suave e variada de notas, com uma qualidade de tuta mas mais melodiosa e líquida.

Dieta: insectos e frutas.

Reprodução: provavelmente Nov–Fev. O ninho é uma taça frágil colocada num garfo de um arbusto.

Estatuto no guia: localmente bastante comum.$seed$, NULL, false, $seed$Comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 59.$seed$),
    ('d23dfcbb-e455-5d1f-b0bb-8906229a537c'::uuid, $seed$Andorinha-das-barreiras de Brazza$seed$, $seed$Phedina brazzae$seed$, $seed$Áreas abertas perto de linhas de água em miombo$seed$, $seed$Congo, sudeste RD do Congo e oeste de Angola, onde parece reproduzir-se nas terras altas. É mais fácil de observar em Angola$seed$, $seed$Nome inglês: Brazza's Martin.

Identificação: uma pequena andorinha castanha com as partes inferiores brancas com estrias castanhas.

Espécies semelhantes: a Andorinha-das-barreiras-africana é parecida, mas tem a garganta e peito de um castanho claro uniforme em vez de riscado.

Hábitos: solitário ou aos pares.

Voz: o canto é uma série de tchips seguida de um zumbido.

Dieta: insectos aéreos.

Reprodução: nidifica solitariamente ou em pequenas colónias; o ninho é um buraco escavado numa arriba. Reprodução registada em Angola em Setembro.

Estatuto no guia: pouco comum, presente nos planaltos do Huambo e do Kwanza Sul, provavelmente a partir de Ago–Nov; pensa-se que migra para a Bacia do Congo noutras alturas.$seed$, NULL, false, $seed$Pouco comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 60.$seed$),
    ('43731262-eaa0-5763-a438-6eb6e72779a5'::uuid, $seed$Andorinha-preta-e-ruiva$seed$, $seed$Hirundo nigrorufa$seed$, $seed$Prados abertos e rios no miombo com margens ricas em gramíneas$seed$, $seed$Angola, noroeste de Zâmbia e RD do Congo. Em Angola ocorre em todo o planalto$seed$, $seed$Nome inglês: Black-and-rufous Swallow.

Identificação: uma andorinha forte, de cauda curta, partes superiores azuis-escuras iridescentes e partes inferiores ruivas.

Espécies semelhantes: a Andorinha-de-peito-ruivo e a Andorinha-das-mesquitas são muito maiores e têm projecções da cauda mais compridas.

Hábitos: solitária ou em pequenos grupos.

Voz: descrita como tagarelar confuso e forte, mas a única gravação conhecida é a de um tchirp forte.

Dieta: insectos aéreos.

Reprodução: Ago– Out. Constrói um ninho em forma de meia taça, feito de lama e radículas, que coloca sob uma saliência nas margens de um rio ou riacho.

Estatuto no guia: pouco comum; nómada fora da época de reprodução.$seed$, NULL, false, $seed$Pouco comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 61.$seed$),
    ('d12f6680-3c4c-5e47-8c5f-30157bfa6ae7'::uuid, $seed$Andorinha-rupestre-de-cara-vermelha$seed$, $seed$Petrochelidon rufigula$seed$, $seed$Savanas e floresta$seed$, $seed$Sul do Gabão até ao noroeste da Zâmbia e oeste de Angola, onde está amplamente distribuída no planalto$seed$, $seed$Nome inglês: Red-throated Cliff Swallow.

Identificação: uma pequena andorinha de cauda quadrada, partes superiores azul-escuras, partes inferiores esbranquiçadas e garganta e uropígio ruivos. Sexos idênticos.

Espécies semelhantes: a Andorinha-rupestre-sul-africana é maior e tem a testa, e não a garganta, ruiva e não tem branco na cauda. Outras andorinhas-rupestres têm projecções da cauda.

Hábitos: nidifica em grandes colónias, muitas vezes debaixo de pontes.

Voz: chilrear intenso.

Dieta: presumivelmente insectos aéreos.

Reprodução: Jul–Out. Constrói um ninho fechado de lama com uma entrada curta.

Estatuto no guia: bastante comum e amplamente distribuída.$seed$, NULL, false, $seed$Comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 62.$seed$),
    ('1b69310c-9787-5185-9dea-8db91bad5245'::uuid, $seed$Bico-longo de Angola$seed$, $seed$Macrosphenus pulitzeri$seed$, $seed$Matos densos e emaranhados de vegetação em florestas e suas proximidades, acima de 700 m de altitude$seed$, $seed$Endémico de Angola, onde restrito ao topo da escarpa central, de Conda a Chongoroi em Benguela$seed$, $seed$Nome inglês: Pulitzer's Longbill.

Identificação: como uma felosa verde-azeitona indescrita, com um bico recto relativamente comprido e olhos azul-cinza.

Espécies semelhantes: pode ser confundido com um juvenil da Camaroptera de Angola, que não tem o olho azul, tem um bico mais curto e é mais pequeno.

Hábitos: solitário ou em pares, sempre em cobertura densa.

Voz: um chiu-ite alto e claro que ao longe lembra o Bulbul-negro-do-norte.

Dieta: presume-se ser insectos.

Reprodução: provavelmente Set–Dez, mas nenhum ninho encontrado.

Estatuto no guia: “Em Perigo”. Geralmente localizado e raro.

Notas: considerado próximo do Bico-longo-cinzento mas o canto sugere que o Bico-longo de Kretschmer é que é a espécie irmã.$seed$, $seed$Em Perigo$seed$, true, $seed$Rara$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 63.$seed$),
    ('0e90b851-8cf9-538e-8fca-07fd276f4276'::uuid, $seed$Felosa de Laura$seed$, $seed$Phylloscopus laura$seed$, $seed$Floresta de montanha$seed$, $seed$Sul da RD do Congo e norte de Zâmbia e as terras altas de Angola, nas províncias do Huambo e Kwanza Sul$seed$, $seed$Nome inglês: Laura's Woodland Warbler.

Identificação: uma pequena felosa com as partes superiores verde-azeitona, sobrancelhas e garganta amarelo-vivo, e barriga esbranquiçada.

Espécies semelhantes: a Felosa-musical não costuma ter um amarelo tão forte na garganta.

Hábitos: solitária ou em pares, nos estratos superiores da floresta.

Voz: uma série clara e rápida de notas agudas.

Dieta: insectos.

Reprodução: prov. Ago–Set. Ninho desconhecido.

Estatuto no guia: comum mas altamente localizado.

Notas: o espécimen tipo foi colhido no Morro do Moco; a subespécie nominal é endémica de Angola.$seed$, NULL, false, $seed$Comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 64.$seed$),
    ('21a6542a-dfe4-53e7-964f-98c3c7576971'::uuid, $seed$Fuinha de Angola$seed$, $seed$Cisticola erythrops lepe$seed$, $seed$Ervas altas e matos, muitas vezes perto de riachos$seed$, $seed$Endémica de Angola, onde ocorre no planalto$seed$, $seed$Nome inglês: Lepe Cisticola.

Identificação: uma fuinha lisa com rosto avermelhado, barrete cinzento-acastanhado e partes inferiores creme.

Espécies semelhantes: idêntico à Fuinha-de-faces-vermelhas. Muito parecida à Fuinha-cantora mas sem manchas ruivas nas asas e sem barrete vermelho.

Hábitos: ocorre em pares.

Voz: uma série de tchipes e assobios altos, idênticos aos de outras subespécies de Fuinha-de-faces-vermelhas.

Dieta: insectos.

Reprodução: Jan–Jun. Ninho desconhecido, mas provavelmente idêntico ao da Fuinha-de-faces-vermelhas.

Estatuto no guia: amplamente distribuída e comum.

Notas: dados genéticos demonstraram que deve ser tratada como uma subespécie da Fuinha-de-faces-vermelhas.$seed$, NULL, true, $seed$Comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 65.$seed$),
    ('bec28fe4-5a18-5b60-8261-c1676730b1c5'::uuid, $seed$Fuinha-fervilhante$seed$, $seed$Cisticola anonymus bulliens$seed$, $seed$Erva alta, matos$seed$, $seed$Oeste de Angola até ao sudoeste da RD do Congo na foz do rio Congo. Existem registos não comprovados para o Gabão. Em Angola ocorre ao longo da planície costeira, de Benguela à foz do rio Congo, e para o interior ao longo da escarpa$seed$, $seed$Nome inglês: Bubbling Cisticola.

Identificação: fuinha de tamanho médio com costas cinzentas ligeiramente estriadas, cabeça acastanhada e painel alar ruivo.

Espécies semelhantes: muito semelhante à Fuinha-palradora, da qual se diz diferir por ser mais pálida.

Hábitos: ocorre em pares ou grupos familiares.

Voz: canto ondulante e borbulhante, quase indistinguível do da Fuinha-palradora.

Dieta: insectos.

Reprodução: entre Out–Jul com pico em Fev–Abr. O ninho é uma bola de erva colocada 30–100 cm acima do solo em ervas altas ou num arbusto baixo.

Estatuto no guia: comum e amplamente distribuída.

Notas: deverá ser agrupada com a Fuinha-palradora, da qual parece ser indistinguível tanto na morfologia como no canto. Duas subespécies septentrionalis no noroeste de Angola e sudoeste RD do Congo, e bulliens no centro-oeste e sudoeste Angola.$seed$, NULL, false, $seed$Comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 66.$seed$),
    ('ba362ecb-1007-5d36-b891-092e0afcf171'::uuid, $seed$Fuinha do Huambo$seed$, $seed$Cisticola bailunduensis$seed$, $seed$Matos e ervas na orla de florestas$seed$, $seed$Endémica das terras altas de Angola$seed$, $seed$Nome inglês: Huambo Cisticola.

Identificação: uma fuinha de tamanho médio, lisa, com cauda de comprimento normal, barrete ruivo, costas castanhas e partes inferiores esbranquiçadas.

Espécies semelhantes: superficialmente parecida com a muito mais pequena Fuinha-de-cabeça-ruiva, que tem um barrete de cor mais forte.

Hábitos: ocorre em pares e grupos familiares.

Voz: uma longa e complexa série de assobios e trinos melodiosos, ao contrário de qualquer outra fuinha.

Dieta: presume-se ser insectos.

Reprodução: provavelmente Set–Fev, mas não existe informação.

Estatuto no guia: localmente bastante comum.

Notas: tratada como uma subespécie de Fuinha-das-rochas, mas dados genéticos mostraram não ser aparentada com esta; difere por possuir um canto completamente diferente, ser mais pequena, e ter uma cauda mais curta.$seed$, NULL, true, $seed$Comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 67.$seed$),
    ('215aa334-97ee-5e56-835b-d9dd8d13242c'::uuid, $seed$Fuinha-de-cauda-preta$seed$, $seed$Cisticola melanurus$seed$, $seed$Matas de miombo e clareiras$seed$, $seed$Este Angola e sudoeste RD do Congo. Em Angola registada apenas nas províncias das Lundas no nordeste$seed$, $seed$Nome inglês: Black-tailed Cisticola.

Identificação: uma fuinha pequena com barrete ruivo, costas castanhas, cauda longa e preta, partes inferiores esbranquiçadas. Sexos idênticos.

Espécies semelhantes: a Fuinha-de-cabeça-ruiva ocorre na mesma região, mas pode ser distinguida pela cauda castanha mais curta e comportamento diferente.

Hábitos: ocorre em pares ou grupos familiares. Em voo pode emitir estalidos com o batimento das asas. Move constantemente a cauda.

Voz: a chamada de contacto é um siipe suave e fraco. O canto consiste em várias frases entarameladas curtas, cada uma durando c. 0.2 segundos.

Dieta: insectos.

Reprodução: prov. Jan. mas nenhum ninho encontrado.

Estatuto no guia: Informação Insuficiente. Localmente bastante comum.

Notas: a dificuldade em aceder à sua área de distribuição faz com que de todas as aves especiais de Angola, esta seja a que tenha sido menos observada.$seed$, $seed$Informação Insuficiente$seed$, false, $seed$Comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 68.$seed$),
    ('84f5fab3-4762-52c8-a0bc-b250444d80bf'::uuid, $seed$Camaroptera de Angola$seed$, $seed$Camaroptera brevicaudata harterti$seed$, $seed$Floresta, matos e floresta secundária$seed$, $seed$Endémica de Angola, onde ocorre ao longo e junto à escarpa$seed$, $seed$Nome inglês: Hartert's Camaroptera.

Identificação: pequena 'felosa' com partes superiores cinzentas, mas asas e cauda verdes e partes inferiores esbranquiçadas. O bico é longo e fino. Sexos idênticos.

Espécies semelhantes: a Camaroptera-de-dorso-cinzento difere apenas na sua cauda cinzenta.

Hábitos: solitária ou em pares. A cauda está geralmente levantada.

Voz: chamamento repetitivo típico das camaropteras. O canto é uma série alta e aguda de notas simples ou duplas.

Dieta: presume-se ser insectos.

Reprodução: Mar, mas nenhum ninho encontrado.

Estatuto no guia: comum e amplamente distribuída.

Notas: provavelmente uma subespécie da Camaroptera-de-dorso-cinzento, da qual os chamamentos são indistinguíveis.$seed$, NULL, true, $seed$Comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 69.$seed$),
    ('ff13a618-f797-5bee-9e47-c4d0c96348a7'::uuid, $seed$Eremomela de Salvadori$seed$, $seed$Eremomela icteropygialis salvadorii$seed$, $seed$Floresta e savana arborizada$seed$, $seed$Sul do Gabão até ao oeste de Angola e noroeste da Zâmbia. Em Angola ocorre no planalto, em direcção à Zâmbia$seed$, $seed$Nome inglês: Salvadori's Eremomela.

Identificação: pequena 'felosa' de cauda curta, costas esverdeadas e barriga amarela. Sexos idênticos.

Espécies semelhantes: a Eremomela-de-barriga-amarela é quase igual mas geralmente não tem tons de verde nas costas e o amarelo das partes inferiores é mais claro.

Hábitos: geralmente solitária.

Voz: um te-te-tu, tetetu-u claro, de 7–8 notas, idêntico ao da Eremomela-de-barriga-amarela.

Dieta: pequenos insectos.

Reprodução: ninho desconhecido.

Estatuto no guia: localizada mas bastante comum.

Notas: deveria ser tratada como sendo uma Eremomela-de-barriga-amarela e não uma espécie distinta.$seed$, NULL, false, $seed$Comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 70.$seed$),
    ('4e5e459c-739d-5eb0-8d7a-cfe3b9c61a5c'::uuid, $seed$Eremomela-de-colar$seed$, $seed$Eremomela atricollis$seed$, $seed$Matas de miombo$seed$, $seed$Norte da Zâmbia, sul da RD do Congo e Angola. Em Angola ocorre no planalto, em direcção à Zâmbia$seed$, $seed$Nome inglês: Black-necked Eremomela.

Identificação: um pássaro pequeno mas espectacular com colar e máscara pretos, garganta amarela, testa ruiva e partes inferiores esbranquiçadas. Sexos idênticos.

Espécies semelhantes: inconfundível quando bem observada.

Hábitos: ocorre aos pares ou em pequenos grupos.

Voz: um chilro estridente ou palrar excitado, um pouco eléctrico.

Dieta: insectos.

Reprodução: provavelmente Ago–Nov mas nenhum ninho encontrado em Angola.

Estatuto no guia: localizada e pouco comum.$seed$, NULL, false, $seed$Pouco comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 71.$seed$),
    ('e2d6b110-b628-50ae-aa79-e27a4abf0957'::uuid, $seed$Hiliota-da-floresta$seed$, $seed$Hyliota [australis] slatini$seed$, $seed$Floresta tropical$seed$, $seed$Escarpa central de Angola; possivelmente também no sul dos Camarões e do leste da RD do Congo até ao oeste do Quénia$seed$, $seed$Nome inglês: Forest Hyliota.

Identificação: uma hiliota típica com as partes superiores pretas mate, uma barra alar branca formada pelas coberturas mas não pelas penas de voo, partes inferiores esbranquiçadas com tons amarelos e um peito alaranjado. A fêmea é castanha-acinzentada em cima e tem a barra alar branca mais extensa.

Espécies semelhantes: o macho de Hiliota-de-papo-amarelo é muito semelhante mas é purpúra brilhante em cima e tem margens esbranquiçadas nalgumas penas de voo. A fêmea desta espécie é ligeiramente mais cinzenta em cima.

Hábitos: ocorre em pares. Restrito às copas altas.

Voz: gorjeio seco e agudo.

Dieta: insectos.

Reprodução: nenhuma informação.

Estatuto no guia: bastante comum.

Notas: actualmente tratada como uma subespécie de Hiliota-meridional, mas as vocalizações e plumagem diferentes e a ocupação de um habitat distinto sugerem que é uma outra espécie, provavelmente próxima das hiliotas florestais do Quénia e Camarões (slatini ) e assim tratada aqui.$seed$, NULL, false, $seed$Comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 72.$seed$),
    ('c7160d1c-6a8d-52b4-be68-6992b1fa9544'::uuid, $seed$Estorninho-de-cauda-acuminada$seed$, $seed$Lamprotornis acuticaudus$seed$, $seed$Miombo e outros bosques$seed$, $seed$Angola, Zâmbia, sul da RD do Congo até ao norte da Namíbia. Em Angola ocorre em todo o planalto$seed$, $seed$Nome inglês: Sharp-tailed Starling.

Identificação: um estorninho metálico típico com uma cauda ligeiramente alongada em forma de cunha, máscara ocular clara e a parte de baixo das asas pálidas. Sexos idênticos.

Espécies semelhantes: o Estorninho do Cabo e o Estorninho-grande-d'orelha-azul têm uma cauda mais curta e recta e as partes de baixo das asas escuras.

Hábitos: em pares na época de reprodução e em grupos fora desta. Alimenta-se muitas vezes no chão.

Voz: um puwi-ou-uet agradável, líquido.

Dieta: fruta e provavelmente insectos.

Reprodução: Aug–Out. Nidifica em buracos de árvore.

Estatuto no guia: amplamente distribuído e comum.$seed$, NULL, false, $seed$Comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 73.$seed$),
    ('12f36440-ce4b-55c7-8103-153c1b94eaad'::uuid, $seed$Estorninho de Benguela$seed$, $seed$Lamprotornis mevesii benguelensis$seed$, $seed$Matas de mopane e florestas ripárias$seed$, $seed$Endémico do sudoeste de Angola, onde ocorre ao longo da base da escarpa$seed$, $seed$Nome inglês: Benguela Long-tailed Starling.

Identificação: um estorninho elegante, de cauda longa e olhos escuros. A maior parte da cabeça e do corpo é verde-bronzeado, com apenas as asas metálicas (roxo e azul). Sexos idênticos.

Espécies semelhantes: a subespécie violacior do Estorninho-rabilongo-azul, que ocorre no alto do planalto é inteiramente azulada. O Estorninho de Burchell é mais robusto, muito mais azul e tem uma cauda mais curta.

Hábitos: aos pares na época de reprodução e em grupos fora desta. Alimenta-se muitas vezes no chão.

Voz: um grito estridente como outras subespécies de Estorninho-rabilongo-azul.

Dieta: insectos, frutas e flores.

Reprodução: provavelmente Nov–Abr. Nidifica em buracos de árvore.

Estatuto no guia: bastante comum mas localizado.$seed$, NULL, true, $seed$Comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 74.$seed$),
    ('f177e8da-51be-53c5-b5ad-d71f2c3f6db0'::uuid, $seed$Estorninho-d'asa-branca$seed$, $seed$Neocichla gutturalis$seed$, $seed$Bosques bem desenvolvidos, incluindo miombo$seed$, $seed$Ocorre em duas populações, uma no sudeste de Angola e outra no noroeste da Zâmbia e regiões vizinhas do Malawi e Tanzânia (angusta)$seed$, $seed$Nome inglês: White-winged Babbling Starling.

Identificação: estorninho robusto com olhos amarelos e bico preto. Partes superiores castanho-escuras, à excepção de uma proeminente barra branca na asa e da cabeça cinzenta. Na parte de baixo é principalmente castanho amarelado com uma risca preta no centro do peito e uma garganta acinzentada. Sexos idênticos.

Espécies semelhantes: inconfundível quando bem observado.

Hábitos: em pares durante a época de reprodução; em pequenos bandos fora desta. Alimenta-se frequentemente no chão.

Voz: tchaques secos.

Dieta: insectos.

Reprodução: Ago–Set. Ninhos em buracos de árvore.

Estatuto no guia: localizado e raro.

Notas: a subespécie nominal é endémica de Angola.$seed$, NULL, false, $seed$Rara$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 75.$seed$),
    ('b38472ff-561b-591e-9548-5227d0569a1d'::uuid, $seed$Pisco da Gabela$seed$, $seed$Sheppardia gabela$seed$, $seed$Matos densos e sub-bosque$seed$, $seed$Endémico do oeste de Angola e restrito a uma pequena área na escarpa central, na vizinhança de Gabela e Conda$seed$, $seed$Nome inglês: Gabela Akalat.

Identificação: um pequeno e discreto pisco de floresta com as partes superiores cinzento-acastanhadas e as partes inferiores esbranquiçadas. Sexos idênticos.

Espécies semelhantes: na sua área de distribuição é pouco provável ser confundido com outras espécies, apesar de ser semelhante a alguns papa-moscas e ao maior Iladopsis-castanho.

Hábitos: solitário ou em pares.

Voz: série suave de pares de assobios graves; os gritos de alarme são assobios agudos penetrantes e um tche-tche-tche áspero.

Dieta: provavelmente só insectos.

Reprodução: provavelmente Set.; ninho desconhecido.

Estatuto no guia: 'Em Perigo'. Muito localizado mas comum.

Notas: é a ave endémica de Angola com a distribuição mais restrita.$seed$, $seed$Em Perigo$seed$, true, $seed$Comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 76.$seed$),
    ('4d68542c-d3b4-56a8-8051-9ae36c5e2973'::uuid, $seed$Pisco de Bocage$seed$, $seed$Sheppardia [bocagei] bocagei$seed$, $seed$Matos densos e sub-bosque florestal$seed$, $seed$Ocorre em várias populações isoladas, incluindo nas montanhas de Angola. Outras populações nas montanhas dos Camarões, norte da Zâmbia, sul e leste da RD do Congo e oeste da Tanzânia$seed$, $seed$Nome inglês: Bocage's Akalat.

Identificação: um pequeno pisco laranja-vivo com o topo da cabeça cinzento e costas e asas verde-azeitona. Sexos idênticos.

Espécies semelhantes: na sua área de distribuição é difícil de confundir com outras espécies; o Cossifa de Heuglin é maior, tem a cabeça preta e sobrancelhas brancas.

Hábitos: solitário. Muitas vezes escondido em vegetação fechada.

Voz: o canto é um assobio doce, similar ao de um tordo. Também gorjeios mais excitados. O alarme é um chocalhar seco e um tchhh tchhh tchhh duro.

Dieta: insectos.

Reprodução: Prov. Ago–Set. Um pequeno ninho em forma de taça colocado num buraco de árvore.

Estatuto no guia: Localizado mas bastante comum.

Notas: a subespécie nominal é endémica de Angola.$seed$, NULL, false, $seed$Comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 77.$seed$),
    ('77734c38-fb07-58e0-a6bb-904adb22847b'::uuid, $seed$Cossifa-de-cabeça-branca$seed$, $seed$Cossypha heinrichi$seed$, $seed$Floresta de galeria$seed$, $seed$Centro-norte de Angola até ao sudoeste da RD do Congo. Em Angola, restrito a uma pequena área na província de Malanje$seed$, $seed$Nome inglês: White-headed Robin-Chat.

Identificação: um pisco impressionante: grande e de cabeça branca, partes inferiores e cauda laranjas e com o dorso e asas castanho-escuros.

Espécies semelhantes: difícil de confundir com qualquer outra espécie se bem observado.

Hábitos: ocorre em pares. Passa mais tempo na copa do que outros piscos.

Voz: o canto é uma longa série de frases repetidas crescendo em volume e durando 30 segundos ou mais; o chamamento é um assobio curto e agudo.

Dieta: sobretudo formigas mas também outros insectos.

Reprodução: Set–Mar; ninho desconhecido.

Estatuto no guia: 'Vulnerável'. Muito localizado mas bastante comum.$seed$, $seed$Vulnerável$seed$, false, $seed$Comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 78.$seed$),
    ('6d7e93ee-5d63-5fc5-9452-23885a23cd88'::uuid, $seed$Chasco-das-furnas$seed$, $seed$Cossypha ansorgei$seed$, $seed$Encostas rochosas e falésias, geralmente com algumas árvores$seed$, $seed$Terras altas de Angola, de Conda ao Lubango e recentemente encontrado no norte da Namíbia$seed$, $seed$Nome inglês: Angola Cave Chat.

Identificação: um pisco com as partes inferiores brancas e as partes superiores pretas, à excepção da sobrancelha, barra alar e as penas exteriores da cauda que são brancas. Sexos idênticos.

Espécies semelhantes: dificilmente confundido com outras espécies na sua área de distribuição.

Hábitos: ocorre em casais. Muitas vezes poisa conspicuamente no cimo de rochas.

Voz: na maioria das vezes uma série simples de três assobios; o canto é uma série melodiosa de assobios.

Dieta: vários insectos.

Reprodução: Set–Nov.

Estatuto no guia: localmente bastante comum.

Notas: previamente no género Xenocopsychus de que era o único representante.$seed$, NULL, false, $seed$Comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 79.$seed$),
    ('15223d4f-152c-58cf-9e1a-dc82f1aab352'::uuid, $seed$Tordo-das-palmeiras-de-cauda-vermelha$seed$, $seed$Cichladusa ruficauda$seed$, $seed$Matos, orlas de floresta e jardins$seed$, $seed$Do norte da Namíbia até ao centro-oeste do Gabão. Em Angola ocorre ao longo da planície costeira e base da escarpa; >70% da distribuição está em Angola$seed$, $seed$Nome inglês: Rufous-tailed Palm Thrush.

Identificação: um tordo com partes superiores ruivas e partes inferiores acinzentadas, garganta pálida e olho vermelho. A fêmea é ligeiramente menor.

Espécies semelhantes: facilmente identificável se bem observado.

Hábitos: vive em pares.

Voz: um canto rico e variado de assobios e gorjeios.

Dieta: principalmente insectos e outros invertebrados.

Reprodução: principalmente Set–Abr mas pode reproduzir-se em qualquer altura do ano. O ninho é uma taça de lama e vegetação colocado numa árvore ou edifício.

Estatuto no guia: amplamente distribuído e comum.$seed$, NULL, false, $seed$Comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 80.$seed$),
    ('03e5e158-bba8-5c75-abfa-aeb28e76ce36'::uuid, $seed$Rouxinol-do-mato-de-sobrancelha$seed$, $seed$Erythropygia leucosticta$seed$, $seed$Matos e floresta$seed$, $seed$Existem três populações muito separadas, uma no nordeste da RD do Congo, uma do Gana à Serra Leoa, e outra no oeste de Angola. Em Angola ocorre ao longo e junto à escarpa central e norte$seed$, $seed$Nome inglês: Forest Scrub Robin.

Identificação: um rouxinol-do-mato típico, castanho-escuro em cima e branco-acinzentado em baixo, com uma sobrancelha, garganta, bigodes, cantos da cauda e manchas nas penas de voo brancos. Sexos idênticos.

Espécies semelhantes: muito mais escuro do que outros rouxinóis-do-mato de Angola. O Rouxinol-do-mato-castanho, com o qual não co-ocorre, é quase idêntico.

Hábitos: solitário ou em pares. Difícil de ver porque prefere vegetação densa.

Voz: o canto melodioso lembra uma flauta.

Dieta: insectos mas também outros invertebrados.

Reprodução: desconhecida em Angola. Ninho em forma de taça rasa construído de vegetação fina e colocado num buraco de árvore.

Estatuto no guia: bastante comum.

Notas: mais facilmente visto em Angola do que em qualquer outro país.$seed$, NULL, false, $seed$Comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 81.$seed$),
    ('caef9922-b752-52fb-a256-e93b2e261f62'::uuid, $seed$Chasco-formigueiro do Congo$seed$, $seed$Myrmecocichla tholloni$seed$, $seed$Prados abertos com arbustos dispersos$seed$, $seed$Tem uma distribuição fragmentada: norte da RC Africana e do sul de Gabão a Angola. Em Angola ocorre sobretudo a leste, no planalto$seed$, $seed$Nome inglês: Congo Moor Chat.

Identificação: um chasco gordo, castanho-escuro, com a zona inferior da barriga e coberturas infra-caudais, garganta, parte superior do peito e faces brancas. Mancha branca nas primárias visível em voo. Sexos idênticos.

Espécies semelhantes: o Chasco-formigueiro-preto não tem as zonas pálidas na cabeça, peito, barriga e coberturas infra-caudais.

Hábitos: solitário ou em pares. Caça a partir de poleiros conspícuos em arbustos.

Voz: alarme é um pip estridente; canto desconhecido.

Dieta: insectos mas também pequenos répteis.

Reprodução: Ago–Set. Uma taça bem feita forrada de ervas e colocada numa cova ou buraco em solos arenosos.

Estatuto no guia: localmente comum.$seed$, NULL, false, $seed$Comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 82.$seed$),
    ('ea8eac84-6f46-5ef4-812d-2920b55a0d49'::uuid, $seed$Papa-moscas de Angola$seed$, $seed$Melaenornis brunneus$seed$, $seed$Orlas de florestas e áreas arborizadas nas terras altas, frequentemente perto das rochas$seed$, $seed$Endémico das montanhas de Angola$seed$, $seed$Nome inglês: Angola Slaty Flycatcher.

Identificação: um papa-moscas grande, acastanhado, com a barriga e infra-caudais brancas, e um bico azul-acinzentado com a ponta preta. Sexos idênticos.

Espécies semelhantes: inconfundível quando bem observado. O bico com duas cores é muito distintivo.

Hábitos: em pares e famílias. Caça de um poleiro. Pode ser bastante discreto.

Voz: um zzzit-zit suave, curto e agudo.

Dieta: insectos.

Reprodução: Ago–Nov mas nenhum ninho encontrado.

Estatuto no guia: localmente bastante comum.

Notas: a subespécie bailunduensis não deve ser válida.$seed$, NULL, true, $seed$Comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 83.$seed$),
    ('edbbc4a2-a08f-5129-85b9-47e7f0898f8c'::uuid, $seed$Beija-flor de Bannerman$seed$, $seed$Cyanomitra bannermani$seed$, $seed$Floresta de galeria$seed$, $seed$Angola, noroeste da Zâmbia e sudoeste da RD do Congo. Ocorre no centro de Angola de onde se estende até à Zâmbia$seed$, $seed$Nome inglês: Bannerman's Sunbird.

Identificação: um beija-flor de cabeça azul com asas e costas verde-azeitona e as partes inferiores cinzentas. A fêmea tem uma cabeça cinzenta com algumas penas azuis restritas à coroa. O Beija-flor-de-cabeça-verde, com o qual pode co-ocorrer, é muito parecido visto que a subespécie Angolana também tem a cabeça azul. O Beija-flor de Bannerman diferencia-se por ter um bico mais curto e recto e a fêmea por ter penas iridescentes restritas ao topo da coroa.

Hábitos: alimenta-se activamente na vegetação densa e visita árvores em flor.

Voz: o chamamento é um djoouii nasal; o canto é um gorjeio confuso, ondulado e rápido, de notas agudas, semelhante ao do Beija-flor-de-cabeça-verde.

Dieta: néctar, aranhas e insectos.

Reprodução: Set.

Estatuto no guia: localmente bastante comum.$seed$, NULL, false, $seed$Comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 84.$seed$),
    ('5e0988b0-6a5b-5f6a-a28f-38125ef3f51c'::uuid, $seed$Beija-flor de Bocage$seed$, $seed$Nectarinia bocagii$seed$, $seed$Áreas abertas de gramíneas junto a rios no miombo, geralmente acima dos 1100 m$seed$, $seed$Angola e RD do Congo. Em Angola ocorre sobretudo nas terras altas das províncias do Huambo e do Kwanza Sul, mas também observado no extremo oriente da província do Moxico$seed$, $seed$Nome inglês: Bocage's Sunbird.

Identificação: beija-flor grande, de cauda longa, preto com um brilho púrpura sobre a cabeça, peito e manto. A fêmea é verde-azeitona em cima e amarelo-azeitona em baixo e tem riscas mal marcadas nos lados do peito.

Espécies semelhantes: o Beija-flor-bronzeado é muito semelhante mas tem um brilho verde-bronzeado que nem sempre se consegue distinguir no campo.

Hábitos: parece preferir alimentar-se em flores vermelhas.

Voz: Chamamento: uiepe-uiepe alto. Canto desconhecido.

Dieta: néctar, aranhas e insectos.

Reprodução: Jan–Fev. Poucos registos de nidificação em Angola.

Estatuto no guia: pouco comum e localizado.$seed$, NULL, false, $seed$Pouco comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 85.$seed$),
    ('f6cecca8-69e4-5efa-9972-ace8bd6bbfc6'::uuid, $seed$Beija-flor-da-montanha$seed$, $seed$Cinnyris ludovicensis$seed$, $seed$Orla de florestas e matos de montanha$seed$, $seed$Angola e norte do Malawi. Em Angola restrito às terras altas (oeste)$seed$, $seed$Nome inglês: Ludwig's Double-collared Sunbird.

Identificação: um beija-flor médio com cabeça, dorso e manto esverdeados, uropígio azul, peito com faixa larga laranja-avermelhada e com uma risca turquesa a separar do capuz verde; barriga cinzenta. A fêmea é acinzentada, sem qualquer amarelo.

Espécies semelhantes: em Angola é mais provável que seja confundido com o mais pequeno Beija-flor-de-barriga-verde ou o Beija-flor-do-miombo, com os quais co-ocorre. A barriga do macho de Beija-flor-de-barriga-verde é mais esverdeada e a da fêmea mais amarelada. O Beija-flor-do-miombo tem uma faixa vermelha muito mais estreita.

Hábitos: solitário ou em pequenos grupos junto a fontes de alimento, como árvores em flor.

Voz: o canto é uma série rápida e confusa de notas agudas. O chamamento é duro e nasal.

Dieta: néctar e insectos.

Reprodução: Out– Jan.

Estatuto no guia: comum e amplamente distribuído.

Notas: dados moleculares mostraram que a população do Malawi (whytei) não é próxima.$seed$, NULL, true, $seed$Comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 86.$seed$),
    ('75295889-34d7-59ea-91ae-854e8de25455'::uuid, $seed$Beija-flor de Oustalet$seed$, $seed$Cinnyris oustaleti$seed$, $seed$Matos e bosques abertos nas terras altas$seed$, $seed$Oeste de Angola, nordeste da Zâmbia e extremo sudoeste da Tanzânia. Ocorre nas terras altas e planalto do oeste de Angola$seed$, $seed$Nome inglês: Oustalet's Sunbird.

Identificação: um pequeno beija-flor de barriga branca, cabeça, manto e peito verde-azulados, banda peitoral roxa e vermelha e asas cinzento-acastanhadas. Fêmea castanho-acinzentada.

Espécies semelhantes: muito semelhante ao Beija-flor-de-barriga-branca que não tem a faixa do peito avermelhada, tem tufos peitorais amarelos e não laranja e o bico é ligeiramente maior. Identificam-se melhor pelo canto.

Hábitos: solitário ou em pares.

Voz: o canto é uma confusão de notas rápidas e o chamamento é um tchique tchique áspero.

Dieta: aparentemente sobretudo insectos.

Reprodução: Out–Fev mas mal conhecida.

Estatuto no guia: bastante comum e amplamente distribuído mas raro fora de Angola.

Notas: a sub-espécie nominal é endémica de Angola.$seed$, NULL, false, $seed$Comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 87.$seed$),
    ('42c0df07-6d02-5fef-a2e5-18ecdcfff554'::uuid, $seed$Tecelão-pardal-de-dorso-ruivo$seed$, $seed$Plocepasser rufoscapulatus$seed$, $seed$Matas de miombo$seed$, $seed$Sudoeste de Angola, Zâmbia, sul da RD do Congo, extremo sudoeste da Tanzânia. Ocorre no planalto do sudoeste de Angola$seed$, $seed$Nome inglês: Chestnut-backed Sparrow-Weaver.

Identificação: um pardal grande com partes inferiores e cabeça cinzento-claro, partes superiores predominantemente avermelhadas, barra alar branca, bigode preto, listra no olho e coroa. Bico rosado e olhos vermelhos. Sexos idênticos.

Espécies semelhantes: o Tecelão-pardal-de-sobrancelha tem uma plumagem mais marcada com castanho-escuro, preto e branco.

Hábitos: ocorre em casais ou pequenos grupos.

Voz: o chamamento é um psit fino e agudo. O canto inclui trinados metálicos.

Dieta: sementes.

Reprodução: Set–Nov. O ninho é uma bola de erva trapalhona colocado nas extremidades de uma árvore. Nidifica solitáriamente ou em pequenas colónias.

Estatuto no guia: localizado e pouco comum com poucas observações recentes em Angola.$seed$, NULL, false, $seed$Pouco comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 88.$seed$),
    ('ec7254ec-cc2c-5dc2-a273-95813c2d1d73'::uuid, $seed$Tecelão do Loango$seed$, $seed$Ploceus subpersonatus$seed$, $seed$Savanas costeiras de palmeiras, mangais e matos$seed$, $seed$Litoral do Gabão, Congo, RD do Congo e norte de Angola, onde está restrito a Cabinda$seed$, $seed$Nome inglês: Loango Weaver.

Identificação: um tecelão pequeno, amarelo torrado com tons laranja no peito, asas e dorso lisos verde-azeitona, máscara preta grande cobrindo a testa, face e garganta, olhos escuros e bico relativamente fino. A fêmea não tem máscara.

Espécies semelhantes: das espécies com que pode co-ocorrer, é mais parecido com o Tecelão-de-bico-fino – do qual se distingue por ter um bico ligeiramente mais grosso e pelos tons laranja no peito – e com o Tecelão-pequeno-de-mascarilha que tem olhos pálidos e margens pálidas na maioria das penas de voo.

Hábitos: ocorre em pequenas colónias.

Voz: o canto é uma mistura notas duras e gorjeios.

Dieta: desconhecida.

Reprodução: um ninho tecido de ervas pendurado de um ramo, geralmente numa palmeira; sem registos em Angola.

Estatuto no guia: Vulnerável. Pouco comum e localizado.

Notas: parece não ter plumagem distinta fora da época de reprodução.$seed$, $seed$Vulnerável$seed$, false, $seed$Pouco comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 89.$seed$),
    ('bfae5164-12db-5b26-8ee0-f2d3fc05ce8c'::uuid, $seed$Tecelão-de-mento-preto$seed$, $seed$Ploceus nigrimentus$seed$, $seed$Savana aberta húmida$seed$, $seed$Oeste e nordeste de Angola, sudeste de Gabão, centro do Congo e extremo ocidental da RD do Congo. Em Angola, registado nas montanhas ocidentais e no extremo nordeste$seed$, $seed$Nome inglês: Black-chinned Weaver.

Identificação: um tecelão de cores vivas, com as partes inferiores amarelas e as partes superiores pretas com margens amarelas nas penas de voo. O macho tem uma máscara preta e coroa e nuca amarelas, a fêmea tem a cabeça inteiramente preta. O olho é pálido. Não tem plumagem de não-reprodutor.

Espécies semelhantes: um tecelão bastante distinto se observado com cuidado.

Hábitos: ocorre principalmente em pares.

Voz: o canto é um trinado curto e forte.

Dieta: sementes de gramíneas e insectos.

Reprodução: registada em Set. O ninho é uma grande bola de ervas colocada numa árvore grande. Nidifica em pequenas colónias.

Estatuto no guia: geralmente raro e localizado.$seed$, NULL, false, $seed$Rara$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 90.$seed$),
    ('3a7d294b-b250-5f7c-ae54-60e6122767cb'::uuid, $seed$Tecelão de Bocage$seed$, $seed$Ploceus temporalis$seed$, $seed$Reproduz-se junto a rios em prados na região do miombo$seed$, $seed$Angola, noroeste da Zâmbia e sul da RD do Congo. Em Angola, localizado no centro-oeste e centro do país$seed$, $seed$Nome inglês: Bocage's Weaver.

Identificação: o macho em plumagem de reprodução é amarelo com as costas, asas e rosto verdes-azeitona. O olho é pálido e o bico preto é relativamente estreito. Fêmea e machos fora da época de reprodução têm a mandíbula inferior pálida, partes superiores cinzento-azeitona, primárias com margens amarelas, e pinceladas amarelas no peito.

Espécies semelhantes: a mascarilha azeitona e o olho pálido distinguem-no de outras espécies de tecelão em plumagem de reprodução. Fora da época de reprodução a sua identificação requer mais cuidados.

Hábitos: nómadas fora da época de reprodução.

Voz: o canto é um palrar confuso de várias notas; também faz um tchá alto.

Dieta: insectos e aranhas.

Reprodução: Mai–Out. O ninho é uma bola tecida de ervas, geralmente pendurado sobre água, em colónias de 4–20 ninhos.

Estatuto no guia: geralmente raro.$seed$, NULL, false, $seed$Rara$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 91.$seed$),
    ('caba5482-b284-51ef-a686-5fac02191018'::uuid, $seed$Tecelão-d'asas-riscadas$seed$, $seed$Ploceus angolensis$seed$, $seed$Miombo bem desenvolvido com uma abundância de líquenes$seed$, $seed$Ocorre numa faixa estreita do centro-oeste de Angola até ao leste da Zâmbia$seed$, $seed$Nome inglês: Bar-winged Weaver.

Identificação: um tecelão com partes inferiores amarelo-pálidas e partes superiores castanho-escuras com costas brancas, uropígio amarelo e duas barras brancas nas asas. O bico é fino e preto. Sexos idênticos. Não têm plumagem não-reprodutora.

Espécies semelhantes: improvável confundir-se com outras espécies quando bem visto.

Hábitos: ocorre em pares. Alimenta-se nos troncos como uma trepadeira (Certhia).

Voz: um zumbido curto e agudo.

Dieta: insectos.

Reprodução: Set–Fev. Ninho de tecelão, trapalhão, colocado no alto de uma árvore com musgo. Tem um longo túnel feito de líquenes virado para baixo.

Estatuto no guia: localizado e muito raro.$seed$, NULL, false, $seed$Muito rara$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 92.$seed$),
    ('cd7b16fe-2f84-59c0-ad75-924aaca8d264'::uuid, $seed$Cardeal-tecelão de Angola$seed$, $seed$Euplectes aureus$seed$, $seed$Áreas húmidas de gramíneas ao longo da planície costeira, e especialmente ao longo dos rios quando não se estão a reproduzir$seed$, $seed$Endémico de Angola, onde ocorre ao longo da planície costeira de Benguela para norte. Introduzido em São Tomé$seed$, $seed$Nome inglês: Golden-backed Bishop.

Identificação: o macho reprodutor é preto com costas e manto dourados e sub-caudais esbranquiçadas. Fêmeas e machos não-reprodutores distinguem-se pela sobrancelha e queixo amarelados, flancos creme e falta de estrias nas partes inferiores.

Espécies semelhantes: o Cardeal-tecelão-amarelo tem uma coroa amarela (não preta) mas à parte isso é semelhante. Difícil de identificar quando se trata de uma fêmea ou de um macho não-reprodutor.

Hábitos: em bandos quando não se estão a reproduzir, muitas vezes com outros Euplectes.

Voz: a chamada é um tzip agudo.

Dieta: sementes; também insectos em cativeiro.

Reprodução: Jan–Mai, mas pouco conhecida. Ninhos em pequenas colónias com até dez aves. Um ninho oval com uma entrada lateral tecida de ervas e colocado em erva densa.

Estatuto no guia: bastante comum mas nómada e só detectado quando está em plumagem reprodutora.$seed$, NULL, true, $seed$Comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 93.$seed$),
    ('6bb0984e-8974-50bb-b9b0-a93b5f7baa2c'::uuid, $seed$Asa-verde-de-colar-branco$seed$, $seed$Nesocharis ansorgei$seed$, $seed$Registado em Angola apenas em matos nas orlas das florestas, mas com preferência para pântanos no leste da sua distribuição$seed$, $seed$Até recentemente pensava-se que estava confinado a uma pequena área do leste da RD do Congo até ao noroeste da Tanzânia, mas recentemente registado no noroeste de Angola e oeste do Congo. Em Angola só se encontra na escarpa norte$seed$, $seed$Nome inglês: White-collared Oliveback.

Identificação: pequena ave granívora com costas, uropígio, asas e peito verdes, barriga cinzenta desde as infra-caudais até ao pescoço, cabeça preta e colar branco. A fêmea tem o peito cinza em vez de verde.

Espécies semelhantes: nenhuma espécie semelhante em Angola mas semelhante ao Asa-verde de Shelley.

Hábitos: ocorre em casais ou pequenos grupos familiares.

Voz: a chamada mais comum é um muito suave chamamento de contacto.

Dieta: sementes.

Reprodução: crias fora do ninho observadas em Maio; sem mais informação para Angola. No leste de África reproduzem-se em Nov–Jul, muitas vezes num ninho velho de tecelão.

Estatuto no guia: localizado e raro.

Notas: só descoberto em Angola em 2011.$seed$, NULL, false, $seed$Rara$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 94.$seed$),
    ('2a0924dc-ed14-53c3-bbc1-3d191ff75a2f'::uuid, $seed$Pintadinho-cinza$seed$, $seed$Euschistospiza cinereovinacea$seed$, $seed$Matos e matorrais ao longo de riachos e na orla da floresta$seed$, $seed$Terras altas do oeste angolano e do Albertine Rift no Uganda, Ruanda, RD do Congo e Burundi$seed$, $seed$Nome inglês: Dusky Twinspot.

Identificação: pequeno granívoro cinzento-escuro com barriga, flancos, ventre e uropígio vermelho-escuro, e pintas brancas nos lados. Fêmea geralmente mais pálida.

Espécies semelhantes: mais provável ser confundido com peitos-de-fogo mas a garganta cinzenta é diagnóstica.

Hábitos: geralmente ocorre em casais, mas pode formar pequenos bandos fora da época de reprodução.

Voz: um tsiip-tsiip curto, seco e agudo.

Dieta: sementes; insectos em cativeiro.

Reprodução: pouca informação mas nidificação registada em Jul.

Estatuto no guia: localmente comum. Muito mais raro no leste da sua distribuição.

Notas: a subespécie nominal é endémica de Angola. O seu ninho é parasitado pela Viúva-negra.$seed$, NULL, false, $seed$Comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 95.$seed$),
    ('6bde8d60-7e32-5c42-9117-91744978babe'::uuid, $seed$Peito-de-fogo de Lândana$seed$, $seed$Lagonosticta rubricata landanae$seed$, $seed$Erva alta e matos em savana e na orla da floresta$seed$, $seed$Parte inferior do Rio Congo e oeste de Angola, onde está associado com a escarpa norte e central$seed$, $seed$Nome inglês: Landana Firefinch.

Identificação: pequena ave granívora de cor vermelha intensa, com costas, asas e cauda castanhas, cabeça cinzenta e mandíbula inferior rosa pálido. A fêmea é mais clara na parte de baixo.

Espécies semelhantes: muito semelhante a outros peitos-de-fogo, especialmente às subespécies ansorgei do Peito-de-fogo de Jameson e congica do Peito-de-fogo-de-bico-azul, do qual difere por não ter preto no bico.

Hábitos: casais e grupos familiares comem no chão e podem juntar-se a bandos de várias espécies.

Voz: canto de assobios e trinados agudos; chamamento de contacto é um trinado 'eléctrico'.

Dieta: sobretudo pequenas sementes mas também insectos.

Reprodução: muito pouca informação mas registos em Abril.

Estatuto no guia: amplamente distribuído e bastante comum.

Notas: prov. uma subespécie do Peito-de-fogo-de-bico-azul, como demonstrado por dados genéticos.$seed$, NULL, false, $seed$Comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 96.$seed$),
    ('0a0d01f5-daae-5061-8bbe-66115f061d9a'::uuid, $seed$Peito-de-fogo de Ansorge$seed$, $seed$Lagonosticta [rhodopareia] ansorgei$seed$, $seed$Erva alta e matos, especialmente na orla das florestas$seed$, $seed$Oeste de Angola até ao extremo noroeste da Namíbia$seed$, $seed$Nome inglês: Ansorge's Firefinch.

Identificação: pequena ave granívora avermelhada, com costas, asas e cauda castanhas, parte superior da cabeça acastanhada e bico escuro. A fêmea é muito mais pálida.

Espécies semelhantes: muito semelhante a outros peitos-de-fogo, especialmente o Peito-de-fogo de Lândana, do qual difere por ter um bico totalmente escuro.

Hábitos: casais e grupos familiares comem no chão e podem juntar-se a bandos com várias espécies granívoras.

Voz: mal conhecida mas o canto é uma série bastante típica de assobios e trinos agudos. O chamamento é um zumbido liso.

Dieta: principalmente pequenas sementes; também alguns insectos.

Reprodução: mal conhecida mas observada em Abril.

Estatuto no guia: localmente comum.

Notas: dados genéticos mostram que é irmã de todas as subespécies de Peito-de-fogo de Jameson, e dada as suas diferenças poderia ser separada deste.$seed$, NULL, false, $seed$Comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 97.$seed$),
    ('b79e9d8f-3f02-51aa-a1ab-f4542e4dd574'::uuid, $seed$Bico-de-lacre de Angola$seed$, $seed$Coccopygia [melanotis] bocagei$seed$, $seed$Matos e orlas das florestas das terras altas$seed$, $seed$Endémico das terras altas de Angola$seed$, $seed$Nome inglês: Angola Swee Waxbill.

Identificação: um pequeno bico-de-lacre com garganta branca, peito amarelo até às infracaudais, costas verdes, cabeça cinza, uropígio vermelho e cauda preta. O macho tem as faces pretas.

Espécies semelhantes: em Angola é inconfundível mas é muito semelhante ao Bico-de-lacre-tropical do qual difere por ser mais riscado em cima e em baixo, não ter os flancos acinzentados e sendo mais amarelo em baixo.

Hábitos: em pares na época de nidificação e em bandos fora desta.

Voz: um suii fraco e agudo.

Dieta: principalmente sementes mas também alguns insectos.

Reprodução: sem dados.

Estatuto no guia: bastante comum e amplamente distribuído.

Notas: geralmente considerado como uma subespécie do Bico-de-lacre-tropical.$seed$, NULL, true, $seed$Comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 98.$seed$),
    ('1c70441d-1729-53ba-b57c-5253333bf7ca'::uuid, $seed$Cinzentinho de Angola$seed$, $seed$Estrilda thomensis$seed$, $seed$Mopane e outras matas, preferindo áreas perto de riachos e rios$seed$, $seed$Sudoeste de Angola, principalmente ao longo da base da escarpa de Benguela para o o extremo noroeste da Namíbia. >90% da distribuição está em Angola$seed$, $seed$Nome inglês: Cinderella Waxbill.

Identificação: um bico-de-lacre cinzento pálido com mascarilha preta estreita, bico vermelho-e-preto, cauda preta e uropígio e flancos avermelhados. Sexos idênticos.

Espécies semelhantes: a sua distribuição encontra a do Cinzentinho-comum no centro-oeste de Angola. Difere deste por ser mais pálido, por ter flancos vermelhos em vez de cinzentos e pela base vermelha do bico.

Hábitos: ocorre em pares ou pequenos grupos, podendo formar grandes bandos junto a água.

Voz: o canto é um assobio suave e prolongado, e a chamada de contacto é um curto e áspero brrrt.

Dieta: principalmente sementes de gramíneas e flores; também insectos.

Reprodução: Nov–Dez na Namíbia. Em cativeiro, o ninho é uma bola de erva colocada num arbusto ou árvore.

Estatuto no guia: localizado e raro.$seed$, NULL, false, $seed$Rara$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 99.$seed$),
    ('a34bc13c-bf60-5984-96b2-5debb68e3093'::uuid, $seed$Sentinela de Fülleborn$seed$, $seed$Macronyx fuelleborni$seed$, $seed$Prados húmidos, muitas vezes em áreas encharcadas, na região do miombo$seed$, $seed$Sudoeste da Tanzânia até ao oeste de Angola. Em Angola, está amplamente distribuído em todo o planalto$seed$, $seed$Nome inglês: Fülleborn's Longclaw.

Identificação: um típico sentinela com costas estriadas de preto e castanho. A maioria das partes inferiores e as sobrancelhas são amarelas e tem um colar preto bem marcado. A fêmea tem um colar mais estreito e castanho.

Espécies semelhantes: muito semelhante ao Sentinela-amarelo, mas carece das estrias pretas nos flancos.

Hábitos: ocorre em pares. Alimenta-se no chão.

Voz: canto monótono assobiado.

Dieta: insectos.

Reprodução: Set–Fev. O ninho é uma taça de erva colocada no chão.

Estatuto no guia: bastante comum e generalizado.$seed$, NULL, false, $seed$Comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 100.$seed$),
    ('6816b52d-0760-5601-8da5-d53754cbf496'::uuid, $seed$Sentinela de Grimwood$seed$, $seed$Macronyx grimwoodi$seed$, $seed$Prados húmidos, especialmente perto de riachos, na região do miombo$seed$, $seed$Encontrada apenas no sudoeste da DR do Congo, noroeste de Zâmbia e leste de Angola. >75% da distribuição está em Angola$seed$, $seed$Nome inglês: Grimwood's Longclaw.

Identificação: um típico sentinela com costas estriadas de preto e castanho. A maioria das partes inferiores são castanho-creme, mas a garganta é de um laranja-rosado vivo e o peito é finamente estriado de preto. A fêmea tem uma garganta mais pálida.

Espécies semelhantes: não tem qualquer amarelo na plumagem, como a maioria dos sentinelas. O Sentinela-vermelho sobrepõe-se em parte da distribuição e em habitats semelhantes -tem uma garganta da mesma cor mas que se extende para o peito e barriga e o macho tem uma banda preta no peito.

Hábitos: ocorre em pares. Prefere as zonas mais húmidas dos prados.

Voz: um assobio trémulo, ao contrário do assobio único, claro, dado pela maioria dos sentinelas.

Dieta: pequenos insectos.

Reprodução: provavelmente durante a estação das chuvas. O ninho é colocado no chão.

Estatuto no guia: 'Dados Insuficientes'. Geralmente raro.$seed$, $seed$Dados Insuficientes$seed$, false, $seed$Rara$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 101.$seed$),
    ('b9eaff0d-f701-5288-8599-4e4d0bf5c794'::uuid, $seed$Canário de Benguela$seed$, $seed$Crithagra [gularis] benguellensis$seed$, $seed$Miombo pristino$seed$, $seed$Angola central a extremo oeste da Zâmbia. Em Angola esta amplamente distribuído no planalto em matas de miombo em boas condições$seed$, $seed$Nome inglês: Benguela Seedeater.

Identificação: canário castanho-acinzentado com faces pretas e sobrancelha branca; bico rosa.

Espécies semelhantes: geralmente tratada como uma subespécie do Canário-de-cabeça-estriada mas as faces são muito mais escuras, as estrias da coroa são mais pálidas e o bico é rosa. Difere do Canário-de-mascarilha por ser maior, não ter estrias no peito nem uma linha branca na parte de baixo do preto das faces.

Hábitos: ocorrem em pares. Faz uma parada sobre as copas ainda mal conhecida.

Voz: chamamentos nasais muito semelhantes aos de Canário-de-mascarilha. Canto complexo típico de canários.

Dieta: sementes mas também frutos, flores e alguns insectos.

Reprodução: provavelmente Set-Abr mas não existem registos. Ninho deverá ser idêntico ao do Canário-de-cabeça-estriada: pequena taça colocada nos ramos de uma árvore.

Estatuto no guia: bastante comum mas parece ter desaparecido de miombo degradado.$seed$, NULL, false, $seed$Comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 102.$seed$),
    ('40de56a1-5d94-5d77-ab88-a2ffe20d1664'::uuid, $seed$Canário-de-faces-pretas$seed$, $seed$Crithagra capistrata$seed$, $seed$Orla de floresta e floresta secundária$seed$, $seed$Gabão até ao oeste de Angola e norte da Zâmbia. Em Angola ocorre principalmente na escarpa e montanhas$seed$, $seed$Nome inglês: Black-faced Canary.

Identificação: um canário amarelo típico com uma máscara preta bem marcada. A fêmea não tem a máscara e é estriada por baixo.

Espécies semelhantes: pouco provável que o macho seja confundido com outras espécies em Angola.

Hábitos: ocorre em casais ou pequenos grupos fora da época de reprodução.

Voz: o chamamento é um suii-suii muito agudo; o canto é uma mistura doce de assobios, chocalhos e gorjeios.

Dieta: sementes.

Reprodução: provavelmente Set–Fev mas nenhum ninho encontrado.

Estatuto no guia: comum e amplamente distribuído.

Notas: a duvidosa subespécie hildegardae é endémica das terras altas; a capistrata ocorre no resto de Angola e noutros locais.$seed$, NULL, false, $seed$Comum$seed$, $seed$Mills, M. 2018. The Special Birds of Angola / As Aves Especiais de Angola. Go-Away-Birding, Cape Town, p. 103.$seed$)
)
INSERT INTO public.birds (
  id, name, scientific_name, habitat, distribution, description,
  conservation_status, endemic, rarity_id, scientific_source
)
SELECT
  s.id, s.name, s.scientific_name, s.habitat, s.distribution, s.description,
  s.conservation_status, s.endemic,
  (SELECT r.id FROM public.rarities r WHERE r.name = s.rarity),
  s.scientific_source
FROM source s
WHERE NOT EXISTS (
  SELECT 1 FROM public.birds b
  WHERE lower(b.scientific_name) = lower(s.scientific_name)
);
