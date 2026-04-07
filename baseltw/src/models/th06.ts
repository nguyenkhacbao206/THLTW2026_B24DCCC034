import { useState, useCallback } from 'react';

export namespace TH06 {
  export type DestinationType = 'beach' | 'mountain' | 'city';

  export interface Destination {
    id: string;
    name: string;
    type: DestinationType;
    price: number;
    rating: number;
    description: string;
    image: string;
    visitingTime: number; // in hours
    foodCost: number;
    accommodationCost: number;
    transportCost: number;
  }

  export interface ItineraryItem {
    id: string;
    day: number;
    destinationId: string;
  }

  export interface Itinerary {
    id: string;
    name: string;
    items: ItineraryItem[];
    budgetLimit: number;
    createdAt: string;
  }
}

const DEFAULT_DESTINATIONS: TH06.Destination[] = [
  {
    id: '1',
    name: 'Đà Nẵng',
    type: 'beach',
    price: 2000000,
    rating: 4.8,
    description: 'Thành phố đáng sống với những bãi biển tuyệt đẹp.',
    image: 'https://images.unsplash.com/photo-1559592413-7cea8378179b?auto=format&fit=crop&w=500&q=60',
    visitingTime: 4,
    foodCost: 500000,
    accommodationCost: 1000000,
    transportCost: 500000,
  },
  {
    id: '2',
    name: 'Sa Pa',
    type: 'mountain',
    price: 1500000,
    rating: 4.7,
    description: 'Thị trấn mờ sương với ruộng bậc thang hùng vĩ.',
    image: 'https://images.unsplash.com/photo-1509560262147-548db06d482e?auto=format&fit=crop&w=500&q=60',
    visitingTime: 6,
    foodCost: 300000,
    accommodationCost: 700000,
    transportCost: 500000,
  },
  {
    id: '3',
    name: 'Hà Nội',
    type: 'city',
    price: 1000000,
    rating: 4.5,
    description: 'Thủ đô ngàn năm văn hiến.',
    image: 'https://images.unsplash.com/photo-1509030450996-9323727936fc?auto=format&fit=crop&w=500&q=60',
    visitingTime: 3,
    foodCost: 400000,
    accommodationCost: 400000,
    transportCost: 200000,
  },
];

export default () => {
  const [destinations, setDestinations] = useState<TH06.Destination[]>([]);
  const [itineraries, setItineraries] = useState<TH06.Itinerary[]>([]);

  const getData = useCallback(() => {
    let d = JSON.parse(localStorage.getItem('th06_destinations') || '[]');
    if (d.length === 0) {
      d = DEFAULT_DESTINATIONS;
      localStorage.setItem('th06_destinations', JSON.stringify(d));
    }
    const i = JSON.parse(localStorage.getItem('th06_itineraries') || '[]');
    setDestinations(d);
    setItineraries(i);
  }, []);

  const saveDestinations = useCallback((data: TH06.Destination[]) => {
    localStorage.setItem('th06_destinations', JSON.stringify(data));
    setDestinations(data);
  }, []);

  const saveItineraries = useCallback((data: TH06.Itinerary[]) => {
    localStorage.setItem('th06_itineraries', JSON.stringify(data));
    setItineraries(data);
  }, []);

  return {
    destinations,
    itineraries,
    getData,
    saveDestinations,
    saveItineraries,
  };
};
