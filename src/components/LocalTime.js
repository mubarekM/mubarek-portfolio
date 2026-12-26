"use client";

import { useEffect, useState } from "react";
import { MapPin } from "lucide-react";

const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Africa/Addis_Ababa", hour: "2-digit", minute: "2-digit",
});

export default function LocalTime() {
  const [time, setTime] = useState("UTC+3");

  useEffect(() => {
    let timer;
    const update = () => {
      clearTimeout(timer);
      if (document.hidden) return;
      setTime(clock.format(new Date()));
      timer = setTimeout(update, 60000 - Date.now() % 60000);
    };
    update();
    document.addEventListener("visibilitychange", update);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  return (
    <div className="local-time">
      <MapPin size={16} /> Addis Ababa, Ethiopia
      <span><span className="sr-only">Local time: </span>{time}</span>
    </div>
  );
}
