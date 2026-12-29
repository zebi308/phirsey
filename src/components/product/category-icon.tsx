import { CakeSlice, Coffee, Croissant, CupSoda, Hamburger, IceCreamCone, Scissors, ShoppingBag, Store, Utensils, UtensilsCrossed, type LucideProps } from "lucide-react";
import type { CategoryId } from "@/data/businesses";

const icons = {
  coffee: Coffee, cafe: Utensils, restaurant: UtensilsCrossed, "fast-food": Hamburger, bakery: Croissant,
  dessert: CakeSlice, "ice-cream": IceCreamCone, juice: CupSoda, salon: Scissors, retail: ShoppingBag, other: Store,
} satisfies Record<CategoryId, unknown>;

export function CategoryIcon({ category, ...props }: { category: CategoryId } & LucideProps) {
  const Icon = icons[category];
  return <Icon aria-hidden {...props} />;
}
