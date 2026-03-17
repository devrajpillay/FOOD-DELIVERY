import food_1 from '../assets/food_1.png';
import food_2 from '../assets/food_2.png';
import food_3 from '../assets/food_3.png';
import food_14 from '../assets/food_14.png';
import food_15 from '../assets/food_15.png';
import food_21 from '../assets/food_21.png';
import food_22 from '../assets/food_22.png';
import food_23 from '../assets/food_23.png';
import food_24 from '../assets/food_24.png';
import food_25 from '../assets/food_25.png';
import food_26 from '../assets/food_26.png';
import food_30 from '../assets/food_30.png';

export const REGIONS = ['All', 'North', 'South', 'East', 'West'];

export const NUTRITION_TYPES = ['All', 'Protein', 'Fiber', 'Vitamins', 'Iron', 'Calcium'];

/** @type {{ id: string; name: string; region: string; image: string; benefits: string[] }[]} */
export const INDIAN_CUISINE_LIST = [
  { id: '1', name: 'Palak Paneer', region: 'North', image: food_21, benefits: ['Protein', 'Iron', 'Vitamins'] },
  { id: '2', name: 'Dal Makhani', region: 'North', image: food_22, benefits: ['Protein', 'Fiber', 'Iron'] },
  { id: '3', name: 'Mix Veg Pulao', region: 'North', image: food_23, benefits: ['Fiber', 'Vitamins'] },
  { id: '4', name: 'Gobi Paratha', region: 'North', image: food_24, benefits: ['Fiber', 'Calcium', 'Vitamins'] },
  { id: '5', name: 'Rajma Chawal', region: 'North', image: food_1, benefits: ['Protein', 'Fiber', 'Iron'] },
  { id: '6', name: 'Idli with Sambar', region: 'South', image: food_2, benefits: ['Protein', 'Fiber', 'Vitamins'] },
  { id: '7', name: 'Dosa', region: 'South', image: food_3, benefits: ['Protein', 'Iron'] },
  { id: '8', name: 'Vegetable Uttapam', region: 'South', image: food_14, benefits: ['Fiber', 'Vitamins', 'Calcium'] },
  { id: '9', name: 'Sambar Rice', region: 'South', image: food_15, benefits: ['Protein', 'Fiber', 'Vitamins'] },
  { id: '10', name: 'Tomato Pasta (South-style)', region: 'South', image: food_26, benefits: ['Vitamins', 'Fiber'] },
  { id: '11', name: 'Poha', region: 'West', image: food_25, benefits: ['Iron', 'Fiber', 'Vitamins'] },
  { id: '12', name: 'Veg Noodles (Indo-Chinese)', region: 'East', image: food_30, benefits: ['Fiber', 'Vitamins'] },
];
