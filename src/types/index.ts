export interface IAgent {
    uuid: string;
    displayName: string;
    description: string;
    developerName: string;
    characterTags: null;
    displayIcon: string;
    displayIconSmall: string;
    bustPortrait: string;
    fullPortrait: string;
    fullPortraitV2: string;
    killfeedPortrait: string;
    background: string;
    backgroundGradientColors: string[]
    assetPath: string;
    isFullPortraitRightFacing: boolean;
    isPlayableCharacter: boolean;
    isAvailableForTest: boolean;
    isBaseContent: boolean;
    role: {
      uuid: string;
      displayName: string;
      description: string;
      displayIcon: string;
      assetPath: string;
    }
    recruitmentData: null;
    abilities: [IAgentAbilities, IAgentAbilities, IAgentAbilities , IAgentAbilities]
    voiceLine: null
  }

export interface IAgentAbilities {
  slot: string;
  displayName: string;
  description: string;
  displayIcon: string;
}

export interface IWeaponDamageRange {
  rangeStartMeters: number;
  rangeEndMeters: number;
  headDamage: number;
  bodyDamage: number;
  legDamage: number;
}

export interface IWeaponStats {
  fireRate: number;
  magazineSize: number;
  reloadTimeSeconds: number;
  damageRanges: IWeaponDamageRange[];
}

export interface IWeaponShopData {
  cost: number;
  category: string;
  categoryText: string;
}

export interface IWeapon {
  uuid: string;
  displayName: string;
  category: string;
  displayIcon: string;
  shopData: IWeaponShopData | null;
  weaponStats: IWeaponStats | null;
}