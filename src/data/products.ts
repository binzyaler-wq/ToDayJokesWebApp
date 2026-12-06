export type Product = {
  id: number | string
  name: string
  category: string
  origin: string
  quantity: string
  price: string
  unit: string
  image: string
  tag: string
}

export const products: Product[] = [
  { id: 1, name: 'Premium Sesame Seeds', category: 'Oilseeds', origin: 'Eastern Equatoria', quantity: '20 metric tonnes', price: 'Price on request', unit: 'per tonne', image: 'https://images.unsplash.com/photo-1599940824399-b87987ceb72a?auto=format&fit=crop&w=900&q=85', tag: 'Export interest' },
  { id: 2, name: 'White Sorghum', category: 'Grains', origin: 'Central Equatoria', quantity: '35 metric tonnes', price: 'Negotiable', unit: 'per tonne', image: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=900&q=85', tag: 'New listing' },
  { id: 3, name: 'Raw Groundnuts', category: 'Legumes', origin: 'Jonglei', quantity: '12 metric tonnes', price: 'Price on request', unit: 'per tonne', image: 'https://images.unsplash.com/photo-1567892737950-30c4db37cd89?auto=format&fit=crop&w=900&q=85', tag: 'Bulk supply' },
]

export const categories = ['All products', 'Grains', 'Legumes', 'Oilseeds', 'Fruits & vegetables', 'Roots & tubers']
