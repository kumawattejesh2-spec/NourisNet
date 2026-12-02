// DEMO DATA ONLY. Quantities below are sample values for the prototype,
// not real JKLU mess stock. Dishes come from the mess menu 30 Nov - 06 Dec 2026.

export interface DemoIngredient {
  slug: string;
  name: string;
  category: "Vegetables" | "Fruits" | "Grains" | "Pulses" | "Dairy" | "Spices" | "Oils" | "Other";
  unit: "kg" | "L" | "pcs";
  quantity: number;
  reorderLevel: number;
}

export const DEMO_INGREDIENTS: DemoIngredient[] = [
  // Grains
  { slug: "rice", name: "Rice", category: "Grains", unit: "kg", quantity: 300, reorderLevel: 100 },
  { slug: "atta", name: "Wheat Flour (Atta)", category: "Grains", unit: "kg", quantity: 400, reorderLevel: 120 },
  { slug: "poha", name: "Poha", category: "Grains", unit: "kg", quantity: 40, reorderLevel: 15 },
  { slug: "suji", name: "Suji (Semolina)", category: "Grains", unit: "kg", quantity: 30, reorderLevel: 10 },
  { slug: "besan", name: "Besan (Gram Flour)", category: "Grains", unit: "kg", quantity: 35, reorderLevel: 12 },
  { slug: "makki-atta", name: "Makki Atta (Corn Flour)", category: "Grains", unit: "kg", quantity: 8, reorderLevel: 10 },
  { slug: "pasta", name: "Pasta", category: "Grains", unit: "kg", quantity: 20, reorderLevel: 8 },
  // Pulses
  { slug: "toor-dal", name: "Toor Dal", category: "Pulses", unit: "kg", quantity: 150, reorderLevel: 50 },
  { slug: "moong-dal", name: "Moong Dal", category: "Pulses", unit: "kg", quantity: 60, reorderLevel: 20 },
  { slug: "urad-dal", name: "Urad Dal (Black Gram)", category: "Pulses", unit: "kg", quantity: 40, reorderLevel: 15 },
  { slug: "rajma", name: "Rajma", category: "Pulses", unit: "kg", quantity: 40, reorderLevel: 15 },
  { slug: "chole", name: "Chole (Chickpeas)", category: "Pulses", unit: "kg", quantity: 45, reorderLevel: 15 },
  { slug: "kala-chana", name: "Kala Chana", category: "Pulses", unit: "kg", quantity: 30, reorderLevel: 10 },
  { slug: "lobhia", name: "Lobhia (Black-eyed Peas)", category: "Pulses", unit: "kg", quantity: 25, reorderLevel: 10 },
  // Vegetables
  { slug: "onion", name: "Onion", category: "Vegetables", unit: "kg", quantity: 250, reorderLevel: 80 },
  { slug: "potato", name: "Potato", category: "Vegetables", unit: "kg", quantity: 300, reorderLevel: 100 },
  { slug: "tomato", name: "Tomato", category: "Vegetables", unit: "kg", quantity: 120, reorderLevel: 50 },
  { slug: "cabbage", name: "Cabbage", category: "Vegetables", unit: "kg", quantity: 40, reorderLevel: 20 },
  { slug: "cauliflower", name: "Cauliflower (Gobhi)", category: "Vegetables", unit: "kg", quantity: 35, reorderLevel: 20 },
  { slug: "lauki", name: "Lauki (Bottle Gourd)", category: "Vegetables", unit: "kg", quantity: 10, reorderLevel: 15 },
  { slug: "baingan", name: "Baingan (Brinjal)", category: "Vegetables", unit: "kg", quantity: 30, reorderLevel: 15 },
  { slug: "palak", name: "Palak (Spinach)", category: "Vegetables", unit: "kg", quantity: 25, reorderLevel: 15 },
  { slug: "sarson", name: "Sarson (Mustard Greens)", category: "Vegetables", unit: "kg", quantity: 0, reorderLevel: 10 },
  { slug: "matar", name: "Green Peas (Matar)", category: "Vegetables", unit: "kg", quantity: 30, reorderLevel: 12 },
  { slug: "mix-veg", name: "Mixed Vegetables", category: "Vegetables", unit: "kg", quantity: 80, reorderLevel: 30 },
  { slug: "salad-veg", name: "Salad Vegetables (Cucumber, Carrot)", category: "Vegetables", unit: "kg", quantity: 40, reorderLevel: 15 },
  { slug: "garlic-ginger", name: "Garlic & Ginger", category: "Vegetables", unit: "kg", quantity: 25, reorderLevel: 10 },
  { slug: "sweet-corn", name: "Sweet Corn", category: "Vegetables", unit: "kg", quantity: 25, reorderLevel: 10 },
  // Fruits
  { slug: "seasonal-fruits", name: "Seasonal Fruits", category: "Fruits", unit: "kg", quantity: 60, reorderLevel: 25 },
  { slug: "lemon", name: "Lemon", category: "Fruits", unit: "kg", quantity: 10, reorderLevel: 4 },
  // Dairy
  { slug: "paneer", name: "Paneer", category: "Dairy", unit: "kg", quantity: 18, reorderLevel: 20 },
  { slug: "milk", name: "Milk", category: "Dairy", unit: "L", quantity: 120, reorderLevel: 50 },
  { slug: "curd", name: "Curd", category: "Dairy", unit: "kg", quantity: 80, reorderLevel: 40 },
  { slug: "butter", name: "Butter", category: "Dairy", unit: "kg", quantity: 12, reorderLevel: 5 },
  { slug: "egg", name: "Eggs", category: "Dairy", unit: "pcs", quantity: 0, reorderLevel: 60 },
  // Spices
  { slug: "masala-mix", name: "Spice Mix (Garam Masala, Chilli, Turmeric)", category: "Spices", unit: "kg", quantity: 25, reorderLevel: 10 },
  { slug: "jeera", name: "Jeera (Cumin)", category: "Spices", unit: "kg", quantity: 12, reorderLevel: 5 },
  { slug: "salt", name: "Salt", category: "Spices", unit: "kg", quantity: 100, reorderLevel: 30 },
  // Oils
  { slug: "oil", name: "Cooking Oil", category: "Oils", unit: "L", quantity: 90, reorderLevel: 30 },
  { slug: "ghee", name: "Ghee", category: "Oils", unit: "kg", quantity: 15, reorderLevel: 6 },
  // Other
  { slug: "sugar", name: "Sugar", category: "Other", unit: "kg", quantity: 80, reorderLevel: 30 },
  { slug: "tea-coffee", name: "Tea & Coffee Powder", category: "Other", unit: "kg", quantity: 16, reorderLevel: 7 },
  { slug: "peanuts", name: "Peanuts", category: "Other", unit: "kg", quantity: 30, reorderLevel: 10 },
  { slug: "coconut", name: "Coconut", category: "Other", unit: "kg", quantity: 15, reorderLevel: 6 },
  { slug: "dry-fruits", name: "Dry Fruits (Kheer/Halwa)", category: "Other", unit: "kg", quantity: 6, reorderLevel: 3 },
  { slug: "chicken", name: "Chicken", category: "Other", unit: "kg", quantity: 40, reorderLevel: 20 },
  { slug: "bread", name: "Bread, Jam & Cornflakes", category: "Other", unit: "kg", quantity: 50, reorderLevel: 20 }
];

// Which demo ingredients each menu dish needs (names from the uploaded PDF).
export const DISH_INGREDIENT_MAP: Record<string, string[]> = {
  "Mix Veg Paratha": ["atta", "mix-veg", "oil", "masala-mix"],
  "Curd": ["curd"],
  "Poha": ["poha", "onion", "peanuts", "lemon", "oil"],
  "Daal Pakwaan": ["toor-dal", "atta", "oil", "masala-mix"],
  "Methi Thepla": ["atta", "palak", "oil", "masala-mix"],
  "Upma": ["suji", "onion", "oil", "peanuts"],
  "Besan Chilla": ["besan", "onion", "tomato", "oil"],
  "Masala Dosa": ["rice", "urad-dal", "potato", "onion", "oil"],
  "Sambhar": ["toor-dal", "mix-veg", "masala-mix"],
  "Coconut Chutney": ["coconut"],
  "Malai Kofta": ["paneer", "potato", "tomato", "onion", "butter", "masala-mix"],
  "Lobhia": ["lobhia", "onion", "tomato", "masala-mix"],
  "Daal": ["toor-dal", "oil", "masala-mix", "jeera"],
  "Rice": ["rice"],
  "Nimbupaani": ["lemon", "sugar"],
  "Rajma": ["rajma", "onion", "tomato", "masala-mix"],
  "Aloo Gobhi": ["potato", "cauliflower", "oil", "masala-mix"],
  "Rasam": ["toor-dal", "tomato", "masala-mix"],
  "Pindi Chole": ["chole", "onion", "tomato", "masala-mix"],
  "Moong and Green Soya": ["moong-dal", "onion", "masala-mix"],
  "Puri": ["atta", "oil"],
  "Rice Kheer": ["rice", "milk", "sugar", "dry-fruits"],
  "Cabbage Matar": ["cabbage", "matar", "oil", "masala-mix"],
  "Moong Masala": ["moong-dal", "onion", "tomato", "masala-mix"],
  "Buttermilk": ["curd"],
  "Daal Palak": ["toor-dal", "palak", "oil", "masala-mix"],
  "Mix Veg": ["mix-veg", "oil", "masala-mix"],
  "Baigan Masala": ["baingan", "onion", "tomato", "masala-mix"],
  "Boondi Raita": ["curd", "masala-mix"],
  "Aloo Methi": ["potato", "palak", "oil", "masala-mix"],
  "Kadhi Pakoda": ["curd", "besan", "oil", "masala-mix"],
  "Idli": ["rice", "urad-dal"],
  "Uttapam": ["rice", "urad-dal", "onion", "tomato"],
  "Peanut Chutney": ["peanuts", "garlic-ginger"],
  "Lemon Rice": ["rice", "lemon", "peanuts", "oil"],
  "Dum Aloo": ["potato", "tomato", "onion", "masala-mix"],
  "Kale Chane": ["kala-chana", "onion", "masala-mix"],
  "Suji Halwa": ["suji", "ghee", "sugar", "dry-fruits"],
  "Paneer Toofani": ["paneer", "tomato", "onion", "butter", "masala-mix"],
  "Daal Makhni": ["urad-dal", "rajma", "butter", "tomato", "masala-mix"],
  "Jeera Rice": ["rice", "jeera", "ghee"],
  "Egg Curry": ["egg", "onion", "tomato", "masala-mix"],
  "Makki ki Roti": ["makki-atta", "ghee"],
  "Sarso Ka Saag": ["sarson", "palak", "garlic-ginger", "butter"],
  "Daal Tadka": ["toor-dal", "ghee", "jeera", "garlic-ginger"],
  "Corriander Tadka Rice": ["rice", "jeera", "oil"],
  "Lauki Tamatar": ["lauki", "tomato", "oil", "masala-mix"],
  "White Matar Masala": ["matar", "onion", "tomato", "masala-mix"],
  "Dhabha Paneer": ["paneer", "onion", "tomato", "butter", "masala-mix"],
  "Paav Bhaji": ["potato", "mix-veg", "tomato", "butter", "atta"],
  "Masala Rice": ["rice", "mix-veg", "masala-mix", "oil"],
  "Moong Daal Halwa": ["moong-dal", "ghee", "sugar", "dry-fruits"],
  "Chicken": ["chicken", "onion", "tomato", "masala-mix", "oil"],
  "Pasta": ["pasta", "tomato", "onion", "oil"],
  "Sweet Corn": ["sweet-corn", "butter", "masala-mix"],
  "Aloo Pyaz Sandwich": ["bread", "potato", "onion", "butter"],
  "Mix Pakoda": ["besan", "onion", "potato", "oil"],
  "Khaman": ["besan", "oil", "lemon"],
  "Sev Mumra": ["peanuts", "masala-mix"],
  "Golgappe": ["suji", "potato", "kala-chana", "lemon"],
  "Tea / Coffee / Milk": ["tea-coffee", "milk", "sugar"]
};