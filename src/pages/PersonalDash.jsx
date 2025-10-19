// import React, { useEffect, useState } from "react";
// import { supabase } from "../supabaseClient";
// import { useNavigate } from "react-router-dom";
// import FooterNav from "../components/FooterNav";
// import {
//   LineChart,
//   Line,
//   XAxis,
//   YAxis,
//   Tooltip,
//   Legend,
//   ResponsiveContainer,
// } from "recharts";

// const formatDate = (date) => date.toISOString().slice(0, 10);
// const servingSizes = [
//   { label: "Per 100g", multiplier: 1 },
//   { label: "Per cup(245g)", multiplier: 2.44 },
//   { label: "Per Serving(152g)", multiplier: 1.52 },
// ];

// export default function PersonalDashboard() {
//   const [profile, setProfile] = useState(null);
//   const [view, setView] = useState("nutrition-protocol");
//   const [nutritionAdvice, setNutritionAdvice] = useState([]);
//   const [dishes, setDishes] = useState([]);
//   const [mealLog, setMealLog] = useState([]);
//   const [selectedDish, setSelectedDish] = useState(null);
//   const [showMealTypeModal, setShowMealTypeModal] = useState(false);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [selectedServing, setSelectedServing] = useState(servingSizes[0]);

//   const radius = 52;
//   const circumference = 2 * Math.PI * radius;

//   const navigate = useNavigate();

//   // -------------------- Auth Check --------------------
//   useEffect(() => {
//     const checkUser = async () => {
//       const {
//         data: { user },
//       } = await supabase.auth.getUser();
//       if (!user) navigate("/login", { replace: true });
//     };
//     checkUser();
//   }, [navigate]);

//   // -------------------- Fetch Data --------------------
//   useEffect(() => {
//     const fetchData = async () => {
//       const {
//         data: { user },
//       } = await supabase.auth.getUser();
//       if (!user) return;

//       // Fetch Profile
//       const { data: profileData, error: profileError } = await supabase
//         .from("health_profiles")
//         .select("*")
//         .eq("user_id", user.id)
//         .single();

//       if (!profileError && profileData) {
//         setProfile(profileData);
//         setNutritionAdvice(getNutritionAdvice(profileData));
//       } else {
//         navigate("/profile");
//         setProfile(null);
//         setNutritionAdvice([]);
//       }

//       // Fetch Meal Logs
//       const { data: mealData, error: mealError } = await supabase
//         .from("meal_logs")
//         .select("*")
//         .eq("user_id", user.id)
//         .order("meal_date", { ascending: true });

//       if (mealError) console.error("Meal logs fetch error:", mealError.message);
//       else setMealLog(mealData || []);

//       // Fetch Dishes
//       const { data: dishData, error: dishError } = await supabase.from(
//         "dishinfo"
//       ).select(`
//     id,
//     name,
//     calories_value,
//     protein_value,
//     fat_value,
//     carbs_value,
//     image_url,
//     allergen,
//     goal,
//     dietary,
//     health_condition
//   `);

//       if (dishError) console.error("Dish fetch error:", dishError.message);
//       else setDishes(dishData || []);
//     };

//     fetchData();
//   }, [navigate]);

//   // -------------------- Nutrition Advice --------------------
//   const getNutritionAdvice = (profile) => {
//     const advice = [];

//     // BMI-based advice
//     if (profile.weight_kg && profile.height_cm) {
//       const bmi = (profile.weight_kg / (profile.height_cm / 100) ** 2).toFixed(
//         1
//       );
//       if (bmi < 18.5) {
//         advice.push(
//           "You're underweight. Increase calorie intake with nutrient-dense foods like nuts, lean proteins, and whole grains."
//         );
//       } else if (bmi >= 25 && bmi < 30) {
//         advice.push(
//           "You're overweight. Consider a calorie deficit with more whole foods, vegetables, and lean proteins."
//         );
//       } else if (bmi >= 30) {
//         advice.push(
//           "Obesity risk detected. Focus on calorie control, regular exercise, and reducing processed foods."
//         );
//       } else {
//         advice.push(
//           "Your BMI is in a healthy range. Maintain with balanced meals and portion control."
//         );
//       }
//     }

//     // Allergen advice
//     if (profile.allergens?.length) {
//       advice.push(`Avoid foods containing: ${profile.allergens.join(", ")}.`);
//     }

//     // Goal-based advice
//     if (profile.goal) {
//       switch (profile.goal.toLowerCase()) {
//         case "weight loss":
//           advice.push(
//             "Prioritize a calorie deficit, include more fiber-rich foods, and limit sugary snacks."
//           );
//           break;
//         case "muscle gain":
//           advice.push(
//             "Increase protein intake, focus on strength training, and eat calorie-dense nutrient foods."
//           );
//           break;
//         case "maintenance":
//           advice.push(
//             "Maintain balanced macronutrients and regular physical activity to sustain current weight."
//           );
//           break;
//         default:
//           advice.push(
//             "Set a clear fitness or nutrition goal for more tailored advice."
//           );
//       }
//     }

//     // Meals per day
//     if (profile.meals_per_day) {
//       if (profile.meals_per_day < 3) {
//         advice.push(
//           "Consider eating 3–5 smaller meals per day to stabilize energy and prevent overeating."
//         );
//       } else if (profile.meals_per_day > 6) {
//         advice.push(
//           "Too many meals might increase calorie intake; ensure portions are controlled."
//         );
//       }
//     }

//     // Activity level advice
//     if (profile.activity_level) {
//       switch (profile.activity_level.toLowerCase()) {
//         case "sedentary":
//           advice.push(
//             "Include daily light activity or walking to improve metabolism and overall health."
//           );
//           break;
//         case "moderate":
//           advice.push(
//             "Maintain your activity and consider adding strength training for better body composition."
//           );
//           break;
//         case "active":
//           advice.push(
//             "You're active! Ensure sufficient protein and carbohydrates to support energy needs."
//           );
//           break;
//         default:
//           advice.push("Track your activity for better nutrition alignment.");
//       }
//     }

//     // General health advice
//     advice.push("Stay consistent with sleep (7–9 hours) to support recovery.");
//     advice.push("Drink at least 2–3 liters of water daily.");
//     advice.push(
//       "Incorporate a variety of fruits and vegetables for vitamins, minerals, and fiber."
//     );
//     advice.push(
//       "Limit highly processed foods, sugary drinks, and excessive alcohol."
//     );

//     return advice;
//   };

//   if (!profile)
//     return <p className="text-center mt-10 text-lg">Loading profile...</p>;

//   // -------------------- Totals --------------------
//   const dailyCalories = Number(profile.calorie_needs) || 0;
//   const dailyFats = Number(profile.fats_needed) || 0;
//   const dailyCarbs = Number(profile.carbs_needed) || 0;
//   const dailyProtein = Number(profile.protein_needed) || 0;
//   const timeframeDays = Number(profile.timeframe) || 1;

//   const totalCalories = dailyCalories * timeframeDays;
//   const totalFats = dailyFats * timeframeDays;
//   const totalProtein = dailyProtein * timeframeDays;
//   const totalCarbs = dailyCarbs * timeframeDays;

//   const consumedTotals = mealLog.reduce(
//     (acc, meal) => ({
//       calories: acc.calories + (meal.calories || 0),
//       protein: acc.protein + (meal.protein || 0),
//       fats: acc.fats + (meal.fat || 0),
//       carbs: acc.carbs + (meal.carbs || 0),
//     }),
//     { calories: 0, protein: 0, fats: 0, carbs: 0 }
//   );

//   const remainingTotals = {
//     calories: totalCalories - consumedTotals.calories,
//     protein: totalProtein - consumedTotals.protein,
//     fats: totalFats - consumedTotals.fats,
//     carbs: totalCarbs - consumedTotals.carbs,
//   };

//   const progressPercent = totalCalories
//     ? Math.min(100, Math.round((consumedTotals.calories / totalCalories) * 100))
//     : 0;

//   // -------------------- Chart Data --------------------
//   const getTimeframeProgressData = () => {
//     if (!mealLog.length) return [];

//     const startDate = new Date(mealLog[0].meal_date);
//     const endDate = new Date(mealLog[mealLog.length - 1].meal_date);

//     const days = [];
//     for (
//       let d = new Date(startDate);
//       d <= endDate;
//       d.setDate(d.getDate() + 1)
//     ) {
//       const dateStr = formatDate(new Date(d));
//       const mealsOfDay = mealLog.filter(
//         (meal) => formatDate(new Date(meal.meal_date)) === dateStr
//       );
//       days.push({
//         date: dateStr,
//         calories: mealsOfDay.reduce((sum, m) => sum + (m.calories || 0), 0),
//         protein: mealsOfDay.reduce((sum, m) => sum + (m.protein || 0), 0),
//         fats: mealsOfDay.reduce((sum, m) => sum + (m.fat || 0), 0),
//         carbs: mealsOfDay.reduce((sum, m) => sum + (m.carbs || 0), 0),
//       });
//     }
//     return days;
//   };

//   // -------------------- Suggested Dishes --------------------
//   const getSuggestedDishes = (profile, dishes, searchQuery = "") => {
//     if (!profile || !dishes?.length) return [];

//     const mealsPerDay = profile.meals_per_day || 3;
//     const targetCalories = (profile.calorie_needs || 0) / mealsPerDay;

//     const userAllergens = (profile.allergens || []).map((a) =>
//       a.toLowerCase().trim()
//     );
//     const userHealthConditions = (profile.health_conditions || []).map((hc) =>
//       hc.toLowerCase().trim()
//     );
//     const userGoal = profile.goal?.toLowerCase().trim();
//     const userEatingStyle = profile.eating_style?.toLowerCase().trim();

//     const hasRestrictions =
//       userAllergens.length ||
//       userHealthConditions.length ||
//       userGoal ||
//       userEatingStyle;

//     let filteredDishes = hasRestrictions
//       ? dishes.filter((dish) => {
//           const dishAllergens = Array.isArray(dish.allergen)
//             ? dish.allergen.map((a) => a.toLowerCase().trim())
//             : [];
//           const dishHealthConditions = Array.isArray(dish.health_condition)
//             ? dish.health_condition.map((hc) => hc.toLowerCase().trim())
//             : [];
//           const dishGoals = Array.isArray(dish.goal)
//             ? dish.goal.map((g) => g.toLowerCase().trim())
//             : [];
//           const dishDietary = Array.isArray(dish.dietary)
//             ? dish.dietary.map((d) => d.toLowerCase().trim())
//             : [];

//           if (
//             userAllergens.length &&
//             userAllergens.some((ua) => dishAllergens.includes(ua))
//           )
//             return false;
//           if (userGoal && !dishGoals.includes(userGoal)) return false;
//           if (userEatingStyle && !dishDietary.includes(userEatingStyle))
//             return false;
//           if (
//             userHealthConditions.length &&
//             userHealthConditions.some((uhc) =>
//               dishHealthConditions.includes(uhc)
//             )
//           )
//             return false;

//           if (searchQuery) {
//             const query = searchQuery.toLowerCase();
//             const ingredients = Array.isArray(dish.ingredient)
//               ? dish.ingredient.map((i) => i.toLowerCase())
//               : [];
//             if (
//               !dish.name.toLowerCase().includes(query) &&
//               !ingredients.some((i) => i.includes(query))
//             ) {
//               return false;
//             }
//           }

//           return true;
//         })
//       : dishes.filter((dish) => {
//           if (!searchQuery) return true;
//           const query = searchQuery.toLowerCase();
//           const ingredients = Array.isArray(dish.ingredient)
//             ? dish.ingredient.map((i) => i.toLowerCase())
//             : [];
//           return (
//             dish.name.toLowerCase().includes(query) ||
//             ingredients.some((i) => i.includes(query))
//           );
//         });

//     // Map dishes with score
//     filteredDishes = filteredDishes.map((dish) => {
//       const calories = Number(dish.calories_value) || 0;
//       const protein = Number(dish.protein_value) || 0;
//       const fat = Number(dish.fat_value) || 0;
//       const carbs = Number(dish.carbs_value) || 0;

//       const bmiFactor = Number(profile.bmi) || 1;
//       const activityFactor =
//         { low: 0.8, medium: 1, high: 1.2 }[
//           profile.activity_level?.toLowerCase()
//         ] || 1;

//       const score =
//         Math.abs(calories - targetCalories) / (bmiFactor * activityFactor || 1);

//       return { ...dish, calories, protein, fat, carbs, score };
//     });

//     // Sort by score
//     filteredDishes.sort((a, b) => a.score - b.score);

//     // Deduplicate by dish name (case-insensitive)
//     const uniqueDishes = [];
//     const seen = new Set();
//     for (const dish of filteredDishes) {
//       const nameKey = dish.name.toLowerCase();
//       if (!seen.has(nameKey)) {
//         uniqueDishes.push(dish);
//         seen.add(nameKey);
//       }
//     }

//     return uniqueDishes;
//   };

//   // -------------------- Suggested Dish Handlers --------------------
//   const handleClickSuggestedDish = (dish) => {
//     setSelectedDish(dish);
//     setShowMealTypeModal(true);
//   };

//   const handleSelectMealType = async (mealType, serving) => {
//     if (!selectedDish) return;

//     const {
//       data: { user },
//     } = await supabase.auth.getUser();

//     if (!user) {
//       alert("⚠️ You must be logged in to add a meal.");
//       return;
//     }

//     const factor = serving.multiplier || 1;

//     const newEntry = {
//       user_id: user.id,
//       dish_id: selectedDish.id,
//       dish_name: selectedDish.name,
//       meal_date: formatDate(new Date()),
//       meal_type: mealType,
//       serving_label: serving.label,
//       calories: Math.round(selectedDish.calories * factor),
//       protein: Math.round(selectedDish.protein * factor),
//       fat: Math.round(selectedDish.fat * factor),
//       carbs: Math.round(selectedDish.carbs * factor),
//     };

//     const { data, error } = await supabase
//       .from("meal_logs")
//       .insert([newEntry])
//       .select();

//     if (error) {
//       console.error("Error adding meal:", error.message);
//       alert("❌ Failed to add meal. Try again.");
//     } else {
//       // ✅ Update mealLog so Journal sees it immediately
//       setMealLog((prev) => [...prev, ...data]);

//       // Reset modal & selection
//       setShowMealTypeModal(false);
//       setSelectedDish(null);
//       setSelectedServing(servingSizes[0]);

//       alert(
//         `✅ ${newEntry.dish_name} (${newEntry.serving_label}) added to meal log!`
//       );
//     }
//   };

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-blue-100 via-white to-blue-200 flex items-center justify-center px-4 py-6">
//       <div className="bg-white w-[375px] h-[700px] rounded-2xl shadow-2xl overflow-auto flex flex-col">
//         {/* Header */}
//         <div className="bg-blue-400 p-4 rounded-t-2xl text-white shadow flex flex-col gap-2">
//           <div className="flex justify-between items-center mb-4">
//             <h1 className="text-2xl font-bold text-white">SmartGenie.</h1>
//             <div
//               className="text-white text-sm cursor-pointer"
//               onClick={() => navigate("/profile")}
//             >
//               <p className="text-sm text-black">
//                 <strong>BMI:</strong> {profile.bmi}
//               </p>
//               <strong>Hi,</strong> {profile.full_name}!
//             </div>
//           </div>

//           {/* Tabs */}
//           <div className="flex space-x-3">
//             {[
//               { label: "Nutrition Protocol", viewName: "nutrition-protocol" },
//               { label: "My Status", viewName: "my-status" },
//               { label: "Suggested Dish", viewName: "suggested-dish" },
//             ].map((tab) => (
//               <button
//                 key={tab.viewName}
//                 className={`py-2 px-3 rounded-lg shadow text-[12px] whitespace-nowrap ${
//                   view === tab.viewName
//                     ? "bg-white text-blue-600"
//                     : "bg-blue-100 text-blue-400"
//                 }`}
//                 onClick={() => setView(tab.viewName)}
//               >
//                 {tab.label}
//               </button>
//             ))}
//           </div>
//         </div>

//         {/* Main Content */}
//         <div className="p-4 overflow-auto flex-1 space-y-4">
//           {/* Nutrition Protocol */}
//           {view === "nutrition-protocol" && (
//             <div className="bg-white rounded-xl shadow p-4 space-y-4">
//               <h2 className="text-lg font-bold text-green-700">
//                 Personalized Nutrition Protocol
//               </h2>
//               <div className="grid grid-cols-2 gap-3">
//                 <div className="bg-yellow-100 p-3 rounded text-center">
//                   <p className="text-sm font-medium text-gray-700">Calories</p>
//                   <p className="text-lg font-bold text-yellow-800">
//                     {dailyCalories} kcal/day
//                   </p>
//                 </div>
//                 <div className="bg-blue-100 p-3 rounded text-center">
//                   <p className="text-sm font-medium text-gray-700">Protein</p>
//                   <p className="text-lg font-bold text-blue-800">
//                     {dailyProtein} g/day
//                   </p>
//                 </div>
//                 <div className="bg-red-100 p-3 rounded text-center">
//                   <p className="text-sm font-medium text-gray-700">Fats</p>
//                   <p className="text-lg font-bold text-red-800">
//                     {dailyFats} g/day
//                   </p>
//                 </div>
//                 <div className="bg-green-100 p-3 rounded text-center">
//                   <p className="text-sm font-medium text-gray-700">Carbs</p>
//                   <p className="text-lg font-bold text-green-800">
//                     {dailyCarbs} g/day
//                   </p>
//                 </div>
//               </div>

//               <div className="bg-green-50 p-3 rounded border border-green-200">
//                 <ul className="list-disc list-inside text-sm space-y-1">
//                   {nutritionAdvice.length
//                     ? nutritionAdvice.map((item, idx) => (
//                         <li key={idx}>{item}</li>
//                       ))
//                     : "No advice available."}
//                 </ul>
//               </div>
//             </div>
//           )}

//           {/* My Status */}
//           {view === "my-status" && (
//             <div className="space-y-4">
//               <p>
//                 Goal: <strong>{profile.goal}</strong>
//               </p>
//               <div className="text-center text-gray-700">
//                 {remainingTotals.calories > 0
//                   ? `${remainingTotals.calories} kcal left of ${totalCalories} kcal in ${timeframeDays} days`
//                   : `Goal exceeded by ${Math.abs(
//                       remainingTotals.calories
//                     )} kcal`}
//               </div>

//               {/* Circular progress */}
//               <svg className="w-36 h-36 mx-auto" viewBox="0 0 120 120">
//                 <circle
//                   className="text-gray-300"
//                   strokeWidth="10"
//                   stroke="currentColor"
//                   fill="transparent"
//                   r={radius}
//                   cx="60"
//                   cy="60"
//                 />
//                 <circle
//                   className="text-blue-600"
//                   strokeWidth="10"
//                   strokeLinecap="round"
//                   stroke="currentColor"
//                   fill="transparent"
//                   r={radius}
//                   cx="60"
//                   cy="60"
//                   strokeDasharray={circumference}
//                   strokeDashoffset={circumference * (1 - progressPercent / 100)}
//                   style={{
//                     transform: "rotate(-90deg)",
//                     transformOrigin: "center",
//                   }}
//                 />
//                 <text
//                   x="60"
//                   y="65"
//                   textAnchor="middle"
//                   className="text-2xl font-bold fill-blue-600"
//                 >
//                   {progressPercent}%
//                 </text>
//               </svg>

//               <div className="space-y-4 mt-4">
//                 {[
//                   {
//                     label: "Protein",
//                     consumed: consumedTotals.protein,
//                     goal: totalProtein,
//                     color: "bg-blue-500",
//                   },
//                   {
//                     label: "Fats",
//                     consumed: consumedTotals.fats,
//                     goal: totalFats,
//                     color: "bg-red-500",
//                   },
//                   {
//                     label: "Carbs",
//                     consumed: consumedTotals.carbs,
//                     goal: totalCarbs,
//                     color: "bg-green-500",
//                   },
//                 ].map((nutrient) => {
//                   const percent = nutrient.goal
//                     ? Math.min(
//                         100,
//                         Math.round((nutrient.consumed / nutrient.goal) * 100)
//                       )
//                     : 0;
//                   return (
//                     <div key={nutrient.label}>
//                       <div className="flex justify-between text-sm mb-1">
//                         <span>{nutrient.label}</span>
//                         <span>
//                           {nutrient.consumed} / {nutrient.goal} g
//                         </span>
//                       </div>
//                       <div className="w-full bg-gray-200 h-4 rounded-full overflow-hidden">
//                         <div
//                           className={`${nutrient.color} h-4 rounded-full transition-all`}
//                           style={{ width: `${percent}%` }}
//                         ></div>
//                       </div>
//                     </div>
//                   );
//                 })}
//               </div>

//               <div className="w-full h-64 mt-4">
//                 <ResponsiveContainer width="100%" height="100%">
//                   <LineChart
//                     data={getTimeframeProgressData()}
//                     margin={{ top: 20, right: 20, left: 0, bottom: 5 }}
//                   >
//                     <XAxis dataKey="date" />
//                     <YAxis />
//                     <Tooltip />
//                     <Legend />
//                     <Line
//                       type="monotone"
//                       dataKey="calories"
//                       stroke="#FBBF24"
//                       strokeWidth={2}
//                     />
//                     <Line
//                       type="monotone"
//                       dataKey="protein"
//                       stroke="#3B82F6"
//                       strokeWidth={2}
//                     />
//                     <Line
//                       type="monotone"
//                       dataKey="fats"
//                       stroke="#EF4444"
//                       strokeWidth={2}
//                     />
//                     <Line
//                       type="monotone"
//                       dataKey="carbs"
//                       stroke="#10B981"
//                       strokeWidth={2}
//                     />
//                   </LineChart>
//                 </ResponsiveContainer>
//               </div>
//             </div>
//           )}

//           {/* Suggested Dish */}
//           {view === "suggested-dish" && (
//             <div className="space-y-3">
//               <h2 className="text-lg font-bold text-green-700 text-center">
//                 🍽️ Suggested Dishes
//               </h2>

//               {/* Search Input */}
//               <div className="flex justify-center mb-2">
//                 <input
//                   type="text"
//                   placeholder="Search dishes..."
//                   value={searchQuery}
//                   onChange={(e) => setSearchQuery(e.target.value)}
//                   className="border border-gray-300 rounded px-3 py-1 w-72 focus:outline-none focus:ring-2 focus:ring-green-500"
//                 />
//               </div>

//               {getSuggestedDishes(profile, dishes, searchQuery).length === 0 ? (
//                 <p className="text-gray-500 italic text-center">
//                   No suitable dishes found.
//                 </p>
//               ) : (
//                 getSuggestedDishes(profile, dishes, searchQuery).map((dish) => (
//                   <div
//                     key={dish.id}
//                     className="bg-white rounded-xl shadow p-3 flex gap-2 items-center"
//                   >
//                     <div className="w-20 h-20 bg-gray-100 flex items-center justify-center overflow-hidden rounded">
//                       {dish.image_url ? (
//                         <img
//                           src={dish.image_url}
//                           alt={dish.name}
//                           className="object-cover w-full h-full"
//                         />
//                       ) : (
//                         <span className="text-gray-400 text-xs">No Image</span>
//                       )}
//                     </div>
//                     <div className="flex-1 flex flex-col justify-between h-full">
//                       <div>
//                         <h3 className="font-semibold text-sm">{dish.name}</h3>
//                         <p className="text-xs text-gray-500">
//                           {dish.calories} kcal | {dish.protein}g protein |{" "}
//                           {dish.fat}g fat | {dish.carbs}g carbs
//                         </p>
//                       </div>
//                       <button
//                         onClick={() => handleClickSuggestedDish(dish)}
//                         style={{ backgroundColor: "#3B82F6" }}
//                         className="mt-2 px-3 py-1 text-white text-xs rounded-lg"
//                       >
//                         Add To Meal Log
//                       </button>
//                       {showMealTypeModal && (
//                         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
//                           <div className="bg-white rounded-lg p-6 w-80 text-center">
//                             <h3 className="text-lg font-semibold mb-4">
//                               Select Meal Type & Serving
//                             </h3>

//                             {/* Serving Size Selector */}
//                             <div className="mb-4">
//                               <label className="block font-medium mb-1">
//                                 Serving Size
//                               </label>
//                               <select
//                                 className="w-full border border-gray-300 rounded px-3 py-2"
//                                 value={selectedServing?.label || "Per 100g"}
//                                 onChange={(e) =>
//                                   setSelectedServing(
//                                     [
//                                       { label: "Per 100g", multiplier: 1 },
//                                       {
//                                         label: "Per cup(150g)",
//                                         multiplier: 1.5,
//                                       },
//                                       {
//                                         label: "Per plate (300g)",
//                                         multiplier: 3,
//                                       },
//                                     ].find((s) => s.label === e.target.value)
//                                   )
//                                 }
//                               >
//                                 <option value="Per 100g">Per 100g</option>
//                                 <option value="Per cup(150g)">
//                                   Per cup(150g)
//                                 </option>
//                                 <option value="Per plate (300g)">
//                                   Per plate (300g)
//                                 </option>
//                               </select>
//                             </div>

//                             {/* Meal Type Buttons */}
//                             <div className="flex flex-col gap-2">
//                               {["Breakfast", "Lunch", "Dinner", "Snack"].map(
//                                 (type) => (
//                                   <button
//                                     key={type}
//                                     className="px-4 py-2 bg-blue-600 text-white rounded-lg"
//                                     onClick={() =>
//                                       handleSelectMealType(
//                                         type,
//                                         selectedServing || {
//                                           label: "Per 100g",
//                                           multiplier: 1,
//                                         }
//                                       )
//                                     }
//                                   >
//                                     {type}
//                                   </button>
//                                 )
//                               )}
//                             </div>

//                             <button
//                               className="mt-4 px-4 py-2 text-gray-600"
//                               onClick={() => setShowMealTypeModal(false)}
//                             >
//                               Cancel
//                             </button>
//                           </div>
//                         </div>
//                       )}
//                     </div>
//                   </div>
//                 ))
//               )}
//             </div>
//           )}
//         </div>

//         <FooterNav />
//       </div>
//     </div>
//   );
// }


// =========================================================================================================================================

import React, { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";
import { useNavigate } from "react-router-dom";
import FooterNav from "../components/FooterNav";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import {
  FaFire,
  FaDrumstickBite,
  FaOilCan,
  FaBreadSlice,
  FaLeaf,
  FaPlus,
  FaUtensils,
} from "react-icons/fa";

const formatDate = (date) => date.toISOString().slice(0, 10);

export default function PersonalDashboard() {
  const [profile, setProfile] = useState(null);
  const [view, setView] = useState("nutrition-protocol");
  const [nutritionAdvice, setNutritionAdvice] = useState([]);
  const [dishes, setDishes] = useState([]);
  const [mealLog, setMealLog] = useState([]);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successText, setSuccessText] = useState("");

  const radius = 52;
  const circumference = 2 * Math.PI * radius;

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
    const fetchData = async () => {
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
      const { data: mealData, error: mealError } = await supabase
        .from("meal_logs")
        .select("*")
        .eq("user_id", user.id)
        .order("meal_date", { ascending: true });

      if (mealError) console.error("Meal logs fetch error:", mealError.message);
      else setMealLog(mealData || []);

      // Fetch Dishes
      const { data: dishData, error: dishError } = await supabase
        .from("dishinfo")
        .select(`
          id,
          name,
          calories_value,
          protein_value,
          fat_value,
          carbs_value,
          image_url
        `);

      if (dishError) console.error("Dish fetch error:", dishError.message);
      else setDishes(dishData || []);
    };

    fetchData();
  }, [navigate]);

  // -------------------- Nutrition Advice --------------------
  const getNutritionAdvice = (profile) => {
    const advice = [];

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

    if (profile.allergens?.length)
      advice.push(`Avoid foods containing: ${profile.allergens.join(", ")}.`);

    advice.push("Stay consistent with sleep (7–9 hours) to support recovery.");
    advice.push("Drink at least 2–3 liters of water daily.");

    return advice;
  };

  // -------------------- Derived fallbacks (must be before any early return) --------------------
  const derived = React.useMemo(() => {
    // Derive macros if any are missing using simple defaults
    const heightCm = Number(profile?.height_cm) || 0;
    const weightKg = Number(profile?.weight_kg) || 0;
    if (heightCm <= 0 || weightKg <= 0) return {};
    const calories = Math.round(25 * weightKg);
    let proteinPerc = 0.25, fatPerc = 0.3, carbPerc = 0.45;
    const protein = Math.round((calories * proteinPerc) / 4);
    const fats = Math.round((calories * fatPerc) / 9);
    const carbs = Math.round((calories * carbPerc) / 4);
    return { calories, protein, fats, carbs };
  }, [profile]);

  if (!profile)
    return <p className="text-center mt-10 text-lg">Loading profile...</p>;

  // -------------------- Totals --------------------

  const dailyCalories = Number(profile.calorie_needs) || derived.calories || 0;
  const dailyFats = Number(profile.fats_needed) || derived.fats || 0;
  const dailyCarbs = Number(profile.carbs_needed) || derived.carbs || 0;
  const dailyProtein = Number(profile.protein_needed) || derived.protein || 0;
  const timeframeDays = Number(profile.timeframe) || 1;

  const totalCalories = dailyCalories * timeframeDays;
  const totalFats = dailyFats * timeframeDays;
  const totalProtein = dailyProtein * timeframeDays;
  const totalCarbs = dailyCarbs * timeframeDays;

  const consumedTotals = mealLog.reduce(
    (acc, meal) => ({
      calories: acc.calories + (meal.calories || 0),
      protein: acc.protein + (meal.protein || 0),
      fats: acc.fats + (meal.fat || 0),
      carbs: acc.carbs + (meal.carbs || 0),
    }),
    { calories: 0, protein: 0, fats: 0, carbs: 0 }
  );

  const remainingTotals = {
    calories: totalCalories - consumedTotals.calories,
    protein: totalProtein - consumedTotals.protein,
    fats: totalFats - consumedTotals.fats,
    carbs: totalCarbs - consumedTotals.carbs,
  };

  const progressPercent = totalCalories
    ? Math.min(100, Math.round((consumedTotals.calories / totalCalories) * 100))
    : 0;

  // -------------------- Chart Data --------------------
  const getTimeframeProgressData = () => {
    if (!mealLog.length) return [];

    const startDate = new Date(mealLog[0].meal_date);
    const endDate = new Date(mealLog[mealLog.length - 1].meal_date);

    const days = [];
    for (
      let d = new Date(startDate);
      d <= endDate;
      d.setDate(d.getDate() + 1)
    ) {
      const dateStr = formatDate(new Date(d));
      const mealsOfDay = mealLog.filter(
        (meal) => formatDate(new Date(meal.meal_date)) === dateStr
      );
      days.push({
        date: dateStr,
        calories: mealsOfDay.reduce((sum, m) => sum + (m.calories || 0), 0),
        protein: mealsOfDay.reduce((sum, m) => sum + (m.protein || 0), 0),
        fats: mealsOfDay.reduce((sum, m) => sum + (m.fat || 0), 0),
        carbs: mealsOfDay.reduce((sum, m) => sum + (m.carbs || 0), 0),
      });
    }
    return days;
  };

  // -------------------- Suggested Dishes --------------------
  const getSuggestedDishes = (profile, dishes) => {
    if (!profile || !dishes?.length) return [];
    const mealsPerDay = profile.meals_per_day || 3;
    const targetCalories = (profile.calorie_needs || 0) / mealsPerDay;

    return dishes
      .filter(
        (dish) =>
          !profile.allergens?.some((allergen) =>
            dish.name.toLowerCase().includes(allergen.toLowerCase())
          )
      )
      .map((dish) => ({
        ...dish,
        calories: Number(dish.calories_value) || 0,
        protein: Number(dish.protein_value) || 0,
        fat: Number(dish.fat_value) || 0,
        carbs: Number(dish.carbs_value) || 0,
        score: Math.abs((dish.calories_value || 0) - targetCalories),
      }))
      .sort((a, b) => a.score - b.score)
      .slice(0, 5);
  };

  // -------------------- Add Meal from Suggested Dish --------------------
  const handleAddMealFromSuggested = async (dish) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    // Use default serving size (Per 100g = multiplier 1.0)
    const servingMultiplier = 1.0;
    const servingLabel = "Per 100g";

    const newEntry = {
      user_id: user.id,
      dish_id: dish.id,
      dish_name: dish.name,
      meal_date: formatDate(new Date()),
      meal_type: "Suggested",
      serving_label: servingLabel,
      calories: Math.round(dish.calories * servingMultiplier),
      protein: Math.round(dish.protein * servingMultiplier),
      fat: Math.round(dish.fat * servingMultiplier),
      carbs: Math.round(dish.carbs * servingMultiplier),
    };

    const { error } = await supabase.from("meal_logs").insert([newEntry]);
    if (error) {
      console.error("Error adding meal:", error.message);
      setSuccessText("Failed to add meal. Please try again.");
      setShowSuccessModal(true);
    } else {
      setMealLog([...mealLog, newEntry]);
      setSuccessText(`${newEntry.dish_name} (${newEntry.serving_label}) added to meal log!`);
      setShowSuccessModal(true);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-200 via-white to-green-200 flex items-center justify-center px-4 py-6 font-sans">
      <div className="bg-white w-[375px] h-[700px] rounded-3xl shadow-2xl overflow-hidden flex flex-col border border-green-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-500 to-green-400 w-full h-[170px] rounded-t-3xl flex flex-col px-5 pt-10 relative">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-2xl font-extrabold text-white tracking-wide">
              SmartGenie.
            </h1>
            <div
              className="bg-white/20 backdrop-blur-md px-5 py-3 rounded-lg text-white text-sm cursor-pointer hover:bg-white/30 transition-all min-w-[110px] md:min-w-[90px]"
              onClick={() => navigate("/profile")}
            >
              <p className="text-[12px] mb-1">
                <strong>BMI:</strong> {profile.bmi}
              </p>
              <p className="font-semibold text-sm">Hi, {profile.full_name}!</p>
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
                className={`py-2 px-3 rounded-lg shadow text-[12px] font-semibold transition ${
                  view === tab.viewName
                    ? "bg-white text-green-600"
                    : "bg-green-100 text-green-600 hover:bg-green-200"
                }`}
                onClick={() => setView(tab.viewName)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Main Content */}
        <div className="p-4 flex-1 space-y-5 overflow-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          {/* Nutrition Protocol */}
          {view === "nutrition-protocol" && (
            <div className="bg-white rounded-xl shadow-lg border border-green-100 p-5 space-y-4">
              <h2 className="text-lg font-bold text-green-700">
                Personalized Nutrition Protocol
              </h2>
              <div className="grid grid-cols-2 gap-6">
                {/* Calories */}
                <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-2xl text-center shadow-lg hover:shadow-xl transition-shadow duration-300">
                  <div className="flex justify-center mb-2 text-green-700">
                    <FaFire className="text-2xl" />
                  </div>
                  <p className="text-sm text-gray-600 mb-1">Calories</p>
                  <p style={{ fontSize: '16px', fontWeight: 'bold', color: '#166534', fontFamily: 'sans-serif' }}>
                    {dailyCalories} kcal/day
                  </p>
                </div>

                {/* Protein */}
                <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-2xl text-center shadow-lg hover:shadow-xl transition-shadow duration-300">
                  <div className="flex justify-center mb-2 text-green-700">
                    <FaDrumstickBite className="text-2xl" />
                  </div>
                  <p className="text-sm text-gray-600 mb-1">Protein</p>
                  <p style={{ fontSize: '16px', fontWeight: 'bold', color: '#166534', fontFamily: 'sans-serif' }}>
                    {dailyProtein} g/day
                  </p>
                </div>

                {/* Fats */}
                <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-2xl text-center shadow-lg hover:shadow-xl transition-shadow duration-300">
                  <div className="flex justify-center mb-2 text-green-700">
                    <FaOilCan className="text-2xl" />
                  </div>
                  <p className="text-sm text-gray-600 mb-1">Fats</p>
                  <p style={{ fontSize: '16px', fontWeight: 'bold', color: '#166534', fontFamily: 'sans-serif' }}>
                    {dailyFats} g/day
                  </p>
                </div>

                {/* Carbs */}
                <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-2xl text-center shadow-lg hover:shadow-xl transition-shadow duration-300">
                  <div className="flex justify-center mb-2 text-green-700">
                    <FaBreadSlice className="text-2xl" />
                  </div>
                  <p className="text-sm text-gray-600 mb-1">Carbs</p>
                  <p style={{ fontSize: '16px', fontWeight: 'bold', color: '#166534', fontFamily: 'sans-serif' }}>
                    {dailyCarbs} g/day
                  </p>
                </div>
              </div>

              <div className="bg-green-50 p-3 rounded-lg border border-green-200">
                <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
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
            <div className="space-y-5">
              <p
                className="text-gray-700 font-sans"
                style={{ fontSize: "15px" }}
              >
                Goal: <strong>{profile.goal}</strong>
              </p>
              <div className="text-center text-black font-normal font-sans">
                {remainingTotals.calories > 0
                  ? `${remainingTotals.calories} kcal left of ${totalCalories} kcal`
                  : `Goal exceeded by ${Math.abs(
                      remainingTotals.calories
                    )} kcal`}
              </div>

              {/* Circular progress */}
              <svg className="w-36 h-36 mx-auto" viewBox="0 0 120 120">
                <circle
                  className="text-gray-200"
                  strokeWidth="10"
                  stroke="currentColor"
                  fill="transparent"
                  r={radius}
                  cx="60"
                  cy="60"
                />
                <circle
                  className="text-green-500"
                  strokeWidth="10"
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="transparent"
                  r={radius}
                  cx="60"
                  cy="60"
                  strokeDasharray={circumference}
                  strokeDashoffset={circumference * (1 - progressPercent / 100)}
                  style={{
                    transform: "rotate(-90deg)",
                    transformOrigin: "center",
                  }}
                />
                <text
                  x="60"
                  y="65"
                  textAnchor="middle"
                  className="text-2xl font-bold fill-green-600"
                >
                  {progressPercent}%
                </text>
              </svg>

              {/* Nutrient bars */}
              <div className="space-y-4 mt-4">
                {[
                  { label: "Protein", consumed: consumedTotals.protein, goal: totalProtein, color: "from-blue-500 to-blue-600", icon: FaDrumstickBite },
                  { label: "Fats", consumed: consumedTotals.fats, goal: totalFats, color: "from-yellow-400 to-yellow-500", icon: FaOilCan },
                  { label: "Carbs", consumed: consumedTotals.carbs, goal: totalCarbs, color: "from-green-400 to-green-500", icon: FaLeaf },
                ].map((nutrient) => {
                  const percent = nutrient.goal
                    ? Math.min(100, Math.round((nutrient.consumed / nutrient.goal) * 100))
                    : 0;

                  // Extract the primary color from the gradient for the icon
                  const iconBaseColor = nutrient.color.split(" ")[0].replace("from-", "");

                  const IconComponent = nutrient.icon;

                  return (
                    <div
                      key={nutrient.label}
                      className="p-3 rounded-2xl shadow-md hover:shadow-lg transition-all duration-300"
                    >
                      {/* Label & Icon */}
                      <div className="flex justify-between items-center mb-2 font-sans text-sm">
                        <div className="flex items-center gap-2">
                          <IconComponent className={`text-${iconBaseColor}-500`} size={18} />
                          <span className="text-gray-700 font-medium">{nutrient.label}</span>
                        </div>
                        <span className="font-semibold text-gray-800">
                          {nutrient.consumed} / {nutrient.goal} g
                        </span>
                      </div>

                      {/* Gradient Progress Bar */}
                      <div className="w-full bg-gray-200 h-4 rounded-full overflow-hidden">
                        <div
                          className={`h-4 rounded-full bg-gradient-to-r ${nutrient.color} transition-all duration-700`}
                          style={{ width: `${percent}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="w-full h-64 mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={getTimeframeProgressData()}
                    margin={{ top: 20, right: 20, left: 0, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                    <XAxis dataKey="date" stroke="#374151" />
                    <YAxis stroke="#374151" />
                    <Tooltip contentStyle={{ backgroundColor: "#FFFFFF", borderRadius: "8px" }} />
                    <Legend wrapperStyle={{ color: "#374151" }} />
                    <Bar dataKey="calories" fill="#EF4444" name="Calories" />
                    <Bar dataKey="protein" fill="#3B82F6" name="Protein" />
                    <Bar dataKey="fats" fill="#FACC15" name="Fats" />
                    <Bar dataKey="carbs" fill="#22C55E" name="Carbs" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

            </div>
          )}

          {/* Suggested Dish */}
          {view === "suggested-dish" && (
            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-center justify-center gap-2">
                <FaUtensils className="text-green-600 text-xl" />
                <h2 className="text-lg font-bold text-green-700">Suggested Dishes</h2>
              </div>

              {/* Get unique dishes by name */}
              {(() => {
                const uniqueDishes = Array.from(
                  new Map(
                    getSuggestedDishes(profile, dishes).map(dish => [dish.name, dish])
                  ).values()
                );
                return uniqueDishes.length === 0 ? (
                  <p className="text-gray-500 italic text-center">
                    No suitable dishes found.
                  </p>
                ) : (
                  uniqueDishes.map((dish) => (
                    <div
                      key={dish.id}
                      className="bg-white rounded-2xl border border-green-100 shadow-md p-4 flex gap-4 items-center hover:shadow-lg transition-all duration-300"
                    >
                      {/* Dish Image */}
                      <div className="w-24 h-24 bg-gray-100 flex items-center justify-center overflow-hidden rounded-xl">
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

                      {/* Dish Info */}
                      <div className="flex-1 flex flex-col justify-between h-full">
                        <div>
                          <h3 className="font-semibold text-md text-gray-800">{dish.name}</h3>
                          <p className="text-sm text-gray-500 mt-1">
                            {dish.calories} kcal | {dish.protein}g protein | {dish.fat}g fat | {dish.carbs}g carbs
                          </p>
                        </div>

                        {/* Add to Meal Button */}
                        <button
                          onClick={() => handleAddMealFromSuggested(dish)}
                          className="bg-green-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-green-700 transition self-start flex items-center gap-2 mt-2"
                        >
                          <FaPlus className="text-white" /> Add to Meal Log
                        </button>
                      </div>
                    </div>
                  ))
                );
              })()}
            </div>
          )}

        </div>

        <FooterNav />

        {showSuccessModal && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
            onClick={() => setShowSuccessModal(false)}
          >
            <div
              className="bg-white rounded-2xl shadow-2xl p-6 w-[320px]"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-lg font-semibold mb-2 text-green-700">Meal Log</h3>
              <p className="text-sm text-gray-700 mb-4">{successText}</p>
              <div className="flex justify-end">
                <button
                  onClick={() => setShowSuccessModal(false)}
                  className="px-4 py-2 rounded bg-green-600 text-white hover:bg-green-700 text-sm"
                >
                  OK
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
