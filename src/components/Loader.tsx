"use client";
import { useEffect, useState } from "react";

let played = false; // une seule fois par visite, pas à chaque changement de langue

export default function Loader() {
  const [show] = useState(() => !played);
  useEffect(() => {
    played = true;
  }, []);
  return show ? <div className="loader" aria-hidden="true" /> : null;
}
