# FamilyFood App
run with `docker compose up --build`
A web application for managing recipes and kitchen inventory. Perfect for families and food enthusiasts!

## Features

### Authentication
- User registration and login
- Google OAuth integration
- Protected routes for authenticated users

### Family Management
- Create new families or join existing ones with family codes
- Switch between multiple families
- Family-based recipe and inventory sharing

### Dashboard Features
- **Recipes**: Browse, create, and manage family recipes
- **Weekly Calendar**: Plan meals for the week
- **Inventory**: Track pantry items and ingredients
- **Grocery List**: Manage shopping lists with priorities

### Navigation
- Responsive navbar with family dropdown
- Easy switching between different sections
- Logout functionality

## User Flow

1. **Unauthenticated Users**: See the landing page with sign-in/sign-up options
2. **New Users**: After authentication, see the "No Family" page to create or join a family
3. **Existing Users**: Automatically redirected to the dashboard (Recipes page by default)
4. **Dashboard**: Access all features through the navbar with family switching capability

## Technical Stack

### Frontend
- React 18
- React Router for navigation
- Context API for state management
- Axios for API calls
- CSS3 with responsive design

### Backend
- Node.js with Express
- MongoDB with Mongoose
- JWT authentication
- Google OAuth integration

## Getting Started

1. Clone the repository
2. Install dependencies:
   ```bash
   # Frontend
   cd frontend
   npm install
   
   # Backend
   cd ../backend
   npm install
   ```

3. Set up environment variables:
   - Create `.env` files in both frontend and backend directories
   - Add Google OAuth credentials
   - Configure MongoDB connection

4. Start the development servers:
   ```bash
   # Backend (from backend directory)
   npm run dev
   
   # Frontend (from frontend directory)
   npm start
   ```

5. Open http://localhost:3000 in your browser

## Project Structure

```
FamilyFood/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Dashboard.js          # Main dashboard component
│   │   │   ├── Navbar.js             # Navigation bar
│   │   │   ├── NoFamilyPage.js       # Family creation/joining
│   │   │   ├── RecipesPage.js        # Recipe management
│   │   │   ├── CalendarPage.js       # Weekly meal planning
│   │   │   ├── InventoryPage.js      # Pantry management
│   │   │   ├── GroceryPage.js        # Shopping lists
│   │   │   ├── LoginPage.js          # User authentication
│   │   │   ├── SignupPage.js         # User registration
│   │   │   └── ProtectedRoute.js     # Route protection
│   │   ├── context/
│   │   │   ├── AuthContext.js        # Authentication state
│   │   │   └── FamilyContext.js      # Family management state
│   │   ├── App.js                    # Main app component
│   │   └── main.css                  # Global styles
│   └── package.json
├── backend/
│   ├── models/                       # MongoDB schemas
│   ├── routes/                       # API endpoints
│   └── main/
└── docker-compose.yml
```

## API Endpoints

The backend provides RESTful APIs for:
- User authentication and management
- Family creation and management
- Recipe CRUD operations
- Inventory management
- Grocery list management
- Weekly calendar planning

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.
