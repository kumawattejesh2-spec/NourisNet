import { useState } from "react";
import {
  LayoutDashboard,
  Utensils,
  CalendarDays,
  Heart,
  MessageSquare,
  User,
  Settings,
  LogOut,
  Search,
  Bell,
  ChevronDown,
  ArrowUpRight,
  Star,
  Leaf,
  Sparkles,
  Clock,
  Menu,
  X,
  Coffee,
  Sun,
  Moon,
  CheckCircle2,
  ThumbsUp,
  Send,
  Smile,
} from "lucide-react";

interface StudentDashboardProps {
  onLogout: () => void;
}

const menuItems = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "Today's Menu", icon: Utensils },
  { name: "Weekly Menu", icon: CalendarDays },
  { name: "Mess Pulse", icon: MessageSquare },
  { name: "Preferences", icon: Heart },
  { name: "My Profile", icon: User },
];

const meals = [
  {
    time: "BREAKFAST",
    timing: "7:30 AM – 9:30 AM",
    icon: Coffee,
    foods: ["Poha", "Bread & Butter", "Milk", "Seasonal Fruit"],
    status: "Completed",
  },
  {
    time: "LUNCH",
    timing: "12:30 PM – 2:30 PM",
    icon: Sun,
    foods: ["Dal Tadka", "Steamed Rice", "Paneer Sabzi", "Fresh Salad"],
    status: "Serving Soon",
  },
  {
    time: "DINNER",
    timing: "7:30 PM – 9:30 PM",
    icon: Moon,
    foods: ["Chapati", "Mix Veg", "Dal", "Curd"],
    status: "Upcoming",
  },
];

const weeklyMenu = [
  {
    day: "Monday",
    breakfast: "Poha, Milk, Banana",
    lunch: "Dal Rice, Paneer Sabzi",
    dinner: "Chapati, Mix Veg",
  },
  {
    day: "Tuesday",
    breakfast: "Aloo Paratha, Curd",
    lunch: "Dal Tadka, Rice, Salad",
    dinner: "Chapati, Seasonal Veg",
  },
  {
    day: "Wednesday",
    breakfast: "Idli, Sambhar",
    lunch: "Rajma Rice, Salad",
    dinner: "Chapati, Dal Fry",
  },
  {
    day: "Thursday",
    breakfast: "Sandwich, Milk",
    lunch: "Chole Rice, Curd",
    dinner: "Chapati, Paneer Sabzi",
  },
  {
    day: "Friday",
    breakfast: "Poha, Tea",
    lunch: "Kadhi Rice, Salad",
    dinner: "Chapati, Mix Veg",
  },
  {
    day: "Saturday",
    breakfast: "Pav Bhaji, Milk",
    lunch: "Dal Rice, Seasonal Veg",
    dinner: "Chapati, Pulao",
  },
  {
    day: "Sunday",
    breakfast: "Paratha, Curd",
    lunch: "Special Thali",
    dinner: "Veg Pulao, Raita",
  },
];

const feedbackReasons = [
  "Good taste",
  "Too spicy",
  "Too oily",
  "Less quantity",
  "Too repetitive",
];

const preferenceOptions = [
  "Less Spicy Food",
  "More Vegetables",
  "Less Oil",
  "High Protein Meals",
  "More Fruits",
  "Light Dinner",
];

export default function StudentDashboard({
  onLogout,
}: StudentDashboardProps) {
  const [activePage, setActivePage] = useState("Overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [selectedReasons, setSelectedReasons] = useState<string[]>([]);
  const [selectedPreferences, setSelectedPreferences] = useState<string[]>([]);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

  const today = new Date();

  const formattedDate = today.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  const greeting =
    today.getHours() < 12
      ? "Good morning"
      : today.getHours() < 17
      ? "Good afternoon"
      : "Good evening";

  const toggleReason = (reason: string) => {
    setSelectedReasons((previous) =>
      previous.includes(reason)
        ? previous.filter((item) => item !== reason)
        : [...previous, reason]
    );
  };

  const togglePreference = (preference: string) => {
    setSelectedPreferences((previous) =>
      previous.includes(preference)
        ? previous.filter((item) => item !== preference)
        : [...previous, preference]
    );
  };

  const submitFeedback = () => {
    if (!rating) return;

    setFeedbackSubmitted(true);
  };

  const renderContent = () => {
    switch (activePage) {
      case "Today's Menu":
        return (
          <section className="student-section">
            <div className="student-welcome">
              <div>
                <span className="section-label">FRESH FROM THE MESS</span>
                <h1>Today's Menu 🍽️</h1>
                <p>Discover what's being served on campus today.</p>
              </div>
              <div className="student-date">
                <CalendarDays size={17} />
                {formattedDate}
              </div>
            </div>

            <div className="student-meal-grid">
              {meals.map((meal) => {
                const Icon = meal.icon;

                return (
                  <div className="student-meal-card" key={meal.time}>
                    <div className="student-meal-top">
                      <Icon size={23} />
                      <span>{meal.status}</span>
                    </div>

                    <h3>{meal.time}</h3>
                    <p>{meal.timing}</p>

                    <div className="student-food-list">
                      {meal.foods.map((food) => (
                        <div key={food}>
                          <span>{food}</span>
                          <CheckCircle2 size={16} />
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="student-panel" style={{ marginTop: 24 }}>
              <div className="student-panel-heading">
                <div>
                  <h3>Enjoying your meals?</h3>
                  <p>Your feedback helps improve the mess experience.</p>
                </div>
                <button onClick={() => setActivePage("Mess Pulse")}>
                  Rate Food <ArrowUpRight size={15} />
                </button>
              </div>
            </div>
          </section>
        );

      case "Weekly Menu":
        return (
          <section className="student-section">
            <div className="student-welcome">
              <div>
                <span className="section-label">PLAN YOUR WEEK</span>
                <h1>Weekly Menu 📅</h1>
                <p>Explore the meals planned for your entire week.</p>
              </div>
            </div>

            <div className="student-panel">
              <div className="student-panel-heading">
                <div>
                  <h3>This Week's Meals</h3>
                  <p>Sample weekly menu for demonstration.</p>
                </div>
                <CalendarDays size={22} />
              </div>

              <div style={{ overflowX: "auto" }}>
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    textAlign: "left",
                    minWidth: "600px",
                  }}
                >
                  <thead>
                    <tr>
                      {["Day", "Breakfast", "Lunch", "Dinner"].map((heading) => (
                        <th
                          key={heading}
                          style={{
                            padding: "15px 12px",
                            borderBottom: "1px solid #e5e7eb",
                            fontSize: "13px",
                          }}
                        >
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {weeklyMenu.map((day) => (
                      <tr key={day.day}>
                        <td style={{ padding: "16px 12px", fontWeight: 600 }}>
                          {day.day}
                        </td>
                        <td style={{ padding: "16px 12px" }}>
                          {day.breakfast}
                        </td>
                        <td style={{ padding: "16px 12px" }}>
                          {day.lunch}
                        </td>
                        <td style={{ padding: "16px 12px" }}>
                          {day.dinner}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        );

      case "Mess Pulse":
        return (
          <section className="student-section">
            <div className="student-welcome">
              <div>
                <span className="section-label">YOUR VOICE MATTERS</span>
                <h1>Mess Pulse 💚</h1>
                <p>Help us understand what students really enjoy eating.</p>
              </div>
            </div>

            <div className="student-feedback-card">
              <div className="student-feedback-icon">
                <Heart size={27} />
              </div>

              {feedbackSubmitted ? (
                <>
                  <CheckCircle2
                    size={48}
                    style={{ color: "#16a34a", margin: "15px auto" }}
                  />
                  <h3>Thank you for your feedback!</h3>
                  <p>Your response has been recorded in this demo session.</p>
                  <button
                    className="student-action-button"
                    onClick={() => {
                      setRating(0);
                      setSelectedReasons([]);
                      setFeedbackSubmitted(false);
                    }}
                  >
                    Give Another Rating
                  </button>
                </>
              ) : (
                <>
                  <h3>How was today's lunch?</h3>
                  <p>Rate your dining experience from 1 to 5.</p>

                  <div className="student-rating">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        onClick={() => setRating(value)}
                        className={rating >= value ? "rated" : ""}
                        aria-label={`Rate ${value} stars`}
                      >
                        <Star size={30} fill="currentColor" />
                      </button>
                    ))}
                  </div>

                  <p className="rating-message">
                    {rating
                      ? `${rating} out of 5 stars selected`
                      : "Select your rating"}
                  </p>

                  <div style={{ margin: "24px 0" }}>
                    <h4 style={{ marginBottom: 14 }}>
                      What describes your experience?
                    </h4>

                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: 10,
                        justifyContent: "center",
                      }}
                    >
                      {feedbackReasons.map((reason) => (
                        <button
                          key={reason}
                          onClick={() => toggleReason(reason)}
                          style={{
                            padding: "10px 15px",
                            borderRadius: 25,
                            border: "1px solid #d1d5db",
                            background: selectedReasons.includes(reason)
                              ? "#dcfce7"
                              : "white",
                            color: selectedReasons.includes(reason)
                              ? "#166534"
                              : "#4b5563",
                            cursor: "pointer",
                          }}
                        >
                          {reason}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    className="student-action-button"
                    onClick={submitFeedback}
                  >
                    <Send size={16} /> Submit Feedback
                  </button>
                </>
              )}
            </div>
          </section>
        );

      case "Preferences":
        return (
          <section className="student-section">
            <div className="student-welcome">
              <div>
                <span className="section-label">PERSONALISE YOUR EXPERIENCE</span>
                <h1>Food Preferences ❤️</h1>
                <p>Tell us what kind of meals you prefer.</p>
              </div>
            </div>

            <div className="student-panel">
              <div className="student-panel-heading">
                <div>
                  <h3>Your Food Preferences</h3>
                  <p>Select the options that match your choices.</p>
                </div>
                <Heart size={23} />
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
                  gap: 14,
                  marginTop: 20,
                }}
              >
                {preferenceOptions.map((preference) => {
                  const selected = selectedPreferences.includes(preference);

                  return (
                    <button
                      key={preference}
                      onClick={() => togglePreference(preference)}
                      style={{
                        padding: 18,
                        borderRadius: 12,
                        border: selected
                          ? "1px solid #16a34a"
                          : "1px solid #e5e7eb",
                        background: selected ? "#f0fdf4" : "#fff",
                        color: selected ? "#166534" : "#374151",
                        cursor: "pointer",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        fontWeight: 600,
                      }}
                    >
                      {preference}
                      {selected && <CheckCircle2 size={18} />}
                    </button>
                  );
                })}
              </div>

              <p style={{ marginTop: 22, fontSize: 13, color: "#6b7280" }}>
                {selectedPreferences.length} preferences selected.
                These selections are currently stored only in this demo session.
              </p>
            </div>
          </section>
        );

      case "My Profile":
        return (
          <section className="student-section">
            <div className="student-welcome">
              <div>
                <span className="section-label">YOUR ACCOUNT</span>
                <h1>My Profile</h1>
                <p>View your student account information.</p>
              </div>
            </div>

            <div className="student-profile-card">
              <div className="student-avatar">S</div>
              <h3>Student Account</h3>
              <p>student@example.com</p>
              <span>Student</span>
            </div>
          </section>
        );

      default:
        return (
          <>
            <section className="student-welcome">
              <div>
                <span className="section-label">STUDENT WORKSPACE</span>
                <h1>
                  {greeting}, Student! <span>👋</span>
                </h1>
                <p>
                  Here's what's happening with your campus dining today.
                </p>
              </div>

              <div className="student-date">
                <CalendarDays size={17} />
                {formattedDate}
              </div>
            </section>

            <section className="student-stats">
              <div className="student-stat-card">
                <div className="student-stat-icon green">
                  <Utensils size={21} />
                </div>
                <span>Meals This Month</span>
                <h2>42</h2>
                <small>Meals recorded</small>
              </div>

              <div className="student-stat-card">
                <div className="student-stat-icon orange">
                  <Star size={21} />
                </div>
                <span>Average Rating</span>
                <h2>4.6/5</h2>
                <small>Your meal experience</small>
              </div>

              <div className="student-stat-card">
                <div className="student-stat-icon blue">
                  <MessageSquare size={21} />
                </div>
                <span>Feedback Given</span>
                <h2>18</h2>
                <small>Your contributions</small>
              </div>
            </section>

            <section className="student-content-grid">
              <div className="student-panel">
                <div className="student-panel-heading">
                  <div>
                    <h3>Today's Menu</h3>
                    <p>Your meal schedule</p>
                  </div>

                  <button onClick={() => setActivePage("Today's Menu")}>
                    View All <ArrowUpRight size={15} />
                  </button>
                </div>

                {meals.map((meal) => {
                  const Icon = meal.icon;

                  return (
                    <div className="student-menu-row" key={meal.time}>
                      <div className="student-menu-icon">
                        <Icon size={20} />
                      </div>

                      <div className="student-menu-info">
                        <h4>{meal.time}</h4>
                        <p>{meal.foods.slice(0, 3).join(", ")}</p>
                        <small>
                          <Clock size={12} /> {meal.timing}
                        </small>
                      </div>

                      <span className="student-menu-status">
                        {meal.status}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="student-panel student-insight-panel">
                <div className="student-insight-icon">
                  <Sparkles size={24} />
                </div>

                <span className="section-label">NOURISHNET INSIGHT</span>

                <h3>Smarter food choices start with you.</h3>

                <p>
                  Your feedback helps mess administrators understand student
                  preferences and plan better meals.
                </p>

                <button
                  className="student-action-button"
                  onClick={() => setActivePage("Mess Pulse")}
                >
                  Share Feedback <ArrowUpRight size={16} />
                </button>
              </div>
            </section>

            <section className="student-bottom-grid">
              <div className="student-panel">
                <div className="student-panel-heading">
                  <div>
                    <h3>Your Dining Activity</h3>
                    <p>Monthly overview</p>
                  </div>
                </div>

                <div className="student-activity">
                  <div>
                    <Leaf size={19} />
                    <span>Meals recorded</span>
                    <strong>42</strong>
                  </div>

                  <div>
                    <Heart size={19} />
                    <span>Feedback shared</span>
                    <strong>18</strong>
                  </div>

                  <div>
                    <Star size={19} />
                    <span>Average rating</span>
                    <strong>4.6</strong>
                  </div>
                </div>
              </div>

              <div className="student-panel">
                <div className="student-panel-heading">
                  <div>
                    <h3>Quick Access</h3>
                    <p>Explore your workspace</p>
                  </div>
                </div>

                <div className="student-quick-links">
                  <button onClick={() => setActivePage("Weekly Menu")}>
                    <CalendarDays size={18} />
                    Weekly Menu
                    <ArrowUpRight size={15} />
                  </button>

                  <button onClick={() => setActivePage("Preferences")}>
                    <Heart size={18} />
                    Food Preferences
                    <ArrowUpRight size={15} />
                  </button>

                  <button onClick={() => setActivePage("My Profile")}>
                    <User size={18} />
                    My Profile
                    <ArrowUpRight size={15} />
                  </button>
                </div>
              </div>
            </section>
          </>
        );
    }
  };

  return (
    <div className="student-dashboard">
      {sidebarOpen && (
        <div
          className="student-sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={
          sidebarOpen ? "student-sidebar open" : "student-sidebar"
        }
      >
        <div className="student-brand">
          <div className="brand-icon">
            <Leaf size={23} />
          </div>

          <span>
            Nourish<span className="brand-highlight">Net</span>
          </span>

          <button
            className="student-sidebar-close"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="student-sidebar-label">WORKSPACE</div>

        <nav className="student-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={
                  activePage === item.name
                    ? "student-nav-item active"
                    : "student-nav-item"
                }
                onClick={() => {
                  setActivePage(item.name);
                  setSidebarOpen(false);
                }}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        <div className="student-sidebar-bottom">
          <button className="student-nav-item">
            <Settings size={19} />
            <span>Settings</span>
          </button>

          <button className="student-nav-item logout" onClick={onLogout}>
            <LogOut size={19} />
            <span>Logout</span>
          </button>

          <div className="student-sidebar-user">
            <div className="student-avatar small">S</div>
            <div>
              <strong>Student Account</strong>
              <span>Student</span>
            </div>
            <ChevronDown size={16} />
          </div>
        </div>
      </aside>

      <main className="student-main">
        <header className="student-topbar">
          <div className="student-topbar-left">
            <button
              className="student-mobile-menu"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={22} />
            </button>

            <div>
              <span>MY WORKSPACE</span>
              <h2>{activePage}</h2>
            </div>
          </div>

          <div className="student-topbar-actions">
            <button className="student-search" aria-label="Search">
              <Search size={19} />
            </button>

            <button
              className="student-notification"
              aria-label="Notifications"
            >
              <Bell size={19} />
              <span></span>
            </button>

            <div className="student-topbar-profile">
              <div className="student-avatar small">S</div>
              <span>Student</span>
              <ChevronDown size={15} />
            </div>
          </div>
        </header>

        <div className="student-page-content">{renderContent()}</div>

        <footer className="student-footer">
          © 2026 NourishNet · Smarter dining, sustainable living.
        </footer>
      </main>
    </div>
  );
}