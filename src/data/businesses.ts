/** Illustrative businesses and programmes. None of these are real PhirSay partners. */
export type CategoryId =
  | "coffee" | "cafe" | "restaurant" | "fast-food" | "bakery" | "dessert"
  | "ice-cream" | "juice" | "salon" | "retail" | "other";

export const categories: { id: CategoryId; label: string; plural: string }[] = [
  { id: "coffee", label: "Coffee shop", plural: "Coffee shops" },
  { id: "cafe", label: "Café", plural: "Cafés" },
  { id: "restaurant", label: "Restaurant", plural: "Restaurants" },
  { id: "fast-food", label: "Fast food", plural: "Fast-food outlets" },
  { id: "bakery", label: "Bakery", plural: "Bakeries" },
  { id: "dessert", label: "Dessert shop", plural: "Dessert shops" },
  { id: "ice-cream", label: "Ice cream", plural: "Ice cream parlours" },
  { id: "juice", label: "Juice bar", plural: "Juice bars" },
  { id: "salon", label: "Salon", plural: "Salons" },
  { id: "retail", label: "Retail store", plural: "Retail stores" },
  { id: "other", label: "Other", plural: "Other local businesses" },
];

export type Tone = "burgundy" | "ink" | "silver";
export type ArtKind = "coffee" | "pizza" | "bakery";

export type Programme = {
  id: ArtKind;
  business: string;
  category: CategoryId;
  stamps: number;
  reward: string;
  /** Completes the sentence "Your ... is ready." */
  rewardShort: string;
  tone: Tone;
};

export const coffeeHouse: Programme = {
  id: "coffee", business: "Coffee House", category: "coffee", stamps: 5,
  reward: "One free coffee", rewardShort: "free coffee", tone: "burgundy",
};
export const pizzaRestaurant: Programme = {
  id: "pizza", business: "Pizza Restaurant", category: "restaurant", stamps: 8,
  reward: "One free pizza", rewardShort: "free pizza", tone: "ink",
};
export const bakery: Programme = {
  id: "bakery", business: "Bakery", category: "bakery", stamps: 6,
  reward: "One complimentary bakery item", rewardShort: "bakery treat", tone: "silver",
};
export const programmes = [coffeeHouse, pizzaRestaurant, bakery];

export type Listing = { name: string; category: CategoryId; area: string; offer: string; stamps: number };

export const listings: Listing[] = [
  { name: "Coffee House", category: "coffee", area: "Gulberg, Lahore", offer: "Free coffee", stamps: 5 },
  { name: "Pizza Restaurant", category: "restaurant", area: "Clifton, Karachi", offer: "Free pizza", stamps: 8 },
  { name: "Bakery", category: "bakery", area: "F-7, Islamabad", offer: "Bakery item", stamps: 6 },
  { name: "Garden Café", category: "cafe", area: "DHA, Lahore", offer: "Free breakfast", stamps: 7 },
  { name: "Burger Corner", category: "fast-food", area: "Saddar, Rawalpindi", offer: "Free burger", stamps: 8 },
  { name: "Kulfi Parlour", category: "ice-cream", area: "Tariq Road, Karachi", offer: "Free kulfi", stamps: 6 },
  { name: "Fresh Juice Bar", category: "juice", area: "Johar Town, Lahore", offer: "Free juice", stamps: 5 },
  { name: "Meetha Desserts", category: "dessert", area: "Bahadurabad, Karachi", offer: "Free dessert", stamps: 6 },
  { name: "The Salon", category: "salon", area: "F-10, Islamabad", offer: "Free blow-dry", stamps: 6 },
  { name: "Everyday Store", category: "retail", area: "Model Town, Lahore", offer: "Gift item", stamps: 10 },
  { name: "Book Nook", category: "other", area: "Blue Area, Islamabad", offer: "Free bookmark set", stamps: 5 },
];
