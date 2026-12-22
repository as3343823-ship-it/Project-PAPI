import { useLocalSearchParams } from 'expo-router';
import { AdminBirdForm } from '../../admin/AdminBirdForm';

export default function AdminBirdScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <AdminBirdForm key={typeof id === 'string' ? id : undefined} birdId={typeof id === 'string' ? id : undefined} />;
}
