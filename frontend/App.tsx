import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Image,
  ImageSourcePropType,
  Keyboard,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native';

type IconName = keyof typeof Ionicons.glyphMap;
type TabId = 'catalog' | 'habitats' | 'saved' | 'learn';
type FilterId = 'all' | 'forest' | 'water' | 'endemic';
type TermId = 'endemism' | 'forest' | 'fruit' | 'water' | 'fish' | 'arboricolous';

type Bird = {
  id: string;
  common: string;
  scientific: string;
  image: ImageSourcePropType;
  imageCredit: string;
  status: string;
  habitat: string;
  habitatTerm: TermId;
  diet: string;
  dietTerm: TermId;
  lead: string;
  endemic: boolean;
  habitatType: 'forest' | 'water';
  habitatNotes: string;
  dietNotes: string;
};

const COLORS = {
  forest: '#123428',
  forestSoft: '#1B4A38',
  ink: '#282A22',
  muted: '#74766A',
  cream: '#FBF6EC',
  paper: '#FFFAF1',
  line: '#EADFCB',
  gold: '#C9963A',
  goldPale: '#F4CB82',
  sage: '#DFE9D2',
  rust: '#BF6738',
};

const BIRDS: Bird[] = [
  {
    id: 'turaco',
    common: 'Turaco-de-crista-vermelha',
    scientific: 'Tauraco erythrolophus',
    image: require('./assets/turaco.jpg'),
    imageCredit: 'Irene / iNaturalist · CC0 1.0',
    status: 'Endémica de Angola',
    habitat: 'Floresta de galeria',
    habitatTerm: 'forest',
    diet: 'Frutos · provável',
    dietTerm: 'fruit',
    lead: 'Uma crista rubra entre as folhas do oeste angolano.',
    endemic: true,
    habitatType: 'forest',
    habitatNotes:
      'Está associado a florestas e florestas de galeria no oeste de Angola. As referências de campo citam a escarpa norte e central; a presença varia de local para local.',
    dietNotes:
      'Os frutos são referidos como alimento provável. As fontes consultadas assinalam que a dieta ainda precisa de melhor documentação, por isso evitamos apresentar uma lista fechada.',
  },
  {
    id: 'fish-eagle',
    common: 'Águia-pesqueira-africana',
    scientific: 'Haliaeetus vocifer',
    image: require('./assets/aguia-pescareira.jpg'),
    imageCredit: 'Derek Keats · CC BY-SA 4.0',
    status: 'Rios e zonas húmidas',
    habitat: 'Rios, lagos e margens abertas',
    habitatTerm: 'water',
    diet: 'Peixe · sobretudo',
    dietTerm: 'fish',
    lead: 'Uma presença marcante sobre rios, lagos e águas abertas.',
    endemic: false,
    habitatType: 'water',
    habitatNotes:
      'Frequenta rios, lagos, albufeiras e zonas costeiras com alimento disponível. A fotografia é uma referência da espécie e não representa um registo feito em Angola.',
    dietNotes:
      'Alimenta-se sobretudo de peixe, capturado em águas abertas. Esta síntese descreve a espécie em geral e não uma observação local específica.',
  },
];

const TERM_INFO: Record<TermId, { label: string; title: string; body: string; relation: string }> = {
  endemism: {
    label: 'CONCEITO',
    title: 'Uma casa natural em Angola',
    body: 'Uma espécie endémica ocorre naturalmente numa área geográfica restrita. O termo não significa que esteja presente em todos os lugares dessa área.',
    relation: 'O Turaco-de-crista-vermelha é endémico de Angola; a sua distribuição dentro do país deve ser consultada em fontes de campo.',
  },
  forest: {
    label: 'HABITAT',
    title: 'Floresta de galeria',
    body: 'Faixas de vegetação acompanham linhas de água e vales. Podem oferecer abrigo e alimento a aves arborícolas, embora a presença varie de local para local.',
    relation: 'O turaco está associado a florestas, incluindo florestas de galeria.',
  },
  fruit: {
    label: 'ALIMENTAÇÃO',
    title: 'Frutos, com prudência',
    body: 'Frutos são citados como alimento provável para o turaco. As referências consultadas também apontam lacunas no conhecimento da sua dieta.',
    relation: 'A ficha assinala a incerteza para não transformar evidência incompleta numa lista definitiva.',
  },
  water: {
    label: 'HABITAT',
    title: 'Margens com vida',
    body: 'Rios, lagos, albufeiras e zonas costeiras oferecem áreas de alimentação e poleiros para aves que dependem de água aberta.',
    relation: 'A águia-pesqueira-africana está registada em Angola; esta fotografia é apenas uma referência da espécie.',
  },
  fish: {
    label: 'ALIMENTAÇÃO',
    title: 'Uma pescadora paciente',
    body: 'A águia-pesqueira-africana alimenta-se sobretudo de peixe. Pode observar a água de um poleiro ou durante o voo antes de mergulhar.',
    relation: 'A informação resume a espécie em geral e não descreve uma observação local.',
  },
  arboricolous: {
    label: 'COMPORTAMENTO',
    title: 'Uma vida entre as árvores',
    body: 'Arborícola descreve uma ave que usa árvores com frequência para repousar, deslocar-se ou procurar alimento.',
    relation: 'Os guias descrevem o turaco sozinho ou em pares, por vezes reunido junto a fontes de alimento.',
  },
};

const FILTERS: { id: FilterId; label: string }[] = [
  { id: 'all', label: 'Todas' },
  { id: 'forest', label: 'Floresta' },
  { id: 'water', label: 'Zonas húmidas' },
  { id: 'endemic', label: 'Endémicas' },
];

function normalizeSearchText(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

const TABS: { id: TabId; label: string; icon: IconName }[] = [
  { id: 'catalog', label: 'Aves', icon: 'grid-outline' },
  { id: 'habitats', label: 'Habitats', icon: 'compass-outline' },
  { id: 'saved', label: 'Guardadas', icon: 'bookmark-outline' },
  { id: 'learn', label: 'Aprender', icon: 'book-outline' },
];

function Icon({ name, size = 19, color = COLORS.forest }: { name: IconName; size?: number; color?: string }) {
  return <Ionicons name={name} size={size} color={color} />;
}

function TermLink({
  term,
  children,
  onPress,
}: {
  term: TermId;
  children: React.ReactNode;
  onPress: (term: TermId) => void;
}) {
  return (
    <Text
      accessibilityRole="button"
      accessibilityHint="Abre uma explicação contextual"
      onPress={() => onPress(term)}
      style={styles.termLink}
    >
      {children}
    </Text>
  );
}

function AppContents() {
  const insets = useSafeAreaInsets();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const [activeTab, setActiveTab] = useState<TabId>('catalog');
  const [activeFilter, setActiveFilter] = useState<FilterId>('all');
  const [query, setQuery] = useState('');
  const [selectedBirdId, setSelectedBirdId] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [activeTerm, setActiveTerm] = useState<TermId | null>(null);
  const [sheetVisible, setSheetVisible] = useState(false);
  const sheetHeight = Math.min(440, screenHeight * 0.68);
  const sheetY = useRef(new Animated.Value(0)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const panelHeight = Math.max(300, Math.min(350, screenWidth * 0.82));

  const visibleBirds = useMemo(() => {
    const normalizedQuery = normalizeSearchText(query.trim());
    return BIRDS.filter((bird) => {
      const searchable = normalizeSearchText(`${bird.common} ${bird.scientific} ${bird.habitat} ${bird.status} ${bird.diet}`);
      const matchesQuery = normalizedQuery.length === 0 || searchable.includes(normalizedQuery);
      const matchesFilter =
        activeFilter === 'all' ||
        (activeFilter === 'endemic' && bird.endemic) ||
        (activeFilter === 'forest' && bird.habitatType === 'forest') ||
        (activeFilter === 'water' && bird.habitatType === 'water');
      return matchesQuery && matchesFilter;
    });
  }, [activeFilter, query]);

  const selectedBird = BIRDS.find((bird) => bird.id === selectedBirdId) ?? null;
  const savedBirds = BIRDS.filter((bird) => favorites.includes(bird.id));

  useEffect(() => {
    if (!sheetVisible) return;
    sheetY.setValue(sheetHeight);
    backdropOpacity.setValue(0);
    Animated.parallel([
      Animated.spring(sheetY, { toValue: 0, damping: 24, stiffness: 210, mass: 0.9, useNativeDriver: true }),
      Animated.timing(backdropOpacity, { toValue: 1, duration: 220, useNativeDriver: true }),
    ]).start();
  }, [sheetHeight, sheetVisible, sheetY, backdropOpacity]);

  const openTerm = (term: TermId) => {
    setActiveTerm(term);
    setSheetVisible(true);
  };

  const closeTerm = () => {
    Animated.parallel([
      Animated.timing(sheetY, { toValue: sheetHeight, duration: 200, useNativeDriver: true }),
      Animated.timing(backdropOpacity, { toValue: 0, duration: 180, useNativeDriver: true }),
    ]).start(({ finished }) => {
      if (finished) {
        setSheetVisible(false);
        setActiveTerm(null);
      }
    });
  };

  const toggleFavorite = (birdId: string) => {
    setFavorites((current) =>
      current.includes(birdId) ? current.filter((id) => id !== birdId) : [...current, birdId],
    );
  };

  const changeTab = (tab: TabId) => {
    Keyboard.dismiss();
    setActiveTab(tab);
    setSelectedBirdId(null);
  };

  const openCatalogWithFilter = (filter: FilterId) => {
    setActiveFilter(filter);
    setQuery('');
    setSelectedBirdId(null);
    setActiveTab('catalog');
  };

  const renderCatalog = () => {
    const featuredBird = visibleBirds[0];
    return (
      <>
        <View style={styles.discoveryBand}>
          <View style={styles.discoveryIcon}>
            <Icon name="binoculars-outline" size={21} color={COLORS.rust} />
          </View>
          <View style={styles.discoveryCopy}>
            <Text style={styles.discoveryTitle}>Descoberta de hoje</Text>
            <Text style={styles.discoveryCaption}>Explore espécies, habitats e aves de Angola.</Text>
          </View>
          <Icon name="chevron-forward" size={17} color={COLORS.rust} />
        </View>

        <View style={styles.pageIntro}>
          <Text style={styles.eyebrow}>GUIA DE CAMPO · ANGOLA</Text>
          <Text style={styles.pageTitle}>Catálogo de aves</Text>
          <Text style={styles.pageSubtitle}>{BIRDS.length} espécies · fichas educativas para observar a natureza.</Text>
        </View>

        <View style={styles.searchBox}>
          <Icon name="search-outline" size={18} color={COLORS.forestSoft} />
          <TextInput
            accessibilityLabel="Pesquisar aves, habitat ou nome científico"
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={Keyboard.dismiss}
            returnKeyType="search"
            placeholder="Pesquisar ave ou habitat"
            placeholderTextColor="#8B8D83"
            style={styles.searchInput}
          />
          {query.length > 0 ? (
            <Pressable accessibilityRole="button" accessibilityLabel="Limpar pesquisa" onPress={() => setQuery('')} hitSlop={8}>
              <Icon name="close-circle" size={18} color={COLORS.muted} />
            </Pressable>
          ) : null}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          {FILTERS.map((filter) => {
            const selected = activeFilter === filter.id;
            return (
              <Pressable
                key={filter.id}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => setActiveFilter(filter.id)}
                style={[styles.filterChip, selected && styles.filterChipSelected]}
              >
                <Text style={[styles.filterChipText, selected && styles.filterChipTextSelected]}>{filter.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {featuredBird ? (
          <>
            <View style={styles.sectionLead}>
              <Text style={styles.eyebrow}>UMA AVE PARA REPARAR</Text>
              <Text style={styles.sectionCaption}>{visibleBirds.length.toString().padStart(2, '0')} espécies neste recorte</Text>
            </View>
            <BirdFeature
              bird={featuredBird}
              isFavorite={favorites.includes(featuredBird.id)}
              panelHeight={panelHeight}
              onFavorite={() => toggleFavorite(featuredBird.id)}
              onOpen={() => setSelectedBirdId(featuredBird.id)}
              onTerm={openTerm}
            />
            <View style={styles.fieldNote}>
              <View style={styles.noteMark}>
                <Icon name="leaf-outline" size={16} color={COLORS.forest} />
              </View>
              <View style={styles.noteTextWrap}>
                <Text style={styles.eyebrow}>NOTA DE CAMPO · 01</Text>
                <Text style={styles.noteText}>
                  O turaco é <TermLink term="endemism" onPress={openTerm}>endémico</TermLink> de Angola: a sua casa natural fica neste país.
                </Text>
              </View>
              <Pressable onPress={() => openTerm('endemism')} hitSlop={8} accessibilityLabel="Saber mais sobre endemismo">
                <Icon name="arrow-forward" size={17} color={COLORS.forest} />
              </Pressable>
            </View>

            {visibleBirds.length > 1 ? (
              <View style={styles.moreSection}>
                <View style={styles.sectionHeadingRow}>
                  <View>
                    <Text style={styles.eyebrow}>MAIS DO CATÁLOGO</Text>
                    <Text style={styles.sectionTitle}>Também no campo</Text>
                  </View>
                  <Text style={styles.sectionCaption}>01 / {String(BIRDS.length).padStart(2, '0')}</Text>
                </View>
                {visibleBirds.slice(1).map((bird) => (
                  <SpeciesRow
                    key={bird.id}
                    bird={bird}
                    isFavorite={favorites.includes(bird.id)}
                    onOpen={() => setSelectedBirdId(bird.id)}
                    onFavorite={() => toggleFavorite(bird.id)}
                  />
                ))}
              </View>
            ) : null}
          </>
        ) : (
          <EmptyState
            title="Nenhuma ave encontrada"
            body="Experimenta outra palavra ou escolhe um filtro diferente."
            action="Limpar pesquisa"
            onAction={() => {
              setQuery('');
              setActiveFilter('all');
            }}
          />
        )}
      </>
    );
  };

  const renderHabitats = () => (
    <>
      <View style={styles.pageIntro}>
        <Text style={styles.eyebrow}>PAISAGENS · ANGOLA</Text>
        <Text style={styles.pageTitle}>Olhar os habitats</Text>
        <Text style={styles.pageSubtitle}>Cada ave está ligada ao lugar onde encontra abrigo, alimento e espaço.</Text>
      </View>
      <HabitatRow
        image={require('./assets/turaco.jpg')}
        credit="Irene / iNaturalist · CC0 1.0"
        label="FLORESTA"
        title="Florestas de galeria"
        description="Corredores verdes que acompanham vales e cursos de água."
        count="01 espécie em destaque"
        onPress={() => openCatalogWithFilter('forest')}
      />
      <HabitatRow
        image={require('./assets/aguia-pescareira.jpg')}
        credit="Derek Keats · CC BY-SA 4.0"
        label="ÁGUA"
        title="Rios e zonas húmidas"
        description="Margens abertas, lagos e albufeiras ricos em vida."
        count="01 espécie em destaque"
        onPress={() => openCatalogWithFilter('water')}
      />
      <View style={styles.articleBlock}>
        <Text style={styles.eyebrow}>OBSERVAR COM CUIDADO</Text>
        <Text style={styles.articleTitle}>A paisagem também faz parte da ficha.</Text>
        <Text style={styles.bodyCopy}>
          Repara na vegetação, na água e na distância. O <TermLink term="arboricolous" onPress={openTerm}>comportamento</TermLink> de uma ave pode revelar muito sobre o lugar — sem ser preciso aproximar-se.
        </Text>
      </View>
    </>
  );

  const renderSaved = () => (
    <>
      <View style={styles.pageIntro}>
        <Text style={styles.eyebrow}>O TEU CADERNO</Text>
        <Text style={styles.pageTitle}>Aves guardadas</Text>
        <Text style={styles.pageSubtitle}>Um lugar tranquilo para voltar às espécies que queres conhecer melhor.</Text>
      </View>
      {savedBirds.length > 0 ? (
        <View style={styles.listSection}>
          {savedBirds.map((bird) => (
            <SpeciesRow
              key={bird.id}
              bird={bird}
              isFavorite
              onOpen={() => setSelectedBirdId(bird.id)}
              onFavorite={() => toggleFavorite(bird.id)}
            />
          ))}
        </View>
      ) : (
        <EmptyState
          title="Ainda não guardaste nenhuma ave"
          body="Toca no coração de uma ficha para a manter por perto no teu caderno."
          action="Explorar catálogo"
          onAction={() => changeTab('catalog')}
          icon="bookmark-outline"
        />
      )}
    </>
  );

  const renderLearn = () => (
    <>
      <View style={styles.pageIntro}>
        <Text style={styles.eyebrow}>PEQUENAS DESCOBERTAS</Text>
        <Text style={styles.pageTitle}>Aprender com as aves</Text>
        <Text style={styles.pageSubtitle}>Termos de campo explicados sem pressa e sempre ligados às espécies.</Text>
      </View>
      <View style={styles.learningFeature}>
        <View style={styles.learningFeatureTop}>
          <Text style={styles.eyebrow}>TRILHO 01 · BIODIVERSIDADE</Text>
          <Icon name="sparkles-outline" size={20} color={COLORS.gold} />
        </View>
        <Text style={styles.articleTitle}>Uma espécie, muitas relações.</Text>
        <Text style={styles.bodyCopy}>
          Uma ave não está isolada. O seu <TermLink term="forest" onPress={openTerm}>habitat</TermLink> pode oferecer alimento, abrigo e locais de repouso. Conhecer a palavra <TermLink term="endemism" onPress={openTerm}>endemismo</TermLink> ajuda-nos a perceber por que certas espécies dependem de lugares muito específicos.
        </Text>
      </View>
      <View style={styles.glossarySection}>
        <Text style={styles.eyebrow}>NO VOCABULÁRIO</Text>
        <GlossaryRow term="endemism" title="Endemismo" caption="Uma distribuição natural restrita." onPress={openTerm} />
        <GlossaryRow term="forest" title="Floresta de galeria" caption="Vegetação que acompanha linhas de água." onPress={openTerm} />
        <GlossaryRow term="arboricolous" title="Arborícola" caption="Que vive ou se move entre árvores." onPress={openTerm} />
      </View>
    </>
  );

  const renderDetails = (bird: Bird) => (
    <>
      <Pressable style={styles.backLink} onPress={() => setSelectedBirdId(null)} accessibilityRole="button">
        <Icon name="chevron-back" size={18} color={COLORS.forest} />
        <Text style={styles.backLinkText}>Voltar ao catálogo</Text>
      </Pressable>
      <BirdFeature
        bird={bird}
        isFavorite={favorites.includes(bird.id)}
        panelHeight={panelHeight}
        onFavorite={() => toggleFavorite(bird.id)}
        onOpen={() => toggleFavorite(bird.id)}
        onTerm={openTerm}
        detailMode
      />
      <View style={styles.detailsArticle}>
        <Text style={styles.eyebrow}>EM CAMPO</Text>
        <Text style={styles.articleTitle}>{bird.id === 'turaco' ? 'Uma cor que vive na copa.' : 'A sentinela das águas.'}</Text>
        <Text style={styles.bodyCopy}>
          {bird.id === 'turaco' ? (
            <>
              O turaco é <TermLink term="endemism" onPress={openTerm}>endémico</TermLink> de Angola e associado a <TermLink term="forest" onPress={openTerm}>florestas de galeria</TermLink>. É uma ave <TermLink term="arboricolous" onPress={openTerm}>arborícola</TermLink>, reconhecível pela crista rubra e pela plumagem verde.
            </>
          ) : (
            <>
              A águia-pesqueira-africana usa <TermLink term="water" onPress={openTerm}>rios e lagos</TermLink> como território de caça. A sua alimentação é centrada em <TermLink term="fish" onPress={openTerm}>peixes</TermLink>; a imagem desta ficha é uma referência da espécie, não de um registo em Angola.
            </>
          )}
        </Text>

        <View style={styles.detailSection}>
          <Text style={styles.detailLabel}>HABITAT & COMPORTAMENTO</Text>
          <Text style={styles.detailCopy}>{bird.habitatNotes}</Text>
        </View>
        <View style={styles.detailSection}>
          <Text style={styles.detailLabel}>ALIMENTAÇÃO</Text>
          <Text style={styles.detailCopy}>{bird.dietNotes}</Text>
        </View>
        <Text style={styles.creditNote}>
          Fotografia: {bird.imageCredit}. Informação resumida de guias de campo e da Lista das Aves de Angola.
        </Text>
      </View>
    </>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="light" />
      <View style={styles.appShell}>
        <View style={styles.topBar}>
          <View style={styles.brandRow}>
            <View style={styles.brandMark}>
              <Icon name="leaf-outline" size={20} color={COLORS.forest} />
            </View>
            <View>
              <Text style={styles.brandName}>olondjila</Text>
              <Text style={styles.brandSubtitle}>AVES DE ANGOLA</Text>
            </View>
          </View>
          <View style={styles.locationPill}>
            <View style={styles.locationDot} />
            <Text style={styles.locationText}>ANGOLA</Text>
          </View>
        </View>

        <ScrollView
          key={selectedBird ? `detail-${selectedBird.id}` : activeTab}
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {selectedBird
            ? renderDetails(selectedBird)
            : activeTab === 'catalog'
              ? renderCatalog()
              : activeTab === 'habitats'
                ? renderHabitats()
                : activeTab === 'saved'
                  ? renderSaved()
                  : renderLearn()}
        </ScrollView>

        <View style={styles.tabBar} accessibilityRole="tablist">
          {TABS.map((tab) => {
            const selected = activeTab === tab.id && selectedBird === null;
            return (
              <Pressable
                key={tab.id}
                accessibilityRole="tab"
                accessibilityLabel={tab.label}
                accessibilityState={{ selected }}
                onPress={() => changeTab(tab.id)}
                style={[styles.tabButton, selected && styles.tabButtonSelected]}
              >
                <Icon name={tab.icon} size={19} color={selected ? COLORS.gold : 'rgba(251,250,246,0.72)'} />
                <Text style={[styles.tabLabel, selected && styles.tabLabelSelected]}>{tab.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <Modal visible={sheetVisible} transparent animationType="none" onRequestClose={closeTerm} statusBarTranslucent>
        <View style={styles.modalRoot}>
          <Animated.View style={[styles.scrim, { opacity: backdropOpacity }]}>
            <Pressable style={StyleSheet.absoluteFill} onPress={closeTerm} accessibilityLabel="Fechar explicação" />
          </Animated.View>
          <Animated.View
            style={[
              styles.bottomSheet,
              {
                height: sheetHeight,
                paddingBottom: Math.max(insets.bottom, 20),
                transform: [{ translateY: sheetY }],
              },
            ]}
          >
            <View style={styles.sheetHandle} />
            <View style={styles.sheetHeadingRow}>
              <Text style={styles.sheetEyebrow}>{activeTerm ? TERM_INFO[activeTerm].label : 'NOTA DE CAMPO'}</Text>
              <Pressable onPress={closeTerm} accessibilityRole="button" accessibilityLabel="Fechar" hitSlop={12} style={styles.closeButton}>
                <Icon name="close" size={19} color={COLORS.forest} />
              </Pressable>
            </View>
            <Text style={styles.sheetTitle}>{activeTerm ? TERM_INFO[activeTerm].title : ''}</Text>
            <Text style={styles.sheetBody}>{activeTerm ? TERM_INFO[activeTerm].body : ''}</Text>
            <View style={styles.sheetRelation}>
              <Icon name="leaf-outline" size={16} color={COLORS.forest} />
              <Text style={styles.sheetRelationText}>{activeTerm ? TERM_INFO[activeTerm].relation : ''}</Text>
            </View>
          </Animated.View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function BirdFeature({
  bird,
  isFavorite,
  panelHeight,
  onFavorite,
  onOpen,
  onTerm,
  detailMode = false,
}: {
  bird: Bird;
  isFavorite: boolean;
  panelHeight: number;
  onFavorite: () => void;
  onOpen: () => void;
  onTerm: (term: TermId) => void;
  detailMode?: boolean;
}) {
  const index = BIRDS.findIndex((item) => item.id === bird.id) + 1;
  return (
    <View style={[styles.featureCard, { height: panelHeight }]}>
      <View style={styles.featurePhoto}>
        <Image source={bird.image} resizeMode="cover" style={styles.featureImage} accessibilityLabel={bird.common} />
        <View style={styles.photoIndexPill}>
          <Text style={styles.photoIndexText}>{String(index).padStart(2, '0')} / {String(BIRDS.length).padStart(2, '0')}</Text>
        </View>
        <View style={styles.photoCreditPill}>
          <Text numberOfLines={2} style={styles.photoCredit}>{bird.imageCredit}</Text>
        </View>
      </View>
      <View style={styles.featureCopy}>
        <View style={styles.featureTopRow}>
          <Text style={styles.featureKicker}>{bird.endemic ? 'ENDEMISMO' : 'ZONAS HÚMIDAS'}</Text>
          <Pressable
            onPress={onFavorite}
            accessibilityRole="button"
            accessibilityLabel={isFavorite ? 'Remover das aves guardadas' : 'Guardar esta ave'}
            accessibilityState={{ selected: isFavorite }}
            hitSlop={8}
            style={styles.favoriteButton}
          >
            <Icon name={isFavorite ? 'heart' : 'heart-outline'} size={18} color={isFavorite ? COLORS.rust : COLORS.forest} />
          </Pressable>
        </View>
        <Text style={styles.featureTitle}>{bird.common}</Text>
        <Text style={styles.scientificName}>{bird.scientific}</Text>
        <Text numberOfLines={detailMode ? 3 : 2} style={styles.featureLead}>{bird.lead}</Text>
        <View style={styles.featureFacts}>
          <FeatureFact label="Habitat" value={bird.habitat} term={bird.habitatTerm} onTerm={onTerm} />
          <FeatureFact label="Alimentação" value={bird.diet} term={bird.dietTerm} onTerm={onTerm} />
        </View>
        {detailMode ? (
          <Pressable onPress={onFavorite} style={styles.detailSaveButton} accessibilityRole="button">
            <Icon name={isFavorite ? 'bookmark' : 'bookmark-outline'} size={15} color={COLORS.forest} />
            <Text style={styles.detailSaveText}>{isFavorite ? 'Guardada no caderno' : 'Guardar no caderno'}</Text>
          </Pressable>
        ) : (
          <Pressable onPress={onOpen} style={styles.openFeatureButton} accessibilityRole="button">
            <Text style={styles.openFeatureText}>Ler ficha</Text>
            <Icon name="arrow-forward" size={15} color={COLORS.forest} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

function FeatureFact({ label, value, term, onTerm }: { label: string; value: string; term: TermId; onTerm: (term: TermId) => void }) {
  return (
    <View style={styles.featureFact}>
      <Text style={styles.factLabel}>{label}</Text>
      <Text numberOfLines={2} style={styles.factValue}>
        <TermLink term={term} onPress={onTerm}>{value}</TermLink>
      </Text>
    </View>
  );
}

function SpeciesRow({
  bird,
  isFavorite,
  onOpen,
  onFavorite,
}: {
  bird: Bird;
  isFavorite: boolean;
  onOpen: () => void;
  onFavorite: () => void;
}) {
  return (
    <View style={styles.speciesRow}>
      <Pressable onPress={onOpen} style={styles.speciesMain} accessibilityRole="button">
        <Image source={bird.image} resizeMode="cover" style={styles.speciesThumb} />
        <View style={styles.speciesCopy}>
          <Text style={styles.speciesStatus}>{bird.status}</Text>
          <Text numberOfLines={2} style={styles.speciesName}>{bird.common}</Text>
          <Text style={styles.speciesScientific}>{bird.scientific}</Text>
          <Text numberOfLines={1} style={styles.speciesCredit}>{bird.imageCredit}</Text>
        </View>
        <Icon name="chevron-forward" size={18} color={COLORS.muted} />
      </Pressable>
      <Pressable
        onPress={onFavorite}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={isFavorite ? 'Remover das guardadas' : 'Guardar esta ave'}
        style={styles.rowFavorite}
      >
        <Icon name={isFavorite ? 'heart' : 'heart-outline'} size={18} color={isFavorite ? COLORS.rust : COLORS.forestSoft} />
      </Pressable>
    </View>
  );
}

function HabitatRow({
  image,
  credit,
  label,
  title,
  description,
  count,
  onPress,
}: {
  image: ImageSourcePropType;
  credit: string;
  label: string;
  title: string;
  description: string;
  count: string;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={styles.habitatRow} accessibilityRole="button">
      <View style={styles.habitatImageWrap}>
        <Image source={image} resizeMode="cover" style={styles.habitatImage} />
        <View style={styles.habitatCreditPill}><Text numberOfLines={2} style={styles.photoCredit}>{credit}</Text></View>
      </View>
      <View style={styles.habitatCopy}>
        <Text style={styles.eyebrow}>{label}</Text>
        <Text style={styles.habitatTitle}>{title}</Text>
        <Text style={styles.habitatDescription}>{description}</Text>
        <Text style={styles.habitatCount}>{count}  ·  Explorar  →</Text>
      </View>
    </Pressable>
  );
}

function GlossaryRow({ term, title, caption, onPress }: { term: TermId; title: string; caption: string; onPress: (term: TermId) => void }) {
  return (
    <Pressable onPress={() => onPress(term)} style={styles.glossaryRow} accessibilityRole="button">
      <View>
        <Text style={styles.glossaryTitle}>{title}</Text>
        <Text style={styles.glossaryCaption}>{caption}</Text>
      </View>
      <Icon name="arrow-forward" size={17} color={COLORS.forest} />
    </Pressable>
  );
}

function EmptyState({
  title,
  body,
  action,
  onAction,
  icon = 'search-outline',
}: {
  title: string;
  body: string;
  action: string;
  onAction: () => void;
  icon?: IconName;
}) {
  return (
    <View style={styles.emptyState}>
      <View style={styles.emptyIcon}><Icon name={icon} size={22} color={COLORS.forest} /></View>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyBody}>{body}</Text>
      <Pressable onPress={onAction} style={styles.emptyAction} accessibilityRole="button">
        <Text style={styles.emptyActionText}>{action}</Text>
        <Icon name="arrow-forward" size={15} color={COLORS.forest} />
      </Pressable>
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppContents />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.forest },
  appShell: { flex: 1, width: '100%', maxWidth: 520, alignSelf: 'center', backgroundColor: COLORS.cream },
  topBar: {
    minHeight: 70,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    backgroundColor: COLORS.forest,
    shadowColor: '#0B241B',
    shadowOpacity: 0.16,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 4,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  brandMark: {
    width: 35,
    height: 35,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(244,203,130,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F6E7C5',
  },
  brandName: { color: '#F6E7C5', fontFamily: 'serif', fontSize: 21, lineHeight: 23, letterSpacing: -0.45, fontStyle: 'italic' },
  brandSubtitle: { marginTop: 2, color: 'rgba(255,250,241,0.68)', fontSize: 7.5, fontWeight: '700', letterSpacing: 1.45 },
  locationPill: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 10, paddingVertical: 7, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)', backgroundColor: 'rgba(255,255,255,0.09)' },
  locationDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.goldPale },
  locationText: { color: '#F6E7C5', fontSize: 8, fontWeight: '700', letterSpacing: 1.1 },
  scrollView: { flex: 1 },
  scrollContent: { paddingHorizontal: 18, paddingTop: 16, paddingBottom: 28 },
  discoveryBand: { minHeight: 76, marginBottom: 18, paddingHorizontal: 13, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 11, borderWidth: 1, borderColor: 'rgba(90,58,34,0.1)', borderRadius: 19, backgroundColor: '#F7E9D2' },
  discoveryIcon: { width: 43, height: 43, alignItems: 'center', justifyContent: 'center', borderRadius: 15, borderWidth: 1, borderColor: 'rgba(143,47,35,0.1)', backgroundColor: 'rgba(255,250,241,0.78)' },
  discoveryCopy: { flex: 1 },
  discoveryTitle: { color: COLORS.ink, fontSize: 13, fontWeight: '800', letterSpacing: -0.15 },
  discoveryCaption: { marginTop: 3, color: COLORS.muted, fontSize: 10.5, lineHeight: 15 },
  pageIntro: { marginBottom: 17 },
  eyebrow: { color: '#6D795F', fontSize: 8.5, fontWeight: '700', letterSpacing: 1.45, lineHeight: 13 },
  pageTitle: { marginTop: 5, marginBottom: 6, color: COLORS.ink, fontFamily: 'serif', fontSize: 31, lineHeight: 36, letterSpacing: -0.9 },
  pageSubtitle: { maxWidth: 335, color: COLORS.muted, fontSize: 12.5, lineHeight: 18 },
  searchBox: {
    minHeight: 46,
    marginBottom: 13,
    paddingHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: 'rgba(18,52,40,0.14)',
    backgroundColor: COLORS.paper,
  },
  searchInput: { flex: 1, minHeight: 44, paddingVertical: 0, color: COLORS.ink, fontSize: 12 },
  filterRow: { gap: 7, paddingVertical: 2, paddingRight: 4 },
  filterChip: { minHeight: 34, justifyContent: 'center', paddingHorizontal: 13, borderRadius: 18, borderWidth: 1, borderColor: '#E5DAC4', backgroundColor: 'rgba(255,250,241,0.92)' },
  filterChipSelected: { borderColor: COLORS.forest, backgroundColor: COLORS.forest },
  filterChipText: { color: '#62685F', fontSize: 10, fontWeight: '600' },
  filterChipTextSelected: { color: COLORS.paper },
  sectionLead: { marginTop: 19, marginBottom: 9, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  sectionCaption: { color: '#8A8D82', fontSize: 9.5, fontWeight: '500' },
  featureCard: {
    width: '100%',
    flexDirection: 'row',
    overflow: 'hidden',
    borderRadius: 23,
    backgroundColor: COLORS.paper,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(90,58,34,0.12)',
    shadowColor: '#183A31',
    shadowOpacity: 0.08,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 7 },
    elevation: 2,
  },
  featurePhoto: { width: '40%', height: '100%', position: 'relative', backgroundColor: '#617B63' },
  featureImage: { width: '100%', height: '100%' },
  photoIndexPill: { position: 'absolute', top: 11, left: 9, paddingHorizontal: 7, paddingVertical: 5, borderRadius: 10, backgroundColor: 'rgba(20,48,40,0.72)' },
  photoIndexText: { color: '#FFFDF6', fontSize: 8, fontWeight: '700', letterSpacing: 0.8 },
  photoCreditPill: { position: 'absolute', left: 7, right: 7, bottom: 8, paddingHorizontal: 6, paddingVertical: 5, borderRadius: 8, backgroundColor: 'rgba(20,37,31,0.7)' },
  photoCredit: { color: '#FFFDF6', fontSize: 8, lineHeight: 10, fontWeight: '600' },
  featureCopy: { flex: 1, justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 12 },
  featureTopRow: { minHeight: 21, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 3 },
  featureKicker: { color: '#8A7041', fontSize: 7.3, lineHeight: 10, fontWeight: '800', letterSpacing: 0.8 },
  favoriteButton: { width: 29, height: 29, marginTop: -4, marginRight: -4, alignItems: 'center', justifyContent: 'center', borderRadius: 15, backgroundColor: '#F0EEE7' },
  featureTitle: { marginTop: 1, color: COLORS.ink, fontFamily: 'serif', fontSize: 17, lineHeight: 19, letterSpacing: -0.35 },
  scientificName: { marginTop: 3, color: '#767C73', fontSize: 9.5, fontStyle: 'italic', lineHeight: 13 },
  featureLead: { marginTop: 5, color: '#565F57', fontSize: 10.5, lineHeight: 14 },
  featureFacts: { marginTop: 6, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: COLORS.line },
  featureFact: { paddingTop: 5, paddingBottom: 4, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#EAE5DA' },
  factLabel: { color: '#83877C', fontSize: 7.2, lineHeight: 10, fontWeight: '700', letterSpacing: 1 },
  factValue: { marginTop: 1, color: COLORS.forest, fontSize: 9.5, lineHeight: 12, fontWeight: '600' },
  termLink: { color: COLORS.forestSoft, fontWeight: '700', textDecorationLine: 'underline' },
  openFeatureButton: { minHeight: 28, marginTop: 4, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 9, borderRadius: 9, backgroundColor: '#EEF1E9' },
  openFeatureText: { color: COLORS.forest, fontSize: 9.5, fontWeight: '700' },
  detailSaveButton: { minHeight: 31, marginTop: 5, paddingHorizontal: 8, flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 9, backgroundColor: '#EEF1E9' },
  detailSaveText: { color: COLORS.forest, fontSize: 9, fontWeight: '700' },
  fieldNote: { minHeight: 76, marginTop: 13, paddingHorizontal: 12, paddingVertical: 11, flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderColor: 'rgba(90,58,34,0.08)', borderRadius: 17, backgroundColor: '#E8EEDC' },
  noteMark: { width: 34, height: 34, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F9F5E8' },
  noteTextWrap: { flex: 1 },
  noteText: { marginTop: 3, color: '#4E5A51', fontSize: 10.5, lineHeight: 15 },
  moreSection: { marginTop: 25 },
  sectionHeadingRow: { marginBottom: 8, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  sectionTitle: { marginTop: 3, color: COLORS.ink, fontFamily: 'serif', fontSize: 23, lineHeight: 27, letterSpacing: -0.6 },
  speciesRow: { minHeight: 86, flexDirection: 'row', alignItems: 'center', borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#D9D5CA' },
  speciesMain: { flex: 1, minHeight: 78, flexDirection: 'row', alignItems: 'center', gap: 11 },
  speciesThumb: { width: 58, height: 67, borderRadius: 12, backgroundColor: '#D8DED0' },
  speciesCopy: { flex: 1, paddingVertical: 8 },
  speciesStatus: { color: '#8A7041', fontSize: 7.5, fontWeight: '800', letterSpacing: 0.85, textTransform: 'uppercase' },
  speciesName: { marginTop: 3, color: COLORS.ink, fontFamily: 'serif', fontSize: 16, lineHeight: 18 },
  speciesScientific: { marginTop: 2, color: COLORS.muted, fontSize: 9, fontStyle: 'italic' },
  speciesCredit: { marginTop: 2, color: '#898D82', fontSize: 7, lineHeight: 9 },
  rowFavorite: { width: 38, height: 44, alignItems: 'center', justifyContent: 'center' },
  fieldNoteSpacer: { height: 8 },
  emptyState: { marginTop: 27, paddingHorizontal: 24, paddingVertical: 30, alignItems: 'center', borderRadius: 19, backgroundColor: '#ECEFE8' },
  emptyIcon: { width: 46, height: 46, marginBottom: 12, alignItems: 'center', justifyContent: 'center', borderRadius: 23, backgroundColor: '#F9F8F2' },
  emptyTitle: { color: COLORS.ink, fontFamily: 'serif', fontSize: 21, lineHeight: 26, textAlign: 'center' },
  emptyBody: { maxWidth: 270, marginTop: 7, color: COLORS.muted, fontSize: 11.5, lineHeight: 17, textAlign: 'center' },
  emptyAction: { minHeight: 42, marginTop: 13, paddingHorizontal: 13, flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 12, backgroundColor: COLORS.paper },
  emptyActionText: { color: COLORS.forest, fontSize: 10.5, fontWeight: '700' },
  habitatRow: { minHeight: 137, marginBottom: 12, padding: 10, flexDirection: 'row', gap: 13, borderRadius: 17, borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(32,43,37,0.1)', backgroundColor: COLORS.paper },
  habitatImageWrap: { width: 100, height: 115, borderRadius: 12, overflow: 'hidden', backgroundColor: '#D8DED0' },
  habitatImage: { width: '100%', height: '100%' },
  habitatCreditPill: { position: 'absolute', right: 4, bottom: 4, left: 4, paddingHorizontal: 5, paddingVertical: 4, borderRadius: 6, backgroundColor: 'rgba(20,37,31,0.72)' },
  habitatCopy: { flex: 1, paddingVertical: 4, justifyContent: 'center' },
  habitatTitle: { marginTop: 3, color: COLORS.ink, fontFamily: 'serif', fontSize: 19, lineHeight: 22 },
  habitatDescription: { marginTop: 4, color: COLORS.muted, fontSize: 10.5, lineHeight: 15 },
  habitatCount: { marginTop: 8, color: COLORS.forest, fontSize: 8.5, fontWeight: '700' },
  articleBlock: { marginTop: 15, paddingTop: 19, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: COLORS.line },
  articleTitle: { marginTop: 5, marginBottom: 8, color: COLORS.ink, fontFamily: 'serif', fontSize: 24, lineHeight: 28, letterSpacing: -0.5 },
  bodyCopy: { color: '#5D655D', fontSize: 12, lineHeight: 19 },
  listSection: { marginTop: 8 },
  learningFeature: { marginTop: 8, padding: 17, borderRadius: 19, backgroundColor: COLORS.forest },
  learningFeatureTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  glossarySection: { marginTop: 28 },
  glossaryRow: { minHeight: 66, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: COLORS.line },
  glossaryTitle: { color: COLORS.ink, fontFamily: 'serif', fontSize: 16, lineHeight: 20 },
  glossaryCaption: { marginTop: 2, color: COLORS.muted, fontSize: 10 },
  backLink: { minHeight: 36, marginBottom: 11, flexDirection: 'row', alignItems: 'center', gap: 4 },
  backLinkText: { color: COLORS.forest, fontSize: 11, fontWeight: '700' },
  detailsArticle: { marginTop: 21, paddingTop: 17, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: COLORS.line },
  detailSection: { marginTop: 19, paddingTop: 13, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: COLORS.line },
  detailLabel: { color: '#737B70', fontSize: 8, fontWeight: '800', letterSpacing: 1.35 },
  detailCopy: { marginTop: 5, color: '#515B52', fontSize: 11.5, lineHeight: 18 },
  creditNote: { marginTop: 18, color: '#8A8D82', fontSize: 8.5, lineHeight: 13 },
  tabBar: { minHeight: 68, marginHorizontal: 13, marginTop: 7, marginBottom: 6, paddingHorizontal: 5, paddingVertical: 5, flexDirection: 'row', alignItems: 'stretch', borderRadius: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', backgroundColor: '#123428', shadowColor: '#0B241B', shadowOpacity: 0.2, shadowRadius: 14, shadowOffset: { width: 0, height: 5 }, elevation: 5 },
  tabButton: { flex: 1, minWidth: 0, minHeight: 52, paddingHorizontal: 2, alignItems: 'center', justifyContent: 'center', gap: 3, borderRadius: 15 },
  tabButtonSelected: { backgroundColor: 'rgba(255,255,255,0.09)' },
  tabLabel: { color: 'rgba(251,250,246,0.7)', fontSize: 9, lineHeight: 11, fontWeight: '600' },
  tabLabelSelected: { color: '#F0D99F', fontWeight: '700' },
  modalRoot: { flex: 1, justifyContent: 'flex-end' },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(12,27,22,0.42)' },
  bottomSheet: { position: 'absolute', right: 0, bottom: 0, left: 0, paddingHorizontal: 22, paddingTop: 12, borderTopLeftRadius: 25, borderTopRightRadius: 25, backgroundColor: COLORS.paper },
  sheetHandle: { width: 37, height: 4, marginBottom: 17, alignSelf: 'center', borderRadius: 2, backgroundColor: '#C9C8BD' },
  sheetHeadingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sheetEyebrow: { color: '#8A7041', fontSize: 8, fontWeight: '800', letterSpacing: 1.5 },
  closeButton: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 17, backgroundColor: '#EEF1E9' },
  sheetTitle: { maxWidth: 310, marginTop: 3, color: COLORS.ink, fontFamily: 'serif', fontSize: 26, lineHeight: 31, letterSpacing: -0.6 },
  sheetBody: { marginTop: 11, color: '#596259', fontSize: 12, lineHeight: 19 },
  sheetRelation: { marginTop: 17, padding: 12, flexDirection: 'row', alignItems: 'flex-start', gap: 9, borderRadius: 13, backgroundColor: '#E9EDE5' },
  sheetRelationText: { flex: 1, color: COLORS.forest, fontSize: 10.5, lineHeight: 16, fontWeight: '500' },
});
