import { HomeScreen } from '../screens';
import { AuthGate } from '../components/auth/AuthGate';

export default function Index() {
  return (
    <AuthGate>
      <HomeScreen />
    </AuthGate>
  );
}
