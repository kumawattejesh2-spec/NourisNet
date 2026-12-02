import { dbStore, StudentPreference, User } from "../config/store";
import { AppError } from "../utils/AppError";

export const studentService = {
  async getPreferences(userId: string, messId: string) {
    let pref = dbStore.get("preferences").find(p => p.userId === userId);
    if (!pref) {
      pref = {
        userId,
        messId,
        isVegetarian: true,
        isVegan: false,
        isJain: false,
        lessSpicy: false,
        lessOily: false,
        preferredDishIds: [],
        dislikedDishIds: [],
        favoriteIngredients: [],
        dislikedIngredients: [],
        updatedAt: new Date().toISOString()
      };
      dbStore.mutate(state => state.preferences.push(pref!));
    }
    return pref;
  },

  async updatePreferences(userId: string, messId: string, data: Partial<StudentPreference>) {
    let updated: StudentPreference | null = null;
    dbStore.mutate(state => {
      const idx = state.preferences.findIndex(p => p.userId === userId);
      if (idx !== -1) {
        state.preferences[idx] = { ...state.preferences[idx], ...data, updatedAt: new Date().toISOString() };
        updated = state.preferences[idx];
      } else {
        const newPref: StudentPreference = {
          userId,
          messId,
          isVegetarian: data.isVegetarian ?? true,
          isVegan: data.isVegan ?? false,
          isJain: data.isJain ?? false,
          lessSpicy: data.lessSpicy ?? false,
          lessOily: data.lessOily ?? false,
          preferredDishIds: data.preferredDishIds || [],
          dislikedDishIds: data.dislikedDishIds || [],
          favoriteIngredients: data.favoriteIngredients || [],
          dislikedIngredients: data.dislikedIngredients || [],
          updatedAt: new Date().toISOString()
        };
        state.preferences.push(newPref);
        updated = newPref;
      }
    });
    return updated;
  },

  async updateProfile(userId: string, data: { name?: string; studentId?: string; course?: string; section?: string; hostel?: string }) {
    let updatedUser: User | null = null;
    dbStore.mutate(state => {
      const idx = state.users.findIndex(u => u.id === userId);
      if (idx !== -1) {
        state.users[idx] = { ...state.users[idx], ...data };
        updatedUser = state.users[idx];
      }
    });
    if (!updatedUser) { throw new AppError("User not found", 404, "NOT_FOUND"); }
    const user: User = updatedUser;
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      studentId: user.studentId,
      course: user.course,
      section: user.section,
      hostel: user.hostel
    };
  },

  async getDiningActivity(userId: string) {
    const feedbackList = dbStore.get("feedback").filter(f => f.userId === userId);
    const meals = dbStore.get("meals");
    return {
      totalMealsRated: feedbackList.length,
      averageRatingGiven: feedbackList.length ? Number((feedbackList.reduce((acc, f) => acc + f.rating, 0) / feedbackList.length).toFixed(1)) : 0,
      recentFeedback: feedbackList.slice(0, 10),
      totalAvailableMeals: meals.length
    };
  }
};
