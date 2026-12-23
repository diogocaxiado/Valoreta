import { useState, useEffect } from "react";
import {
  subscribeRoomHistory,
  subscribeRoomWeaponHistory,
  RoomHistoryEntry,
} from "../services/roomService";
import {
  loadSoloHistory,
  subscribeSoloHistory,
  loadSoloWeaponHistory,
  subscribeSoloWeaponHistory,
} from "../services/soloHistory";

export function useRoomHistory(
  roomId?: string,
  kind: "agents" | "weapons" = "agents"
) {
  const [entries, setEntries] = useState<RoomHistoryEntry[]>([]);

  useEffect(() => {
    if (roomId) {
      const subscribe =
        kind === "weapons" ? subscribeRoomWeaponHistory : subscribeRoomHistory;

      const unsubscribe = subscribe(roomId, (data) => {
        if (!data) {
          setEntries([]);
          return;
        }

        const sorted = [...data].sort((a, b) => b.rolledAt - a.rolledAt);
        setEntries(sorted);
      });

      return () => unsubscribe();
    }

    const load = kind === "weapons" ? loadSoloWeaponHistory : loadSoloHistory;
    const subscribe =
      kind === "weapons" ? subscribeSoloWeaponHistory : subscribeSoloHistory;

    setEntries(load());
    const unsubscribe = subscribe(() => {
      setEntries(load());
    });

    return () => unsubscribe();
  }, [roomId, kind]);

  return { history: entries };
}
