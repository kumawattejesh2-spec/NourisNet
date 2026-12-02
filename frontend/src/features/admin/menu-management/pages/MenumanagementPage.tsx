import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  Trash2,
  CheckCircle2,
  Sparkles,
  Edit3,
  Send,
  FileText,
  Search,
  CalendarDays,
  Utensils,
  Coffee,
  Sun,
  Moon,
  Clock,
  Package,
  X,
  RefreshCw,
  ChefHat,
  Eye,
  ChevronRight,
  AlertCircle,
} from "lucide-react";

import { apiRequest } from "../../../../api/client";
import { useToast } from "../../../../app/ToastContext";

interface Dish {
  id: string;
  name: string;
  category: string;
  mealCategories?: string[];
  description: string;
  imageUrl?: string;
  dietaryTags?: string[];
}

interface Meal {
  id: string;
  serviceDate: string;
  mealType: "breakfast" | "lunch" | "snacks" | "dinner";
  status: "draft" | "published" | "archived";
  timing?: string;
  dishes: Array<{
    dishId: string;
    dishName: string;
    category: string;
    plannedQuantity?: number;
  }>;
}

const MEAL_ORDER: Record<string, number> = {
  breakfast: 0,
  lunch: 1,
  snacks: 2,
  dinner: 3,
};

const MEAL_CONFIG = {
  breakfast: {
    label: "Breakfast",
    time: "7:30 AM – 9:30 AM",
    icon: Coffee,
    color: "bg-amber-50 text-amber-700",
  },
  lunch: {
    label: "Lunch",
    time: "12:30 PM – 2:30 PM",
    icon: Sun,
    color: "bg-orange-50 text-orange-700",
  },
  snacks: {
    label: "Evening Snacks",
    time: "4:45 PM – 5:45 PM",
    icon: Utensils,
    color: "bg-purple-50 text-purple-700",
  },
  dinner: {
    label: "Dinner",
    time: "7:30 PM – 9:30 PM",
    icon: Moon,
    color: "bg-blue-50 text-blue-700",
  },
};

type MealType = keyof typeof MEAL_CONFIG;

function getLocalDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getWeekDates(): string[] {
  const now = new Date();
  const day = now.getDay();
  const diff = day === 0 ? -6 : 1 - day;

  const monday = new Date(now);
  monday.setDate(now.getDate() + diff);

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);
    return getLocalDate(date);
  });
}

function formatDate(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

export function MenumanagementPage() {
  const { showToast } = useToast();

  const today = getLocalDate();

  const [meals, setMeals] = useState<Meal[]>([]);
  const [dishes, setDishes] = useState<Dish[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [selectedDay, setSelectedDay] = useState(today);

  const [showMealForm, setShowMealForm] = useState(false);
  const [showDishForm, setShowDishForm] = useState(false);

  const [editingMealId, setEditingMealId] = useState<string | null>(null);

  const [serviceDate, setServiceDate] = useState(today);
  const [mealType, setMealType] = useState<MealType>("lunch");
  const [timing, setTiming] = useState(MEAL_CONFIG.lunch.time);

  const [selectedDishes, setSelectedDishes] = useState<string[]>([]);
  const [dishSearch, setDishSearch] = useState("");

  const [dishForm, setDishForm] = useState({
    name: "",
    category: "main",
    description: "",
    imageUrl: "",
    dietaryTags: "Vegetarian",
  });

  const weekDates = useMemo(() => {
    const dates = new Set([
      ...getWeekDates(),
      ...meals.map((meal) => meal.serviceDate),
    ]);

    return Array.from(dates).sort();
  }, [meals]);

  const dayMeals = useMemo(
    () =>
      meals
        .filter((meal) => meal.serviceDate === selectedDay)
        .sort(
          (a, b) =>
            (MEAL_ORDER[a.mealType] ?? 9) -
            (MEAL_ORDER[b.mealType] ?? 9)
        ),
    [meals, selectedDay]
  );

  const publishedCount = meals.filter(
    (meal) => meal.status === "published"
  ).length;

  const draftCount = meals.filter(
    (meal) => meal.status === "draft"
  ).length;

  const filteredDishes = dishes.filter((dish) =>
    dish.name.toLowerCase().includes(dishSearch.toLowerCase())
  );

  const loadData = async () => {
    setLoading(true);

    try {
      const [mealsRes, dishesRes] = await Promise.all([
        apiRequest<{ data: { meals: Meal[] } }>("/admin/menu"),
        apiRequest<{ data: { dishes: Dish[] } }>("/admin/dishes"),
      ]);

      setMeals(mealsRes.data?.meals || []);
      setDishes(dishesRes.data?.dishes || []);
    } catch (error: any) {
      showToast(error?.message || "Failed to load menu data", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openNewMealFor = (date: string, type: MealType) => {
    const existing = meals.find(
      (meal) => meal.serviceDate === date && meal.mealType === type
    );

    setEditingMealId(existing?.id || null);
    setServiceDate(date);
    setMealType(type);

    setTiming(existing?.timing || MEAL_CONFIG[type].time);

    setSelectedDishes(
      existing ? existing.dishes.map((dish) => dish.dishId) : []
    );

    setShowMealForm(true);
  };

  const saveMeal = async (status: "published" | "draft") => {
    if (selectedDishes.length === 0) {
      showToast("Select at least one dish.", "error");
      return;
    }

    const chosen = dishes
      .filter((dish) => selectedDishes.includes(dish.id))
      .map((dish) => ({
        dishId: dish.id,
        dishName: dish.name,
        category: dish.category,
        plannedQuantity: 400,
      }));

    setSaving(true);

    try {
      const payload = {
        serviceDate,
        mealType,
        timing,
        status,
        dishes: chosen,
      };

      if (editingMealId) {
        await apiRequest(`/admin/menu/${editingMealId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest("/admin/menu", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }

      showToast(
        status === "published"
          ? "Meal published successfully."
          : "Meal saved as draft.",
        "success"
      );

      setShowMealForm(false);
      setEditingMealId(null);
      setSelectedDishes([]);

      await loadData();
    } catch (error: any) {
      showToast(error?.message || "Failed to save meal", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (meal: Meal) => {
    const nextStatus =
      meal.status === "published" ? "draft" : "published";

    try {
      await apiRequest(`/admin/menu/${meal.id}`, {
        method: "PUT",
        body: JSON.stringify({ status: nextStatus }),
      });

      showToast(
        nextStatus === "published"
          ? "Meal published to student portal."
          : "Meal moved to draft.",
        "success"
      );

      await loadData();
    } catch (error: any) {
      showToast(error?.message || "Failed to update status", "error");
    }
  };

  const handleDeleteMeal = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this meal?")) {
      return;
    }

    try {
      await apiRequest(`/admin/menu/${id}`, {
        method: "DELETE",
      });

      showToast("Meal removed successfully.", "info");
      await loadData();
    } catch (error: any) {
      showToast(error?.message || "Failed to delete meal", "error");
    }
  };

  const handleAddDish = async (e: React.FormEvent) => {
    e.preventDefault();

    setSaving(true);

    try {
      await apiRequest("/admin/dishes", {
        method: "POST",
        body: JSON.stringify({
          name: dishForm.name,
          category: dishForm.category,
          description: dishForm.description,
          imageUrl: dishForm.imageUrl || undefined,
          dietaryTags: dishForm.dietaryTags
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean),
        }),
      });

      showToast(`"${dishForm.name}" added to dish catalog.`, "success");

      setDishForm({
        name: "",
        category: "main",
        description: "",
        imageUrl: "",
        dietaryTags: "Vegetarian",
      });

      setShowDishForm(false);

      await loadData();
    } catch (error: any) {
      showToast(error?.message || "Failed to add dish", "error");
    } finally {
      setSaving(false);
    }
  };

  const toggleDish = (id: string) => {
    setSelectedDishes((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  return (
    <div className="space-y-7 pb-8">

      {/* HEADER */}

      <section className="flex flex-col xl:flex-row xl:items-end xl:justify-between gap-5">
        <div>
          <div className="flex items-center gap-2 text-[#245B45] mb-2">
            <CalendarDays size={15} />
            <span className="text-[11px] font-extrabold tracking-[0.16em] uppercase">
              Mess Operations / Menu Planner
            </span>
          </div>

          <h1 className="font-['Manrope'] font-extrabold text-3xl text-[#173D30] tracking-tight">
            Menu Management
          </h1>

          <p className="text-sm text-[#75847B] mt-2 max-w-2xl">
            Plan, organise and publish daily meals for the entire campus.
            Manage your weekly menu from one place.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setShowDishForm(!showDishForm)}
            className="inline-flex items-center gap-2 bg-white border border-[#DCE6DE] hover:bg-[#F4F8F4] text-[#245B45] px-4 py-3 rounded-xl text-xs font-bold transition"
          >
            <Plus size={16} />
            Add New Dish
          </button>

          <button
            onClick={() => openNewMealFor(selectedDay, "lunch")}
            className="inline-flex items-center gap-2 bg-[#245B45] hover:bg-[#173D30] text-white px-5 py-3 rounded-xl text-xs font-bold shadow-md shadow-[#245B45]/10 transition"
          >
            <Plus size={16} />
            Schedule Meal
          </button>
        </div>
      </section>

      {/* STATS */}

      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

        <div className="bg-white border border-[#E5ECE6] rounded-2xl p-5">
          <div className="flex justify-between items-center">
            <span className="text-xs text-[#78877E] font-semibold">
              Total Scheduled Meals
            </span>
            <CalendarDays size={19} className="text-[#245B45]" />
          </div>

          <h2 className="text-3xl font-extrabold text-[#173D30] mt-4">
            {meals.length}
          </h2>

          <p className="text-[11px] text-[#8A978F] mt-1">
            Across available dates
          </p>
        </div>

        <div className="bg-white border border-[#E5ECE6] rounded-2xl p-5">
          <div className="flex justify-between items-center">
            <span className="text-xs text-[#78877E] font-semibold">
              Published Meals
            </span>
            <CheckCircle2 size={19} className="text-emerald-600" />
          </div>

          <h2 className="text-3xl font-extrabold text-[#173D30] mt-4">
            {publishedCount}
          </h2>

          <p className="text-[11px] text-[#8A978F] mt-1">
            Visible to students
          </p>
        </div>

        <div className="bg-white border border-[#E5ECE6] rounded-2xl p-5">
          <div className="flex justify-between items-center">
            <span className="text-xs text-[#78877E] font-semibold">
              Draft Meals
            </span>
            <FileText size={19} className="text-amber-600" />
          </div>

          <h2 className="text-3xl font-extrabold text-[#173D30] mt-4">
            {draftCount}
          </h2>

          <p className="text-[11px] text-[#8A978F] mt-1">
            Awaiting publication
          </p>
        </div>

        <div className="bg-white border border-[#E5ECE6] rounded-2xl p-5">
          <div className="flex justify-between items-center">
            <span className="text-xs text-[#78877E] font-semibold">
              Dish Catalog
            </span>
            <Package size={19} className="text-purple-600" />
          </div>

          <h2 className="text-3xl font-extrabold text-[#173D30] mt-4">
            {dishes.length}
          </h2>

          <p className="text-[11px] text-[#8A978F] mt-1">
            Available dishes
          </p>
        </div>

      </section>

      {/* AI BANNER */}

      <section className="relative overflow-hidden bg-[#173D30] rounded-2xl p-5 sm:p-6">
        <div className="absolute -right-10 -top-16 w-56 h-56 rounded-full bg-white/5 blur-2xl" />

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex gap-4">
            <div className="w-11 h-11 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
              <Sparkles size={22} className="text-emerald-300" />
            </div>

            <div>
              <span className="text-[10px] font-bold tracking-[0.16em] text-emerald-300 uppercase">
                Intelligent Menu Planning
              </span>

              <h3 className="text-white font-bold text-lg mt-1">
                Make better menu decisions
              </h3>

              <p className="text-xs text-white/65 mt-1 max-w-xl">
                Review student feedback, weather information and food wastage
                insights before approving your next menu.
              </p>
            </div>
          </div>

          <Link
            to="/admin/recommendations"
            className="inline-flex items-center justify-center gap-2 bg-white text-[#173D30] hover:bg-emerald-50 px-5 py-3 rounded-xl text-xs font-bold transition shrink-0"
          >
            <Sparkles size={15} />
            Explore Recommendations
            <ChevronRight size={15} />
          </Link>
        </div>
      </section>

      {/* DISH CATALOG FORM */}

      {showDishForm && (
        <form
          onSubmit={handleAddDish}
          className="bg-white border border-[#DCE6DE] rounded-2xl p-6 space-y-5 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] text-[#245B45] font-bold tracking-wider uppercase">
                Dish Library
              </span>
              <h3 className="text-lg font-bold text-[#173D30] mt-1">
                Add New Dish
              </h3>
            </div>

            <button
              type="button"
              onClick={() => setShowDishForm(false)}
              className="p-2 rounded-lg hover:bg-[#F3F6F3]"
            >
              <X size={19} />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <label className="space-y-2">
              <span className="text-xs font-semibold text-[#52635A]">
                Dish Name *
              </span>

              <input
                required
                value={dishForm.name}
                onChange={(e) =>
                  setDishForm({ ...dishForm, name: e.target.value })
                }
                placeholder="e.g. Palak Paneer"
                className="w-full px-4 py-3 border border-[#DCE6DE] rounded-xl text-sm outline-none focus:border-[#245B45]"
              />
            </label>

            <label className="space-y-2">
              <span className="text-xs font-semibold text-[#52635A]">
                Category
              </span>

              <select
                value={dishForm.category}
                onChange={(e) =>
                  setDishForm({ ...dishForm, category: e.target.value })
                }
                className="w-full px-4 py-3 border border-[#DCE6DE] rounded-xl text-sm bg-white outline-none"
              >
                <option value="breakfast">Breakfast</option>
                <option value="main">Main Course</option>
                <option value="rice">Rice</option>
                <option value="bread">Bread / Roti</option>
                <option value="side">Side / Raita</option>
                <option value="snacks">Snacks</option>
                <option value="dessert">Dessert</option>
              </select>
            </label>

            <label className="space-y-2">
              <span className="text-xs font-semibold text-[#52635A]">
                Dietary Tags
              </span>

              <input
                value={dishForm.dietaryTags}
                onChange={(e) =>
                  setDishForm({ ...dishForm, dietaryTags: e.target.value })
                }
                placeholder="Vegetarian, Jain"
                className="w-full px-4 py-3 border border-[#DCE6DE] rounded-xl text-sm outline-none"
              />
            </label>

            <label className="space-y-2">
              <span className="text-xs font-semibold text-[#52635A]">
                Image URL
              </span>

              <input
                type="url"
                value={dishForm.imageUrl}
                onChange={(e) =>
                  setDishForm({ ...dishForm, imageUrl: e.target.value })
                }
                placeholder="https://..."
                className="w-full px-4 py-3 border border-[#DCE6DE] rounded-xl text-sm outline-none"
              />
            </label>
          </div>

          <label className="block space-y-2">
            <span className="text-xs font-semibold text-[#52635A]">
              Description
            </span>

            <textarea
              value={dishForm.description}
              onChange={(e) =>
                setDishForm({ ...dishForm, description: e.target.value })
              }
              rows={2}
              placeholder="Write a short description..."
              className="w-full px-4 py-3 border border-[#DCE6DE] rounded-xl text-sm outline-none resize-none"
            />
          </label>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={saving}
              className="bg-[#245B45] hover:bg-[#173D30] text-white px-5 py-3 rounded-xl text-xs font-bold disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Dish"}
            </button>

            <button
              type="button"
              onClick={() => setShowDishForm(false)}
              className="border border-[#DCE6DE] px-5 py-3 rounded-xl text-xs font-bold"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* MEAL FORM */}

      {showMealForm && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveMeal("published");
          }}
          className="bg-white border border-[#B9D2C0] rounded-2xl p-6 space-y-6 shadow-lg shadow-[#245B45]/5"
        >
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold text-[#245B45] tracking-wider uppercase">
                Menu Scheduler
              </span>

              <h3 className="text-lg font-bold text-[#173D30] mt-1">
                {editingMealId ? "Edit Scheduled Meal" : "Create New Meal"}
              </h3>
            </div>

            <button
              type="button"
              onClick={() => setShowMealForm(false)}
              className="p-2 rounded-lg hover:bg-[#F3F6F3]"
            >
              <X size={19} />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="space-y-2">
              <span className="text-xs font-semibold text-[#52635A]">
                Service Date
              </span>

              <input
                type="date"
                value={serviceDate}
                onChange={(e) => setServiceDate(e.target.value)}
                required
                className="w-full px-4 py-3 border border-[#DCE6DE] rounded-xl text-sm"
              />
            </label>

            <label className="space-y-2">
              <span className="text-xs font-semibold text-[#52635A]">
                Meal Type
              </span>

              <select
                value={mealType}
                onChange={(e) => {
                  const type = e.target.value as MealType;
                  setMealType(type);
                  setTiming(MEAL_CONFIG[type].time);
                }}
                className="w-full px-4 py-3 border border-[#DCE6DE] rounded-xl text-sm bg-white"
              >
                {Object.entries(MEAL_CONFIG).map(([key, value]) => (
                  <option key={key} value={key}>
                    {value.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-2">
              <span className="text-xs font-semibold text-[#52635A]">
                Serving Timing
              </span>

              <input
                value={timing}
                onChange={(e) => setTiming(e.target.value)}
                className="w-full px-4 py-3 border border-[#DCE6DE] rounded-xl text-sm"
              />
            </label>
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div>
                <h4 className="text-sm font-bold text-[#173D30]">
                  Select Dishes
                </h4>

                <p className="text-xs text-[#829087] mt-1">
                  {selectedDishes.length} dish(es) selected
                </p>
              </div>

              <div className="relative">
                <Search
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#829087]"
                />

                <input
                  value={dishSearch}
                  onChange={(e) => setDishSearch(e.target.value)}
                  placeholder="Search dishes..."
                  className="pl-9 pr-3 py-2.5 border border-[#DCE6DE] rounded-xl text-xs outline-none"
                />
              </div>
            </div>

            {filteredDishes.length ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-64 overflow-y-auto pr-1">
                {filteredDishes.map((dish) => {
                  const checked = selectedDishes.includes(dish.id);

                  return (
                    <label
                      key={dish.id}
                      className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition ${
                        checked
                          ? "bg-[#EAF3EC] border-[#245B45]"
                          : "bg-white border-[#E2EAE3] hover:border-[#A9C4AF]"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleDish(dish.id)}
                        className="accent-[#245B45] w-4 h-4"
                      />

                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#173D30] truncate">
                          {dish.name}
                        </p>

                        <p className="text-[10px] text-[#829087] mt-1">
                          {dish.category}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
            ) : (
              <div className="border border-dashed border-[#DCE5DC] rounded-xl p-8 text-center">
                <Package
                  size={25}
                  className="mx-auto text-[#A0AEA4] mb-2"
                />

                <p className="text-sm font-semibold text-[#52635A]">
                  No dishes found
                </p>

                <p className="text-xs text-[#829087] mt-1">
                  Add dishes to your catalog first.
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-3 pt-4 border-t border-[#EDF1ED]">
            <button
              type="button"
              disabled={saving}
              onClick={() => saveMeal("published")}
              className="inline-flex items-center gap-2 bg-[#245B45] hover:bg-[#173D30] text-white px-5 py-3 rounded-xl text-xs font-bold disabled:opacity-50"
            >
              <Send size={14} />
              Publish to Students
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => saveMeal("draft")}
              className="inline-flex items-center gap-2 border border-[#DCE6DE] hover:bg-[#F7F9F7] text-[#173D30] px-5 py-3 rounded-xl text-xs font-bold disabled:opacity-50"
            >
              <FileText size={14} />
              Save as Draft
            </button>
          </div>
        </form>
      )}

      {/* WEEKLY CALENDAR */}

      <section className="bg-white border border-[#E5ECE6] rounded-2xl p-5 sm:p-6">

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <span className="text-[10px] font-bold tracking-wider text-[#245B45] uppercase">
              Weekly Planner
            </span>

            <h3 className="text-lg font-bold text-[#173D30] mt-1">
              Select a Date
            </h3>

            <p className="text-xs text-[#829087] mt-1">
              Choose a day to manage its meal schedule.
            </p>
          </div>

          <button
            onClick={loadData}
            disabled={loading}
            className="inline-flex items-center gap-2 border border-[#DCE6DE] px-3 py-2.5 rounded-xl text-xs font-bold text-[#245B45]"
          >
            <RefreshCw
              size={14}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2">
          {weekDates.map((date) => {
            const active = date === selectedDay;

            const count = meals.filter(
              (meal) => meal.serviceDate === date
            ).length;

            return (
              <button
                key={date}
                onClick={() => setSelectedDay(date)}
                className={`min-w-[90px] px-4 py-3 rounded-xl border text-center transition ${
                  active
                    ? "bg-[#245B45] text-white border-[#245B45] shadow-md"
                    : "bg-white border-[#E5ECE6] text-[#52635A] hover:bg-[#F5F8F5]"
                }`}
              >
                <span className="block text-[10px] font-semibold uppercase">
                  {new Date(`${date}T12:00:00`).toLocaleDateString(
                    "en-IN",
                    { weekday: "short" }
                  )}
                </span>

                <span className="block text-xl font-extrabold mt-1">
                  {new Date(`${date}T12:00:00`).getDate()}
                </span>

                <span
                  className={`inline-block mt-1 text-[9px] px-2 py-0.5 rounded-full ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-[#EAF3EC] text-[#245B45]"
                  }`}
                >
                  {count} meals
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 mt-4 text-xs text-[#829087]">
          <CalendarDays size={14} />
          {formatDate(selectedDay)}
        </div>
      </section>

      {/* MEAL CARDS */}

      <section>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold text-[#173D30]">
              Daily Meal Schedule
            </h3>

            <p className="text-xs text-[#829087] mt-1">
              Manage meals for the selected date.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {(Object.keys(MEAL_CONFIG) as MealType[]).map((slot) => {
            const config = MEAL_CONFIG[slot];
            const Icon = config.icon;

            const meal = dayMeals.find(
              (item) => item.mealType === slot
            );

            return (
              <div
                key={slot}
                className="bg-white border border-[#E5ECE6] rounded-2xl p-5 flex flex-col min-h-[280px] hover:border-[#B8CEBD] hover:shadow-md transition-all"
              >
                <div className="flex items-center justify-between mb-4">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${config.color}`}
                  >
                    <Icon size={19} />
                  </div>

                  {meal ? (
                    <span
                      className={`text-[9px] font-extrabold px-2.5 py-1 rounded-full ${
                        meal.status === "published"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {meal.status.toUpperCase()}
                    </span>
                  ) : (
                    <span className="text-[10px] text-[#A0AEA4]">
                      NOT SCHEDULED
                    </span>
                  )}
                </div>

                <h4 className="text-base font-bold text-[#173D30]">
                  {config.label}
                </h4>

                <p className="flex items-center gap-1.5 text-[11px] text-[#829087] mt-1">
                  <Clock size={12} />
                  {meal?.timing || config.time}
                </p>

                <div className="flex-1 mt-5">
                  {meal ? (
                    <div className="space-y-2">
                      {meal.dishes.map((dish, index) => (
                        <div
                          key={`${dish.dishId}-${index}`}
                          className="flex items-center gap-2 text-xs text-[#52635A]"
                        >
                          <CheckCircle2
                            size={13}
                            className="text-[#245B45] shrink-0"
                          />
                          <span>{dish.dishName}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="h-full min-h-[75px] flex flex-col items-center justify-center border border-dashed border-[#E0E8E1] rounded-xl">
                      <Utensils
                        size={20}
                        className="text-[#B0BDB3] mb-2"
                      />

                      <p className="text-[11px] text-[#829087]">
                        No meal scheduled
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 mt-5 pt-4 border-t border-[#EDF1ED]">
                  <button
                    onClick={() => openNewMealFor(selectedDay, slot)}
                    className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#245B45] hover:underline"
                  >
                    <Edit3 size={13} />
                    {meal ? "Edit" : "Schedule"}
                  </button>

                  {meal && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleTogglePublish(meal)}
                        className="text-[10px] font-bold text-[#245B45] hover:underline"
                      >
                        {meal.status === "published"
                          ? "Unpublish"
                          : "Publish"}
                      </button>

                      <button
                        onClick={() => handleDeleteMeal(meal.id)}
                        className="p-1.5 rounded-lg text-red-500 hover:bg-red-50"
                        aria-label="Delete meal"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* DISH CATALOG */}

      <section className="bg-white border border-[#E5ECE6] rounded-2xl p-5 sm:p-6">

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EAF3EC] text-[#245B45] flex items-center justify-center">
              <ChefHat size={20} />
            </div>

            <div>
              <h3 className="font-bold text-[#173D30]">
                Dish Catalog
              </h3>

              <p className="text-xs text-[#829087] mt-1">
                {dishes.length} dishes available in your library
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowDishForm(!showDishForm)}
            className="inline-flex items-center gap-2 text-xs font-bold text-[#245B45] border border-[#DCE6DE] px-4 py-2.5 rounded-xl hover:bg-[#F5F8F5]"
          >
            <Plus size={15} />
            Add Dish
          </button>
        </div>

        {dishes.length ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {dishes.slice(0, 6).map((dish) => (
              <div
                key={dish.id}
                className="flex items-center gap-3 p-3 rounded-xl bg-[#F8FAF7] border border-[#EDF1ED]"
              >
                {dish.imageUrl ? (
                  <img
                    src={dish.imageUrl}
                    alt={dish.name}
                    className="w-12 h-12 rounded-xl object-cover"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-[#EAF3EC] flex items-center justify-center text-[#245B45]">
                    <Utensils size={19} />
                  </div>
                )}

                <div className="min-w-0">
                  <h4 className="text-xs font-bold text-[#173D30] truncate">
                    {dish.name}
                  </h4>

                  <p className="text-[10px] text-[#829087] mt-1 capitalize">
                    {dish.category}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="border border-dashed border-[#DCE5DC] rounded-xl p-8 text-center">
            <Package
              size={28}
              className="mx-auto text-[#A0AEA4] mb-3"
            />

            <p className="text-sm font-semibold text-[#52635A]">
              Your dish catalog is empty
            </p>

            <p className="text-xs text-[#829087] mt-1">
              Add your first dish to start creating menus.
            </p>
          </div>
        )}

        {dishes.length > 6 && (
          <p className="text-xs text-[#829087] mt-4">
            Showing 6 of {dishes.length} available dishes.
          </p>
        )}
      </section>

      {/* FOOTER */}

      <div className="flex flex-wrap justify-between gap-2 border-t border-[#E5ECE6] pt-5">
        <p className="text-[11px] text-[#829087]">
          NourishNet · Menu Operations
        </p>

        <p className="text-[11px] text-[#829087]">
          Changes are managed through the existing menu API.
        </p>
      </div>

    </div>
  );
}