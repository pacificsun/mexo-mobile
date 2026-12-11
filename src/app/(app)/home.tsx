import { AppScreen } from "@/components/app-screen";
import { ComparisonBar } from "@/components/comparison-bar";
import { MetricCard } from "@/components/metric-card";

export default function HomeScreen() {
  return (
    <AppScreen title="Your progress" caption="Sample data">
      <MetricCard
        label="Tracking duration"
        value="12 weeks"
        detail="Since you started"
      />
      <MetricCard
        label="Improvement"
        value="18%"
        detail="Clearer than your first check-in"
      />
      <MetricCard
        label="Peer comparison"
        value="People like you"
        detail="Ages 25–34, similar skin type"
      />
      <ComparisonBar you={72} similar={54} />
    </AppScreen>
  );
}
