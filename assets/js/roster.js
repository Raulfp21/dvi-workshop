/* Student Roster Assignment File
   Once the student list (~270-280 names) is finalized, drop the randomized assignments here:
   Each entry: { roll: "REG001", name: "Student Name", stream: "Medical"|"Dental", session: 1|2, station: 1..14, group: "A"|"B"|"C" }
*/
window.DVI_ROSTER = [];

window.lookupRoster = function(query){
  const q = String(query || '').trim().toLowerCase();
  if(!q || !Array.isArray(window.DVI_ROSTER) || !window.DVI_ROSTER.length) return null;
  return window.DVI_ROSTER.find(s =>
    String(s.roll || '').toLowerCase() === q ||
    String(s.name || '').toLowerCase() === q
  ) || null;
};
