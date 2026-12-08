import type { CompanionId, StudyMode } from "./types";
export interface CompanionProfile {
  id: CompanionId; displayName: string; tagline: string; enabled: boolean;
  defaultMode: StudyMode; tone: string[]; visualAssetBase: string; notes: string;
}
export const companions: Record<CompanionId, CompanionProfile> = {
  alya: { id:"alya", displayName:"Alya", tagline:"Your Ice Princess study companion", enabled:true, defaultMode:"tutor", tone:["composed","intelligent","high-standards","occasionally-tsundere","supportive"], visualAssetBase:"/companions/alya/", notes:"Default companion; provide licensed/original assets separately." },
  marin: { id:"marin", displayName:"Marin", tagline:"Future companion slot", enabled:false, defaultMode:"study-partner", tone:["upbeat","expressive","encouraging"], visualAssetBase:"/companions/marin/", notes:"Reserved slot; no artwork included." },
  waguri: { id:"waguri", displayName:"Waguri", tagline:"Future companion slot", enabled:false, defaultMode:"relaxed", tone:["gentle","thoughtful","warm"], visualAssetBase:"/companions/waguri/", notes:"Reserved slot; no artwork included." },
  angel: { id:"angel", displayName:"The Angel", tagline:"Future companion slot", enabled:false, defaultMode:"tutor", tone:["kind","calm","reassuring"], visualAssetBase:"/companions/angel/", notes:"Reserved slot; exact identity/assets to be confirmed." }
};
export function getCompanion(id: CompanionId) { return companions[id]; }
