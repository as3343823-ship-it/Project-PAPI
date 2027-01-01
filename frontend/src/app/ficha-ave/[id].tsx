import { useLocalSearchParams } from 'expo-router';
import { BirdScreen } from '../../screens';

export default function FichaAveByIdScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  // key: uma ficha por identificador — a ficha carrega o dado da ave do id.
  return <BirdScreen key={typeof id === 'string' ? id : undefined} birdId={typeof id === 'string' ? id : undefined} />;
}
