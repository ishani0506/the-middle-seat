import { useState } from "react";
import Join from "./Join";
import Room from "./Room";

const words = "NOW SHOWING ★ PICK TOGETHER ★ NO MORE FIGHTS ★ ".repeat(6);

export default function App() {
  const [room, setRoom] = useState(null);

  return (
    <>
      <div className="ticker" aria-hidden="true">
        <div><span>{words}</span><span>{words}</span></div>
      </div>
      <div className="film" />
      <div className="floaters" aria-hidden="true">
        <span>🍿</span><span>🎬</span><span>🎟️</span><span>🎞️</span><span>🥤</span>
      </div>
      <main>
        <h1>THE MIDDLE SEAT</h1>
        <p className="tagline">Swipe, Match, Watch!</p>
        {room ? <Room {...room} /> : <Join onJoin={setRoom} />}
        <footer>
          This product uses the TMDB API but is not endorsed or certified by TMDB.
        </footer>
      </main>
    </>
  );
}