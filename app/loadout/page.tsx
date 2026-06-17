import LoadoutView from "@/components/LoadoutView";
import weapons from "@/data/weapons.json";
import attachments from "@/data/attachments.json";
import type { Weapon, Attachment } from "@/lib/types";

export default function LoadoutPage() {
  return (
    <LoadoutView
      weapons={weapons as Weapon[]}
      attachments={attachments as Attachment[]}
    />
  );
}
