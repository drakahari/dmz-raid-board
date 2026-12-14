import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {recipes,referenceArt,installedLootArt} from '../dist/renderer/catalog.mjs';
import {getCatalogEntry,filterCatalog,catalogEntries,catalogMaterials} from '../dist/renderer/acquisition.mjs';
import {chooseRecipe,emptyState,raidTargets,recipeTotals,parseBackup,serialize} from '../dist/renderer/core.mjs';
import {installedImageFiles} from '../dist/renderer/asset-status.mjs';

test('Bank VII matches the screenshot, replaces an earlier bank goal, and excludes cash from loot',()=>{
 const r=recipes.find(r=>r.id==='bank-7');
 assert.equal(r.ownerVerification.cashRequired,500000);
 assert.match(r.effect,/25,000,000/);
 const state=chooseRecipe(chooseRecipe(emptyState(),'bank-6',1),'bank-7',1);
 assert.deepEqual(state.selected,{'bank-7':1});
 assert.deepEqual(recipeTotals(state),{'DMZ Cash':500000,'W.M.D. Manifest':10});
 assert.deepEqual(raidTargets(state),{'W.M.D. Manifest':10});
 assert.deepEqual(parseBackup(serialize(state)),state);
});
test('Bank VIII replaces Bank VII; tracks both exact screenshot counts and no cash',()=>{
 const r=recipes.find(r=>r.id==='bank-8');
 assert.equal(r.ownerVerification.cashRequired,500000);
 assert.equal(r.ownerVerification.date,'2026-12-10');
 assert.match(r.effect,/50,000,000/);
 const state=chooseRecipe(chooseRecipe(emptyState(),'bank-7',1),'bank-8',1);
 assert.deepEqual(state.selected,{'bank-8':1});
 assert.deepEqual(recipeTotals(state),{'DMZ Cash':500000,'Foreign Intelligence Targets':10,'Cipher Code Ledger':10});
 assert.deepEqual(raidTargets(state),{'Foreign Intelligence Targets':10,'Cipher Code Ledger':10});
 assert.deepEqual(parseBackup(serialize(state)),state);
});
test('limited-time recipes stay separate from six standard recipes and aggregate contraband',()=>{
 const names=['self-revive','revive-pistol','large-backpack','armor-vest','advanced-uav','parachute'];
 const expected=[2,3,5,5,5,8];let state=emptyState();
 for(const [i,name] of names.entries()){
  const r=getCatalogEntry('printer:special-'+name);
  assert.deepEqual(r.routes[0].requirements,{'Seasonal Contraband':expected[i]});
  assert.match(r.routes[0].location,/Special/);
  state=chooseRecipe(state,'special-'+name,1);
 }
 assert.equal(raidTargets(state)['Seasonal Contraband'],28);
 const prior=chooseRecipe(emptyState(),'self-revive-kit',1);
 assert.equal(raidTargets(prior)['Seasonal Contraband'],undefined);
 assert(filterCatalog({season:'season-1-reloaded'}).some(e=>e.name==='Seasonal Contraband'));
});
test('FOB and X01 variants keep separate costs',()=>{
 assert.deepEqual(getCatalogEntry('printer:fob-staff-exfil').routes[0].requirements,{Electronics:80,'Printed Circuit Board':6,'Control Units':10});
 assert.deepEqual(getCatalogEntry('printer:x01-staff-exfil').routes[0].requirements,{CPU:2,'Printed Circuit Board':4,'Control Units':8});
 assert.notDeepEqual(getCatalogEntry('printer:survivor-box').routes[0].requirements,getCatalogEntry('printer:fob-survivor-box').routes[0].requirements);
});
test('original icons are packaged and credited without treating them as game assets',async()=>{
 for(const file of new Set(['season-manifest.png',...recipes.filter(r=>r.image?.startsWith('season-')).map(r=>r.image),referenceArt['Seasonal Contraband'].file])){
  assert(installedImageFiles.includes(file),file);
  const bytes=await readFile('dist/renderer/assets/'+file);
  assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
 }
 assert.match(getCatalogEntry('printer:bank-7').imageRights,/Not a game asset/);
});

test('loot renders existing game art first and uses bundled fallbacks without weakening verification',()=>{
 assert.equal(installedLootArt(['season-manifest.png','item-w-m-d-manifest.png'])['W.M.D. Manifest'].file,'item-w-m-d-manifest.png');
 assert.equal(installedLootArt(['season-manifest.png'])['W.M.D. Manifest'].file,'season-manifest.png');
 assert.equal(installedLootArt(['season-gift.png'])['Seasonal Contraband'].file,'season-gift.png');
 assert.equal(installedLootArt([])['W.M.D. Manifest'],undefined);
 assert.equal(installedLootArt(['season-intelligence.png'])['Foreign Intelligence Targets'].file,'season-intelligence.png');
 assert.equal(installedLootArt(['season-intelligence.png','owner-foreign-intelligence-targets.png'])['Foreign Intelligence Targets'].file,'owner-foreign-intelligence-targets.png');
 assert.equal(installedLootArt(['season-cipher-ledger.png'])['Cipher Code Ledger'].file,'season-cipher-ledger.png');
 assert.equal(installedLootArt(['season-field-box.png'])['Medical Box'].file,'season-field-box.png');
 assert.ok(installedLootArt(['season-field-box.png','field-upgrade-boxes-owner-screenshot.png'])['Medical Box'].crop);
});

test('private artwork clears physical and library gaps without changing the no-art fallback',()=>{
 const fallback=installedLootArt(['season-cipher-ledger.png','owner-foreign-intelligence-targets.png']);
 assert.equal(fallback['Cipher Code Ledger'].file,'season-cipher-ledger.png');
 assert.equal(fallback['Foreign Intelligence Targets'].file,'owner-foreign-intelligence-targets.png');
 const art=installedLootArt(installedImageFiles);
 if(!installedImageFiles.includes('local-game-cipher-code-ledger.png'))return;
 assert.equal(art['Cipher Code Ledger'].file,'local-game-cipher-code-ledger.png');
 assert.equal(art['Foreign Intelligence Targets'].file,'local-game-foreign-intelligence-targets.webp');
 assert.equal(art['Military Composites'].file,'local-game-military-composites.webp');
 assert.deepEqual(catalogMaterials.filter(name=>name!=='DMZ Cash'&&!art[name]),[]);
 assert.deepEqual(catalogEntries.filter(e=>!e.image||!installedImageFiles.includes(e.image)),[]);
});
test('Bank VIII and MIA III add 15 intelligence targets, then restore 10 when MIA III is removed',()=>{
 const bank=chooseRecipe(emptyState(),'bank-8',1);
 const both=chooseRecipe(bank,'mia-3',1);
 assert.deepEqual(raidTargets(both),{'Cipher Code Ledger':10,'Foreign Intelligence Targets':15,'W.M.D. Manifest':5,'Power Regulator':10,'Comms Module':10});
 assert.deepEqual(raidTargets(chooseRecipe(both,'mia-3',0)),raidTargets(bank));
});

test('Bank IX through XIII track reported loot, preserve one tier, and label the late cash planning estimate',()=>{
 const tiers=[
  [9,'$100 million',500000,{'Sanctioned Assassination List':10}],
  [10,'$250 million',500000,{'Gold Bar':10}],
  [11,'$500 million',500000,{'Gold Skull':10}],
  [12,'$1 billion',500000,{'Gold Bar':20,'Gold Skull':20,'Irradiated Container':3,'Fulton Drop Marker':3}],
  [13,'$2 billion',500000,{'Reactor DRC Locker Key':1,'Shopping DRC Locker Key':1,'Air Base DRC Weapons Locker Key':1,'Door Breacher Charge':5}]
 ];
 let state=chooseRecipe(emptyState(),'bank-8',1);
 const art=installedLootArt(installedImageFiles);
 for(const [tier,cap,cash,loot] of tiers){
  const id='bank-'+tier,r=recipes.find(r=>r.id===id),entry=getCatalogEntry('printer:'+id);
  assert.ok(r.effect.includes(cap));
  assert.equal(r.costs['DMZ Cash'],cash);
  if(tier>=12)assert.match(r.note,/Planning estimate.*unconfirmed/);
  assert.ok(r.sources.length>=3);
  assert.equal(entry.routes[0].recipeId,id);
  assert.ok(installedImageFiles.includes(r.image));
  state=chooseRecipe(state,id,1);
  assert.deepEqual(state.selected,{[id]:1});
  assert.deepEqual(raidTargets(state),loot);
  assert.deepEqual(parseBackup(serialize(state)),state);
  for(const name of Object.keys(loot))assert.ok(art[name],name);
 }
});
