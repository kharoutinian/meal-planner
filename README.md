# Meal Planner

Meal Planner is a mobile-friendly weekly planning application for households that want practical recipes, scaled ingredient quantities, and a focused grocery workflow. Users choose how many breakfasts, lunches, dinners, and snacks they want for the week, enter the number of adults and children to feed, and generate a week of recipes sized to their household. Each generated recipe is presented in a clean cooking view with ingredients, steps, timing, meal type, and serving information.

The application also creates a consolidated shopping list for all planned meals. Ingredients are grouped by category, scaled for household size, and enriched with store recommendations so shoppers know which stores are best for specific ingredient types and quantity ranges. Shopping mode turns the list into a checklist, supports filtering by preferred store, and allows users to add temporary weekly extras or save permanent pantry additions.

Recipe management is part of the core product. Users can upload their own recipes into the local database, keep them available for future meal plans, and download any recipe in a standardized JSON format for sharing or backup.

## Current implementation

This repository currently contains a dependency-free prototype implemented as a static web application:

- `index.html` defines the application shell and planner, recipe, upload, and shopping sections.
- `styles.css` provides responsive mobile-first styling.
- `src/app.js` contains sample recipe data, store rules, meal generation, recipe upload/download, shopping-list aggregation, and shopping-mode interactions.
- `docs/IMPLEMENTATION_PLAN.md` tracks the implementation plan and remaining tasks.

## Running locally

Open `index.html` in a browser, or serve the repository with any static file server:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.
