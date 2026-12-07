export const site = {
  name: 'Metroplex Sporting Complex',
  wordmark: 'METROPLEX',
  location: 'Khilkhet, Dhaka',
  contact: 'https://www.facebook.com/Metroplexbd/',
};

export interface Facility {
  slug: string;
  name: string;
  sport: string;
  description: string;
  bookable: boolean;
}

export const facilityOrder = ['futsal', 'badminton', 'swimming', 'cricket', 'gym', 'billiards'];

export const sportLabel: Record<string, string> = {
  futsal: 'Football', badminton: 'Racquet sport', swimming: 'Aquatics', cricket: 'Cricket', gym: 'Fitness', billiards: 'Cue sport', other: 'Facility',
};

export function facilityImage(sport: string) {
  return facilityOrder.includes(sport) ? '/facilities/' + sport + '.webp' : '/facilities/futsal.webp';
}
