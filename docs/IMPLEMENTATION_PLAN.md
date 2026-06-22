# Meal Planner Implementation Plan

## Implemented in this prototype

- Static, mobile-friendly planner application shell.
- Weekly meal count inputs for breakfast, lunch, dinner, and snacks.
- Household sizing for adults and children using adult-equivalent serving scaling.
- Seed recipe database with ingredients, meal types, steps, cook times, and servings.
- Generated cooking cards with scaled ingredients and recipe steps.
- Aggregated shopping list across all planned meals.
- Store recommendation rules by ingredient category and quantity range.
- Shopping mode checklist with store filtering.
- Temporary weekly extras and permanent shopping additions.
- Recipe upload form that stores recipes locally.
- Standardized JSON download for generated recipes.

## Remaining tasks

- Replace localStorage with a backend database and API.
- Add user accounts and household profiles.
- Add import support for common recipe formats and URL scraping where legally allowed.
- Build richer ingredient normalization and unit conversion.
- Add nutrition, dietary preference, allergen, and budget constraints to meal generation.
- Add recurring pantry inventory and depletion tracking.
- Add store aisle ordering and price history.
- Add automated tests for planner generation, shopping aggregation, and recipe upload.
- Add offline-first service worker support for cooking and shopping modes.
- Add cloud export/import for full meal plans and recipe collections.

## Suggested backend storage model

- `recipes`: standardized recipe metadata, ingredients, steps, meal type, servings, and ownership.
- `ingredients`: canonical ingredient names, categories, units, and substitution metadata.
- `store_rules`: store, ingredient category or ingredient id, minimum quantity, maximum quantity, rank, and notes.
- `meal_plans`: household size, selected meals, week date, and recipe assignments.
- `shopping_items`: generated and user-added items with temporary/permanent flags and checked state.
