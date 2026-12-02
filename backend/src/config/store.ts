import fs from "fs";
import path from "path";
import crypto from "crypto";
import { env } from "./env";
import { MealType, WasteUnit } from "../types/domain.types";

export interface Mess {
  id: string;
  name: string;
  institution: string;
  campus: string;
  city: string;
  timezone: string;
  weatherLat: number;
  weatherLon: number;
  mealTimings: {
    breakfast: string;
    lunch: string;
    snacks: string;
    dinner: string;
  };
  createdAt: string;
}

export interface AdminUser {
  id: string;
  messId: string;
  name: string;
  email: string;
  studentId?: string;
  course?: string;
  section?: string;
  hostel?: string;
  passwordHash: string;
  salt: string;
  passwordIterations?: number;
  role: "mess_admin";
  isActive: boolean;
  createdAt: string;
}
export type User = AdminUser;
export interface StudentPreference { userId: string; messId: string; isVegetarian: boolean; isVegan: boolean; isJain: boolean; lessSpicy: boolean; lessOily: boolean; preferredDishIds: string[]; dislikedDishIds: string[]; favoriteIngredients: string[]; dislikedIngredients: string[]; updatedAt: string; }

export interface Dish {
  id: string;
  name: string;
  category: "main" | "side" | "bread" | "rice" | "dessert" | "breakfast" | "snacks" | "beverage";
  mealCategories: MealType[];
  description: string;
  imageUrl?: string;
  isVegetarian: boolean;
  calories?: number;
  dietaryTags?: string[];
  createdAt: string;
}

export interface InventoryItem {
  id: string;
  messId: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  reorderLevel: number;
  updatedAt: string;
  isDemo?: boolean;
}

export interface MealDishItem {
  dishId: string;
  dishName: string;
  plannedQuantity?: number;
  category: string;
  description?: string;
  imageUrl?: string;
  dietaryTags?: string[];
  isVegetarian?: boolean;
}

export interface Meal {
  id: string;
  messId: string;
  serviceDate: string; // YYYY-MM-DD
  mealType: MealType;
  status: "draft" | "published" | "archived";
  timing?: string;
  dishes: MealDishItem[];
  publishedAt?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface MealFeedback {
  id: string;
  userId?: string;
  userName?: string;
  tasteRating?: number;
  portionRating?: number;
  qualityRating?: number;
  freshnessRating?: number;
  anonymousKeyHash?: string;
  mealId: string;
  serviceDate?: string;
  mealType?: MealType;
  messId: string;
  dishId?: string;
  dishName?: string;
  feedbackScope: "dish" | "overall";
  rating: number; // 1-5
  quickTags?: string[];
  comments?: string;
  isDemo?: boolean;
  createdAt: string;
}

export interface WastageRecord {
  id: string;
  messId: string;
  mealId?: string;
  serviceDate: string;
  mealType: MealType;
  dishName: string;
  preparedQuantity: number;
  consumedQuantity: number;
  remainingQuantity: number;
  discardedQuantity: number;
  wastedQuantity: number; // kept in sync with discardedQuantity for compatibility
  wastePercentage: number;
  unit: WasteUnit;
  wastageReason?: string;
  disposalMethod?: "discarded" | "reused" | "donated" | "composted";
  isDemo?: boolean;
  recordedAt: string;
}

export interface WeatherDayForecast {
  date: string;
  tempMaxC: number;
  tempMinC: number;
  weatherCode: number;
  condition: string;
  precipitationProbability: number;
  precipitationMm: number;
}

export interface WeatherSnapshot {
  id: string;
  messId: string;
  city: string;
  latitude: number;
  longitude: number;
  fetchedAt: string;
  source: "open-meteo" | "cached-fallback";
  current: {
    temperatureC: number;
    weatherCode: number;
    condition: string;
    windSpeedKmh: number;
    observedAt: string;
  };
  daily: WeatherDayForecast[];
}

export interface AIAnalysisReport {
  id: string;
  messId: string;
  reportType: "feedback" | "weather" | "waste" | "menu";
  mode: "ai-generated" | "rule-based" | "insufficient-data";
  modelName?: string;
  title: string;
  summary: string;
  sections: Record<string, unknown>;
  generatedAt: string;
}

export interface RecommendationSuggestion {
  id: string;
  text: string;
  reason: string;
  metric?: string;
  targetDish?: string;
}

export interface RecommendationHistory {
  id: string;
  messId: string;
  category: "menu" | "weather" | "waste" | "feedback";
  mealType?: MealType;
  serviceDate: string;
  title: string;
  summary: string;
  dishes?: any[];
  suggestions?: RecommendationSuggestion[];
  score: number;
  explanation: string;
  factors: any[];
  mode: "ai-generated" | "rule-based" | "insufficient-data";
  status: "pending" | "accepted" | "rejected" | "modified" | "published";
  adminNote?: string;
  decidedAt?: string;
  createdAt: string;
}

export interface Announcement {
  id: string;
  messId: string;
  title: string;
  content: string;
  priority: "low" | "normal" | "high";
  createdAt: string;
}

export interface SystemNotification {
  id: string;
  messId: string;
  targetRole?: "mess_admin" | "all";
  title: string;
  message: string;
  type: "info" | "warning" | "alert" | "success";
  read: boolean;
  createdAt: string;
}

export interface DatabaseState {
  messes: Mess[];
  users: AdminUser[];
  dishes: Dish[];
  inventory: InventoryItem[];
  meals: Meal[];
  feedback: MealFeedback[];
  preferences: StudentPreference[];
  wastage: WastageRecord[];
  weatherSnapshots: WeatherSnapshot[];
  aiReports: AIAnalysisReport[];
  recommendations: RecommendationHistory[];
  announcements: Announcement[];
  notifications: SystemNotification[];
}

const DB_FILE = path.join(__dirname, "..", "..", "data", "nourishnet_store.json");

function hashPassword(password: string, salt: string, iterations = 310000): string {
  return crypto.pbkdf2Sync(password, salt, iterations, 64, "sha512").toString("hex");
}

export function generateSalt(): string {
  return crypto.randomBytes(16).toString("hex");
}

export function verifyPassword(password: string, hash: string, salt: string, iterations = 1000): boolean {
  const candidate = Buffer.from(hashPassword(password, salt, iterations), "hex");
  const expected = Buffer.from(hash, "hex");
  return candidate.length === expected.length && crypto.timingSafeEqual(candidate, expected);
}

export function createPasswordHash(password: string): { hash: string; salt: string; iterations: number } {
  const salt = generateSalt();
  const iterations = 310000;
  const hash = hashPassword(password, salt, iterations);
  return { hash, salt, iterations };
}

function getMondayOfCurrentWeek(): Date {
  const now = new Date();
  const day = now.getDay(); // 0=Sun, 1=Mon..6=Sat
  const diffToMon = day === 0 ? -6 : 1 - day;
  const monday = new Date(now);
  monday.setHours(12, 0, 0, 0);
  monday.setDate(now.getDate() + diffToMon);
  return monday;
}

function formatDateOffset(base: Date, offsetDays: number): string {
  const d = new Date(base);
  d.setDate(base.getDate() + offsetDays);
  return d.toISOString().split("T")[0];
}

function getDefaultDishes(): Dish[] {
  const now = new Date().toISOString();
  return [
    {
      id: "dish-01",
      name: "Dal Tadka",
      category: "main",
      mealCategories: ["lunch", "dinner"],
      description: "Yellow lentils tempered with roasted cumin, garlic and clarified butter.",
      imageUrl: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80",
      isVegetarian: true,
      calories: 180,
      dietaryTags: ["High Protein", "Gluten Free"],
      createdAt: now
    },
    {
      id: "dish-02",
      name: "Steamed Basmati Rice",
      category: "rice",
      mealCategories: ["lunch", "dinner"],
      description: "Fluffy aromatic long-grain basmati rice steamed fresh for service.",
      imageUrl: "https://images.unsplash.com/photo-1516684732162-798a0062be99?auto=format&fit=crop&w=600&q=80",
      isVegetarian: true,
      calories: 210,
      dietaryTags: ["Vegan", "Gluten Free"],
      createdAt: now
    },
    {
      id: "dish-03",
      name: "Paneer Butter Masala",
      category: "main",
      mealCategories: ["lunch", "dinner"],
      description: "Fresh cottage cheese cubes simmered in a velvety tomato-cashew gravy.",
      imageUrl: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=600&q=80",
      isVegetarian: true,
      calories: 340,
      dietaryTags: ["Vegetarian", "High Protein"],
      createdAt: now
    },
    {
      id: "dish-04",
      name: "Fresh Cucumber Mint Raita",
      category: "side",
      mealCategories: ["lunch", "dinner"],
      description: "Chilled whipped curd folded with grated cucumber, roasted jeera and fresh mint.",
      imageUrl: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=600&q=80",
      isVegetarian: true,
      calories: 90,
      dietaryTags: ["Cooling", "Probiotic", "Hydrating"],
      createdAt: now
    },
    {
      id: "dish-05",
      name: "Whole Wheat Tawa Roti",
      category: "bread",
      mealCategories: ["lunch", "dinner"],
      description: "Soft hand-rolled whole wheat phulkas cooked on an iron griddle.",
      imageUrl: "https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=600&q=80",
      isVegetarian: true,
      calories: 120,
      dietaryTags: ["High Fiber", "Whole Grain"],
      createdAt: now
    },
    {
      id: "dish-06",
      name: "Aloo Gobi Matar",
      category: "main",
      mealCategories: ["lunch", "dinner"],
      description: "Cauliflower florets, potatoes and green peas tossed with turmeric and ginger.",
      imageUrl: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=600&q=80",
      isVegetarian: true,
      calories: 160,
      dietaryTags: ["Vegan", "Seasonal"],
      createdAt: now
    },
    {
      id: "dish-07",
      name: "Vegetable Dum Biryani",
      category: "rice",
      mealCategories: ["lunch", "dinner"],
      description: "Fragrant saffron basmati rice layered with seasonal vegetables and whole spices.",
      imageUrl: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80",
      isVegetarian: true,
      calories: 290,
      dietaryTags: ["Vegetarian", "Chef Special"],
      createdAt: now
    },
    {
      id: "dish-08",
      name: "Poha with Peanuts & Curry Leaves",
      category: "breakfast",
      mealCategories: ["breakfast"],
      description: "Light flattened rice tempered with mustard seeds, roasted peanuts, lemon and coriander.",
      imageUrl: "https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&w=600&q=80",
      isVegetarian: true,
      calories: 220,
      dietaryTags: ["Light Meal", "Vegan"],
      createdAt: now
    },
    {
      id: "dish-09",
      name: "Idli & Sambar",
      category: "breakfast",
      mealCategories: ["breakfast"],
      description: "Steamed fermented rice cakes served with drumstick sambar and coconut chutney.",
      imageUrl: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80",
      isVegetarian: true,
      calories: 190,
      dietaryTags: ["Fermented", "Low Oil"],
      createdAt: now
    },
    {
      id: "dish-10",
      name: "Gulab Jamun",
      category: "dessert",
      mealCategories: ["dinner", "lunch"],
      description: "Warm khoya dumplings delicately soaked in cardamom-rose sugar syrup.",
      imageUrl: "https://images.unsplash.com/photo-1666190092159-3171cf0fbb12?auto=format&fit=crop&w=600&q=80",
      isVegetarian: true,
      calories: 175,
      dietaryTags: ["Sweet Treat"],
      createdAt: now
    },
    {
      id: "dish-11",
      name: "Aloo Paratha with Fresh Curd",
      category: "breakfast",
      mealCategories: ["breakfast"],
      description: "Stuffed spiced potato whole-wheat flatbread served with chilled curd and pickle.",
      imageUrl: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80",
      isVegetarian: true,
      calories: 320,
      dietaryTags: ["Hearty", "Vegetarian"],
      createdAt: now
    },
    {
      id: "dish-12",
      name: "Rajma Masala",
      category: "main",
      mealCategories: ["lunch", "dinner"],
      description: "Slow-simmered red kidney beans in spiced onion-tomato gravy.",
      imageUrl: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=600&q=80",
      isVegetarian: true,
      calories: 240,
      dietaryTags: ["High Protein", "High Fiber"],
      createdAt: now
    },
    {
      id: "dish-13",
      name: "Grilled Veg Sandwich & Mint Chutney",
      category: "snacks",
      mealCategories: ["snacks"],
      description: "Toasted multigrain sandwich layered with cucumber, tomato, bell pepper and herb chutney.",
      imageUrl: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=600&q=80",
      isVegetarian: true,
      calories: 195,
      dietaryTags: ["Light Snack", "Low Oil"],
      createdAt: now
    },
    {
      id: "dish-14",
      name: "Sprouts Chaat & Nimbu Pani",
      category: "snacks",
      mealCategories: ["snacks"],
      description: "Steamed moong sprouts tossed with diced onion, tomato, lemon and fresh mint cooler.",
      imageUrl: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=600&q=80",
      isVegetarian: true,
      calories: 145,
      dietaryTags: ["Hydrating", "High Protein", "Vegan"],
      createdAt: now
    },
    {
      id: "dish-15",
      name: "Crispy Punjabi Samosa & Chai",
      category: "snacks",
      mealCategories: ["snacks"],
      description: "Spiced potato-pea pastry served with tamarind chutney and hot ginger masala chai.",
      imageUrl: "https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?auto=format&fit=crop&w=600&q=80",
      isVegetarian: true,
      calories: 280,
      dietaryTags: ["Evening Favorite"],
      createdAt: now
    },
    {
      id: "dish-16",
      name: "Dal Makhani",
      category: "main",
      mealCategories: ["dinner", "lunch"],
      description: "Creamy overnight-simmered black urad lentils finished with butter and fenugreek.",
      imageUrl: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80",
      isVegetarian: true,
      calories: 280,
      dietaryTags: ["Rich Protein", "Comfort Food"],
      createdAt: now
    }
  ];
}

function buildWeeklyMeals(messId: string, dishes: Dish[]): Meal[] {
  const monday = getMondayOfCurrentWeek();
  const findDish = (id: string) => dishes.find(d => d.id === id) || dishes[0];
  const toMealDish = (id: string, qty: number): MealDishItem => {
    const d = findDish(id);
    return {
      dishId: d.id,
      dishName: d.name,
      category: d.category,
      plannedQuantity: qty,
      description: d.description,
      imageUrl: d.imageUrl,
      dietaryTags: d.dietaryTags,
      isVegetarian: d.isVegetarian
    };
  };

  const dayPlans: Array<{
    breakfast: [string, number][];
    lunch: [string, number][];
    snacks: [string, number][];
    dinner: [string, number][];
  }> = [
    // Mon
    {
      breakfast: [["dish-08", 420], ["dish-09", 360]],
      lunch: [["dish-01", 440], ["dish-03", 410], ["dish-02", 450], ["dish-04", 350], ["dish-05", 880]],
      snacks: [["dish-13", 320], ["dish-14", 260]],
      dinner: [["dish-06", 390], ["dish-01", 400], ["dish-05", 820], ["dish-10", 380]]
    },
    // Tue
    {
      breakfast: [["dish-11", 400], ["dish-08", 320]],
      lunch: [["dish-12", 430], ["dish-02", 460], ["dish-04", 340], ["dish-05", 860]],
      snacks: [["dish-14", 300], ["dish-15", 340]],
      dinner: [["dish-16", 420], ["dish-02", 400], ["dish-05", 850]]
    },
    // Wed
    {
      breakfast: [["dish-09", 410], ["dish-08", 350]],
      lunch: [["dish-03", 430], ["dish-01", 420], ["dish-02", 450], ["dish-05", 870], ["dish-04", 360]],
      snacks: [["dish-13", 340], ["dish-14", 290]],
      dinner: [["dish-06", 400], ["dish-12", 380], ["dish-05", 820], ["dish-10", 360]]
    },
    // Thu
    {
      breakfast: [["dish-08", 430], ["dish-11", 370]],
      lunch: [["dish-01", 430], ["dish-06", 390], ["dish-02", 440], ["dish-05", 860], ["dish-04", 350]],
      snacks: [["dish-15", 360], ["dish-14", 280]],
      dinner: [["dish-07", 410], ["dish-04", 360], ["dish-01", 390]]
    },
    // Fri
    {
      breakfast: [["dish-09", 400], ["dish-11", 360]],
      lunch: [["dish-12", 440], ["dish-02", 470], ["dish-04", 360], ["dish-05", 840]],
      snacks: [["dish-13", 330], ["dish-14", 300]],
      dinner: [["dish-03", 430], ["dish-01", 400], ["dish-05", 850], ["dish-10", 400]]
    },
    // Sat
    {
      breakfast: [["dish-11", 420], ["dish-08", 340]],
      lunch: [["dish-07", 450], ["dish-04", 380], ["dish-01", 400]],
      snacks: [["dish-15", 370], ["dish-13", 280]],
      dinner: [["dish-16", 420], ["dish-06", 370], ["dish-05", 830]]
    },
    // Sun
    {
      breakfast: [["dish-09", 420], ["dish-08", 350]],
      lunch: [["dish-03", 460], ["dish-07", 450], ["dish-04", 380], ["dish-05", 860], ["dish-10", 430]],
      snacks: [["dish-14", 320], ["dish-13", 300]],
      dinner: [["dish-01", 400], ["dish-06", 370], ["dish-02", 410], ["dish-05", 800]]
    }
  ];

  const timings: Record<MealType, string> = {
    breakfast: "7:30 AM – 9:30 AM",
    lunch: "12:30 PM – 2:30 PM",
    snacks: "4:45 PM – 5:45 PM",
    dinner: "7:30 PM – 9:30 PM"
  };

  const now = new Date().toISOString();
  const meals: Meal[] = [];

  dayPlans.forEach((plan, offset) => {
    const serviceDate = formatDateOffset(monday, offset);
    (["breakfast", "lunch", "snacks", "dinner"] as MealType[]).forEach(mealType => {
      meals.push({
        id: `meal-${serviceDate}-${mealType}`,
        messId,
        serviceDate,
        mealType,
        status: "published",
        timing: timings[mealType],
        dishes: plan[mealType].map(([id, qty]) => toMealDish(id, qty)),
        publishedAt: now,
        createdAt: now
      });
    });
  });

  return meals;
}

function getInitialState(): DatabaseState {
  const demoMessId = "mess-jklu-01";
  const now = new Date().toISOString();
  const today = now.split("T")[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
  const twoDaysAgo = new Date(Date.now() - 2 * 86400000).toISOString().split("T")[0];

  const users: AdminUser[] = [];
  if (env.ADMIN_PASSWORD && env.ADMIN_PASSWORD.trim().length >= 12) {
    const { hash, salt, iterations } = createPasswordHash(env.ADMIN_PASSWORD.trim());
    users.push({
      id: "usr-admin-01",
      messId: demoMessId,
      name: env.ADMIN_NAME || "Chef Rajesh Kumar",
      email: (env.ADMIN_EMAIL || "admin@jklu.edu.in").toLowerCase(),
      passwordHash: hash,
      salt,
      passwordIterations: iterations,
      role: "mess_admin",
      isActive: true,
      createdAt: now
    });
  }

  const dishes = getDefaultDishes();
  const meals = buildWeeklyMeals(demoMessId, dishes);

  return {
    messes: [
      {
        id: demoMessId,
        name: "JKLU Central Dining Hall",
        institution: "JK Lakshmipat University",
        campus: "Mahapura Campus",
        city: "Jaipur, Rajasthan",
        timezone: "Asia/Kolkata",
        weatherLat: env.MESS_LATITUDE,
        weatherLon: env.MESS_LONGITUDE,
        mealTimings: {
          breakfast: "7:30 AM – 9:30 AM",
          lunch: "12:30 PM – 2:30 PM",
          snacks: "4:45 PM – 5:45 PM",
          dinner: "7:30 PM – 9:30 PM"
        },
        createdAt: now
      }
    ],
    users,
    dishes,
    inventory: [
      { id: "inv-01", messId: demoMessId, name: "Basmati Rice", category: "Grains", quantity: 380, unit: "kg", reorderLevel: 100, updatedAt: now },
      { id: "inv-02", messId: demoMessId, name: "Toor Dal (Lentils)", category: "Pulses", quantity: 190, unit: "kg", reorderLevel: 50, updatedAt: now },
      { id: "inv-03", messId: demoMessId, name: "Fresh Paneer", category: "Dairy", quantity: 32, unit: "kg", reorderLevel: 40, updatedAt: now },
      { id: "inv-04", messId: demoMessId, name: "Cooking Oil", category: "Oils", quantity: 85, unit: "L", reorderLevel: 30, updatedAt: now },
      { id: "inv-05", messId: demoMessId, name: "Fresh Curd / Milk", category: "Dairy", quantity: 95, unit: "L", reorderLevel: 40, updatedAt: now },
      { id: "inv-06", messId: demoMessId, name: "Onions & Potatoes", category: "Vegetables", quantity: 450, unit: "kg", reorderLevel: 120, updatedAt: now },
      { id: "inv-07", messId: demoMessId, name: "Spices & Condiments", category: "Spices", quantity: 28, unit: "kg", reorderLevel: 10, updatedAt: now },
      { id: "inv-08", messId: demoMessId, name: "Wheat Flour (Atta)", category: "Grains", quantity: 510, unit: "kg", reorderLevel: 150, updatedAt: now }
    ],
    meals,
    preferences: [],
    feedback: [
      {
        id: "fb-demo-01",
        mealId: `meal-${today}-lunch`,
        serviceDate: today,
        mealType: "lunch",
        messId: demoMessId,
        dishId: "dish-03",
        dishName: "Paneer Butter Masala",
        feedbackScope: "dish",
        rating: 5,
        quickTags: ["Taste was good"],
        comments: "Rich gravy and soft paneer, very well balanced.",
        isDemo: true,
        createdAt: now
      },
      {
        id: "fb-demo-02",
        mealId: `meal-${today}-lunch`,
        serviceDate: today,
        mealType: "lunch",
        messId: demoMessId,
        dishId: "dish-01",
        dishName: "Dal Tadka",
        feedbackScope: "dish",
        rating: 4,
        quickTags: ["Taste was good"],
        comments: "Warm and comforting, paired well with steamed rice.",
        isDemo: true,
        createdAt: now
      },
      {
        id: "fb-demo-03",
        mealId: `meal-${yesterday}-dinner`,
        serviceDate: yesterday,
        mealType: "dinner",
        messId: demoMessId,
        dishId: "dish-06",
        dishName: "Aloo Gobi Matar",
        feedbackScope: "dish",
        rating: 2,
        quickTags: ["Too oily", "Quality needs improvement"],
        comments: "Felt a bit heavy on oil; lighter dry roast would be better.",
        isDemo: true,
        createdAt: new Date(Date.now() - 86400000).toISOString()
      },
      {
        id: "fb-demo-04",
        mealId: `meal-${yesterday}-snacks`,
        serviceDate: yesterday,
        mealType: "snacks",
        messId: demoMessId,
        dishId: "dish-15",
        dishName: "Crispy Punjabi Samosa & Chai",
        feedbackScope: "dish",
        rating: 2,
        quickTags: ["Too oily", "Food was not fresh"],
        comments: "Snacks felt overly oily in warm afternoon weather. Fresh sprouts or sandwiches would be nicer.",
        isDemo: true,
        createdAt: new Date(Date.now() - 86400000).toISOString()
      },
      {
        id: "fb-demo-05",
        mealId: `meal-${twoDaysAgo}-breakfast`,
        serviceDate: twoDaysAgo,
        mealType: "breakfast",
        messId: demoMessId,
        dishId: "dish-09",
        dishName: "Idli & Sambar",
        feedbackScope: "dish",
        rating: 5,
        quickTags: ["Taste was good"],
        comments: "Fresh, light and steaming hot sambar!",
        isDemo: true,
        createdAt: new Date(Date.now() - 2 * 86400000).toISOString()
      }
    ],
    wastage: [
      {
        id: "wst-demo-01",
        messId: demoMessId,
        mealId: `meal-${today}-breakfast`,
        serviceDate: today,
        mealType: "breakfast",
        dishName: "Poha with Peanuts & Curry Leaves",
        preparedQuantity: 45,
        consumedQuantity: 41.5,
        remainingQuantity: 3.5,
        discardedQuantity: 2.5,
        wastedQuantity: 2.5,
        wastePercentage: Number(((2.5 / 45) * 100).toFixed(1)),
        unit: "kg",
        wastageReason: "Slightly higher preparation than morning turnout",
        disposalMethod: "discarded",
        isDemo: true,
        recordedAt: now
      },
      {
        id: "wst-demo-02",
        messId: demoMessId,
        mealId: `meal-${yesterday}-lunch`,
        serviceDate: yesterday,
        mealType: "lunch",
        dishName: "Steamed Basmati Rice",
        preparedQuantity: 60,
        consumedQuantity: 54,
        remainingQuantity: 6,
        discardedQuantity: 4,
        wastedQuantity: 4,
        wastePercentage: Number(((4 / 60) * 100).toFixed(1)),
        unit: "kg",
        wastageReason: "Students opted for rotis and raita over extra rice",
        disposalMethod: "reused",
        isDemo: true,
        recordedAt: new Date(Date.now() - 86400000).toISOString()
      },
      {
        id: "wst-demo-03",
        messId: demoMessId,
        mealId: `meal-${yesterday}-dinner`,
        serviceDate: yesterday,
        mealType: "dinner",
        dishName: "Aloo Gobi Matar",
        preparedQuantity: 42,
        consumedQuantity: 29,
        remainingQuantity: 13,
        discardedQuantity: 11,
        wastedQuantity: 11,
        wastePercentage: Number(((11 / 42) * 100).toFixed(1)),
        unit: "kg",
        wastageReason: "Lower student preference due to excess oil",
        disposalMethod: "discarded",
        isDemo: true,
        recordedAt: new Date(Date.now() - 86400000).toISOString()
      },
      {
        id: "wst-demo-04",
        messId: demoMessId,
        mealId: `meal-${twoDaysAgo}-snacks`,
        serviceDate: twoDaysAgo,
        mealType: "snacks",
        dishName: "Crispy Punjabi Samosa & Chai",
        preparedQuantity: 38,
        consumedQuantity: 27,
        remainingQuantity: 11,
        discardedQuantity: 9.5,
        wastedQuantity: 9.5,
        wastePercentage: Number(((9.5 / 38) * 100).toFixed(1)),
        unit: "kg",
        wastageReason: "Over-prepared fried batch in warm weather",
        disposalMethod: "discarded",
        isDemo: true,
        recordedAt: new Date(Date.now() - 2 * 86400000).toISOString()
      }
    ],
    weatherSnapshots: [],
    aiReports: [],
    recommendations: [],
    announcements: [
      {
        id: "ann-01",
        messId: demoMessId,
        title: "Seasonal Hydration & Fresh Fruit Counter",
        content: "Fresh cucumber mint raita and lemon coolers are scheduled alongside afternoon meals.",
        priority: "high",
        createdAt: now
      }
    ],
    notifications: [
      {
        id: "notif-01",
        messId: demoMessId,
        targetRole: "mess_admin",
        title: "Low Stock Alert: Fresh Paneer",
        message: "Fresh Paneer is at 32 kg, below reorder threshold of 40 kg.",
        type: "warning",
        read: false,
        createdAt: now
      }
    ]
  };
}

class DatabaseStore {
  private state: DatabaseState;

  constructor() {
    this.ensureDataDir();
    this.state = this.loadState();
    this.syncAdminFromEnv();
  }

  private ensureDataDir() {
    const dir = path.dirname(DB_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  private migrateLegacyState(parsed: any): DatabaseState {
    const fresh = getInitialState();
    const primaryMess = (parsed.messes || []).find((m: any) => m.id === "mess-jklu-01") || fresh.messes[0];

    // Remove all super_admin and student user accounts; keep only mess_admin accounts
    const adminUsers: AdminUser[] = (parsed.users || [])
      .filter((u: any) => u.role === "mess_admin")
      .map((u: any) => ({
        id: u.id,
        messId: primaryMess.id,
        name: u.name,
        email: u.email,
        passwordHash: u.passwordHash,
        salt: u.salt,
        passwordIterations: u.passwordIterations,
        role: "mess_admin" as const,
        isActive: u.isActive !== false,
        createdAt: u.createdAt || new Date().toISOString()
      }));

    // Merge dishes with defaults so mealCategories & imageUrl exist
    const existingDishes: Dish[] = (parsed.dishes || []).map((d: any) => {
      const def = fresh.dishes.find(fd => fd.id === d.id || fd.name.toLowerCase() === String(d.name).toLowerCase());
      return {
        ...def,
        ...d,
        mealCategories: d.mealCategories || def?.mealCategories || ["lunch", "dinner"],
        imageUrl: d.imageUrl || def?.imageUrl
      };
    });
    for (const def of fresh.dishes) {
      if (!existingDishes.some(d => d.id === def.id || d.name.toLowerCase() === def.name.toLowerCase())) {
        existingDishes.push(def);
      }
    }

    // Ensure meals cover current week if existing meals don't include today
    const today = new Date().toISOString().split("T")[0];
    let meals: Meal[] = (parsed.meals || []).map((m: any) => ({
      ...m,
      messId: primaryMess.id
    }));
    if (!meals.some(m => m.serviceDate === today)) {
      meals = [...fresh.meals, ...meals];
    }

    // Strip any student PII from feedback records
    const feedback: MealFeedback[] = (parsed.feedback || []).map((f: any) => ({
      id: f.id,
      anonymousKeyHash: f.anonymousKeyHash,
      mealId: f.mealId,
      serviceDate: f.serviceDate || today,
      mealType: f.mealType,
      messId: primaryMess.id,
      dishId: f.dishId,
      dishName: f.dishName,
      feedbackScope: f.feedbackScope || (f.dishName ? "dish" : "overall"),
      rating: f.rating,
      quickTags: f.quickTags || [],
      comments: f.comments || "",
      isDemo: f.isDemo ?? (!f.anonymousKeyHash),
      createdAt: f.createdAt
    }));

    const wastage: WastageRecord[] = (parsed.wastage || []).map((w: any) => {
      const prepared = Number(w.preparedQuantity) || 0;
      const consumed = Number(w.consumedQuantity) || 0;
      const remaining = typeof w.remainingQuantity === "number" ? w.remainingQuantity : Math.max(0, prepared - consumed);
      const discarded = typeof w.discardedQuantity === "number" ? w.discardedQuantity : (typeof w.wastedQuantity === "number" ? w.wastedQuantity : remaining);
      return {
        ...w,
        messId: primaryMess.id,
        remainingQuantity: remaining,
        discardedQuantity: discarded,
        wastedQuantity: discarded,
        wastePercentage: prepared > 0 ? Number(((discarded / prepared) * 100).toFixed(1)) : 0,
        unit: w.unit || "kg",
        disposalMethod: w.disposalMethod || "discarded"
      };
    });

    const migrated: DatabaseState = {
      messes: [primaryMess],
      users: adminUsers,
      dishes: existingDishes,
      inventory: (parsed.inventory || fresh.inventory).map((i: any) => ({ ...i, messId: primaryMess.id })),
      meals,
      feedback: Array.isArray(parsed.feedback) ? feedback : fresh.feedback,
      preferences: [],
      wastage: Array.isArray(parsed.wastage) ? wastage : fresh.wastage,
      weatherSnapshots: parsed.weatherSnapshots || [],
      aiReports: parsed.aiReports || [],
      recommendations: parsed.recommendations || [],
      announcements: parsed.announcements || fresh.announcements,
      notifications: (parsed.notifications || fresh.notifications).filter((n: any) => n.targetRole !== "super_admin")
    };

    this.saveState(migrated);
    return migrated;
  }

  private loadState(): DatabaseState {
    try {
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, "utf8");
        const parsed = JSON.parse(raw);
        return this.migrateLegacyState(parsed);
      }
    } catch (e) {
      console.warn("Failed to parse database store, initializing fresh state:", e);
    }
    const initial = getInitialState();
    this.saveState(initial);
    return initial;
  }

  private syncAdminFromEnv() {
    if (env.ADMIN_PASSWORD && env.ADMIN_PASSWORD.trim().length >= 12) {
      const targetEmail = (env.ADMIN_EMAIL || "admin@jklu.edu.in").toLowerCase();
      const existing = this.state.users.find(u => u.email.toLowerCase() === targetEmail);
      const { hash, salt, iterations } = createPasswordHash(env.ADMIN_PASSWORD.trim());
      if (!existing) {
        this.state.users.push({
          id: "usr-admin-01",
          messId: this.state.messes[0]?.id || "mess-jklu-01",
          name: env.ADMIN_NAME || "Chef Rajesh Kumar",
          email: targetEmail,
          passwordHash: hash,
          salt,
          passwordIterations: iterations,
          role: "mess_admin",
          isActive: true,
          createdAt: new Date().toISOString()
        });
        this.saveState(this.state);
      }
    } else if (this.state.users.length === 0) {
      console.warn(
        "[NourishNet] No Mess Admin account found. Set ADMIN_EMAIL and ADMIN_PASSWORD in the project .env or run: npm run seed:admin --workspace backend"
      );
    }
  }

  private saveState(state: DatabaseState) {
    try {
      this.ensureDataDir();
      fs.writeFileSync(DB_FILE, JSON.stringify(state, null, 2), "utf8");
    } catch (e) {
      console.error("Failed to write database store:", e);
    }
  }

  public get<K extends keyof DatabaseState>(key: K): DatabaseState[K] {
    return this.state[key];
  }

  public getPrimaryMessId(): string {
    return this.state.messes[0]?.id || "mess-jklu-01";
  }

  public update<K extends keyof DatabaseState>(key: K, updater: (val: DatabaseState[K]) => DatabaseState[K]): DatabaseState[K] {
    this.state[key] = updater(this.state[key]);
    this.saveState(this.state);
    return this.state[key];
  }

  public mutate(mutator: (state: DatabaseState) => void) {
    mutator(this.state);
    this.saveState(this.state);
  }
}

export const dbStore = new DatabaseStore();
