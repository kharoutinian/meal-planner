const storeRules = [
  { store: 'Farmers Market', categories: ['produce'], minQty: 0, maxQty: 20, note: 'best freshness for weekly produce' },
  { store: 'Warehouse Club', categories: ['protein', 'pantry', 'dairy'], minQty: 4, maxQty: 100, note: 'best value for bulk household quantities' },
  { store: 'Neighborhood Grocery', categories: ['bakery', 'dairy', 'frozen', 'pantry', 'protein'], minQty: 0, maxQty: 10, note: 'reliable all-purpose stop' },
  { store: 'International Market', categories: ['pantry', 'produce'], minQty: 0, maxQty: 15, note: 'best for spices, grains, and specialty produce' }
];

const starterRecipes = [
  recipe('Berry Oat Bowls', 'breakfast', '10 min', 4, [['2','cup','oats','pantry'], ['2','cup','berries','produce'], ['1','cup','yogurt','dairy']], ['Simmer oats until creamy.', 'Top with berries and yogurt.']),
  recipe('Veggie Egg Wraps', 'breakfast', '20 min', 4, [['8','','eggs','protein'], ['4','','tortillas','bakery'], ['2','cup','peppers','produce']], ['Scramble eggs with peppers.', 'Roll into warm tortillas.']),
  recipe('Turkey Hummus Boxes', 'lunch', '15 min', 4, [['1','lb','turkey slices','protein'], ['1','cup','hummus','pantry'], ['4','cup','carrots','produce']], ['Portion turkey, hummus, and carrots into containers.']),
  recipe('Lentil Soup', 'lunch', '40 min', 6, [['2','cup','lentils','pantry'], ['4','cup','broth','pantry'], ['3','cup','mixed vegetables','produce']], ['Simmer lentils, broth, and vegetables until tender.']),
  recipe('Sheet Pan Chicken', 'dinner', '45 min', 4, [['2','lb','chicken thighs','protein'], ['4','cup','potatoes','produce'], ['3','cup','broccoli','produce']], ['Roast seasoned chicken and vegetables on one pan.']),
  recipe('Pasta Primavera', 'dinner', '30 min', 4, [['1','lb','pasta','pantry'], ['4','cup','seasonal vegetables','produce'], ['1','cup','parmesan','dairy']], ['Boil pasta.', 'Sauté vegetables and toss with pasta and parmesan.']),
  recipe('Apple Yogurt Dip', 'snack', '5 min', 4, [['4','','apples','produce'], ['1','cup','yogurt','dairy'], ['2','tbsp','honey','pantry']], ['Slice apples and stir honey into yogurt for dipping.']),
  recipe('Trail Mix Cups', 'snack', '5 min', 6, [['2','cup','nuts','pantry'], ['1','cup','dried fruit','pantry'], ['1','cup','pretzels','pantry']], ['Mix ingredients and portion into snack cups.'])
];

let recipes = load('recipes', starterRecipes);
let plan = [];
let permanentExtras = load('permanentExtras', []);
let weeklyExtras = [];
let checkedItems = new Set();

function recipe(name, mealType, time, servings, ingredients, steps) {
  return { id: crypto.randomUUID(), name, mealType, time, servings, ingredients: ingredients.map(([quantity, unit, name, category]) => ({ quantity: Number(quantity) || quantity, unit, name, category })), steps };
}

function load(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch { return fallback; } }
function save(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
function householdServings(adults, children) { return Number(adults) + Number(children) * 0.6; }
function scaledQty(item, factor) { return typeof item.quantity === 'number' ? Math.ceil(item.quantity * factor * 10) / 10 : item.quantity; }
function pickStore(category, quantity) { return storeRules.find(rule => rule.categories.includes(category) && quantity >= rule.minQty && quantity <= rule.maxQty) || storeRules.find(rule => rule.categories.includes(category)); }

function generatePlan(form) {
  const servings = householdServings(form.adults.value, form.children.value);
  plan = ['breakfast', 'lunch', 'dinner', 'snack'].flatMap(type => {
    const count = Number(form[type].value);
    const matches = recipes.filter(recipe => recipe.mealType === type);
    return Array.from({ length: count }, (_, index) => ({ ...matches[index % matches.length], plannedServings: servings }));
  });
  render(servings);
}

function aggregateShopping() {
  const items = new Map();
  [...plan.flatMap(meal => meal.ingredients.map(item => ({ ...item, factor: meal.plannedServings / meal.servings }))), ...permanentExtras, ...weeklyExtras]
    .forEach(item => {
      const quantity = item.factor ? scaledQty(item, item.factor) : item.quantity;
      const key = `${item.name}-${item.unit}-${item.category}`;
      const existing = items.get(key) || { ...item, quantity: 0 };
      existing.quantity = (Number(existing.quantity) || 0) + (Number(quantity) || 0);
      const store = pickStore(existing.category, existing.quantity);
      existing.store = store?.store || 'Any store';
      existing.storeNote = store?.note || 'no preference rule configured';
      items.set(key, existing);
    });
  return [...items.values()].sort((a, b) => a.store.localeCompare(b.store) || a.category.localeCompare(b.category));
}

function render(servings = 0) {
  document.querySelector('#serving-summary').textContent = servings ? `${servings.toFixed(1)} adult-equivalent servings` : '';
  document.querySelector('#recipe-results').innerHTML = plan.map(meal => `
    <article class="recipe-card"><div class="recipe-top"><span>${meal.mealType}</span><button data-download="${meal.id}">Download JSON</button></div>
    <h3>${meal.name}</h3><p>${meal.time} · serves ${meal.plannedServings.toFixed(1)}</p>
    <h4>Ingredients</h4><ul>${meal.ingredients.map(item => `<li>${scaledQty(item, meal.plannedServings / meal.servings)} ${item.unit} ${item.name}</li>`).join('')}</ul>
    <h4>Steps</h4><ol>${meal.steps.map(step => `<li>${step}</li>`).join('')}</ol></article>`).join('');
  const stores = ['all', ...new Set(storeRules.map(rule => rule.store))];
  document.querySelector('#store-filter').innerHTML = stores.map(store => `<option value="${store}">${store === 'all' ? 'All stores' : store}</option>`).join('');
  renderShopping();
}

function renderShopping() {
  const filter = document.querySelector('#store-filter').value || 'all';
  const items = aggregateShopping().filter(item => filter === 'all' || item.store === filter);
  document.querySelector('#shopping-list').innerHTML = items.map(item => {
    const key = `${item.name}-${item.unit}-${item.category}`;
    return `<li class="shopping-item"><label><input type="checkbox" data-check="${key}" ${checkedItems.has(key) ? 'checked' : ''}/> <strong>${item.name}</strong><span>${item.quantity} ${item.unit || ''} · ${item.category}</span></label><em>${item.store}: ${item.storeNote}</em></li>`;
  }).join('');
}

document.querySelector('#planner-form').addEventListener('submit', event => { event.preventDefault(); generatePlan(event.currentTarget); });
document.querySelector('#store-filter').addEventListener('change', renderShopping);
document.querySelector('#shopping-list').addEventListener('change', event => { if (event.target.dataset.check) { event.target.checked ? checkedItems.add(event.target.dataset.check) : checkedItems.delete(event.target.dataset.check); } });
document.querySelector('#extra-form').addEventListener('submit', event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.currentTarget));
  const item = { name: data.name, quantity: Number(data.quantity) || data.quantity, unit: '', category: data.category };
  data.permanent ? permanentExtras.push(item) : weeklyExtras.push(item);
  save('permanentExtras', permanentExtras);
  event.currentTarget.reset();
  renderShopping();
});
document.querySelector('#recipe-upload').addEventListener('submit', event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.currentTarget));
  const ingredients = data.ingredients.split('\n').map(line => line.split('|').map(part => part.trim()));
  const newRecipe = recipe(data.name, data.mealType, data.time, 4, ingredients, data.steps.split('\n').filter(Boolean));
  recipes.push(newRecipe);
  save('recipes', recipes);
  event.currentTarget.reset();
  alert(`${newRecipe.name} added to the recipe database.`);
});
document.querySelector('#recipe-results').addEventListener('click', event => {
  const id = event.target.dataset.download;
  if (!id) return;
  const meal = plan.find(recipe => recipe.id === id);
  const blob = new Blob([JSON.stringify(meal, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  Object.assign(document.createElement('a'), { href: url, download: `${meal.name.toLowerCase().replaceAll(' ', '-')}.json` }).click();
  URL.revokeObjectURL(url);
});

generatePlan(document.querySelector('#planner-form'));
