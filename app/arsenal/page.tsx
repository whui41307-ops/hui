import ArsenalView from "@/components/ArsenalView";
import weapons from "@/data/weapons.json";
import type { Weapon } from "@/lib/types";

export default function ArsenalPage() {
  return <ArsenalView weapons={weapons as Weapon[]} />;
}
