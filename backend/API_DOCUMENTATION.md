# FamilyFood API Documentation

## Overview

The FamilyFood API provides endpoints for managing recipes, ingredients, and hardware items. All endpoints require authentication unless otherwise specified.

## Authentication

Most endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

## Base URL
```
http://localhost:8000/api
```

## Recipes API

### Create a Recipe
**POST** `/recipes`

Creates a new recipe for the authenticated user.

**Request Body:**
```json
{
  "name": "Chocolate Chip Cookies",
  "type": "Dessert",
  "ingredients": [
    {
      "ingredient": "64f1a2b3c4d5e6f7a8b9c0d1",
      "amount": 2,
      "unit": "cups"
    }
  ],
  "hardware": [
    {
      "hardware": "64f1a2b3c4d5e6f7a8b9c0d2",
      "amount": 1
    }
  ],
  "steps": [
    "Preheat oven to 350°F",
    "Mix ingredients in a bowl",
    "Bake for 12 minutes"
  ],
  "isPublic": false
}
```

**Response:** `201 Created`
```json
{
  "_id": "64f1a2b3c4d5e6f7a8b9c0d3",
  "name": "Chocolate Chip Cookies",
  "type": "Dessert",
  "creatorId": {
    "_id": "64f1a2b3c4d5e6f7a8b9c0d4",
    "name": "John Doe",
    "email": "john@example.com"
  },
  "ingredients": [
    {
      "ingredient": {
        "_id": "64f1a2b3c4d5e6f7a8b9c0d1",
        "name": "flour",
        "type": "solid"
      },
      "amount": 2,
      "unit": "cups"
    }
  ],
  "hardware": [
    {
      "hardware": {
        "_id": "64f1a2b3c4d5e6f7a8b9c0d2",
        "name": "mixing bowl",
        "type": "cookware"
      },
      "amount": 1
    }
  ],
  "steps": [
    "Preheat oven to 350°F",
    "Mix ingredients in a bowl",
    "Bake for 12 minutes"
  ],
  "isPublic": false,
  "forkedFrom": null,
  "createdAt": "2023-09-01T10:00:00.000Z",
  "updatedAt": "2023-09-01T10:00:00.000Z"
}
```

### Get User's Recipes
**GET** `/recipes`

Retrieves all recipes created by the authenticated user.

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `type` (optional): Filter by recipe type
- `isPublic` (optional): Filter by public status

**Response:** `200 OK`
```json
{
  "recipes": [...],
  "totalPages": 5,
  "currentPage": 1,
  "total": 50
}
```

### Get Public Recipes
**GET** `/recipes/public`

Retrieves all public recipes (no authentication required).

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `type` (optional): Filter by recipe type

### Get Specific Recipe
**GET** `/recipes/:id`

Retrieves a specific recipe by ID. User must be the creator or the recipe must be public.

**Response:** `200 OK`
```json
{
  "_id": "64f1a2b3c4d5e6f7a8b9c0d3",
  "name": "Chocolate Chip Cookies",
  // ... full recipe object
}
```

### Update Recipe
**PUT** `/recipes/:id`

Updates a recipe. User must be the creator.

**Request Body:** (all fields optional)
```json
{
  "name": "Updated Recipe Name",
  "type": "Breakfast",
  "ingredients": [...],
  "hardware": [...],
  "steps": [...],
  "isPublic": true
}
```

### Delete Recipe
**DELETE** `/recipes/:id`

Deletes a recipe. User must be the creator.

**Response:** `200 OK`
```json
{
  "message": "Recipe deleted successfully"
}
```

### Fork Recipe
**POST** `/recipes/:id/fork`

Creates a copy of an existing recipe. Original recipe must be public or user must be the creator.

**Response:** `201 Created`
```json
{
  "_id": "64f1a2b3c4d5e6f7a8b9c0d5",
  "name": "Chocolate Chip Cookies (Forked)",
  "forkedFrom": "64f1a2b3c4d5e6f7a8b9c0d3",
  // ... rest of recipe object
}
```

## Ingredients API

### Create Ingredient
**POST** `/ingredients`

Creates a new ingredient in the master list.

**Request Body:**
```json
{
  "name": "All-Purpose Flour",
  "type": "solid"
}
```

**Response:** `201 Created`
```json
{
  "_id": "64f1a2b3c4d5e6f7a8b9c0d1",
  "name": "all-purpose flour",
  "type": "solid",
  "createdAt": "2023-09-01T10:00:00.000Z",
  "updatedAt": "2023-09-01T10:00:00.000Z"
}
```

### Get Ingredients
**GET** `/ingredients`

Retrieves all ingredients with pagination and search.

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 50)
- `search` (optional): Search by name
- `type` (optional): Filter by type

**Response:** `200 OK`
```json
{
  "ingredients": [...],
  "totalPages": 3,
  "currentPage": 1,
  "total": 150
}
```

### Get Specific Ingredient
**GET** `/ingredients/:id`

Retrieves a specific ingredient by ID.

### Update Ingredient
**PUT** `/ingredients/:id`

Updates an ingredient.

**Request Body:** (all fields optional)
```json
{
  "name": "Updated Ingredient Name",
  "type": "liquid"
}
```

### Delete Ingredient
**DELETE** `/ingredients/:id`

Deletes an ingredient.

**Response:** `200 OK`
```json
{
  "message": "Ingredient deleted successfully"
}
```

### Bulk Create Ingredients
**POST** `/ingredients/bulk`

Creates multiple ingredients at once.

**Request Body:**
```json
{
  "ingredients": [
    {
      "name": "Sugar",
      "type": "solid"
    },
    {
      "name": "Vanilla Extract",
      "type": "liquid"
    }
  ]
}
```

**Response:** `201 Created`
```json
{
  "created": [...],
  "errors": [...],
  "summary": {
    "total": 2,
    "created": 2,
    "failed": 0
  }
}
```

### Get Ingredient Statistics
**GET** `/ingredients/stats/overview`

Retrieves statistics about ingredients.

**Response:** `200 OK`
```json
{
  "total": 150,
  "byType": {
    "solid": 80,
    "liquid": 45,
    "other": 25
  }
}
```

## Hardware API

### Create Hardware
**POST** `/hardware`

Creates a new hardware item in the master list.

**Request Body:**
```json
{
  "name": "Stand Mixer",
  "type": "appliance"
}
```

**Response:** `201 Created`
```json
{
  "_id": "64f1a2b3c4d5e6f7a8b9c0d2",
  "name": "stand mixer",
  "type": "appliance",
  "createdAt": "2023-09-01T10:00:00.000Z",
  "updatedAt": "2023-09-01T10:00:00.000Z"
}
```

### Get Hardware
**GET** `/hardware`

Retrieves all hardware items with pagination and search.

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 50)
- `search` (optional): Search by name
- `type` (optional): Filter by type

### Get Specific Hardware
**GET** `/hardware/:id`

Retrieves a specific hardware item by ID.

### Update Hardware
**PUT** `/hardware/:id`

Updates a hardware item.

**Request Body:** (all fields optional)
```json
{
  "name": "Updated Hardware Name",
  "type": "cookware"
}
```

### Delete Hardware
**DELETE** `/hardware/:id`

Deletes a hardware item.

**Response:** `200 OK`
```json
{
  "message": "Hardware deleted successfully"
}
```

### Bulk Create Hardware
**POST** `/hardware/bulk`

Creates multiple hardware items at once.

**Request Body:**
```json
{
  "hardware": [
    {
      "name": "Baking Sheet",
      "type": "bakeware"
    },
    {
      "name": "Spatula",
      "type": "utensil"
    }
  ]
}
```

### Get Hardware Statistics
**GET** `/hardware/stats/overview`

Retrieves statistics about hardware items.

**Response:** `200 OK`
```json
{
  "total": 75,
  "byType": {
    "cookware": 25,
    "utensil": 20,
    "appliance": 15,
    "bakeware": 10,
    "storage": 3,
    "other": 2
  }
}
```

### Search Hardware (Autocomplete)
**GET** `/hardware/search/autocomplete`

Searches hardware items for autocomplete functionality.

**Query Parameters:**
- `q` (required): Search query (minimum 2 characters)
- `limit` (optional): Maximum results (default: 10)

**Response:** `200 OK`
```json
[
  {
    "_id": "64f1a2b3c4d5e6f7a8b9c0d2",
    "name": "mixing bowl",
    "type": "cookware"
  }
]
```

## Data Types

### Recipe Types
- `Breakfast`
- `Lunch`
- `Dinner`
- `Snack`
- `Dessert`
- `Appetizer`
- `Beverage`
- `Other`

### Ingredient Types
- `solid` - For ingredients measured by weight/volume
- `liquid` - For liquid ingredients
- `other` - For items measured by units (eggs, bananas, etc.)

### Hardware Types
- `cookware` - Pots, pans, etc.
- `utensil` - Spoons, knives, etc.
- `appliance` - Mixers, blenders, etc.
- `bakeware` - Baking sheets, cake pans, etc.
- `storage` - Containers, etc.
- `other` - Miscellaneous items

## Error Responses

All endpoints return consistent error responses:

**400 Bad Request**
```json
{
  "message": "Validation error message"
}
```

**401 Unauthorized**
```json
{
  "message": "Access token required"
}
```

**403 Forbidden**
```json
{
  "message": "Access denied"
}
```

**404 Not Found**
```json
{
  "message": "Resource not found"
}
```

**500 Internal Server Error**
```json
{
  "message": "Server error message"
}
```

## Testing

Use the provided test file to verify the API:

```bash
cd backend
node test-api.js
```

This will run a comprehensive test suite that creates sample data and tests all endpoints.

## Notes

- All ingredient and hardware names are stored in lowercase
- Recipe names preserve their original case
- Authentication is required for most operations except viewing public recipes and basic ingredient/hardware lists
- Bulk operations are available for seeding data or admin use
- Statistics endpoints provide useful overview data
- Search functionality supports case-insensitive partial matching 