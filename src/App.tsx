import { AppShell } from "./components/AppShell";
import { ProgressProvider } from "./context/ProgressContext";

export default function App() {
  return (
    <ProgressProvider>
      <AppShell />
    </ProgressProvider>
  );
}
