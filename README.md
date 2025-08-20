# Dish Ordering App

## Overview
The Dish Ordering App is a Vue.js application that allows users to browse and order dishes from various categories. The app features a user-friendly interface for selecting dishes, viewing details, and generating a final menu.

## Features
- **Dynamic Dish Categories**: The app supports configurable categories for dishes, allowing for easy updates and management.
- **Dish Details**: Users can click on dish images to view detailed information, including preparation methods and required ingredients.
- **Order Summary**: An order summary component allows users to review their selected dishes and add them to their order.
- **Menu Generation**: After completing the order, users can view a generated menu summarizing their selections.

## Project Structure
```
dish-ordering-app
├── src
│   ├── components
│   │   ├── DishCategory.vue        # Displays categories of dishes
│   │   ├── DishItem.vue            # Represents an individual dish item
│   │   ├── DishDetailModal.vue     # Modal for dish details
│   │   ├── DishList.vue            # Renders a list of dishes for a category
│   │   └── OrderSummary.vue        # Displays the summary of selected dishes
│   ├── pages
│   │   ├── OrderPage.vue           # Main ordering interface
│   │   └── MenuPage.vue            # Displays the final menu
│   ├── assets
│   │   └── dishes                  # Contains images of the dishes
│   ├── types
│   │   └── index.ts                # Exports types and interfaces
│   ├── App.vue                     # Root component of the application
│   └── main.ts                     # Entry point of the application
├── package.json                    # npm configuration file
├── tsconfig.json                   # TypeScript configuration file
└── README.md                       # Project documentation
```

## Installation
1. Clone the repository:
   ```
   git clone <repository-url>
   ```
2. Navigate to the project directory:
   ```
   cd dish-ordering-app
   ```
3. Install dependencies:
   ```
   npm install
   ```

## Usage
To run the application in development mode, use:
```
npm run dev
```
Open your browser and navigate to `http://localhost:3000` (or the specified port) to view the app.

## Contributing
Contributions are welcome! Please open an issue or submit a pull request for any enhancements or bug fixes.

## License
This project is licensed under the MIT License. See the LICENSE file for more details.