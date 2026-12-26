/** Actor types that have combat statistics. Loot, party and army actors do not get a card. */
const SUPPORTED_TYPES = new Set(["character", "npc", "familiar", "hazard", "vehicle"]);

const SAVES = ["fortitude", "reflex", "will"];

const numberOrNull = (value) => (Number.isFinite(value) ? value : null);

/** Is this actor on the players' side? */
function isAlly(actor, { npcAllies }) {
  if (actor.type === "hazard") return false;
  const alliance = actor.alliance;
  // Familiars and vehicles may have no alliance of their own: go by ownership.
  if (alliance === undefined || (alliance === null && actor.type !== "npc")) return actor.hasPlayerOwner;
  if (alliance !== "party") return false;
  return actor.type !== "npc" || actor.hasPlayerOwner || npcAllies;
}

/** May this user see the status card of this token? */
export function canSeeStatus(token, user, { npcAllies = true } = {}) {
  const actor = token?.actor;
  if (!actor || !SUPPORTED_TYPES.has(actor.type)) return false;
  if (user.isGM) return true;
  if (token.document.hidden) return false;
  return actor.testUserPermission(user, "OWNER") || isAlly(actor, { npcAllies });
}

/** Read the final statistics PF2e has already computed, with conditions and effects applied. */
export function readStatus(actor) {
  const attributes = actor.system.attributes ?? {};
  const { hp } = attributes;
  const stamina = hp?.sp;
  return {
    hp: hp?.max > 0 ? { value: hp.value ?? 0, max: hp.max, temp: hp.temp || 0 } : null,
    stamina: stamina?.max > 0 ? { value: stamina.value ?? 0, max: stamina.max } : null,
    // An AC of zero is how PF2e stores "no defenses" on hazards.
    ac: numberOrNull(actor.armorClass?.value ?? attributes.ac?.value) || null,
    perception: numberOrNull(actor.perception?.mod),
    saves: SAVES.map((slug) => ({ slug, mod: numberOrNull(actor.saves?.[slug]?.mod) })).filter((s) => s.mod !== null),
  };
}

/** PF2e also stores NPC attitudes as conditions, but they say nothing about combat status. */
const ATTITUDES = new Set(["friendly", "helpful", "hostile", "indifferent", "unfriendly"]);

/** Names of the conditions in effect. PF2e already includes the value, as in "Frightened 2". */
export function readConditions(actor) {
  const names = (actor.conditions?.active ?? []).filter((c) => !ATTITUDES.has(c.slug)).map((c) => c.name);
  return [...new Set(names)].sort((a, b) => a.localeCompare(b, game.i18n.lang));
}

/** Follow PF2e's own setting that keeps the conditions of actors not owned by players secret. */
export function canSeeConditions(actor, user) {
  if (user.isGM || actor.hasPlayerOwner) return true;
  return !game.settings.get("pf2e", "metagame_secretCondition");
}
