import { AgentsResponse, AgentsQueryParams, WeaponsQueryParams, WeaponsResponse } from "./types";
import { IAgent, IWeapon } from "../../types";

const BASE_URL = import.meta.env.VITE_API_URL || "https://valorant-api.com/v1/";

export async function fetchAgents(
  filters?: AgentsQueryParams
): Promise<IAgent[]> {
  const processedFilters = Object.entries(filters ?? {}).reduce(
    (acc, [key, value]) => {
      acc[key] = String(value);
      return acc;
    },
    {} as Record<string, string>
  );

  const params = new URLSearchParams(processedFilters).toString();
  const response = await fetch(`${BASE_URL}agents?${params}`);

  if (!response.ok) {
    throw new Error("Falha ao carregar agentes da API Valorant");
  }

  const result: AgentsResponse = await response.json();
  return result.data;
}

export async function fetchWeapons(
  filters?: WeaponsQueryParams
): Promise<IWeapon[]> {
  const processedFilters = Object.entries(filters ?? {}).reduce(
    (acc, [key, value]) => {
      acc[key] = String(value);
      return acc;
    },
    {} as Record<string, string>
  );

  const params = new URLSearchParams(processedFilters).toString();
  const response = await fetch(`${BASE_URL}weapons?${params}`);

  if (!response.ok) {
    throw new Error("Falha ao carregar armas da API Valorant");
  }

  const result: WeaponsResponse = await response.json();
  return result.data
    .filter(
      (weapon) =>
        weapon.category !== "EEquippableCategory::Melee" &&
        weapon.shopData !== null &&
        Boolean(weapon.displayIcon)
    )
    .sort((a, b) => (a.shopData?.cost ?? 0) - (b.shopData?.cost ?? 0));
}
