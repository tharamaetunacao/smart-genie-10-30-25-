// import React, { useEffect, useState, useMemo, useRef } from "react";
// import { supabase } from "../supabaseClient";
// import { useNavigate } from "react-router-dom";
// import FooterNav from "../components/FooterNav";

// // -------------------- Helper Functions --------------------
// const getLocalDateString = (date) => {
//   const d = new Date(date);
//   d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
//   return d.toISOString().split("T")[0];
// };

// const getDefaultMealType = () => {
//   const hour = new Date().getHours();
//   if (hour >= 5 && hour < 11) return "Breakfast";
//   if (hour >= 11 && hour < 16) return "Lunch";
//   if (hour >= 16 && hour < 21) return "Dinner";
//   return "Snack";
// };

// // Serving size options
// const servingSizes = [
//   { label: "Per 100g", multiplier: 1 },
//   { label: "Per cup(245g)", multiplier: 2.44 },
//   { label: "Per Serving(152g)", multiplier: 1.52 },
// ];

// // Week days helper
// const getWeekDays = (currentDate) => {
//   const dayOfWeek = currentDate.getDay(); // 0 = Sunday
//   const startOfWeek = new Date(currentDate);
//   startOfWeek.setDate(currentDate.getDate() - dayOfWeek);

//   return [...Array(7)].map((_, i) => {
//     const day = new Date(startOfWeek);
//     day.setDate(startOfWeek.getDate() + i);
//     return day;
//   });
// };

// export default function Journal() {
//   const [profile, setProfile] = useState(null);
//   const [showAddMealForm, setShowAddMealForm] = useState(false);
//   const [selectedMealType, setSelectedMealType] = useState(
//     getDefaultMealType()
//   );
//   const [userOverrodeMealType, setUserOverrodeMealType] = useState(false);
//   const [selectedDishId, setSelectedDishId] = useState("");
//   const [selectedServing, setSelectedServing] = useState(servingSizes[0]);
//   const [dishSearch, setDishSearch] = useState("");
//   const [dishes, setDishes] = useState([]);
//   const [mealLog, setMealLog] = useState([]);
//   const [selectedDay, setSelectedDay] = useState(new Date());
//   const [logPage, setLogPage] = useState(0);
//   const ITEMS_PER_PAGE = 4;
//   const [mealTypeFilter, setMealTypeFilter] = useState("");
//   const [dishFilter, setDishFilter] = useState("");
//   const [showEditModal, setShowEditModal] = useState(false);

//   const [selectedServingForEdit, setSelectedServingForEdit] = useState(null);
//   const navigate = useNavigate();
//   const alertShown = useRef(false);

//   // -------------------- Fetch Data --------------------
//   const fetchData = async () => {
//     const {
//       data: { user },
//     } = await supabase.auth.getUser();
//     if (!user) return navigate("/login");

//     // Fetch dishes
//     const { data: dishData, error: dishError } = await supabase
//       .from("dishinfo")
//       .select("*");
//     if (dishError) console.error("Error fetching dishes:", dishError.message);
//     else setDishes(dishData || []);

//     // Fetch profile
//     const { data: profileData, error: profileError } = await supabase
//       .from("health_profiles")
//       .select("calorie_needs, protein_needed, fats_needed, carbs_needed")
//       .eq("user_id", user.id)
//       .single();
//     if (profileError)
//       console.error("Error fetching profile:", profileError.message);
//     else setProfile(profileData);
//   };

//   // -------------------- Fetch Meal Logs --------------------
//   const fetchMealLogs = async () => {
//     const {
//       data: { user },
//     } = await supabase.auth.getUser();
//     if (!user) return;

//     const { data: mealData, error: mealError } = await supabase
//       .from("meal_logs")
//       .select("*")
//       .eq("user_id", user.id)
//       .order("meal_date", { ascending: true });

//     if (mealError)
//       console.error("Error fetching meal logs:", mealError.message);
//     else setMealLog(mealData || []);
//   };

//   useEffect(() => {
//     fetchData();
//     fetchMealLogs(); // Initial fetch of meal logs
//   }, [navigate]);

//   // -------------------- Auto-update meal type --------------------
//   useEffect(() => {
//     const interval = setInterval(() => {
//       if (!userOverrodeMealType) setSelectedMealType(getDefaultMealType());
//     }, 60000);
//     return () => clearInterval(interval);
//   }, [userOverrodeMealType]);

//   // -------------------- Filtered Dishes --------------------
//   // -------------------- Filtered Dishes (strict, unique by name) --------------------
//   const filteredDishes = dishSearch
//     ? (() => {
//         const lowerSearch = dishSearch.toLowerCase();
//         const seen = new Set();
//         return dishes.filter((dish) => {
//           // Match search
//           const matches = dish.name.toLowerCase().includes(lowerSearch);
//           if (!matches) return false;

//           // Only keep first occurrence of each name
//           if (seen.has(dish.name.toLowerCase())) return false;
//           seen.add(dish.name.toLowerCase());
//           return true;
//         });
//       })()
//     : [];

//   // -------------------- Add Meal --------------------
//   const handleAddMeal = async () => {
//     if (!selectedDishId || !selectedServing) return;
//     const dish = dishes.find((d) => d.id === selectedDishId);
//     if (!dish) return;

//     const {
//       data: { user },
//     } = await supabase.auth.getUser();
//     if (!user) return;

//     const factor = selectedServing.multiplier;

//     const newEntry = {
//       user_id: user.id,
//       dish_id: dish.id,
//       dish_name: dish.name,
//       meal_date: getLocalDateString(selectedDay),
//       meal_type: selectedMealType,
//       serving_label: selectedServing.label,
//       calories: Math.round(dish.calories_value * factor),
//       protein: Math.round(dish.protein_value * factor),
//       fat: Math.round(dish.fat_value * factor),
//       carbs: Math.round(dish.carbs_value * factor),
//     };

//     const { data, error } = await supabase
//       .from("meal_logs")
//       .insert([newEntry])
//       .select(); // Return inserted row

//     if (error) console.error("Error inserting meal:", error.message);
//     else {
//       setMealLog((prev) => [...prev, ...data]); // Add new meal immediately
//       setDishSearch("");
//       setSelectedDishId("");
//       setSelectedServing(servingSizes[0]);
//       setShowAddMealForm(false);
//       setLogPage(0);
//       setUserOverrodeMealType(false);
//       alertShown.current = false;
//     }
//   };

//   // -------------------- Filtered Meal Logs --------------------
//   const filteredMealLogs = useMemo(() => {
//     return mealLog
//       .filter(
//         (meal) =>
//           getLocalDateString(meal.meal_date) === getLocalDateString(selectedDay)
//       )
//       .filter((meal) =>
//         mealTypeFilter ? meal.meal_type === mealTypeFilter : true
//       )
//       .filter((meal) =>
//         dishFilter
//           ? meal.dish_name.toLowerCase().includes(dishFilter.toLowerCase())
//           : true
//       );
//   }, [mealLog, selectedDay, mealTypeFilter, dishFilter]);

//   // -------------------- Pagination --------------------
//   const paginatedLogs = filteredMealLogs.slice(
//     logPage * ITEMS_PER_PAGE,
//     logPage * ITEMS_PER_PAGE + ITEMS_PER_PAGE
//   );

//   // -------------------- Totals --------------------
//   const totals = filteredMealLogs.reduce(
//     (acc, meal) => ({
//       calories: acc.calories + (meal.calories || 0),
//       protein: acc.protein + (meal.protein || 0),
//       fat: acc.fat + (meal.fat || 0),
//       carbs: acc.carbs + (meal.carbs || 0),
//     }),
//     { calories: 0, protein: 0, fat: 0, carbs: 0 }
//   );

//   // Alert if calorie goal reached
//   useEffect(() => {
//     if (
//       profile?.calorie_needs &&
//       totals.calories >= profile.calorie_needs &&
//       !alertShown.current
//     ) {
//       alert("🎉 Congrats! You have met your calorie goal today!");
//       alertShown.current = true;
//     }
//   }, [totals, profile]);

//   useEffect(() => {
//     alertShown.current = false;
//   }, [selectedDay]);

//   const handleDeleteMeal = (entry) => {
//     if (!window.confirm(`Are you sure you want to delete ${entry.dish_name}?`))
//       return;

//     supabase
//       .from("meal_logs")
//       .delete()
//       .eq("id", entry.id)
//       .then(({ error }) => {
//         if (error) {
//           alert("Failed to delete: " + error.message);
//         } else {
//           // ✅ Use setMealLog, not setMealLogs
//           setMealLog(mealLog.filter((log) => log.id !== entry.id));
//         }
//       });
//   };

//   // -------------------- Render --------------------
//   return (
//     <div className="min-h-screen bg-gradient-to-br from-blue-100 via-white to-blue-200 flex items-center justify-center px-4 py-6">
//       <div className="bg-white w-[375px] h-[700px] rounded-2xl shadow-2xl overflow-auto flex flex-col">
//         {/* Header */}
//         <div className="bg-blue-400 p-4 rounded-t-2xl text-white shadow flex flex-col gap-2">
//           <div className="flex justify-between items-center">
//             <span className="font-bold text-lg">SmartGenie</span>
//           </div>

//           {/* Month & Year */}
//           <div className="text-right text-white font-semibold mt-2">
//             {selectedDay.toLocaleDateString("en-US", {
//               month: "long",
//               year: "numeric",
//             })}
//           </div>

//           {/* Week Selector */}
//           <div className="flex justify-between mt-4">
//             {getWeekDays(selectedDay).map((day) => (
//               <button
//                 key={getLocalDateString(day)}
//                 onClick={() => setSelectedDay(day)}
//                 className={`flex-1 text-center py-1 rounded-md text-sm font-medium transition ${
//                   getLocalDateString(day) === getLocalDateString(selectedDay)
//                     ? "bg-white text-blue-600 font-semibold shadow"
//                     : "text-white hover:bg-blue-500"
//                 }`}
//               >
//                 {day.toLocaleDateString("en-US", { weekday: "short" })}
//                 <br />
//                 <span className="text-xs">{day.getDate()}</span>
//               </button>
//             ))}
//           </div>
//         </div>

//         {/* Content */}
//         <div className="p-4 flex-1 space-y-4">
//           {/* Filters */}
//           <div className="mb-4 flex gap-2 items-center">
//             <input
//               type="date"
//               className="flex-1 border border-gray-300 rounded px-2 py-1 text-sm"
//               value={getLocalDateString(selectedDay)}
//               onChange={(e) => setSelectedDay(new Date(e.target.value))}
//             />
//             <select
//               className="flex-1 border border-gray-300 rounded px-2 py-1 text-sm"
//               value={mealTypeFilter}
//               onChange={(e) => setMealTypeFilter(e.target.value)}
//             >
//               <option value="">All Meals</option>
//               <option value="Breakfast">Breakfast</option>
//               <option value="Lunch">Lunch</option>
//               <option value="Dinner">Dinner</option>
//               <option value="Snack">Snack</option>
//             </select>
//           </div>

//           {/* Totals */}
//           <div className="mt-4 space-y-1">
//             <div className="flex justify-between items-center text-sm">
//               <span>Calories</span>
//               <span className="font-bold">
//                 {totals.calories} / {profile?.calorie_needs || 0} kcal
//               </span>
//             </div>
//           </div>

//           {/* Meal Log */}
//           {/* Meal Log */}
//           <div className="space-y-2">
//             <h3 className="text-lg font-semibold">Meal Log</h3>
//             {paginatedLogs.length === 0 ? (
//               <p className="text-gray-500 italic">No meals logged yet.</p>
//             ) : (
//               <div className="max-h-60 overflow-y-auto space-y-2">
//                 {paginatedLogs.map((entry, index) => (
//                   <div
//                     key={`${entry.dish_id}-${entry.meal_date}-${entry.meal_type}-${index}`}
//                     className="flex justify-between items-center text-sm py-2 border-b last:border-b-0 border-gray-200"
//                   >
//                     <div>
//                       <span className="font-semibold">{entry.meal_type}</span>
//                       <br />
//                       {entry.dish_name} ({entry.serving_label})
//                       <br />
//                       <span className="font-thin text-xs text-gray-600">
//                         Calories: ~{entry.calories} | Protein: ~{entry.protein}{" "}
//                         | Fats: ~{entry.fat} | Carbs: ~{entry.carbs}
//                       </span>
//                     </div>

//                     {/* Edit & Delete Buttons */}
//                     <div className="flex gap-2">
//                       <button
//                         onClick={() => handleDeleteMeal(entry)}
//                         className="text-red-600 hover:text-red-800 text-xs font-medium"
//                       >
//                         Delete
//                       </button>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             )}
//           </div>

//           {/* Add Meal Button */}
//           <div className="flex justify-center mt-2">
//             <button
//               onClick={() => {
//                 setUserOverrodeMealType(false);
//                 setShowAddMealForm(true);
//               }}
//               className="bg-blue-600 text-white px-6 py-2 rounded-lg shadow hover:bg-blue-700 transition"
//             >
//               + Add Meal
//             </button>
//           </div>
//         </div>

//         {/* Add Meal Form */}
//         {showAddMealForm && (
//           <div
//             className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
//             onClick={() => setShowAddMealForm(false)}
//           >
//             <div
//               className="bg-white rounded-lg shadow-lg p-6 w-[360px]"
//               onClick={(e) => e.stopPropagation()}
//             >
//               <h3 className="text-lg font-semibold mb-4">Add Meal</h3>

//               <div className="mb-4">
//                 <label className="block font-medium mb-1">Meal Type</label>
//                 <select
//                   className="w-full border border-gray-300 rounded px-3 py-2"
//                   value={selectedMealType}
//                   onChange={(e) => {
//                     setSelectedMealType(e.target.value);
//                     setUserOverrodeMealType(true);
//                   }}
//                 >
//                   <option>Breakfast</option>
//                   <option>Lunch</option>
//                   <option>Dinner</option>
//                   <option>Snack</option>
//                 </select>
//               </div>
//               <div className="mb-6">
//                 <label className="block font-medium mb-1">Serving Size</label>
//                 <select
//                   className="w-full border border-gray-300 rounded px-3 py-2"
//                   value={selectedServing.label}
//                   onChange={(e) =>
//                     setSelectedServing(
//                       servingSizes.find((s) => s.label === e.target.value)
//                     )
//                   }
//                 >
//                   {servingSizes.map((s) => (
//                     <option key={s.label} value={s.label}>
//                       {s.label}
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               {/* Dish Search */}
//               <div className="mb-4">
//                 <label className="block font-medium mb-1">Search Dish</label>
//                 <input
//                   type="text"
//                   className="w-full border border-gray-300 rounded px-3 py-2 mb-2"
//                   placeholder="Type to search dishes..."
//                   value={dishSearch}
//                   onChange={(e) => {
//                     setDishSearch(e.target.value);
//                     setSelectedDishId("");
//                   }}
//                   autoComplete="off"
//                 />
//                 {dishSearch && filteredDishes.length > 0 && (
//                   <ul className="border border-gray-300 rounded max-h-40 overflow-y-auto bg-white shadow-sm">
//                     {filteredDishes.map((dish) => (
//                       <li
//                         key={`${dish.id}-${dish.name}`}
//                         className={`flex items-center gap-2 px-3 py-2 cursor-pointer hover:bg-blue-100 ${
//                           selectedDishId === dish.id
//                             ? "bg-blue-200 font-semibold"
//                             : ""
//                         }`}
//                         onClick={() => {
//                           setSelectedDishId(dish.id);
//                           setDishSearch(dish.name);
//                         }}
//                       >
//                         {/* Dish image */}
//                         {dish.image_url && (
//                           <img
//                             src={dish.image_url}
//                             alt={dish.name}
//                             className="w-8 h-8 object-cover rounded"
//                           />
//                         )}
//                         {/* Dish name */}
//                         <span>{dish.name}</span>
//                       </li>
//                     ))}
//                   </ul>
//                 )}
//               </div>

//               <button
//                 onClick={handleAddMeal}
//                 disabled={!selectedDishId}
//                 className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition w-full"
//               >
//                 Add to Log
//               </button>
//             </div>
//           </div>
//         )}

//         <FooterNav />
//       </div>
//     </div>
//   );
// }


// ======================================================================================================================================================



import React, { useEffect, useState, useMemo, useRef } from "react";
import { supabase } from "../supabaseClient";
import { useNavigate } from "react-router-dom";
import FooterNav from "../components/FooterNav";
import { FiCalendar, FiPlus, FiXCircle } from "react-icons/fi";

// -------------------- Helper Functions --------------------
const getLocalDateString = (date) => {
  const d = new Date(date);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().split("T")[0];
};

const getDefaultMealType = () => {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 11) return "Breakfast";
  if (hour >= 11 && hour < 16) return "Lunch";
  if (hour >= 16 && hour < 21) return "Dinner";
  return "Snack";
};

const servingSizes = [
  { label: "Per 100g", multiplier: 1 },
  { label: "Per cup(245g)", multiplier: 2.44 },
  { label: "Per Serving(152g)", multiplier: 1.52 },
];

const getWeekDays = (currentDate) => {
  const dayOfWeek = currentDate.getDay();
  const startOfWeek = new Date(currentDate);
  startOfWeek.setDate(currentDate.getDate() - dayOfWeek);

  return [...Array(7)].map((_, i) => {
    const day = new Date(startOfWeek);
    day.setDate(startOfWeek.getDate() + i);
    return day;
  });
};

// -------------------- Component --------------------
export default function Journal() {
  const [profile, setProfile] = useState(null);
  const [showAddMealForm, setShowAddMealForm] = useState(false);
  const [selectedMealType, setSelectedMealType] = useState(getDefaultMealType());
  const [userOverrodeMealType, setUserOverrodeMealType] = useState(false);
  const [selectedDishId, setSelectedDishId] = useState("");
  const [selectedServing, setSelectedServing] = useState(servingSizes[0]);
  const [dishSearch, setDishSearch] = useState("");
  const [dishes, setDishes] = useState([]);
  const [mealLog, setMealLog] = useState([]);
  const [selectedDay, setSelectedDay] = useState(new Date());
  const [logPage, setLogPage] = useState(0);
  const ITEMS_PER_PAGE = 4;
  const [mealTypeFilter, setMealTypeFilter] = useState("");
  const [dishFilter, setDishFilter] = useState("");
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [entryPendingDelete, setEntryPendingDelete] = useState(null);
  const navigate = useNavigate();
  const alertShown = useRef(false);

  // -------------------- Fetch Data --------------------
  const fetchData = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return navigate("/login");

    const { data: dishData } = await supabase.from("dishinfo").select("*");
    setDishes(dishData || []);

    const { data: profileData } = await supabase
      .from("health_profiles")
      .select("calorie_needs, protein_needed, fats_needed, carbs_needed")
      .eq("user_id", user.id)
      .single();
    setProfile(profileData || null);
  };

  const fetchMealLogs = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data: mealData } = await supabase
      .from("meal_logs")
      .select("*")
      .eq("user_id", user.id)
      .order("meal_date", { ascending: true });
    setMealLog(mealData || []);
  };

  useEffect(() => {
    fetchData();
    fetchMealLogs();
  }, [navigate]);

  // Auto-update meal type
  useEffect(() => {
    const interval = setInterval(() => {
      if (!userOverrodeMealType) setSelectedMealType(getDefaultMealType());
    }, 60000);
    return () => clearInterval(interval);
  }, [userOverrodeMealType]);

  // Filtered Dishes
  const filteredDishes = dishSearch
    ? (() => {
        const lowerSearch = dishSearch.toLowerCase();
        const seen = new Set();
        return dishes.filter((dish) => {
          const matches = dish.name.toLowerCase().includes(lowerSearch);
          if (!matches) return false;
          if (seen.has(dish.name.toLowerCase())) return false;
          seen.add(dish.name.toLowerCase());
          return true;
        });
      })()
    : [];

  // Add Meal
  const handleAddMeal = async () => {
    if (!selectedDishId || !selectedServing) return;
    const dish = dishes.find((d) => d.id === selectedDishId);
    if (!dish) return;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const factor = selectedServing.multiplier;

    const newEntry = {
      user_id: user.id,
      dish_id: dish.id,
      dish_name: dish.name,
      meal_date: getLocalDateString(selectedDay),
      meal_type: selectedMealType,
      serving_label: selectedServing.label,
      calories: Math.round(dish.calories_value * factor),
      protein: Math.round(dish.protein_value * factor),
      fat: Math.round(dish.fat_value * factor),
      carbs: Math.round(dish.carbs_value * factor),
    };

    const { data } = await supabase.from("meal_logs").insert([newEntry]).select();
    setMealLog((prev) => [...prev, ...data]);
    setDishSearch("");
    setSelectedDishId("");
    setSelectedServing(servingSizes[0]);
    setShowAddMealForm(false);
    setLogPage(0);
    setUserOverrodeMealType(false);
    alertShown.current = false;
  };

  // Filtered Meal Logs
  const filteredMealLogs = useMemo(() => {
    return mealLog
      .filter((meal) => getLocalDateString(meal.meal_date) === getLocalDateString(selectedDay))
      .filter((meal) => (mealTypeFilter ? meal.meal_type === mealTypeFilter : true))
      .filter((meal) => (dishFilter ? meal.dish_name.toLowerCase().includes(dishFilter.toLowerCase()) : true));
  }, [mealLog, selectedDay, mealTypeFilter, dishFilter]);

  const paginatedLogs = filteredMealLogs.slice(
    logPage * ITEMS_PER_PAGE,
    logPage * ITEMS_PER_PAGE + ITEMS_PER_PAGE
  );

  const totals = filteredMealLogs.reduce(
    (acc, meal) => ({
      calories: acc.calories + (meal.calories || 0),
      protein: acc.protein + (meal.protein || 0),
      fat: acc.fat + (meal.fat || 0),
      carbs: acc.carbs + (meal.carbs || 0),
    }),
    { calories: 0, protein: 0, fat: 0, carbs: 0 }
  );

  useEffect(() => {
    if (profile?.calorie_needs && totals.calories >= profile.calorie_needs && !alertShown.current) {
      alert("Congrats! You have met your calorie goal today!");
      alertShown.current = true;
    }
  }, [totals, profile]);

  useEffect(() => { alertShown.current = false; }, [selectedDay]);

  const openDeleteDialog = (entry) => {
    setEntryPendingDelete(entry);
    setShowDeleteDialog(true);
  };

  const confirmDeleteMeal = async () => {
    if (!entryPendingDelete) return;
    const { id } = entryPendingDelete;
    const { error } = await supabase.from("meal_logs").delete().eq("id", id);
    if (!error) {
      setMealLog((prev) => prev.filter((log) => log.id !== id));
    } else {
      alert("Failed to delete: " + error.message);
    }
    setShowDeleteDialog(false);
    setEntryPendingDelete(null);
  };

  const cancelDeleteMeal = () => {
    setShowDeleteDialog(false);
    setEntryPendingDelete(null);
  };

  // -------------------- Render --------------------
  return (
    <div className="min-h-screen bg-green-50 flex items-center justify-center px-4 py-6">
      <div className="bg-white w-[375px] h-[700px] rounded-2xl shadow-2xl overflow-auto flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-500 to-green-400 w-full rounded-t-3xl flex flex-col px-5 pt-6 pb-4 shadow-lg relative">
          {/* Top Row: Title + Calendar Icon */}
          <div className="flex justify-between items-center mb-2">
            <span className="text-2xl font-extrabold text-white tracking-wide">
              SmartGenie
            </span>
            <FiCalendar size={24} className="text-white" />
          </div>

          {/* Month & Year */}
          <div className="text-right text-white font-semibold text-sm mb-4">
            {selectedDay.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
          </div>

          {/* Horizontal Week Selector */}
          <div className="flex justify-between gap-1 overflow-x-auto pb-1">
            {getWeekDays(selectedDay).map((day) => {
              const isSelected = getLocalDateString(day) === getLocalDateString(selectedDay);
              return (
                <button
                  key={getLocalDateString(day)}
                  onClick={() => setSelectedDay(day)}
                  className={`flex flex-col items-center min-w-[40px] py-2 px-1 rounded-xl text-xs font-medium transition-all ${
                    isSelected
                      ? "bg-white text-green-600 font-bold shadow-md"
                      : "text-white hover:bg-white/30 hover:text-white/90"
                  }`}
                >
                  <span className="text-[10px]">{day.toLocaleDateString("en-US", { weekday: "short" })}</span>
                  <span className="mt-1 text-sm">{day.getDate()}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div className="p-4 flex-1 space-y-4">
          {/* Filters */}
          <div className="flex gap-2 items-center mb-4">
            <input
              type="date"
              className="flex-1 border border-gray-300 rounded px-2 py-1 text-sm shadow-inner"
              value={getLocalDateString(selectedDay)}
              onChange={(e) => setSelectedDay(new Date(e.target.value))}
            />
            <select
              className="flex-1 border border-gray-300 rounded px-2 py-1 text-sm shadow-inner"
              value={mealTypeFilter}
              onChange={(e) => setMealTypeFilter(e.target.value)}
            >
              <option value="">All Meals</option>
              <option value="Breakfast">Breakfast</option>
              <option value="Lunch">Lunch</option>
              <option value="Dinner">Dinner</option>
              <option value="Snack">Snack</option>
            </select>
          </div>

          {/* Totals */}
          <div className="bg-green-100 p-3 rounded-lg shadow-inner text-sm font-medium flex justify-between">
            <span>Calories</span>
            <span>{totals.calories} / {profile?.calorie_needs || 0} kcal</span>
          </div>

          {/* Meal Log */}
          <div className="space-y-2">
            <h3 className="text-lg font-semibold text-green-700">Meal Log</h3>
            {paginatedLogs.length === 0 ? (
              <p className="text-gray-500 italic">No meals logged yet.</p>
            ) : (
              <div className="max-h-60 overflow-y-auto space-y-2">
                {paginatedLogs.map((entry, idx) => (
                  <div
                    key={`${entry.dish_id}-${idx}`}
                    className="flex justify-between items-center text-sm py-2 border-b last:border-b-0 border-gray-200 rounded-md hover:bg-green-50 transition"
                  >
                    <div>
                      <span className="font-semibold">{entry.meal_type}</span>
                      <br />
                      {entry.dish_name} ({entry.serving_label})
                      <br />
                      <span className="font-thin text-xs text-gray-600">
                        Calories: ~{entry.calories} | Protein: ~{entry.protein} | Fats: ~{entry.fat} | Carbs: ~{entry.carbs}
                      </span>
                    </div>
                    <button
                      onClick={() => openDeleteDialog(entry)}
                      className="text-red-600 hover:text-red-800 text-xs flex items-center gap-1"
                    >
                      <FiXCircle /> Delete
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Add Meal Button */}
          <div className="flex justify-center mt-2">
            <button
              onClick={() => { setUserOverrodeMealType(false); setShowAddMealForm(true); }}
              className="bg-green-600 text-white px-6 py-2 rounded-lg shadow hover:bg-green-700 transition flex items-center gap-2"
            >
              <FiPlus /> Add Meal
            </button>
          </div>
        </div>

        {/* Add Meal Form */}
        {showAddMealForm && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
            onClick={() => setShowAddMealForm(false)}
          >
            <div
              className="bg-white rounded-2xl shadow-2xl p-6 w-[360px]"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-lg font-semibold mb-4 text-green-700 flex items-center gap-2">
                <FiPlus /> Add Meal
              </h3>

              {/* Meal Type */}
              <div className="mb-4">
                <label className="block font-medium mb-1">Meal Type</label>
                <select
                  className="w-full border border-gray-300 rounded px-3 py-2 shadow-inner"
                  value={selectedMealType}
                  onChange={(e) => { setSelectedMealType(e.target.value); setUserOverrodeMealType(true); }}
                >
                  <option>Breakfast</option>
                  <option>Lunch</option>
                  <option>Dinner</option>
                  <option>Snack</option>
                </select>
              </div>

              {/* Serving Size */}
              <div className="mb-4">
                <label className="block font-medium mb-1">Serving Size</label>
                <select
                  className="w-full border border-gray-300 rounded px-3 py-2 shadow-inner"
                  value={selectedServing.label}
                  onChange={(e) => setSelectedServing(servingSizes.find((s) => s.label === e.target.value))}
                >
                  {servingSizes.map((s) => (
                    <option key={s.label} value={s.label}>{s.label}</option>
                  ))}
                </select>
              </div>

              {/* Dish Search */}
              <div className="mb-4">
                <label className="block font-medium mb-1">Search Dish</label>
                <input
                  type="text"
                  className="w-full border border-gray-300 rounded px-3 py-2 mb-2 shadow-inner"
                  placeholder="Type to search dishes..."
                  value={dishSearch}
                  onChange={(e) => { setDishSearch(e.target.value); setSelectedDishId(""); }}
                />
                {dishSearch && filteredDishes.length > 0 && (
                  <ul className="border border-gray-300 rounded max-h-40 overflow-y-auto bg-white shadow-sm">
                    {filteredDishes.map((dish) => (
                      <li
                        key={`${dish.id}-${dish.name}`}
                        className={`flex items-center gap-2 px-3 py-2 cursor-pointer hover:bg-green-100 rounded-md ${
                          selectedDishId === dish.id ? "bg-green-200 font-semibold" : ""
                        }`}
                        onClick={() => { setSelectedDishId(dish.id); setDishSearch(dish.name); }}
                      >
                        {dish.image_url && <img src={dish.image_url} alt={dish.name} className="w-8 h-8 object-cover rounded" />}
                        <span>{dish.name}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <button
                onClick={handleAddMeal}
                disabled={!selectedDishId}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition w-full flex items-center justify-center gap-2"
              >
                <FiPlus /> Add to Log
              </button>
            </div>
          </div>
        )}

        {showDeleteDialog && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
            onClick={cancelDeleteMeal}
          >
            <div
              className="bg-white rounded-2xl shadow-2xl p-6 w-[320px]"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-lg font-semibold mb-2 text-red-700">Delete Meal</h3>
              <p className="text-sm text-gray-700 mb-4">
                Are you sure you want to delete
                {" "}
                <span className="font-semibold">{entryPendingDelete?.dish_name}</span>?
              </p>
              <div className="flex justify-end gap-2">
                <button
                  onClick={cancelDeleteMeal}
                  className="px-4 py-2 rounded border border-gray-300 text-gray-700 hover:bg-gray-50 text-sm"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDeleteMeal}
                  className="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700 text-sm"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}

        <FooterNav />
      </div>
    </div>
  );
}
