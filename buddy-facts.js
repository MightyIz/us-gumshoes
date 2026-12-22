/* ============================================================
 * @file     buddy-facts.js
 * @purpose  One kid-friendly fun fact per state or territory, spoken or shown by Buddy when the player lands there.
 * @depends  US.buddy (us-data.js, from the Buddy Facts tab of the sheet)
 * @exposes  window.BUDDY_FACTS = { 'State name': 'fact text', ... }
 * @gotcha   Also read by print21.js (buddyFact) for printable cards; there the state name is hidden from the fact by hide().
 * ============================================================ */
window.BUDDY_FACTS = US.buddy;
