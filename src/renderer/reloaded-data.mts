import type {Recipe} from './catalog.mjs';
import type {CatalogEntry} from './acquisition.mjs';

const checked='2026-12-05';
const official='https://www.callofduty.com/blog/2026/12/call-of-duty-modern-warfare-4-warzone-season-1-reloaded-announcement';
const index='https://dmzcodex.com/recipes/';
const special='https://codcentral.net/mw4-dmz/items/seasonal-contraband/';
const bankSource='https://therealdmz.com/';
const evidence=(...urls:string[])=>urls.map(url=>({url,checked}));
const contraband='Seasonal Contraband';

const seasonRecipe=(id:string,name:string,category:Recipe['category'],costs:Recipe['costs'],printerLocation:string,icon:string,source=index,requires?:string):Recipe=>({
 id,name,category,costs,printerLocation,source,checked,season:'season-1',image:'season-'+icon+'.png',sources:evidence(source),
 status:'Community-reported printer requirements; verify in game',
 note:printerLocation+'. Quantities are community-reported; compare with the current in-game card.',
 ...(requires?{requires}:{})
});
const x01='X01 3D Printer';
const fob='FOB 3D Printer';
export const revisedBoxRecipes:Partial<Record<string,Recipe>>=Object.fromEntries([
 seasonRecipe('consumable-box','Consumable Box','Field Upgrades',{Synthetics:120,'High-Tenacity Fibers':2,Biomaterials:4},'3D Printer; station not verified','field-box',index,'Complete X01 Orders page 2.'),
 seasonRecipe('medical-box','Medical Box','Field Upgrades',{Metals:100,'Stabilized Reagents':1,'Binding Catalyst':4},'3D Printer; station not verified','field-box',index,'Complete X01 Orders page 2.'),
 seasonRecipe('hazmat-box','Hazmat Box','Field Upgrades',{Synthetics:120,'Alloyed Plating':1,'Nylon Cloth':4},'3D Printer; station not verified','field-box',index,'Complete DMZ Orders; verify your unlock.'),
 seasonRecipe('utility-box','Utility Box','Field Upgrades',{'Nano-Structured Alloy':1,'Comms Module':2,'Printed Circuit Board':6},'3D Printer; station not verified','field-box')
].map(row=>[row.id,row]));
export const reloadedRecipes:Recipe[]=[
 {
  id:'bank-7',name:'Bank Upgrade VII',category:'Upgrades',family:'bank',tier:7,
  costs:{'DMZ Cash':500000,'W.M.D. Manifest':10},source:bankSource,sources:evidence(bankSource),
  checked,status:'Verified from an in-game screenshot',
  note:'In-game card: 10 W.M.D. Manifests and $500,000 at the FOB. Raises the bank capacity to $25 million. Cash does not appear as a loot checklist item.',
  requires:'Bank Upgrade VI already owned.',effect:'Raises bank capacity to $25,000,000.',
  ownerVerification:{date:checked,evidence:'Player-provided in-game Bank Upgrade VII recipe card.',cashRequired:500000,scope:'Required cash, required manifest count and bank capacity shown on the card.'},
  image:'season-bank.png',season:'season-1-reloaded'
 },
 {
  id:'bank-8',name:'Bank Upgrade VIII',category:'Upgrades',family:'bank',tier:8,
  costs:{'DMZ Cash':500000,'Foreign Intelligence Targets':10,'Cipher Code Ledger':10},
  source:bankSource,sources:evidence(bankSource),checked:'2026-12-10',season:'season-1-reloaded',image:'season-bank.png',
  status:'Verified from an in-game screenshot',
  note:'In-game card: $500,000, 10 Foreign Intelligence Targets and 10 Cipher Code Ledgers. Raises the bank capacity to $50 million. Cash does not appear as a loot checklist item.',
  requires:'Bank Upgrade VII already owned (reported).',effect:'Raises bank capacity to $50,000,000.',
  ownerVerification:{date:'2026-12-10',evidence:'Player-provided in-game Bank Upgrade VIII recipe card.',cashRequired:500000,scope:'Required cash, both loot names and quantities, and bank capacity shown on the card.'}
 },
 seasonRecipe('x01-argonaut-armor','Argonaut Armor (X01)','Fire Support',{'Specter Fabric Sample':1,'Alloyed Plating':2,'High-Tenacity Fibers':5},x01,'armor'),
 seasonRecipe('x01-35-plate-vest','3.5-Plate Armor Vest (X01)','Plate Carriers',{'Specter Fabric Sample':1,'Power Regulator':2,'Structural Alloy':5},x01,'armor'),
 seasonRecipe('x01-blank-keycard','Encodable Blank Keycard (X01)','Gear',{'Printed Circuit Board':6,'Control Units':8},x01,'keycard'),
 seasonRecipe('x01-staff-exfil','Staff Emergency Exfil Keycard (X01)','Gear',{CPU:2,'Printed Circuit Board':4,'Control Units':8},x01,'keycard'),
 seasonRecipe('fob-staff-exfil','Staff Emergency Exfil Keycard (FOB)','Gear',{Electronics:80,'Printed Circuit Board':6,'Control Units':10},fob,'keycard','https://dmzcodex.com/recipes/fob-staff-emergency-exfil-keycard/','Complete X01 Orders page 4 (reported).'),
 seasonRecipe('fob-survivor-box','Survivor Box (FOB)','Field Upgrades',{'SR-16 Bio Agent Sample':1,'Stabilized Reagents':3,'Nitro Compounds':6},fob,'field-box'),
 ...([
  ['self-revive','Self-Revive Kit','Consumables',2,'medical'],
  ['revive-pistol','Revive Pistol','Field Upgrades',3,'medical'],
  ['large-backpack','Large Backpack','Backpacks',5,'bag'],
  ['armor-vest','3-Plate Armor Vest','Plate Carriers',5,'armor'],
  ['advanced-uav','Advanced UAV','Fire Support',5,'radar'],
  ['parachute','Parachute','Gear',8,'parachute']
 ] as const).map(([id,name,category,n,icon]):Recipe=>({
  ...seasonRecipe('special-'+id,name+' (Legendary Special)',category,{[contraband]:n},'FOB 3D Printer > Special',icon,special,'Limited-time recipe; Activision lists December 11 for Seasonal Contraband drops. Verify in game.'),
  season:'season-1-reloaded',sources:evidence(special,official),
  note:'Limited-time Special-tab variant, separate from the standard recipe. Activision announced Seasonal Contraband drops starting December 11; exact availability can change.',
  status:id==='self-revive'?'In-game recipe screenshot published by COD Central':'Community-reported Special-tab cost; verify in game'
 }))
];

export const seasonalLoot:CatalogEntry={
 id:'item-seasonal-contraband',name:contraband,category:'Valuables',kind:'item',season:'season-1-reloaded',isLoot:true,
 description:'A limited-time gift package. Exfil and spend it on Special-tab recipes. Activision announced drops starting December 11.',
 checked,status:'Official December 11 start announced; current drops not independently verified.',
 sources:evidence(official,special),image:'season-gift.png',
 routes:[{id:'seasonal-loot',method:'loot',label:'Extract Seasonal Contraband during the event',location:'Hajin (reported); no guaranteed drop',requirements:null}]
};
export const seasonalItemImages:Record<string,string>={
 'item-35-plate-armor-vest':'season-armor.png',
 'item-argonaut-armor':'season-armor.png',
 'item-encodable-blank-keycard':'season-keycard.png',
 'item-staff-emergency-exfil-keycard':'season-keycard.png',
 'item-seasonal-contraband':'season-gift.png'
};
