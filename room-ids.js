/* room-ids.js — the names of the places, without the places.

   Every room in the lab used to be fetched, parsed and compiled before the
   street could be drawn: twenty-seven rooms, most of which a visitor never
   opens, about a third of all the code on the page. A headset feels that
   as a wait at the door.

   The rooms are fetched when somebody walks into them now. But the tables
   that know what exists -- the map, the « Aller à » menu, the places a
   friend can be standing in -- are built as the page starts, and they only
   need the NAMES. So the names live here, where they cost nothing, and the
   rooms themselves stay where they are until they are wanted.

   These lists must match the ROOMS of their modules. Each module checks its
   own list against this one when it loads and says so if they have drifted,
   so a room added over there cannot quietly go missing over here. */

export const TOWN  = ['diner', 'pizza', 'books', 'records', 'flowers',
                      'barber', 'hotel', 'toys', 'sweets', 'museum'];

export const TOWN2 = ['aquarium', 'planet', 'bowling', 'choco', 'pets', 'fire',
                      'luthier', 'serre', 'lutins', 'sucre', 'minigolf', 'atelier',
                      'bakery', 'magic', 'puppets', 'pool', 'climb', 'trains',
                      'ludo', 'aerogare', 'tour'];

export const TOWN3 = ['pharmacie', 'sushi', 'labo', 'horloger', 'poste',
                      'tele', 'hopital'];

export const FARM  = ['grange', 'fermette'];

/* said once, in the console and nowhere else: this is for whoever is adding
   a room, not for the person wearing the headset */
export function checkIds(name, mine, theirs) {
  const a = [...mine].sort().join(','), b = [...theirs].sort().join(',');
  if (a !== b) console.warn('[vr-lab] ' + name + ' has drifted from room-ids.js:',
                            { inTheModule: mine, inRoomIds: theirs });
}
