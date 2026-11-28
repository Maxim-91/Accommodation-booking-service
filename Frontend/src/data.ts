export interface Accommodation {
  id: number; title: string; location: string; description: string;
  price_per_night: number; max_guests: number; is_active: boolean;
  amenities: {id: number; name: string}[];
  images: string[]; rating: number; review_count: number;
}
export const getAccommodation = (items: Accommodation[], id: string) => items.find(a => String(a.id) === id && a.is_active);
export const activeAccommodations = (items: Accommodation[]) => items.filter(a => a.is_active);
export const money = (amount: number) => new Intl.NumberFormat('en-IE', {style:'currency',currency:'EUR'}).format(amount);
export function validDates(start: string, end: string) { return !start || !end || end > start; }
