/**
 * HEALTHY FOOD HABITS - MAIN JAVASCRIPT LOGIC
 * Features: Dark Mode, Water Tracker, Weekly Meal Planner, 25 Recipe Search & Filter,
 *           BMI Calculator, Food Quiz & Certificate, Animations & LocalStorage Persistence.
 */

document.addEventListener('DOMContentLoaded', () => {

  /* ==========================================================================
     1. TOAST NOTIFICATIONS & UTILITIES
     ========================================================================== */
  function showToast(message, icon = 'fa-circle-check') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<i class="fa-solid ${icon} text-green"></i> <span>${message}</span>`;
    
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  }

  // Hide Loading Screen
  window.addEventListener('load', () => {
    const loadingOverlay = document.getElementById('loading-overlay');
    if (loadingOverlay) {
      loadingOverlay.classList.add('fade-out');
    }
  });

  /* ==========================================================================
     2. DARK MODE & NAVIGATION
     ========================================================================== */
  const themeToggleBtn = document.getElementById('theme-toggle');
  const savedTheme = localStorage.getItem('healthy_food_theme') || 'light';

  if (savedTheme === 'dark') {
    document.body.classList.add('dark-mode');
    if (themeToggleBtn) themeToggleBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
  }

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      document.body.classList.toggle('dark-mode');
      const isDark = document.body.classList.contains('dark-mode');
      localStorage.setItem('healthy_food_theme', isDark ? 'dark' : 'light');
      themeToggleBtn.innerHTML = isDark ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
      showToast(isDark ? 'Dark Mode Activated' : 'Light Mode Activated', isDark ? 'fa-moon' : 'fa-sun');
    });
  }

  // Sticky Navbar & Active Link Highlight
  const header = document.getElementById('header');
  const scrollToTopBtn = document.getElementById('scroll-to-top');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 60) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    if (window.scrollY > 400) {
      scrollToTopBtn.classList.add('visible');
    } else {
      scrollToTopBtn.classList.remove('visible');
    }
  });

  if (scrollToTopBtn) {
    scrollToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Mobile Navigation Drawer Toggle
  const mobileHamburger = document.getElementById('mobile-hamburger');
  const navMenu = document.getElementById('nav-menu');

  if (mobileHamburger && navMenu) {
    mobileHamburger.addEventListener('click', () => {
      navMenu.classList.toggle('open');
    });

    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => navMenu.classList.remove('open'));
    });
  }

  /* ==========================================================================
     3. ANIMATED STATISTICS COUNTER (IntersectionObserver)
     ========================================================================== */
  const counters = document.querySelectorAll('.counter');
  let animatedStats = false;

  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !animatedStats) {
        animatedStats = true;
        counters.forEach(counter => {
          const target = +counter.getAttribute('data-target');
          const duration = 1800; // ms
          const step = Math.ceil(target / (duration / 20));
          let current = 0;

          const updateCounter = () => {
            current += step;
            if (current >= target) {
              counter.innerText = target.toLocaleString();
            } else {
              counter.innerText = current.toLocaleString();
              setTimeout(updateCounter, 20);
            }
          };
          updateCounter();
        });
      }
    });
  }, { threshold: 0.5 });

  const statsContainer = document.querySelector('.stats-container');
  if (statsContainer) statsObserver.observe(statsContainer);

  /* ==========================================================================
     4. ABOUT SECTION TABS SWITCHER
     ========================================================================== */
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabPanels = document.querySelectorAll('.tab-panel');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTab = btn.getAttribute('data-tab');

      tabBtns.forEach(b => b.classList.remove('active'));
      tabPanels.forEach(p => p.classList.remove('active'));

      btn.classList.add('active');
      const activePanel = document.getElementById(targetTab);
      if (activePanel) activePanel.classList.add('active');
    });
  });

  /* ==========================================================================
     5. WATER REMINDER TRACKER & STREAK
     ========================================================================== */
  const waterGoalSelect = document.getElementById('water-goal-input');
  const glassesGrid = document.getElementById('glasses-grid');
  const waterProgressCircle = document.getElementById('water-progress-circle');
  const waterPercentage = document.getElementById('water-percentage');
  const waterFraction = document.getElementById('water-fraction');
  const waterStreakCount = document.getElementById('water-streak-count');
  const waterMotto = document.getElementById('water-motto');
  const resetWaterBtn = document.getElementById('reset-water-btn');
  const quickAddGlassBtn = document.getElementById('quick-add-glass-btn');

  let waterData = JSON.parse(localStorage.getItem('healthy_water_data')) || {
    goal: 8,
    drunk: 0,
    streak: 0,
    lastDate: ''
  };

  const mottoes = [
    "Ready to start hydrating?",
    "Great start! Keep sipping.",
    "Halfway to your daily goal!",
    "Almost there! Your body thanks you.",
    "Goal Reached! You are fully hydrated! 🎉"
  ];

  function saveWaterData() {
    localStorage.setItem('healthy_water_data', JSON.stringify(waterData));
  }

  function renderWaterTracker() {
    if (!glassesGrid) return;
    glassesGrid.innerHTML = '';
    waterGoalSelect.value = waterData.goal;

    for (let i = 0; i < waterData.goal; i++) {
      const glass = document.createElement('div');
      glass.className = `glass-item ${i < waterData.drunk ? 'drunk' : ''}`;
      glass.innerHTML = `<i class="fa-solid fa-glass-water"></i><div>Glass ${i + 1}</div>`;

      glass.addEventListener('click', () => {
        if (i < waterData.drunk) {
          waterData.drunk = i; // Uncheck
        } else {
          waterData.drunk = i + 1; // Check
          showToast(`Glass ${i + 1} Drank! Keep it up!`, 'fa-droplet');
        }
        checkWaterStreak();
        saveWaterData();
        renderWaterTracker();
      });

      glassesGrid.appendChild(glass);
    }

    // Update Percentage & Progress Ring
    const percentage = Math.min(100, Math.round((waterData.drunk / waterData.goal) * 100));
    if (waterPercentage) waterPercentage.innerText = `${percentage}%`;
    if (waterFraction) waterFraction.innerText = `${waterData.drunk} / ${waterData.goal} Glasses`;

    const circumference = 471; // 2 * PI * 75
    const offset = circumference - (percentage / 100) * circumference;
    if (waterProgressCircle) waterProgressCircle.style.strokeDashoffset = offset;

    // Motto update
    if (waterMotto) {
      if (percentage === 0) waterMotto.innerText = mottoes[0];
      else if (percentage < 50) waterMotto.innerText = mottoes[1];
      else if (percentage < 100) waterMotto.innerText = mottoes[2];
      else waterMotto.innerText = mottoes[4];
    }

    if (waterStreakCount) waterStreakCount.innerText = waterData.streak;
  }

  function checkWaterStreak() {
    const today = new Date().toDateString();
    if (waterData.drunk >= waterData.goal) {
      if (waterData.lastDate !== today) {
        waterData.streak += 1;
        waterData.lastDate = today;
        showToast(`🎉 Daily Goal Met! Streak is now ${waterData.streak} days!`, 'fa-fire');
      }
    }
  }

  if (waterGoalSelect) {
    waterGoalSelect.addEventListener('change', (e) => {
      waterData.goal = parseInt(e.target.value, 10);
      if (waterData.drunk > waterData.goal) waterData.drunk = waterData.goal;
      saveWaterData();
      renderWaterTracker();
    });
  }

  if (resetWaterBtn) {
    resetWaterBtn.addEventListener('click', () => {
      waterData.drunk = 0;
      saveWaterData();
      renderWaterTracker();
      showToast('Water progress reset for today.', 'fa-rotate-right');
    });
  }

  if (quickAddGlassBtn) {
    quickAddGlassBtn.addEventListener('click', () => {
      if (waterData.drunk < waterData.goal) {
        waterData.drunk += 1;
        checkWaterStreak();
        saveWaterData();
        renderWaterTracker();
        showToast('Glass of water added!', 'fa-plus');
      } else {
        showToast('Daily hydration goal already completed! Amazing job!', 'fa-trophy');
      }
    });
  }

  renderWaterTracker();

  /* ==========================================================================
     6. WEEKLY MEAL PLANNER
     ========================================================================== */
  const plannerContainer = document.getElementById('planner-calendar-container');
  const clearPlannerBtn = document.getElementById('clear-planner-btn');
  const downloadPlannerBtn = document.getElementById('download-planner-btn');
  const printPlannerBtn = document.getElementById('print-planner-btn');

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const mealSlots = ['Breakfast', 'Lunch', 'Snack', 'Dinner'];

  let plannerData = JSON.parse(localStorage.getItem('healthy_meal_planner')) || {};

  function renderMealPlanner() {
    if (!plannerContainer) return;
    plannerContainer.innerHTML = '';

    daysOfWeek.forEach(day => {
      const dayCol = document.createElement('div');
      dayCol.className = 'day-column';

      let slotsHTML = `<div class="day-header"><h4>${day}</h4></div>`;

      mealSlots.forEach(slot => {
        const val = (plannerData[day] && plannerData[day][slot]) || '';
        slotsHTML += `
          <div class="meal-slot">
            <span class="slot-label">${slot}</span>
            <input type="text" class="meal-input-box" data-day="${day}" data-slot="${slot}" value="${val}" placeholder="Add meal...">
          </div>
        `;
      });

      dayCol.innerHTML = slotsHTML;
      plannerContainer.appendChild(dayCol);
    });

    // Attach Input Event Listeners
    document.querySelectorAll('.meal-input-box').forEach(input => {
      input.addEventListener('change', (e) => {
        const day = e.target.getAttribute('data-day');
        const slot = e.target.getAttribute('data-slot');
        const val = e.target.value.trim();

        if (!plannerData[day]) plannerData[day] = {};
        plannerData[day][slot] = val;

        localStorage.setItem('healthy_meal_planner', JSON.stringify(plannerData));
        showToast(`Updated ${day} ${slot}`, 'fa-floppy-disk');
      });
    });
  }

  if (clearPlannerBtn) {
    clearPlannerBtn.addEventListener('click', () => {
      if (confirm('Are you sure you want to clear your entire weekly meal plan?')) {
        plannerData = {};
        localStorage.removeItem('healthy_meal_planner');
        renderMealPlanner();
        showToast('Meal plan cleared!', 'fa-trash-can');
      }
    });
  }

  if (downloadPlannerBtn) {
    downloadPlannerBtn.addEventListener('click', () => {
      let content = "=== HEALTHY FOOD HABITS: WEEKLY MEAL PLAN ===\n\n";
      daysOfWeek.forEach(day => {
        content += `[ ${day.toUpperCase()} ]\n`;
        mealSlots.forEach(slot => {
          const meal = (plannerData[day] && plannerData[day][slot]) || "Not Planned";
          content += `  - ${slot}: ${meal}\n`;
        });
        content += "\n";
      });

      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `Weekly_Healthy_Meal_Plan_${new Date().toISOString().slice(0,10)}.txt`;
      link.click();
      showToast('Meal plan downloaded!', 'fa-file-arrow-down');
    });
  }

  if (printPlannerBtn) {
    printPlannerBtn.addEventListener('click', () => {
      window.print();
    });
  }

  renderMealPlanner();

  /* ==========================================================================
     7. HEALTHY INDIAN RECIPES DATASET (25 RECIPES)
     ========================================================================== */
  const recipes = [
    // BREAKFAST (1-5)
    {
      id: 1,
      title: "Vegetable Poha",
      category: "Breakfast",
      image: "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=700&q=80",
      time: "15 mins",
      calories: "220 kcal",
      protein: "5g",
      ingredients: ["Flattened Rice (Poha)", "Onions", "Green Peas", "Carrots", "Mustard Seeds", "Curry Leaves", "Lemon Juice", "Peanuts"],
      instructions: ["Rinse poha in a colander and set aside.", "Heat 1 tsp oil, sauté mustard seeds, peanuts, and curry leaves.", "Add chopped onions, peas, and diced carrots. Sauté until tender.", "Add turmeric, salt, and drained poha. Mix gently.", "Garnish with fresh coriander and squeeze fresh lemon juice before serving."]
    },
    {
      id: 2,
      title: "Vegetable Upma",
      category: "Breakfast",
      image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=700&q=80",
      time: "20 mins",
      calories: "240 kcal",
      protein: "6g",
      ingredients: ["Roasted Rava (Semolina)", "Mixed Veggies", "Ginger", "Green Chillies", "Urad Dal", "Cashews"],
      instructions: ["Dry roast semolina until golden aromatic.", "Heat oil, temper mustard seeds, urad dal, ginger, and chillies.", "Add vegetables and 3 cups of water with salt; bring to a rolling boil.", "Slowly pour roasted rava while stirring continuously to prevent lumps.", "Cover and steam for 3 mins. Serve hot with coconut chutney."]
    },
    {
      id: 3,
      title: "Oats Idli",
      category: "Breakfast",
      image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=700&q=80",
      time: "25 mins",
      calories: "180 kcal",
      protein: "7g",
      ingredients: ["Rolled Oats Powdered", "Fresh Curd", "Grated Carrots", "Mustard Seeds", "Fruit Salt (Eno)"],
      instructions: ["Powder rolled oats in a blender and light dry roast.", "Mix oats powder with curd, water, grated carrots, and salt into batter.", "Add tempered mustard seeds and fruit salt right before steaming.", "Pour into greased idli molds and steam for 10-12 minutes.", "Serve soft warm idlis with mint coriander chutney."]
    },
    {
      id: 4,
      title: "Moong Dal Chilla",
      category: "Breakfast",
      image: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=700&q=80",
      time: "20 mins",
      calories: "190 kcal",
      protein: "12g",
      ingredients: ["Soaked Yellow Moong Dal", "Ginger", "Hing (Asafoetida)", "Paneer Stuffing", "Coriander"],
      instructions: ["Grind soaked moong dal with ginger and green chillies into smooth batter.", "Add hing, salt, and chopped coriander.", "Spread a ladleful on a hot non-stick tava like a thin crepe.", "Top with crumbled low-fat paneer and fold.", "Cook until crisp and golden brown on both sides."]
    },
    {
      id: 5,
      title: "Ragi Dosa",
      category: "Breakfast",
      image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=700&q=80",
      time: "15 mins",
      calories: "200 kcal",
      protein: "6g",
      ingredients: ["Ragi (Finger Millet) Flour", "Rice Flour", "Buttermilk", "Cumin Seeds", "Finely Chopped Onions"],
      instructions: ["Whisk ragi flour, rice flour, and buttermilk into a pourable thin batter.", "Add cumin seeds, chopped onions, and salt.", "Pour batter from a height on a hot skillet to create lacy texture.", "Drizzle a few drops of olive oil and cook until crisp.", "Serve with homemade tomato chutney."]
    },

    // LUNCH (6-10)
    {
      id: 6,
      title: "Dal Khichdi",
      category: "Lunch",
      image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=700&q=80",
      time: "30 mins",
      calories: "310 kcal",
      protein: "13g",
      ingredients: ["Moong Dal", "Rice/Millets", "Turmeric", "Cumin", "Ghee", "Tomatoes", "Garlic"],
      instructions: ["Wash equal parts moong dal and rice.", "Pressure cook with turmeric, salt, and 4 cups of water for 4 whistles.", "Prepare temper in 1 tsp ghee with cumin, garlic, and chopped tomatoes.", "Pour ghee tadka over hot cooked khichdi.", "Serve wholesome dish with fresh curd and salad."]
    },
    {
      id: 7,
      title: "Brown Rice with Rajma",
      category: "Lunch",
      image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=700&q=80",
      time: "45 mins",
      calories: "380 kcal",
      protein: "15g",
      ingredients: ["Red Kidney Beans (Rajma)", "Steamed Brown Rice", "Onion Tomato Gravy", "Garam Masala", "Ginger Garlic Paste"],
      instructions: ["Soak rajma overnight and pressure cook until tender.", "Sauté onion, ginger-garlic paste, and tomato puree with Indian spices.", "Add cooked rajma along with its broth and simmer for 15 minutes.", "Pair hot aromatic rajma gravy with fiber-rich steamed brown rice."]
    },
    {
      id: 8,
      title: "Mixed Vegetable Curry",
      category: "Lunch",
      image: "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=700&q=80",
      time: "30 mins",
      calories: "260 kcal",
      protein: "8g",
      ingredients: ["Cauliflower", "Green Peas", "Carrots", "Beans", "Low-Fat Yogurt Base", "Spices"],
      instructions: ["Steam chopped vegetables until al dente.", "Prepare a mild gravy using pureed tomatoes, cashew paste, and whisked yogurt.", "Add steamed veggies into gravy and simmer for 8 minutes.", "Garnish with fresh coriander and serve warm with multigrain roti."]
    },
    {
      id: 9,
      title: "Palak Paneer",
      category: "Lunch",
      image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=700&q=80",
      time: "25 mins",
      calories: "320 kcal",
      protein: "18g",
      ingredients: ["Fresh Spinach (Palak)", "Low-Fat Paneer Cubes", "Garlic", "Green Chillies", "Lemon Juice"],
      instructions: ["Blanch spinach leaves in boiling water for 2 mins, then plunge into ice water.", "Blend spinach with green chillies into vibrant green puree.", "Sauté minced garlic in 1 tsp oil, add spinach puree and spices.", "Add pan-seared paneer cubes and simmer gently for 5 mins."]
    },
    {
      id: 10,
      title: "Millet Khichdi",
      category: "Lunch",
      image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=700&q=80",
      time: "35 mins",
      calories: "290 kcal",
      protein: "11g",
      ingredients: ["Foxtail Millet", "Toor Dal", "Diced Vegetables", "Cumin", "Turmeric"],
      instructions: ["Soak foxtail millet and toor dal for 30 minutes.", "Sauté cumin, veggies, and spices in a pressure cooker.", "Add drained millet, dal, and 4 cups water.", "Cook for 3-4 whistles until soft and creamy."]
    },

    // DINNER (11-15)
    {
      id: 11,
      title: "Vegetable Soup",
      category: "Dinner",
      image: "https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=700&q=80",
      time: "20 mins",
      calories: "140 kcal",
      protein: "4g",
      ingredients: ["Carrots", "Celery", "Broccoli", "Sweet Corn", "Black Pepper", "Garlic Broth"],
      instructions: ["Sauté garlic in olive oil until aromatic.", "Add diced veggies and vegetable stock broth.", "Season with crushed black pepper and sea salt; simmer for 15 mins.", "Serve hot garnished with parsley."]
    },
    {
      id: 12,
      title: "Multigrain Roti with Sabzi",
      category: "Dinner",
      image: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=700&q=80",
      time: "25 mins",
      calories: "280 kcal",
      protein: "9g",
      ingredients: ["Multigrain Flour (Wheat, Jowar, Bajra)", "Bhindi (Okra) or Lauki Sabzi"],
      instructions: ["Knead multigrain flour with warm water into soft dough.", "Roll into thin rotis and puff on flame without oil.", "Serve hot alongside dry bhindi or steamed lauki curry."]
    },
    {
      id: 13,
      title: "Moong Dal Khichdi",
      category: "Dinner",
      image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=700&q=80",
      time: "25 mins",
      calories: "270 kcal",
      protein: "12g",
      ingredients: ["Split Yellow Moong", "Rice", "Hing", "Ghee", "Cumin"],
      instructions: ["Pressure cook moong dal and rice with salt and turmeric.", "Temper with 1/2 tsp ghee, hing, and cumin seeds.", "Light on stomach, ideal for restorative evening digestion."]
    },
    {
      id: 14,
      title: "Quinoa Pulao",
      category: "Dinner",
      image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=700&q=80",
      time: "25 mins",
      calories: "310 kcal",
      protein: "14g",
      ingredients: ["Organic Quinoa", "Green Peas", "Bell Peppers", "Whole Spices (Cardamom, Cloves)", "Mint"],
      instructions: ["Rinse quinoa thoroughly.", "Sauté whole spices, onions, bell peppers, and peas in a pan.", "Add quinoa, double volume water, cover and cook for 15 minutes.", "Fluff with fork and garnish with fresh mint."]
    },
    {
      id: 15,
      title: "Vegetable Daliya",
      category: "Dinner",
      image: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=700&q=80",
      time: "20 mins",
      calories: "230 kcal",
      protein: "8g",
      ingredients: ["Broken Wheat (Daliya)", "Carrots", "Beans", "Green Peas", "Mustard Seeds"],
      instructions: ["Roast broken wheat until fragrant.", "Sauté mustard seeds, green chillies, and mixed veggies.", "Pressure cook with water for 3 whistles.", "High-fiber dinner dish."]
    },

    // SNACKS (16-20)
    {
      id: 16,
      title: "Sprouts Chaat",
      category: "Snacks",
      image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=700&q=80",
      time: "10 mins",
      calories: "160 kcal",
      protein: "10g",
      ingredients: ["Steamed Sprouted Moong", "Chopped Tomatoes", "Onions", "Chaat Masala", "Lemon Juice"],
      instructions: ["Steam sprouted moong for 5 mins.", "Toss with chopped onions, tomatoes, green chillies, and cucumber.", "Sprinkle chaat masala, rock salt, and fresh lemon juice.", "Instant protein-packed snack!"]
    },
    {
      id: 17,
      title: "Roasted Makhana",
      category: "Snacks",
      image: "https://images.unsplash.com/photo-1599490659213-e2b9527bd087?auto=format&fit=crop&w=700&q=80",
      time: "10 mins",
      calories: "130 kcal",
      protein: "4g",
      ingredients: ["Fox Nuts (Makhana)", "Ghee (1/2 tsp)", "Black Pepper", "Rock Salt", "Turmeric"],
      instructions: ["Dry roast makhana in a heavy skillet on low heat until crunchy.", "Add 1/2 tsp ghee, black pepper, turmeric, and rock salt.", "Cool down and store in airtight jar for guilt-free crunch."]
    },
    {
      id: 18,
      title: "Fruit Chaat",
      category: "Snacks",
      image: "https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=700&q=80",
      time: "10 mins",
      calories: "150 kcal",
      protein: "2g",
      ingredients: ["Apples", "Pomegranate", "Papaya", "Kiwi", "Chaat Masala", "Mint Leaves"],
      instructions: ["Chop fresh seasonal fruits into uniform bite-sized cubes.", "Toss together in a bowl with mint leaves, chaat masala, and lemon juice."]
    },
    {
      id: 19,
      title: "Peanut Chikki",
      category: "Snacks",
      image: "https://images.unsplash.com/photo-1599490659213-e2b9527bd087?auto=format&fit=crop&w=700&q=80",
      time: "20 mins",
      calories: "180 kcal",
      protein: "6g",
      ingredients: ["Roasted Peanuts", "Organic Jaggery (Gur)"],
      instructions: ["Melt jaggery until hard ball consistency.", "Stir in skinless roasted peanuts.", "Flatten onto greased tray, score into squares, and allow to cool into crisp bars."]
    },
    {
      id: 20,
      title: "Roasted Chickpeas",
      category: "Snacks",
      image: "https://images.unsplash.com/photo-1515543237350-b3eea1ec8082?auto=format&fit=crop&w=700&q=80",
      time: "25 mins",
      calories: "210 kcal",
      protein: "11g",
      ingredients: ["Boiled Kabuli Chana", "Olive Oil", "Red Chilli Powder", "Cumin Powder", "Garlic Powder"],
      instructions: ["Pat boiled chickpeas thoroughly dry with paper towels.", "Toss with olive oil and spices.", "Bake at 200°C for 20-25 mins until super crispy."]
    },

    // HEALTHY DRINKS (21-25)
    {
      id: 21,
      title: "Buttermilk (Chaas)",
      category: "Drinks",
      image: "https://images.unsplash.com/photo-1556881286-fc6915169721?auto=format&fit=crop&w=700&q=80",
      time: "5 mins",
      calories: "60 kcal",
      protein: "3g",
      ingredients: ["Fresh Curd", "Cold Water", "Roasted Cumin Powder", "Black Salt", "Coriander"],
      instructions: ["Churn curd with cold water until smooth.", "Add roasted cumin powder, black salt, and finely chopped coriander.", "Serve chilled for natural gut cooling."]
    },
    {
      id: 22,
      title: "Coconut Water",
      category: "Drinks",
      image: "https://images.unsplash.com/photo-1525385133512-2f3bdd039054?auto=format&fit=crop&w=700&q=80",
      time: "2 mins",
      calories: "45 kcal",
      protein: "1g",
      ingredients: ["Pure Tender Coconut Water"],
      instructions: ["Serve fresh tender coconut water directly from the coconut.", "Nature's finest electrolyte drink rich in potassium!"]
    },
    {
      id: 23,
      title: "Lemon Water",
      category: "Drinks",
      image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=700&q=80",
      time: "3 mins",
      calories: "25 kcal",
      protein: "0g",
      ingredients: ["Fresh Lemon Juice", "Lukewarm Water", "Organic Honey (Optional)", "Mint Leaves"],
      instructions: ["Squeeze fresh lemon into lukewarm water.", "Add 1/2 tsp raw honey or rock salt.", "Sip first thing in the morning to kickstart metabolism."]
    },
    {
      id: 24,
      title: "Fresh Fruit Smoothie",
      category: "Drinks",
      image: "https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&w=700&q=80",
      time: "5 mins",
      calories: "190 kcal",
      protein: "5g",
      ingredients: ["Ripe Banana", "Frozen Strawberries", "Almond Milk", "Chia Seeds"],
      instructions: ["Blend banana, berries, and almond milk into thick creamy smoothie.", "Top with chia seeds and serve immediately."]
    },
    {
      id: 25,
      title: "Amla Juice",
      category: "Drinks",
      image: "https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=700&q=80",
      time: "5 mins",
      calories: "35 kcal",
      protein: "1g",
      ingredients: ["Fresh Indian Gooseberry (Amla)", "Ginger", "Water", "Black Salt"],
      instructions: ["Deseed amla and blend with ginger and 1 cup water.", "Strain juice through sieve, add black salt, and drink fresh for Vitamin C power."]
    }
  ];

  let favRecipes = JSON.parse(localStorage.getItem('healthy_fav_recipes')) || [];
  const recipesGrid = document.getElementById('recipes-grid');
  const searchInput = document.getElementById('recipe-search-input');
  const categoryPills = document.querySelectorAll('#category-pills .pill-btn');
  let activeCategory = 'All';

  function renderRecipes() {
    if (!recipesGrid) return;
    recipesGrid.innerHTML = '';

    const query = searchInput ? searchInput.value.toLowerCase().trim() : '';

    const filtered = recipes.filter(item => {
      const matchesCategory = (activeCategory === 'All') ||
                              (activeCategory === 'Favorites' && favRecipes.includes(item.id)) ||
                              (item.category === activeCategory);

      const matchesQuery = item.title.toLowerCase().includes(query) ||
                           item.ingredients.some(ing => ing.toLowerCase().includes(query));

      return matchesCategory && matchesQuery;
    });

    if (filtered.length === 0) {
      recipesGrid.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--text-muted);">
          <i class="fa-solid fa-cookie-bite" style="font-size: 3rem; margin-bottom: 1rem; color: var(--primary-light);"></i>
          <h3>No matching healthy recipes found</h3>
          <p>Try searching for a different dish name or reset your category filter!</p>
        </div>
      `;
      return;
    }

    filtered.forEach(recipe => {
      const isFav = favRecipes.includes(recipe.id);
      const card = document.createElement('div');
      card.className = 'recipe-card';
      card.innerHTML = `
        <div class="recipe-img-wrapper">
          <img src="${recipe.image}" alt="${recipe.title}" class="recipe-card-img" loading="lazy">
          <span class="recipe-category-tag">${recipe.category}</span>
          <button class="fav-btn ${isFav ? 'active' : ''}" data-id="${recipe.id}" aria-label="Favorite">
            <i class="fa-solid fa-heart"></i>
          </button>
        </div>
        <div class="recipe-card-content">
          <h3 class="recipe-title">${recipe.title}</h3>
          <div class="recipe-meta-strip">
            <span><i class="fa-solid fa-clock text-green"></i> ${recipe.time}</span>
            <span><i class="fa-solid fa-fire text-orange"></i> ${recipe.calories}</span>
            <span><i class="fa-solid fa-bolt text-teal"></i> ${recipe.protein}</span>
          </div>
          <div class="recipe-card-footer">
            <button class="btn btn-secondary btn-sm view-recipe-btn" data-id="${recipe.id}">
              <i class="fa-solid fa-book-open"></i> View Recipe
            </button>
          </div>
        </div>
      `;

      recipesGrid.appendChild(card);
    });

    // Favorite Button Click Handling
    document.querySelectorAll('.fav-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = parseInt(btn.getAttribute('data-id'), 10);
        if (favRecipes.includes(id)) {
          favRecipes = favRecipes.filter(fId => fId !== id);
          btn.classList.remove('active');
          showToast('Removed from Favorites', 'fa-heart-crack');
        } else {
          favRecipes.push(id);
          btn.classList.add('active');
          showToast('Saved to Favorite Recipes!', 'fa-heart');
        }
        localStorage.setItem('healthy_fav_recipes', JSON.stringify(favRecipes));
      });
    });

    // View Recipe Modal Event Handling
    document.querySelectorAll('.view-recipe-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = parseInt(btn.getAttribute('data-id'), 10);
        openRecipeModal(id);
      });
    });
  }

  // Category Filtering
  categoryPills.forEach(pill => {
    pill.addEventListener('click', () => {
      categoryPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      activeCategory = pill.getAttribute('data-category');
      renderRecipes();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', () => renderRecipes());
  }

  // Recipe Detail Modal Popup
  const recipeModal = document.getElementById('recipe-modal');
  const closeRecipeModalBtn = document.getElementById('close-recipe-modal');
  const recipeModalBody = document.getElementById('recipe-modal-body');

  function openRecipeModal(id) {
    const item = recipes.find(r => r.id === id);
    if (!item || !recipeModalBody) return;

    recipeModalBody.innerHTML = `
      <div class="modal-recipe-header">
        <img src="${item.image}" alt="${item.title}" class="modal-recipe-img">
        <div class="modal-recipe-details">
          <h2>${item.title}</h2>
          <span class="recipe-category-tag" style="position:static; display:inline-block; margin-bottom:1rem;">${item.category}</span>
          <div class="modal-nutrition-grid">
            <div class="nutri-box"><i class="fa-solid fa-clock"></i> ${item.time}</div>
            <div class="nutri-box"><i class="fa-solid fa-fire"></i> ${item.calories}</div>
            <div class="nutri-box"><i class="fa-solid fa-bolt"></i> ${item.protein} Protein</div>
          </div>
        </div>
      </div>

      <h4 class="modal-section-title"><i class="fa-solid fa-basket-shopping text-green"></i> Key Ingredients</h4>
      <ul class="ingredients-list">
        ${item.ingredients.map(ing => `<li>${ing}</li>`).join('')}
      </ul>

      <h4 class="modal-section-title"><i class="fa-solid fa-list-check text-orange"></i> Step-by-Step Cooking Instructions</h4>
      <ol class="instructions-list">
        ${item.instructions.map(step => `<li>${step}</li>`).join('')}
      </ol>
    `;

    recipeModal.classList.remove('hidden');
  }

  if (closeRecipeModalBtn) {
    closeRecipeModalBtn.addEventListener('click', () => recipeModal.classList.add('hidden'));
  }
  if (recipeModal) {
    recipeModal.addEventListener('click', (e) => {
      if (e.target === recipeModal) recipeModal.classList.add('hidden');
    });
  }

  renderRecipes();

  /* ==========================================================================
     8. BMI CALCULATOR
     ========================================================================== */
  const calculateBmiBtn = document.getElementById('calculate-bmi-btn');
  const bmiHeightInput = document.getElementById('bmi-height');
  const bmiWeightInput = document.getElementById('bmi-weight');
  const bmiInitialState = document.getElementById('bmi-initial-state');
  const bmiResultCard = document.getElementById('bmi-result-card');
  const bmiScoreNumber = document.getElementById('bmi-score-number');
  const bmiBadge = document.getElementById('bmi-badge');
  const gaugePointer = document.getElementById('gauge-pointer');
  const bmiAdviceText = document.getElementById('bmi-advice-text');

  if (calculateBmiBtn) {
    calculateBmiBtn.addEventListener('click', () => {
      const heightCm = parseFloat(bmiHeightInput.value);
      const weightKg = parseFloat(bmiWeightInput.value);

      if (!heightCm || !weightKg || heightCm <= 0 || weightKg <= 0) {
        showToast('Please enter valid height and weight values.', 'fa-circle-exclamation');
        return;
      }

      const heightM = heightCm / 100;
      const bmi = (weightKg / (heightM * heightM)).toFixed(1);

      if (bmiInitialState) bmiInitialState.classList.add('hidden');
      if (bmiResultCard) bmiResultCard.classList.remove('hidden');
      if (bmiScoreNumber) bmiScoreNumber.innerText = bmi;

      // Category & Advice Logic
      let category = '';
      let badgeClass = '';
      let advice = '';
      let pointerPercent = 0; // 0 to 100%

      if (bmi < 18.5) {
        category = 'Underweight';
        badgeClass = 'category-under';
        advice = 'Include nutrient-dense foods such as whole milk, paneer, nuts, seeds, and avocado. Focus on healthy calorie surplus.';
        pointerPercent = Math.max(5, ((bmi - 14) / (18.5 - 14)) * 25);
      } else if (bmi >= 18.5 && bmi <= 24.9) {
        category = 'Normal Weight';
        badgeClass = 'category-normal';
        advice = 'Excellent job! Keep maintaining your balanced diet with whole grains, green leafy vegetables, and adequate 8+ water glasses daily.';
        pointerPercent = 25 + ((bmi - 18.5) / (24.9 - 18.5)) * 25;
      } else if (bmi >= 25 && bmi <= 29.9) {
        category = 'Overweight';
        badgeClass = 'category-over';
        advice = 'Focus on portion control, replace refined sugars with fresh fruits or buttermilk, and engage in 30 minutes of daily physical exercise.';
        pointerPercent = 50 + ((bmi - 25) / (29.9 - 25)) * 25;
      } else {
        category = 'Obese';
        badgeClass = 'category-obese';
        advice = 'Consult a nutritionist for a tailored calorie-deficit plan. Prioritize fiber-rich Indian lentils, oats, millets, and avoid deep-fried foods.';
        pointerPercent = Math.min(95, 75 + ((bmi - 30) / (40 - 30)) * 25);
      }

      if (bmiBadge) {
        bmiBadge.className = `bmi-badge ${badgeClass}`;
        bmiBadge.innerText = category;
      }

      if (gaugePointer) {
        gaugePointer.style.left = `${pointerPercent}%`;
      }

      if (bmiAdviceText) {
        bmiAdviceText.innerText = advice;
      }

      showToast(`BMI Calculated: ${bmi} (${category})`, 'fa-calculator');
    });
  }

  /* ==========================================================================
     9. FOOD QUIZ & CERTIFICATE
     ========================================================================== */
  const quizQuestions = [
    {
      question: "1. Which macronutrient is the primary fuel source for your brain and daily physical energy?",
      options: ["Carbohydrates", "Proteins", "Saturated Fats", "Dietary Fiber"],
      correct: 0,
      explanation: "Carbohydrates break down into glucose, which is the preferred and fastest energy fuel for brain neurons and working muscles."
    },
    {
      question: "2. What is the recommended minimum daily water intake for an average healthy adult?",
      options: ["2 Glasses (500ml)", "4 Glasses (1 Liter)", "8 Glasses (2 Liters)", "20 Glasses (5 Liters)"],
      correct: 2,
      explanation: "Health authorities recommend around 8 glasses (approx. 2 Liters) of water per day to maintain hydration and kidney function."
    },
    {
      question: "3. Which Indian food ingredient is famous for its natural antioxidant and anti-inflammatory properties?",
      options: ["White Sugar", "Turmeric (Haldi)", "Refined Flour (Maida)", "Palm Oil"],
      correct: 1,
      explanation: "Turmeric contains curcumin, a powerful antioxidant compound renowned for immune support and anti-inflammatory benefits."
    },
    {
      question: "4. Which nutrient is essential for muscle tissue repair and cellular growth?",
      options: ["Vitamin C", "Protein", "Sodium", "Starch"],
      correct: 1,
      explanation: "Proteins consist of amino acids, which serve as the fundamental structural building blocks for muscle repair and immunity."
    },
    {
      question: "5. What is the health benefit of eating whole millets like Ragi, Jowar, and Bajra?",
      options: ["They cause quick sugar spikes", "High fiber & slow-release low glycaemic index", "Zero nutritional value", "High saturated fats"],
      correct: 1,
      explanation: "Millets are rich in dietary fiber, iron, and complex carbs that prevent sudden blood glucose spikes."
    },
    {
      question: "6. Which of these is a healthy alternative to sugary carbonated sodas?",
      options: ["Energy Drinks", "Spiced Buttermilk (Chaas)", "Packaged Fruit Juice", "Sweetened Flavored Milk"],
      correct: 1,
      explanation: "Spiced buttermilk provides gut-friendly probiotics, hydration, and zero refined sugars!"
    },
    {
      question: "7. Why is eating fresh citrus fruits like Amla and Lemons important?",
      options: ["Rich in Vitamin C for immunity", "High in unhealthy cholesterol", "Dehydrates the body", "Causes calcium loss"],
      correct: 0,
      explanation: "Citrus fruits are packed with Vitamin C, which boosts white blood cell activity and aids iron absorption."
    },
    {
      question: "8. What happens when you practice eating mindfully until 80% full?",
      options: ["Improves digestion and prevents lethargy", "Causes severe malnutrition", "Slows down metabolism", "Reduces hydration"],
      correct: 0,
      explanation: "Leaving a 20% buffer gives stomach digestive juices space to break down food comfortably without acid reflux."
    },
    {
      question: "9. Which food is a great plant-based source of Iron and Protein in Indian diets?",
      options: ["Potato Chips", "Moong Dal & Sprouts", "White Bread", "Ice Cream"],
      correct: 1,
      explanation: "Moong dal and legumes are packed with plant protein, folate, dietary iron, and essential minerals."
    },
    {
      question: "10. At what time should you ideally finish your dinner for optimal sleep recovery?",
      options: ["Right before sleeping", "2 to 3 hours before going to bed", "At midnight", "Skip dinner every night"],
      correct: 1,
      explanation: "Eating 2-3 hours before sleep ensures digestion completes before rest, promoting deep restorative sleep."
    }
  ];

  let currentQuestionIndex = 0;
  let quizScore = 0;
  let answered = false;

  const quizCurrentNum = document.getElementById('quiz-current-num');
  const quizTotalNum = document.getElementById('quiz-total-num');
  const quizLiveScore = document.getElementById('quiz-live-score');
  const quizProgressFill = document.getElementById('quiz-progress-fill');
  const quizQuestionText = document.getElementById('quiz-question-text');
  const quizOptionsContainer = document.getElementById('quiz-options-container');
  const quizFeedbackBox = document.getElementById('quiz-feedback-box');
  const quizFeedbackStatus = document.getElementById('quiz-feedback-status');
  const quizExplanationText = document.getElementById('quiz-explanation-text');
  const quizNextBtn = document.getElementById('quiz-next-btn');

  // Certificate Modal Elements
  const certModal = document.getElementById('certificate-modal');
  const closeCertModalBtn = document.getElementById('close-cert-modal');
  const certUserName = document.getElementById('cert-user-name');
  const certScore = document.getElementById('cert-score');
  const certCurrentDate = document.getElementById('cert-current-date');
  const userCertNameInput = document.getElementById('user-cert-name');
  const printCertBtn = document.getElementById('print-cert-btn');
  const restartQuizBtn = document.getElementById('restart-quiz-btn');

  function renderQuizQuestion() {
    answered = false;
    if (quizNextBtn) quizNextBtn.classList.add('hidden');
    if (quizFeedbackBox) quizFeedbackBox.classList.add('hidden');

    const q = quizQuestions[currentQuestionIndex];
    if (!q) return;

    if (quizCurrentNum) quizCurrentNum.innerText = currentQuestionIndex + 1;
    if (quizTotalNum) quizTotalNum.innerText = quizQuestions.length;
    if (quizLiveScore) quizLiveScore.innerText = quizScore;

    const progressPct = ((currentQuestionIndex + 1) / quizQuestions.length) * 100;
    if (quizProgressFill) quizProgressFill.style.width = `${progressPct}%`;

    if (quizQuestionText) quizQuestionText.innerText = q.question;

    if (quizOptionsContainer) {
      quizOptionsContainer.innerHTML = '';
      q.options.forEach((opt, index) => {
        const btn = document.createElement('button');
        btn.className = 'quiz-option-btn';
        btn.innerHTML = `<span class="opt-letter">${String.fromCharCode(65 + index)}.</span> <span>${opt}</span>`;
        btn.addEventListener('click', () => handleAnswerSelect(index, btn));
        quizOptionsContainer.appendChild(btn);
      });
    }
  }

  function handleAnswerSelect(selectedIndex, btn) {
    if (answered) return;
    answered = true;

    const q = quizQuestions[currentQuestionIndex];
    const optionBtns = quizOptionsContainer.querySelectorAll('.quiz-option-btn');

    if (selectedIndex === q.correct) {
      quizScore += 1;
      btn.classList.add('correct');
      if (quizFeedbackStatus) quizFeedbackStatus.innerHTML = '<span class="text-green"><i class="fa-solid fa-circle-check"></i> Correct Answer!</span>';
    } else {
      btn.classList.add('incorrect');
      if (optionBtns[q.correct]) optionBtns[q.correct].classList.add('correct');
      if (quizFeedbackStatus) quizFeedbackStatus.innerHTML = '<span class="text-red"><i class="fa-solid fa-circle-xmark"></i> Incorrect Answer</span>';
    }

    if (quizLiveScore) quizLiveScore.innerText = quizScore;
    if (quizExplanationText) quizExplanationText.innerText = q.explanation;
    if (quizFeedbackBox) quizFeedbackBox.classList.remove('hidden');
    if (quizNextBtn) quizNextBtn.classList.remove('hidden');
  }

  if (quizNextBtn) {
    quizNextBtn.addEventListener('click', () => {
      currentQuestionIndex++;
      if (currentQuestionIndex < quizQuestions.length) {
        renderQuizQuestion();
      } else {
        openCertificateModal();
      }
    });
  }

  function openCertificateModal() {
    if (certModal) certModal.classList.remove('hidden');
    if (certScore) certScore.innerText = `${quizScore} / ${quizQuestions.length}`;
    if (certCurrentDate) certCurrentDate.innerText = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  }

  if (userCertNameInput && certUserName) {
    userCertNameInput.addEventListener('input', (e) => {
      certUserName.innerText = e.target.value.trim() || 'Healthy Eater';
    });
  }

  if (closeCertModalBtn) {
    closeCertModalBtn.addEventListener('click', () => certModal.classList.add('hidden'));
  }

  if (printCertBtn) {
    printCertBtn.addEventListener('click', () => {
      window.print();
    });
  }

  if (restartQuizBtn) {
    restartQuizBtn.addEventListener('click', () => {
      currentQuestionIndex = 0;
      quizScore = 0;
      if (certModal) certModal.classList.add('hidden');
      renderQuizQuestion();
      showToast('Quiz Restarted!', 'fa-rotate-right');
    });
  }

  renderQuizQuestion();

});
