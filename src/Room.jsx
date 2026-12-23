import { useEffect, useState } from "react";
import { arrayUnion, collection, doc, onSnapshot, setDoc } from "firebase/firestore";
import { db } from "./firebase";
import { getMovies, getProviders, posterUrl } from "./tmdb";

export default function Room({ code, uid }) {
  const [movies, setMovies] = useState([]);
  const [index, setIndex] = useState(0);
  const [page, setPage] = useState(1);
  const [members, setMembers] = useState([]);
  const [liked, setLiked] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    getMovies(page)
      .then((next) =>
        setMovies((old) => [
          ...old,
          ...next.filter((m) => m.poster_path && !old.some((o) => o.id === m.id)),
        ])
      )
      .catch((e) => setError(e.message));
  }, [page]);

  useEffect(() => {
    const list = (snap) => snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    const stopMembers = onSnapshot(collection(db, "rooms", code, "members"), (s) =>
      setMembers(list(s))
    );
    const stopMovies = onSnapshot(collection(db, "rooms", code, "movies"), (s) =>
      setLiked(list(s))
    );
    return () => {
      stopMembers();
      stopMovies();
    };
  }, [code]);

  const movie = movies[index];

  async function vote(like) {
    if (index >= movies.length - 3) setPage(page + 1);
    setIndex(index + 1);
    if (!like) return;
    try {
      await setDoc(
        doc(db, "rooms", code, "movies", String(movie.id)),
        { title: movie.title, poster: movie.poster_path, likes: arrayUnion(uid) },
        { merge: true }
      );
    } catch (e) {
      setError(e.message);
    }
  }

  const matches = liked.filter(
    (m) => members.length >= 2 && members.every((p) => m.likes.includes(p.id))
  );

  return (
    <>
      <p>Room code: <b>{code}</b></p>
      <p>In the room: {members.map((m) => m.name).join(", ")}</p>
      <p>{error}</p>
      {matches.map((m) => (
        <Match key={m.id} movie={m} />
      ))}
      {movie ? (
        <>
          <img key={movie.id} src={posterUrl(movie.poster_path)} alt={movie.title} />
          <h2>{movie.title}</h2>
          <button onClick={() => vote(false)}>Skip</button>
          <button onClick={() => vote(true)}>Like</button>
        </>
      ) : (
        <p>Loading movies…</p>
      )}
    </>
  );
}

function Match({ movie }) {
  const [providers, setProviders] = useState([]);
  useEffect(() => {
    getProviders(movie.id).then(setProviders).catch(() => setProviders([]));
  }, [movie.id]);

  return (
    <div className="match">
      <h3>It's a match: {movie.title}</h3>
      {providers.length > 0 && (
        <>
          <p>{providers.map((p) => p.provider_name).join(", ")}</p>
          <small>Streaming data from JustWatch</small>
        </>
      )}
    </div>
  );
}