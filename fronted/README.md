# Fork & Spoon

## What it is
Fork & Spoon is a recipe sharing application designed to bring food lovers together. It serves as a digital community cookbook where users can discover new culinary ideas, preserve their family recipes, and engage with a community of like-minded home cooks.

## What problem it solves
Many home cooks struggle to organize their recipes or find inspiration beyond their standard rotation of meals. Physical cookbooks can be cluttering, and generic recipe sites often lack a personal touch. Fork & Spoon provides a centralized, interactive platform to:
- **Organize** personal recipes in one accessible place.
- **Discover** diverse cuisines and cooking styles from other users.
- **Connect** with other cooks through comments and ratings.

## Main Technologies Used

### Frontend
- **React**: Used for building the user interface.
- **Vite**: A fast build tool and development server.
- **React Router**: handle navigation between pages.
- **Axios**: Used for making HTTP requests to the backend API.

### Backend
- **Node.js**: The runtime environment for the server.
- **Express**: A web framework for Node.js to handle API routes and middleware.
- **SQLite**: A lightweight, file-based database used to store application data.
- **Multer**: Middleware for handling `multipart/form-data`, primarily for image uploads.
- **JSON Web Tokens (JWT)**: Used for secure user authentication and authorization.

## Features
- **User Authentication**: Secure sign up and login to protect your profile.
- **Recipe Management**: Easily create, update, and delete your own recipes.
- **Rich Media**: Upload photos of your dishes (supports .jpg, .png, .webp, .jfif).
- **Favorites**: Save and bookmark recipes you love for quick access.
- **Community Interaction**: Rate recipes and leave comments to share feedback.
- **Smart Search**: Filter recipes by category, tags, or search keywords.

## How to Run It

### on Your Computer (or Someone Else's)
These instructions apply to any computer (Windows, Mac, or Linux) that you want to run the project on.

#### Prerequisites
Before you begin, ensure you have these installed:
- [Node.js](https://nodejs.org/) (Version 14 or higher)
- [npm](https://www.npmjs.com/) (Included with Node.js)

#### 1. Start the Backend (Server)

Open a terminal and run:

```bash
cd backend
npm install
npm start
```

You should see: `🚀 Server running on http://localhost:5000`

#### 2. Start the Frontend (App)

Open a **new** terminal window and run:

```bash
cd fronted
npm install
npm run dev
```

You should see a link like `http://localhost:5173`. Open this in your browser.

