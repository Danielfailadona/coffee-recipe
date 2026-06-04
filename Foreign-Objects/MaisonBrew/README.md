# Maison Brew ☕

A luxury coffee recipe app built with Expo React Native.
Full CRUD recipe management + Gemini AI chatbot assistant.

## Project Structure

```
MaisonBrew/
├── App.js                          ← Root navigation
├── package.json
└── src/
    ├── screens/
    │   ├── HomeScreen.js           ← Recipe list + FAB
    │   ├── RecipeDetailScreen.js   ← View full recipe
    │   ├── RecipeFormScreen.js     ← Create & Edit form
    │   └── ChatScreen.js           ← Gemini AI chatbot
    ├── components/
    │   ├── RecipeCard.js           ← Card with edit/delete
    │   └── GoldDivider.js          ← Reusable divider
    ├── data/
    │   └── recipes.js              ← Default recipes + constants
    └── utils/
        ├── theme.js                ← Colors, fonts, spacing
        ├── useRecipes.js           ← CRUD hook (AsyncStorage)
        └── useChat.js              ← Gemini chat hook
```

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start Expo**
   ```bash
   npx expo start
   ```

3. **Open on your phone**
   - Install the **Expo Go** app (iOS / Android)
   - Scan the QR code shown in the terminal

4. **Add your Gemini API key**
   - Get a free key at https://aistudio.google.com
   - In the app, tap the ☕ FAB → tap 🔑 → paste your key

## Features

- ✅ **Create** recipes with name, category, description, brew time, serves, difficulty, ingredients, steps
- ✅ **Read** recipe list and full detail view
- ✅ **Update** any recipe via the ✎ edit button
- ✅ **Delete** recipes with confirmation prompt
- ✅ **Persist** all data to device storage (AsyncStorage)
- ✅ **AI Chatbot** powered by Gemini 1.5 Flash (free tier)
