// Lap-kihúzás élő új ablakkal: tiszta döntési logika (tesztelhető).
// A húzás megkezdésekor a main folyamat azonnal új ablakba teszi a lapot,
// az ablak követi az egeret; elengedéskor forrás/másik ablak fölött összeolvad,
// máshol az új ablak marad. Esc = vissza a forrásba.
const DRAG_THRESHOLD_Y=16;
function shouldStartDrag(dx,dy){return Math.abs(dy)>DRAG_THRESHOLD_Y}
function pointInBounds(p,b){return !!p&&!!b&&p.x>=b.x&&p.x<b.x+b.width&&p.y>=b.y&&p.y<b.y+b.height}
// windows: [{id,bounds,private}] – a húzott (előnézeti) ablak nélkül.
// Vissza: {action:'merge'|'keep', targetId}
function dropAction(point,windows,{private:isPrivate=false}={}){
  const target=(windows||[]).find(w=>!!w.private===!!isPrivate&&pointInBounds(point,w.bounds));
  return target?{action:'merge',targetId:target.id}:{action:'keep',targetId:null};
}
function clampIndex(index,length){
  const i=Number.isInteger(index)?index:length;
  return Math.max(0,Math.min(i,length));
}
module.exports={DRAG_THRESHOLD_Y,shouldStartDrag,pointInBounds,dropAction,clampIndex};
