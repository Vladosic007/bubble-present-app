// Тонкий космо-фон: два слоя звёзд (лаванда), медленно вращаются.
// Цвет/непрозрачность — из токенов темы (globals.css). Поверх ничего не ловит.
export default function CosmicBg() {
  return (
    <div className="cosmic-bg" aria-hidden>
      <div className="stars-layer-1" />
      <div className="stars-layer-2" />
    </div>
  );
}
