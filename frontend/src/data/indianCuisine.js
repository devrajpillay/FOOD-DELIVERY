export const REGIONS = ['All', 'North', 'South', 'East', 'West'];

export const NUTRITION_TYPES = ['All', 'Protein', 'Fiber', 'Vitamins', 'Iron', 'Calcium'];

/** @type {{ id: string; name: string; region: string; image: string; benefits: string[] }[]} */
export const INDIAN_CUISINE_LIST = [
  { id: '1', name: 'Palak Paneer', region: 'North', benefits: ['Protein', 'Iron', 'Vitamins'] },
  { id: '2', name: 'Dal Makhani', region: 'North', benefits: ['Protein', 'Fiber', 'Iron'] },
  { id: '3', name: 'Mix Veg Pulao', region: 'North', benefits: ['Fiber', 'Vitamins'] },
  { id: '4', name: 'Gobi Paratha', region: 'North', benefits: ['Fiber', 'Calcium', 'Vitamins'] },
  { id: '5', name: 'Rajma Chawal', region: 'North', benefits: ['Protein', 'Fiber', 'Iron'] },
  { id: '6', name: 'Idli with Sambar', region: 'South', benefits: ['Protein', 'Fiber', 'Vitamins'] },
  { id: '7', name: 'Dosa', region: 'South', benefits: ['Protein', 'Iron'] },
  { id: '8', name: 'Vegetable Uttapam', region: 'South', benefits: ['Fiber', 'Vitamins', 'Calcium'] },
  { id: '9', name: 'Sambar Rice', region: 'South', benefits: ['Protein', 'Fiber', 'Vitamins'] },
  { id: '10', name: 'Tomato Pasta (South-style)', region: 'South', benefits: ['Vitamins', 'Fiber'] },
  { id: '11', name: 'Poha', region: 'West', benefits: ['Iron', 'Fiber', 'Vitamins'] },
  { id: '12', name: 'Veg Noodles (Indo-Chinese)', region: 'East', benefits: ['Fiber', 'Vitamins'] },
];
