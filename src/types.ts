export interface TouristData {
  year: number;
  month: number;
  count: number;
}

export interface Attraction {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  officialImageUrl?: string;
  checkInGuide: string;
}

export interface City {
  id: string;
  name: string;
  lat: number;
  lng: number;
  touristCount: number;
  description?: string;
  bestTime?: string;
  transportation?: string;
  attractions: Attraction[];
  yearlyData: TouristData[];
  historyInfo?: {
    title: string;
    content: string;
    historicalPeriods: string[];
    culturalFeatures: string[];
  };
}