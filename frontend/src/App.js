import "./styles/Profile.css";

import Profile from "./pages/Profile";
import Diet from "./pages/Diet";
import NutritionLog from "./pages/NutritionLog";
import AskAI from "./pages/AskAI";

function App() {
  return (
    <div className="app-root">
      <Profile />
      <Diet />
      <NutritionLog />
      <AskAI />
    </div>
  );
}

export default App;
