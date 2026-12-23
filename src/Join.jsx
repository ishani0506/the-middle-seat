import { useState } from "react";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { db, ensureUser } from "./firebase";

export default function Join({ onJoin }) {
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  async function enter(create) {
    if (!name.trim()) return setError("Type your name");
    const room = create
      ? Math.random().toString(36).slice(2, 8).toUpperCase()
      : code.trim().toUpperCase();
    if (!room) return setError("Type a room code");

    try {
      const user = await ensureUser();
      const ref = doc(db, "rooms", room);
      if (create) await setDoc(ref, { createdAt: serverTimestamp() });
      else if (!(await getDoc(ref)).exists()) return setError("No such room");
      await setDoc(doc(db, "rooms", room, "members", user.uid), {
        name: name.trim().slice(0, 30),
      });
      onJoin({ code: room, uid: user.uid });
    } catch (e) {
      console.error(e);
      setError("Something went wrong. Check the browser console.");
    }
  }

  return (
    <>
      <input placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />
      <button onClick={() => enter(true)}>Create a room</button>
      <input placeholder="Room code" value={code} onChange={(e) => setCode(e.target.value)} />
      <button onClick={() => enter(false)}>Join room</button>
      <p>{error}</p>
    </>
  );
}