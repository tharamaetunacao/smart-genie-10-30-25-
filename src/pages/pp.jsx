import React, { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";
import { useNavigate } from "react-router-dom";
import FooterNav from "../components/FooterNav";

const formatDate = (date) => date.toISOString().slice(0, 10);

export default function PersonalDashboard() {
  const [profile, setProfile] = useState(null);
  const [view, setView] = useState("nutrition-protocol");
  const [nutritionAdvice, setNutritionAdvice] = useState([]);
  const [dishes, setDishes] = useState([]);
  const [mealLog, setMealLog] = useState([]);
  const [showAddMealForm, setShowAddMealForm] = useState(false);
  const [selectedMealType, setSelectedMealType] = useState("Breakfast");
  const [selectedDishId, setSelectedDishId] = useState("");
  const [dishSearch, setDishSearch] = useState("");
  const [mealFilter, setMealFilter] = useState("today");
  const [customDate, setCustomDate] = useState("");
  const [todayTotals, setTodayTotals] = useState({
    calories: 0,
    protein: 0,
    fats: 0,
    carbs: 0,
  });

  const today = new Date();
  const navigate = useNavigate();

  // -------------------- Auth Check --------------------
  useEffect(() => {
    const checkUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) navigate("/login", { replace: true });
    };
    checkUser();
  }, [navigate]);

  // -------------------- Fetch Data --------------------
  useEffect(() => {
    const fetchProfileAndMeals = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      // Fetch Profile
      const { data: profileData, error: profileError } = await supabase
        .from("health_profiles")
        .select("*")
        .eq("user_id", user.id)
        .single();

      if (!profileError && profileData) {
        setProfile(profileData);
        setNutritionAdvice(getNutritionAdvice(profileData));
      } else {
        navigate("/profile");
        setProfile(null);
        setNutritionAdvice([]);
      }

      // Fetch Meal Logs
      const { data: mealData } = await supabase
        .from("meal_logs")
        .select("*")
        .eq("user_id", user.id)
        .order("log_date", { ascending: false });

      if (mealData) {
        setMealLog(mealData);
        const todayMeals = mealData.filter(
          (m) => formatDate(new Date(m.log_date)) === formatDate(today)
        );
        const totals = todayMeals.reduce(
          (acc, meal) => ({
            calories: acc.calories + (meal.calories || 0),
            protein: acc.protein + (meal.protein || 0),
            fats: acc.fats + (meal.fats || 0),
            carbs: acc.carbs + (meal.carbs || 0),
          }),
          { calories: 0, protein: 0, fats: 0, carbs: 0 }
        );
        setTodayTotals(totals);
      }

      // Fetch Dishes
      const { data: dishData } = await supabase
        .from("dishinfo")
        .select("id, name, calories, image_url, description")
        .order("name", { ascending: true });
      if (dishData) setDishes(dishData);
    };

    fetchProfileAndMeals();
  }, []);
  // Nutrition Advice Function
  // -------------------------------
  const getNutritionAdvice = (profile) => {
    const advice = [];

    // ✅ BMI advice
    if (profile.weight_kg && profile.height_cm) {
      const bmi = (profile.weight_kg / (profile.height_cm / 100) ** 2).toFixed(
        1
      );
      if (bmi < 18.5)
        advice.push(
          "You're underweight. Increase calorie intake with nutrient-dense foods."
        );
      else if (bmi >= 25 && bmi < 30)
        advice.push(
          "You're overweight. Consider a calorie deficit with more whole foods."
        );
      else if (bmi >= 30)
        advice.push(
          "Obesity risk detected. Focus on calorie control and regular exercise."
        );
      else
        advice.push(
          "Your BMI is in a healthy range. Maintain with balanced meals."
        );
    }

    // ✅ Allergens advice
    if (profile.allergens && profile.allergens.length > 0)
      advice.push(`Avoid foods containing: ${profile.allergens.join(", ")}.`);

    // ✅ Lifestyle advice
    if (profile.lifestyle === "active") {
      advice.push(
        "Stay hydrated and ensure enough protein for muscle recovery."
      );
      advice.push("Add complex carbs to fuel your workouts.");
    } else if (profile.lifestyle === "sedentary") {
      advice.push("Incorporate light physical activity into your routine.");
      advice.push(
        "Choose low-calorie snacks to prevent unnecessary weight gain."
      );
    }

    // ✅ Goal-based advice
    if (profile.goal === "weight_loss") {
      advice.push("Focus on portion control and balanced meals.");
      advice.push("Track your calorie intake daily to stay on target.");
    } else if (profile.goal === "muscle_gain") {
      advice.push("Increase protein intake and prioritize strength training.");
      advice.push("Eat frequent meals to support muscle repair and growth.");
    } else if (profile.goal === "maintenance") {
      advice.push("Maintain your current calorie balance to sustain weight.");
      advice.push(
        "Focus on variety: include fruits, vegetables, lean protein, and whole grains."
      );
    }

    // ✅ Timeframe awareness
    if (profile.timeframe) {
      if (profile.timeframe <= 30)
        advice.push("Short timeframe: stay disciplined and avoid cheat days.");
      else
        advice.push(
          "Longer timeframe: focus on sustainable lifestyle changes."
        );
    }

    // ✅ Eating style
    if (profile.eating_style) {
      if (profile.eating_style.toLowerCase().includes("vegan"))
        advice.push(
          "Ensure you're getting enough B12, iron, and plant-based protein."
        );
      else if (profile.eating_style.toLowerCase().includes("keto"))
        advice.push(
          "Prioritize healthy fats like avocado, olive oil, and nuts."
        );
      else if (profile.eating_style.toLowerCase().includes("vegetarian"))
        advice.push("Balance meals with legumes, tofu, and dairy for protein.");
    }

    // ✅ Meals per day
    if (profile.meals_per_day) {
      if (profile.meals_per_day < 3)
        advice.push("Fewer meals: ensure each meal is nutrient-dense.");
      else
        advice.push(
          "Multiple meals: spread your protein intake across the day."
        );
    }

    // ✅ General advice
    advice.push("Stay consistent with sleep (7–9 hours) to support recovery.");
    advice.push("Drink at least 2–3 liters of water daily.");

    return advice;
  };

  // -------------------------------
  // Add Meal Handler
  // -------------------------------
  const handleAddMeal = async () => {
    if (!selectedDishId || !profile) return;
    const dish = dishes.find((d) => d.id === selectedDishId);
    if (!dish) return;

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const todayStr = formatDate(new Date());

    const newEntry = {
      user_id: user.id,
      log_date: todayStr,
      meal_type: selectedMealType,
      dish_name: dish.name,
      calories: Number(dish.calories || 0),
      protein: Number(dish.protein || 0),
      fat: Number(dish.fat || 0),
      carbs: Number(dish.carbs || 0),
    };

    const { error } = await supabase.from("meal_logs").insert([newEntry]);
    if (!error) {
      setMealLog((prev) => [...prev, newEntry]);
      setTodayTotals((prev) => ({
        calories: prev.calories + newEntry.calories,
        protein: prev.protein + newEntry.protein,
        fats: prev.fats + newEntry.fats,
        carbs: prev.carbs + newEntry.carbs,
      }));
      setSelectedDishId("");
      setDishSearch("");
      setSelectedMealType("Breakfast");
      setShowAddMealForm(false);
    }
  };

  // -------------------- Calculations --------------------
  if (!profile)
    return <p className="text-center mt-10 text-lg">Loading profile...</p>;

  const dailyCalories = Number(profile.calorie_needs) || 0;
  const caloriesConsumedToday = todayTotals.calories;
  const caloriesRemaining = dailyCalories - caloriesConsumedToday;

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const progressPercent =
    dailyCalories > 0
      ? Math.min(100, Math.round((caloriesConsumedToday / dailyCalories) * 100))
      : 0;
  const strokeDashoffset =
    dailyCalories > 0
      ? circumference * (1 - progressPercent / 100)
      : circumference;

  const suggestionStyle =
    caloriesRemaining > 0
      ? "bg-yellow-100 text-yellow-800"
      : caloriesRemaining < 0
      ? "bg-red-100 text-red-800"
      : "bg-green-100 text-green-800";
  const calorieSuggestion =
    caloriesRemaining > 0
      ? `You still need ${caloriesRemaining} kcal today.`
      : caloriesRemaining < 0
      ? `You exceeded your goal by ${Math.abs(caloriesRemaining)} kcal.`
      : "Perfect! You hit your daily goal 🎉";

  // -------------------- Filter & Sort Meals --------------------
  const filteredMealLogs = mealLog.filter((meal) => {
    const mealDate = new Date(meal.log_date);
    if (mealFilter === "today")
      return formatDate(mealDate) === formatDate(today);
    if (mealFilter === "week") {
      const weekAgo = new Date(today);
      weekAgo.setDate(today.getDate() - 7);
      return mealDate >= weekAgo && mealDate <= today;
    }
    if (mealFilter === "month")
      return (
        mealDate.getMonth() === today.getMonth() &&
        mealDate.getFullYear() === today.getFullYear()
      );
    if (mealFilter === "custom" && customDate)
      return formatDate(mealDate) === formatDate(new Date(customDate));
    return true;
  });
  const mealOrder = { breakfast: 1, lunch: 2, dinner: 3, snack: 4 };
  const sortedMealLogs = [...filteredMealLogs].sort(
    (a, b) =>
      mealOrder[a.meal_type?.toLowerCase()] -
      mealOrder[b.meal_type?.toLowerCase()]
  );

  const filteredDishes = dishes.filter((dish) =>
    dish.name.toLowerCase().includes(dishSearch.toLowerCase())
  );

  const getSuggestedDishes = () => {
    if (!profile || !dishes.length) return [];
    const mealsPerDay = Number(profile.meals_per_day) || 3;
    const targetCaloriesPerMeal = Math.round(dailyCalories / mealsPerDay);

    return dishes
      .filter((dish) => {
        if (profile.allergens?.length) {
          if (
            profile.allergens.some((allergen) =>
              dish.name.toLowerCase().includes(allergen.toLowerCase())
            )
          )
            return false;
        }
        return true;
      })
      .sort(
        (a, b) =>
          Math.abs(a.calories - targetCaloriesPerMeal) -
          Math.abs(b.calories - targetCaloriesPerMeal)
      )
      .slice(0, 5);
  };
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-white to-blue-200 flex items-center justify-center px-4 py-6">
      <div className="bg-white w-[375px] h-[600px] rounded-2xl shadow-2xl overflow-auto relative flex flex-col">
        {/* Header */}
        <div className="bg-blue-400 w-full h-[160px] rounded-t-2xl flex flex-col px-5 pt-12">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-2xl font-bold text-white">SmartGenie.</h1>
            <div
              className="text-white text-sm cursor-pointer"
              onClick={() => navigate("/profile")}
            >
              <strong>Hi,</strong> {profile.full_name}!
            </div>
          </div>

          {/* Tabs */}
          <div className="flex space-x-3">
            {[
              { label: "Nutrition Protocol", viewName: "nutrition-protocol" },
              { label: "My Status", viewName: "my-status" },
              { label: "Suggested Dish", viewName: "suggested-dish" },
            ].map((tab) => (
              <button
                key={tab.viewName}
                className={`py-2 px-3 rounded-lg shadow text-[12px] whitespace-nowrap ${
                  view === tab.viewName
                    ? "bg-white text-blue-600"
                    : "bg-blue-100 text-blue-400"
                }`}
                onClick={() => setView(tab.viewName)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Main Content */}
        <div className="p-4 overflow-auto flex-1 space-y-4">
          {/* Nutrition Protocol */}
          {view === "nutrition-protocol" && (
            <div className="bg-white rounded-xl shadow p-4 space-y-4">
              <h2 className="text-lg font-bold text-green-700">
                Personalized Nutrition Protocol
              </h2>
              {/* Core Targets */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-yellow-100 p-3 rounded text-center">
                  <p className="text-sm font-medium text-gray-700">Calories</p>
                  <p className="text-lg font-bold text-yellow-800">
                    {dailyCalories} kcal/day
                  </p>
                </div>
                <div className="bg-blue-100 p-3 rounded text-center">
                  <p className="text-sm font-medium text-gray-700">Protein</p>
                  <p className="text-lg font-bold text-blue-800">
                    {profile.protein_needed} g/day
                  </p>
                </div>
                <div className="bg-red-100 p-3 rounded text-center">
                  <p className="text-sm font-medium text-gray-700">Fats</p>
                  <p className="text-lg font-bold text-red-800">
                    {profile.fats_needed} g/day
                  </p>
                </div>
                <div className="bg-green-100 p-3 rounded text-center">
                  <p className="text-sm font-medium text-gray-700">Carbs</p>
                  <p className="text-lg font-bold text-green-800">
                    {profile.carbs_needed} g/day
                  </p>
                </div>
              </div>

              {/* Advice */}
              <div className="bg-green-50 p-3 rounded border border-green-200">
                <ul className="list-disc list-inside text-sm space-y-1">
                  {nutritionAdvice.length
                    ? nutritionAdvice.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))
                    : "No advice available."}
                </ul>
              </div>
            </div>
          )}

          {/* My Status */}
          {view === "my-status" && (
            <div className="space-y-4">
              <p>
                Goal: <strong>{profile.goal}</strong>
              </p>
              <div className="text-center text-gray-700">
                {caloriesRemaining > 0
                  ? `${caloriesRemaining} kcal left of ${dailyCalories} kcal/day`
                  : "Daily calorie goal reached or exceeded!"}
              </div>
              {/* Circular progress */}
              <svg className="w-36 h-36 mx-auto" viewBox="0 0 120 120">
                <circle
                  className="text-gray-300"
                  strokeWidth="10"
                  stroke="currentColor"
                  fill="transparent"
                  r={radius}
                  cx="60"
                  cy="60"
                />
                <circle
                  className="text-blue-600"
                  strokeWidth="10"
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="transparent"
                  r={radius}
                  cx="60"
                  cy="60"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  style={{
                    transform: "rotate(-90deg)",
                    transformOrigin: "center",
                  }}
                />
                <text
                  x="60"
                  y="65"
                  textAnchor="middle"
                  className="text-2xl font-bold fill-blue-600"
                >
                  {progressPercent}%
                </text>
              </svg>

              {/* Suggestion */}
              <div
                className={`p-2 rounded text-sm font-medium ${suggestionStyle}`}
              >
                {calorieSuggestion}
              </div>
              <div className="flex justify-center mt-4">
                <button
                  onClick={() => setShowAddMealForm(true)}
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg shadow hover:bg-blue-700 transition"
                >
                  + Add Meal
                </button>
              </div>
              {/* ------------------ Add Meal Form ------------------ */}
              {showAddMealForm && (
                <div
                  className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
                  onClick={() => setShowAddMealForm(false)}
                >
                  <div
                    className="bg-white rounded-lg shadow-lg p-6 w-[320px]"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-semibold">Add Meal</h3>
                      <button
                        onClick={() => setShowAddMealForm(false)}
                        className="text-gray-500 hover:text-gray-800 font-bold"
                        aria-label="Close modal"
                      >
                        &times;
                      </button>
                    </div>

                    <div className="mb-4">
                      <label
                        htmlFor="mealType"
                        className="block font-medium mb-1"
                      >
                        Meal Type
                      </label>
                      <select
                        id="mealType"
                        className="w-full border border-gray-300 rounded px-3 py-2"
                        value={selectedMealType}
                        onChange={(e) => setSelectedMealType(e.target.value)}
                      >
                        <option>Breakfast</option>
                        <option>Lunch</option>
                        <option>Dinner</option>
                        <option>Snack</option>
                      </select>
                    </div>

                    <div className="mb-6">
                      <label
                        htmlFor="dishSearch"
                        className="block font-medium mb-1"
                      >
                        Search Dish
                      </label>
                      <input
                        id="dishSearch"
                        type="text"
                        className="w-full border border-gray-300 rounded px-3 py-2 mb-2"
                        placeholder="Type to search dishes..."
                        value={dishSearch}
                        onChange={(e) => {
                          setDishSearch(e.target.value);
                          setSelectedDishId(""); // reset selection on typing new search
                        }}
                        autoComplete="off"
                      />

                      {/* Filtered dish list */}
                      {dishSearch && filteredDishes.length > 0 && (
                        <ul className="border border-gray-300 rounded max-h-40 overflow-y-auto bg-white shadow-sm">
                          {filteredDishes.map((dish) => (
                            <li
                              key={dish.id}
                              className={`px-3 py-2 cursor-pointer hover:bg-blue-100 ${
                                selectedDishId === dish.id
                                  ? "bg-blue-200 font-semibold"
                                  : ""
                              }`}
                              onClick={() => {
                                setSelectedDishId(dish.id);
                                setDishSearch(dish.name);
                              }}
                            >
                              {dish.name} ({dish.calories} kcal)
                            </li>
                          ))}
                        </ul>
                      )}

                      {/* If no results */}
                      {dishSearch && filteredDishes.length === 0 && (
                        <p className="text-sm text-gray-500 italic mt-1">
                          No dishes found.
                        </p>
                      )}
                    </div>

                    <button
                      onClick={handleAddMeal}
                      disabled={!selectedDishId}
                      className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition w-full"
                    >
                      Add to Log
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-4">
                {/* Filter Dropdown */}
                <div className="flex items-center gap-2">
                  <label htmlFor="mealFilter" className="text-sm font-medium">
                    Filter:
                  </label>
                  <select
                    id="mealFilter"
                    value={mealFilter}
                    onChange={(e) => setMealFilter(e.target.value)}
                    className="border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="today">Today</option>
                    <option value="week">This Week</option>
                    <option value="month">This Month</option>
                    <option value="custom">Custom Date</option>
                  </select>

                  {mealFilter === "custom" && (
                    <input
                      type="date"
                      name="customDate"
                      value={customDate}
                      onChange={(e) => setCustomDate(e.target.value)}
                      className="border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500"
                    />
                  )}
                </div>

                {/* Header */}
                <h3 className="text-lg font-semibold">
                  Meal Log (
                  {mealFilter === "today"
                    ? "Today"
                    : mealFilter === "week"
                    ? "This Week"
                    : mealFilter === "month"
                    ? "This Month"
                    : customDate
                    ? new Date(customDate).toLocaleDateString()
                    : "Custom"}
                  )
                </h3>

                {/* Meal Log List */}
                {sortedMealLogs.length === 0 ? (
                  <p className="text-gray-500 italic">No meals logged yet.</p>
                ) : (
                  <div className="max-h-60 ">
                    {sortedMealLogs.map((entry, idx) => (
                      <div
                        key={idx}
                        className="flex justify-between items-center text-sm py-2 border-b last:border-b-0 border-gray-200"
                      >
                        <div>
                          <span className="font-semibold">
                            {entry.meal_type}
                          </span>{" "}
                          <br />
                          {entry.dish_name} <br />
                          <span className="font-thin text-xs text-gray-600">
                            {entry.log_date}
                          </span>
                        </div>
                        <div className="font-bold text-blue-600">
                          {entry.calories} kcal
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Suggested Dish */}
          {view === "suggested-dish" && (
            <div className="space-y-3">
              <h2 className="text-lg font-bold text-green-700 text-center">
                🍽️ Suggested Dishes
              </h2>
              {getSuggestedDishes().length === 0 ? (
                <p className="text-gray-500 italic text-center">
                  No suitable dishes found.
                </p>
              ) : (
                getSuggestedDishes().map((dish) => (
                  <div
                    key={dish.id}
                    className="bg-white rounded-xl shadow p-3 flex gap-2 items-center"
                  >
                    <div className="w-20 h-20 bg-gray-100 flex items-center justify-center overflow-hidden rounded">
                      {dish.image_url ? (
                        <img
                          src={dish.image_url}
                          alt={dish.name}
                          className="object-cover w-full h-full"
                        />
                      ) : (
                        <span className="text-gray-400 text-xs">No Image</span>
                      )}
                    </div>
                    <div className="flex-1 flex flex-col justify-between h-full">
                      <div>
                        <h3 className="font-semibold text-sm">{dish.name}</h3>
                        <p className="text-xs text-gray-500 line-clamp-2">
                          {dish.description}
                        </p>
                      </div>
                      <div className="flex justify-between items-center mt-1">
                        <span className="font-bold text-blue-600 text-sm">
                          {dish.calories} kcal
                        </span>
                        <button
                          onClick={() => {
                            setSelectedDishId(dish.id);
                            setSelectedMealType("Lunch");
                            setShowAddMealForm(true);
                          }}
                          className="bg-blue-500 text-white px-2 py-1 rounded text-xs hover:bg-blue-600"
                        >
                          + Add
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        <FooterNav view={view} setView={setView} />
      </div>
    </div>
  );
}

const getNutritionAdvice = (profile) => {
  const advice = [];

  // ✅ BMI advice
  if (profile.weight_kg && profile.height_cm) {
    const bmi = (profile.weight_kg / (profile.height_cm / 100) ** 2).toFixed(1);
    if (bmi < 18.5)
      advice.push(
        "You're underweight. Increase calorie intake with nutrient-dense foods."
      );
    else if (bmi >= 25 && bmi < 30)
      advice.push(
        "You're overweight. Consider a calorie deficit with more whole foods."
      );
    else if (bmi >= 30)
      advice.push(
        "Obesity risk detected. Focus on calorie control and regular exercise."
      );
    else
      advice.push(
        "Your BMI is in a healthy range. Maintain with balanced meals."
      );
  }

  // ✅ Allergens advice
  if (profile.allergens && profile.allergens.length > 0)
    advice.push(`Avoid foods containing: ${profile.allergens.join(", ")}.`);

  // ✅ Lifestyle advice
  if (profile.lifestyle === "active") {
    advice.push("Stay hydrated and ensure enough protein for muscle recovery.");
    advice.push("Add complex carbs to fuel your workouts.");
  } else if (profile.lifestyle === "sedentary") {
    advice.push("Incorporate light physical activity into your routine.");
    advice.push(
      "Choose low-calorie snacks to prevent unnecessary weight gain."
    );
  }

  // ✅ Goal-based advice
  if (profile.goal === "weight_loss") {
    advice.push("Focus on portion control and balanced meals.");
    advice.push("Track your calorie intake daily to stay on target.");
  } else if (profile.goal === "muscle_gain") {
    advice.push("Increase protein intake and prioritize strength training.");
    advice.push("Eat frequent meals to support muscle repair and growth.");
  } else if (profile.goal === "maintenance") {
    advice.push("Maintain your current calorie balance to sustain weight.");
    advice.push(
      "Focus on variety: include fruits, vegetables, lean protein, and whole grains."
    );
  }

  // ✅ Timeframe awareness
  if (profile.timeframe) {
    if (profile.timeframe <= 30)
      advice.push("Short timeframe: stay disciplined and avoid cheat days.");
    else
      advice.push("Longer timeframe: focus on sustainable lifestyle changes.");
  }

  // ✅ Eating style
  if (profile.eating_style) {
    if (profile.eating_style.toLowerCase().includes("vegan"))
      advice.push(
        "Ensure you're getting enough B12, iron, and plant-based protein."
      );
    else if (profile.eating_style.toLowerCase().includes("keto"))
      advice.push("Prioritize healthy fats like avocado, olive oil, and nuts.");
    else if (profile.eating_style.toLowerCase().includes("vegetarian"))
      advice.push("Balance meals with legumes, tofu, and dairy for protein.");
  }

  // ✅ Meals per day
  if (profile.meals_per_day) {
    if (profile.meals_per_day < 3)
      advice.push("Fewer meals: ensure each meal is nutrient-dense.");
    else
      advice.push("Multiple meals: spread your protein intake across the day.");
  }

  // ✅ General advice
  advice.push("Stay consistent with sleep (7–9 hours) to support recovery.");
  advice.push("Drink at least 2–3 liters of water daily.");

  return advice;
};
