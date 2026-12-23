import { IAgent, IWeapon } from "../../types";

export interface ValorantApiResponse<T> {
  status: number;
  data: T;
}

export interface AgentsQueryParams {
  isPlayableCharacter?: boolean;
  language?: string;
}

export interface WeaponsQueryParams {
  language?: string;
}

export type AgentsResponse = ValorantApiResponse<IAgent[]>;
export type WeaponsResponse = ValorantApiResponse<IWeapon[]>;
