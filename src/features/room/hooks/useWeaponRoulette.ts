import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { IWeapon } from "../../../types";
import { fetchWeapons } from "../../../infra/valorant/valorantService";
import { createSpinAnimation } from "../utils/spinEngine";
import {
  RoomState,
  RoomHistoryEntry,
  recordRoomWeaponHistory,
} from "../../../services/roomService";
import { recordSoloWeaponHistory } from "../../../services/soloHistory";

interface UseWeaponRouletteOptions {
  mode: "solo" | "multiplayer";
  roomId?: string;
  roomState?: RoomState | null;
  syncToRoom?: (data: Partial<RoomState>) => void;
  playerId?: string;
  isHost?: boolean;
}

const ROLL_DURATION = 2000;

export function useWeaponRoulette({
  mode,
  roomId,
  roomState,
  syncToRoom,
  playerId,
  isHost,
}: UseWeaponRouletteOptions) {
  const isMultiplayer = mode === "multiplayer" && !!syncToRoom;
  const wasRollingRef = useRef(false);
  const canAct = !isMultiplayer || !!isHost;

  const {
    data: weapons,
    isLoading,
    error: apiError,
  } = useQuery({
    queryKey: ["weapons", "pt-BR"],
    queryFn: () => fetchWeapons({ language: "pt-BR" }),
    staleTime: 1000 * 60 * 30,
  });

  const [enabledWeapons, setEnabledWeapons] = useState<IWeapon[]>([]);
  const [randomWeapon, setRandomWeapon] = useState("");
  const [isSpinning, setIsSpinning] = useState(false);

  const selectedWeapon = useMemo(
    () => weapons?.find((w) => w.uuid === randomWeapon),
    [weapons, randomWeapon]
  );

  const spinRef = useRef<{ cancel: () => void } | null>(null);

  const recordWeaponRoll = useCallback(
    (
      winner: IWeapon,
      rollState: Pick<
        RoomState,
        "weaponRollId" | "weaponRollStartedAt" | "weaponRollInitiatedBy"
      >
    ) => {
      if (!isMultiplayer || !roomId) return;
      if (
        !rollState.weaponRollInitiatedBy ||
        rollState.weaponRollInitiatedBy !== playerId
      ) {
        return;
      }

      const historyId =
        rollState.weaponRollId ||
        `legacy_weapon_${rollState.weaponRollStartedAt ?? Date.now()}_${rollState.weaponRollInitiatedBy}`;

      const entry: RoomHistoryEntry = {
        historyId,
        agentUuid: winner.uuid,
        agentName: winner.displayName,
        agentIcon: winner.displayIcon,
        rolledAt: (rollState.weaponRollStartedAt ?? Date.now()) + ROLL_DURATION,
        rolledBy: rollState.weaponRollInitiatedBy,
      };

      recordRoomWeaponHistory(roomId, entry).catch((err) => {
        console.error("Falha ao salvar histórico do sorteio de arma", err);
      });
    },
    [isMultiplayer, roomId, playerId]
  );

  const recordSoloWeaponRoll = useCallback((winner: IWeapon) => {
    const entry: RoomHistoryEntry = {
      historyId: `solo_weapon_${crypto.randomUUID()}`,
      agentUuid: winner.uuid,
      agentName: winner.displayName,
      agentIcon: winner.displayIcon,
      rolledAt: Date.now(),
      rolledBy: "solo",
    };

    recordSoloWeaponHistory(entry);
  }, []);

  useEffect(() => {
    if (weapons) {
      setEnabledWeapons(weapons);
    }
  }, [weapons]);

  useEffect(() => {
    if (!isMultiplayer || !roomState) return;

    if (!roomState.weaponRolling) {
      setRandomWeapon(roomState.weaponUuid ?? "");
    }
    if (roomState.enabledWeapons && weapons) {
      const filtered = weapons.filter((w) =>
        roomState.enabledWeapons!.includes(w.uuid)
      );
      setEnabledWeapons(filtered);
    }
  }, [roomState, weapons, isMultiplayer]);

  useEffect(() => {
    return () => spinRef.current?.cancel();
  }, []);

  useEffect(() => {
    if (!isMultiplayer || !roomState || !weapons) return;

    const isRolling = roomState.weaponRolling === true;
    const wasRolling = wasRollingRef.current;
    wasRollingRef.current = isRolling;

    if (!isRolling) {
      setIsSpinning(false);
      return;
    }

    if (wasRolling) return;

    const rollWinner = roomState.weaponRollWinner;
    if (!rollWinner) return;

    const winnerWeapon = weapons.find((w) => w.uuid === rollWinner);
    if (!winnerWeapon) return;

    setIsSpinning(true);
    spinRef.current?.cancel();

    const elapsed = Date.now() - (roomState.weaponRollStartedAt || Date.now());
    const remaining = Math.max(0, ROLL_DURATION - elapsed);

    if (remaining <= 100) {
      setRandomWeapon(rollWinner);
      if (roomState.weaponRollInitiatedBy === playerId) {
        syncToRoom!({ weaponRolling: false, weaponUuid: rollWinner });
        recordWeaponRoll(winnerWeapon, roomState);
      }
      setIsSpinning(false);
      return;
    }

    const pool = enabledWeapons.length > 0 ? enabledWeapons : weapons;
    const animation = createSpinAnimation<IWeapon>(
      pool,
      {
        onTick: (weapon) => {
          setRandomWeapon(weapon.uuid);
        },
        onComplete: () => {
          setRandomWeapon(rollWinner);
          if (roomState.weaponRollInitiatedBy === playerId) {
            syncToRoom!({ weaponRolling: false, weaponUuid: rollWinner });
            recordWeaponRoll(winnerWeapon, roomState);
          }
          setIsSpinning(false);
        },
      },
      winnerWeapon
    );

    spinRef.current = animation;
  }, [
    roomState?.weaponRolling,
    roomState?.weaponRollWinner,
    roomState?.weaponRollStartedAt,
    roomState?.weaponRollInitiatedBy,
    weapons,
    isMultiplayer,
    syncToRoom,
    playerId,
    enabledWeapons,
    recordWeaponRoll,
  ]);

  const handleSpin = useCallback(() => {
    if (!enabledWeapons.length || isSpinning) return;
    if (isMultiplayer && (!canAct || roomState?.weaponRolling)) return;

    if (isMultiplayer) {
      const winner =
        enabledWeapons[Math.floor(Math.random() * enabledWeapons.length)];

      syncToRoom!({
        weaponRolling: true,
        weaponRollId: crypto.randomUUID(),
        weaponRollWinner: winner.uuid,
        weaponRollStartedAt: Date.now(),
        weaponRollInitiatedBy: playerId,
      });

      return;
    }

    setIsSpinning(true);

    const animation = createSpinAnimation<IWeapon>(enabledWeapons, {
      onTick: (weapon) => {
        setRandomWeapon(weapon.uuid);
      },
      onComplete: (weapon) => {
        setRandomWeapon(weapon.uuid);
        recordSoloWeaponRoll(weapon);
        setIsSpinning(false);
      },
    });

    spinRef.current = animation;
  }, [
    enabledWeapons,
    isSpinning,
    isMultiplayer,
    canAct,
    roomState?.weaponRolling,
    syncToRoom,
    playerId,
    recordSoloWeaponRoll,
  ]);

  const syncEnabled = useCallback(
    (updated: IWeapon[]) => {
      setEnabledWeapons(updated);
      if (isMultiplayer) {
        syncToRoom!({
          enabledWeapons:
            updated.length > 0 ? updated.map((w) => w.uuid) : ["__NONE__"],
        });
      }
    },
    [isMultiplayer, syncToRoom]
  );

  const handleToggleWeapon = useCallback(
    (weapon: IWeapon) => {
      if (isMultiplayer && !canAct) return;
      if (randomWeapon) return;

      const isEnabled = enabledWeapons.some((item) => item.uuid === weapon.uuid);
      const updated = isEnabled
        ? enabledWeapons.filter((item) => item.uuid !== weapon.uuid)
        : [...enabledWeapons, weapon];

      syncEnabled(updated);
    },
    [enabledWeapons, isMultiplayer, canAct, randomWeapon, syncEnabled]
  );

  const handleToggleCategory = useCallback(
    (category: string) => {
      if (isMultiplayer && !canAct) return;
      if (randomWeapon) return;
      if (!weapons) return;

      const categoryWeapons = weapons.filter((w) => w.category === category);
      if (!categoryWeapons.length) return;

      const allEnabled = categoryWeapons.every((cw) =>
        enabledWeapons.some((ew) => ew.uuid === cw.uuid)
      );

      if (allEnabled) {
        syncEnabled(
          enabledWeapons.filter(
            (ew) => !categoryWeapons.some((cw) => cw.uuid === ew.uuid)
          )
        );
      } else {
        const existing = new Set(enabledWeapons.map((w) => w.uuid));
        syncEnabled([
          ...enabledWeapons,
          ...categoryWeapons.filter((cw) => !existing.has(cw.uuid)),
        ]);
      }
    },
    [weapons, enabledWeapons, isMultiplayer, canAct, randomWeapon, syncEnabled]
  );

  const handleClearWeapon = useCallback(() => {
    if (isMultiplayer && !canAct) return;
    setRandomWeapon("");
    if (isMultiplayer) {
      syncToRoom!({ weaponUuid: "" });
    }
  }, [isMultiplayer, canAct, syncToRoom]);

  const handleApplyPreset = useCallback(
    (categories: string[] | null) => {
      if (isMultiplayer && !canAct) return;
      if (randomWeapon) return;
      if (!weapons) return;

      if (categories === null) {
        syncEnabled(weapons);
        return;
      }

      const target = weapons.filter((w) => categories.includes(w.category));
      const isAlreadyExact =
        enabledWeapons.length === target.length &&
        target.every((tw) => enabledWeapons.some((ew) => ew.uuid === tw.uuid));

      syncEnabled(isAlreadyExact ? weapons : target);
    },
    [weapons, enabledWeapons, isMultiplayer, canAct, randomWeapon, syncEnabled]
  );

  return {
    state: {
      weapons,
      enabledWeapons,
      randomWeapon,
      selectedWeapon,
      isSpinning,
      isLoading,
      error: apiError,
      canAct,
    },
    actions: {
      handleSpin,
      handleToggleWeapon,
      handleToggleCategory,
      handleClearWeapon,
      handleApplyPreset,
    },
  };
}
