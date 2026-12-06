(function(){const i=document.createElement("link").relList;if(i&&i.supports&&i.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))n(s);new MutationObserver(s=>{for(const a of s)if(a.type==="childList")for(const r of a.addedNodes)r.tagName==="LINK"&&r.rel==="modulepreload"&&n(r)}).observe(document,{childList:!0,subtree:!0});function t(s){const a={};return s.integrity&&(a.integrity=s.integrity),s.referrerPolicy&&(a.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?a.credentials="include":s.crossOrigin==="anonymous"?a.credentials="omit":a.credentials="same-origin",a}function n(s){if(s.ep)return;s.ep=!0;const a=t(s);fetch(s.href,a)}})();const L={PET:{id:"PET",label:"PET #1 Bottles",category:"recyclable",commodityUsdPerTon:310,co2eFactorPerTon:1.13,contaminationWeight:0,handlingNote:"Clean single-stream baled PET #1."},HDPE:{id:"HDPE",label:"HDPE #2 Jugs",category:"recyclable",commodityUsdPerTon:420,co2eFactorPerTon:.87,contaminationWeight:0,handlingNote:"High-demand rigid HDPE #2."},Aluminum:{id:"Aluminum",label:"Aluminum Cans",category:"recyclable",commodityUsdPerTon:1480,co2eFactorPerTon:9.11,contaminationWeight:0,handlingNote:"Highest commodity & embodied-carbon recovery."},Cardboard:{id:"Cardboard",label:"OCC Cardboard",category:"recyclable",commodityUsdPerTon:115,co2eFactorPerTon:3.12,contaminationWeight:0,handlingNote:"Dry corrugated fiber for mill repulping."},Glass:{id:"Glass",label:"Container Glass",category:"recyclable",commodityUsdPerTon:28,co2eFactorPerTon:.28,contaminationWeight:0,handlingNote:"Cullet recovery; keep separate from paper fines."},Compost:{id:"Compost",label:"Organics & Compost",category:"compostable",commodityUsdPerTon:18,co2eFactorPerTon:.56,contaminationWeight:0,handlingNote:"Diverted from anaerobic landfill methane generation."},"E-Waste":{id:"E-Waste",label:"Small Electronics",category:"hazard",commodityUsdPerTon:0,co2eFactorPerTon:0,contaminationWeight:1.5,handlingNote:"Special e-waste stream; triggers high-severity hazard flag and certified diversion surcharge."},Battery:{id:"Battery",label:"Lithium / Alkaline Batteries",category:"hazard",commodityUsdPerTon:0,co2eFactorPerTon:0,contaminationWeight:2,handlingNote:"Critical thermal/fire hazard in compactor trucks and MRFs."},"Film-Plastic":{id:"Film-Plastic",label:"Plastic Bags & Film",category:"contaminant",commodityUsdPerTon:0,co2eFactorPerTon:0,contaminationWeight:1,handlingNote:"MRF disc-screen tangler causing line shutdowns."},Styrofoam:{id:"Styrofoam",label:"EPS Styrofoam",category:"contaminant",commodityUsdPerTon:0,co2eFactorPerTon:0,contaminationWeight:1,handlingNote:"Low-density foam contaminant; non-MRF recyclable."},"Food-Soiled-Paper":{id:"Food-Soiled-Paper",label:"Food-Soiled Paper",category:"contaminant",commodityUsdPerTon:0,co2eFactorPerTon:0,contaminationWeight:1,handlingNote:"Grease-soaked fiber degrades OCC bales; route to organics."},"Mixed-Trash":{id:"Mixed-Trash",label:"Residual Mixed Trash",category:"landfill",commodityUsdPerTon:0,co2eFactorPerTon:0,contaminationWeight:.85,handlingNote:"Non-recoverable MSW destined for landfill."}},z=Object.keys(L);function w(e){return typeof e!="number"||!Number.isFinite(e)||e<0?0:e}function oe(e){const i={PET:0,HDPE:0,Aluminum:0,Cardboard:0,Glass:0,Compost:0,"E-Waste":0,Battery:0,"Film-Plastic":0,Styrofoam:0,"Food-Soiled-Paper":0,"Mixed-Trash":0};for(const t of e)!t||!(t.material in i)||(i[t.material]+=w(t.weightKg));return i}function se(e,i={}){const t=w(i.landfillTippingFeeUsdPerTon??68),n=w(i.mrfRejectionThresholdPct??12),s=w(i.mrfRejectionBasePenaltyUsd??185),a=oe(e);let r=0,d=0,l=0,g=0,p=0,o=0,c=0,u=0,v=0;for(const C of z){const f=a[C],b=L[C],O=f/1e3;r+=f,c+=f*b.contaminationWeight,b.category==="recyclable"?(d+=f,u+=O*b.commodityUsdPerTon):b.category==="compostable"?(l+=f,v+=O*b.commodityUsdPerTon):b.category==="hazard"?p+=f:b.category==="contaminant"?g+=f:o+=f}const x=r/1e3,y=d+l,S=r>0?y/r*100:0,D=g+p+o,A=r>0?D/r*100:0,U=[];a.Battery>0&&U.push({material:"Battery",weightKg:h(a.Battery,2),severity:"critical",message:`${h(a.Battery,2)} kg of batteries detected — immediate compactor fire risk.`}),a["E-Waste"]>0&&U.push({material:"E-Waste",weightKg:h(a["E-Waste"],2),severity:"high",message:`${h(a["E-Waste"],2)} kg of e-waste detected — requires certified electronics diversion.`});const F=r>0&&A>n;let K=0;r>0&&(A>5&&(K+=c/1e3*95),F&&(K+=s+x*35),a.Battery>0&&(K+=150+a.Battery*18),a["E-Waste"]>0&&(K+=75+a["E-Waste"]*6));const M=F?.35:1,B=u*M+v,I=(d*M+l)/1e3*t,N=B+I-K,_=z.reduce((C,f)=>{const b=L[f];return b.category==="recyclable"?C+a[f]/1e3*b.co2eFactorPerTon:C},0),$=a.Compost/1e3*L.Compost.co2eFactorPerTon,W=_*M+$,ne=z.map(C=>{const f=L[C],b=a[C],O=b/1e3,G=f.category==="recyclable"?M:1;return{material:C,label:f.label,category:f.category,weightKg:h(b,2),sharePct:r>0?h(b/r*100,2):0,commodityValueUsd:h(O*f.commodityUsdPerTon*G,2),co2eAvoidedTons:h(O*f.co2eFactorPerTon*G,4)}});return{totalWeightKg:h(r,2),totalWeightTons:h(x,4),recyclableKg:h(d,2),compostableKg:h(l,2),contaminantKg:h(g,2),hazardKg:h(p,2),landfillKg:h(o,2),diversionRatePct:h(S,2),contaminationRatePct:h(A,2),mrfRejected:F,mrfPenaltyRiskUsd:h(K,2),landfillTippingSavingsUsd:h(I,2),commodityRecoveryUsd:h(B,2),netDiversionValueUsd:h(N,2),co2eAvoidedMetricTons:h(W,4),hazardFlags:U,breakdown:ne}}function h(e,i){const t=Math.pow(10,i);return Math.round(e*t)/t}const re=6371,q=2.68;function k(e,i,t="euclidean"){const n=Number.isFinite(e.x)?e.x:0,s=Number.isFinite(e.y)?e.y:0,a=Number.isFinite(i.x)?i.x:0,r=Number.isFinite(i.y)?i.y:0;if(t==="haversine"){const d=u=>u*Math.PI/180,l=d(r-s),g=d(a-n),p=d(s),o=d(r),c=Math.sin(l/2)*Math.sin(l/2)+Math.cos(p)*Math.cos(o)*Math.sin(g/2)*Math.sin(g/2);return 2*re*Math.asin(Math.min(1,Math.sqrt(c)))}return Math.hypot(a-n,r-s)}function H(e,i,t="euclidean"){if(i.length===0)return 0;let n=k(e,i[0],t);for(let s=0;s<i.length-1;s++)n+=k(i[s],i[s+1],t);return n+=k(i[i.length-1],e,t),n}function ce(e,i,t="euclidean"){const n=[...i],s=[];let a=e;for(;n.length>0;){let r=0,d=k(a,n[0],t);for(let g=1;g<n.length;g++){const p=k(a,n[g],t);p<d&&(d=p,r=g)}const l=n.splice(r,1)[0];s.push(l),a=l}return s}function J(e,i,t="euclidean"){if(i.length<3)return{order:[...i],swaps:0};const n=[...i];let s=0,a=!0,r=0;const d=200;for(;a&&r<d;){a=!1,r++;for(let l=0;l<n.length-1;l++)for(let g=l+1;g<n.length;g++){const p=l===0?e:n[l-1],o=n[l],c=n[g],u=g===n.length-1?e:n[g+1],v=k(p,o,t)+k(c,u,t);if(k(p,c,t)+k(o,u,t)+1e-9<v){let y=l,S=g;for(;y<S;){const D=n[y];n[y]=n[S],n[S]=D,y++,S--}s++,a=!0}}}return{order:n,swaps:s}}function le(e,i,t={}){const n=t.fillThresholdPct??65,s=Math.min(100,Math.max(0,w(n))),a=t.distanceMode??"euclidean",r=w(t.dieselLitersPerKm??.42),d=Math.max(1,w(t.averageSpeedKmh??24)),l=[...i],g=i.filter($=>w($.fillPct)>=s),p=i.filter($=>w($.fillPct)<s),o=H(e,l,a),c=ce(e,g,a),u=H(e,c,a),v=J(e,c,a);let x=v.order,y=H(e,x,a),S=v.swaps;if(g.length===l.length&&o<y){const $=J(e,l,a),W=H(e,$.order,a);W<=y&&(x=$.order,y=W,S=$.swaps)}const D=Math.max(0,o-y),A=o>0?D/o*100:0,U=o*r,F=y*r,K=Math.max(0,U-F),M=U*q,B=F*q,Y=Math.max(0,M-B),I=o/d,N=y/d,_=Math.max(0,I-N);return{fillThresholdPct:P(s,1),distanceMode:a,staticOrder:l,smartOrder:x,skippedBins:p,staticDistanceKm:P(o,2),nearestNeighborDistanceKm:P(u,2),smartDistanceKm:P(y,2),distanceSavedKm:P(D,2),distanceSavedPct:P(A,1),staticFuelLiters:P(U,2),smartFuelLiters:P(F,2),fuelSavedLiters:P(K,2),staticCo2eKg:P(M,2),smartCo2eKg:P(B,2),co2eSavedKg:P(Y,2),staticHours:P(I,2),smartHours:P(N,2),hoursSaved:P(_,2),twoOptSwaps:S}}function P(e,i){const t=Math.pow(10,i);return Math.round(e*t)/t}function de(e,i,t,n,s="2026-11-27T08:00:00.000Z"){const a=(e||"Unnamed Stream").trim(),r=(i||"Central MRF").trim(),d=[a,r,s,t.totalWeightKg,t.diversionRatePct,t.contaminationRatePct,t.mrfRejected,t.netDiversionValueUsd,t.hazardFlags.length,n.fillThresholdPct,n.smartDistanceKm].join("|");return{auditId:`SL-${he(d)}`,timestampIso:s,streamName:a,depotName:r,totalWeightKg:t.totalWeightKg,diversionRatePct:t.diversionRatePct,contaminationRatePct:t.contaminationRatePct,mrfRejected:t.mrfRejected,mrfPenaltyRiskUsd:t.mrfPenaltyRiskUsd,commodityRecoveryUsd:t.commodityRecoveryUsd,landfillTippingSavingsUsd:t.landfillTippingSavingsUsd,netDiversionValueUsd:t.netDiversionValueUsd,co2eAvoidedMetricTons:t.co2eAvoidedMetricTons,hazardCount:t.hazardFlags.length,staticDistanceKm:n.staticDistanceKm,smartDistanceKm:n.smartDistanceKm,routeSavingsPct:n.distanceSavedPct,fuelSavedLiters:n.fuelSavedLiters,routeCo2eSavedKg:n.co2eSavedKg}}function me(e){const i=String(e);return i.includes('"')||i.includes(",")||i.includes(`
`)||i.includes("\r")?`"${i.replace(/"/g,'""')}"`:i}function ge(e){const i=["auditId","timestampIso","streamName","depotName","totalWeightKg","diversionRatePct","contaminationRatePct","mrfRejected","mrfPenaltyRiskUsd","commodityRecoveryUsd","landfillTippingSavingsUsd","netDiversionValueUsd","co2eAvoidedMetricTons","hazardCount","staticDistanceKm","smartDistanceKm","routeSavingsPct","fuelSavedLiters","routeCo2eSavedKg"],t=[i.join(",")];for(const n of e){const s=i.map(a=>me(n[a])).join(",");t.push(s)}return t.join(`
`)}function ue(e){return JSON.stringify({schema:"sortledger-municipal-audit-v1",count:e.length,records:e},null,2)}function pe(e){const i=Math.max(1,Math.round(w(e.fleetSize))),t=Math.max(1,Math.round(w(e.collectionDaysPerYear))),n=w(e.dieselUsdPerLiter),s=w(e.crewHourlyUsd),a=w(e.annualPlatformCostPerTruckUsd),r=i*t,d=(e.audit.commodityRecoveryUsd+e.audit.landfillTippingSavingsUsd)*r,l=e.audit.mrfPenaltyRiskUsd*r,g=e.route.fuelSavedLiters*n*r,p=e.route.hoursSaved*s*r,o=i*a,c=d-l+g+p-o,u=(e.audit.co2eAvoidedMetricTons+e.route.co2eSavedKg/1e3)*r,v=o>0?c/o*100:0;return{annualTippingAndCommodityUsd:R(d,2),annualPenaltyExposureUsd:R(l,2),annualFuelSavingsUsd:R(g,2),annualLaborSavingsUsd:R(p,2),annualPlatformCostUsd:R(o,2),netAnnualBenefitUsd:R(c,2),annualCo2eAvoidedMetricTons:R(u,2),roiPct:R(v,1)}}function he(e){let i=2166136261;for(let t=0;t<e.length;t++)i^=e.charCodeAt(t),i=Math.imul(i,16777619);return(i>>>0).toString(16).toUpperCase().padStart(8,"0")}function R(e,i){const t=Math.pow(10,i);return Math.round(e*t)/t}const E=[{id:"campus-clean",name:"North Campus Single-Stream",description:"Well-sorted academic building load with minor film-plastic contamination.",items:[{material:"Cardboard",weightKg:420},{material:"PET",weightKg:185},{material:"HDPE",weightKg:95},{material:"Aluminum",weightKg:68},{material:"Glass",weightKg:110},{material:"Compost",weightKg:140},{material:"Film-Plastic",weightKg:24},{material:"Food-Soiled-Paper",weightKg:18},{material:"Mixed-Trash",weightKg:30}]},{id:"dorm-moveout",name:"Residence Hall Move-Out Spike",description:"High-contamination residential load with stray lithium batteries and e-waste.",items:[{material:"Cardboard",weightKg:310},{material:"PET",weightKg:120},{material:"Aluminum",weightKg:42},{material:"Compost",weightKg:90},{material:"Film-Plastic",weightKg:85},{material:"Styrofoam",weightKg:65},{material:"Food-Soiled-Paper",weightKg:70},{material:"Mixed-Trash",weightKg:160},{material:"E-Waste",weightKg:18},{material:"Battery",weightKg:4.5}]},{id:"downtown-mrf",name:"Downtown Commercial Corridor",description:"High-volume corrugated & aluminum stream from retail and dining blocks.",items:[{material:"Cardboard",weightKg:680},{material:"Aluminum",weightKg:135},{material:"PET",weightKg:210},{material:"HDPE",weightKg:115},{material:"Glass",weightKg:240},{material:"Compost",weightKg:320},{material:"Film-Plastic",weightKg:45},{material:"Food-Soiled-Paper",weightKg:35},{material:"Mixed-Trash",weightKg:40}]}],T={name:"Central MRF & Transfer Hub",x:1.2,y:1.4},Z=[{id:"B-01",name:"Union Quad North",zone:"Campus Core",x:2.4,y:3.1,fillPct:88,capacityKg:240,contaminationRiskPct:6},{id:"B-02",name:"Engineering Hall",zone:"Campus Core",x:4.8,y:2.2,fillPct:42,capacityKg:240,contaminationRiskPct:4},{id:"B-03",name:"BioSci Commons",zone:"Campus Core",x:6.1,y:4.5,fillPct:79,capacityKg:300,contaminationRiskPct:8},{id:"B-04",name:"Oakridge Dorms East",zone:"Residential",x:8.7,y:6.2,fillPct:94,capacityKg:360,contaminationRiskPct:19},{id:"B-05",name:"Oakridge Dorms West",zone:"Residential",x:7.5,y:7.4,fillPct:31,capacityKg:360,contaminationRiskPct:11},{id:"B-06",name:"Transit Plaza",zone:"Downtown",x:5.3,y:8.1,fillPct:82,capacityKg:280,contaminationRiskPct:9},{id:"B-07",name:"Market Street 4th",zone:"Downtown",x:3.2,y:7.6,fillPct:71,capacityKg:280,contaminationRiskPct:7},{id:"B-08",name:"Civic Library",zone:"Downtown",x:1.8,y:5.9,fillPct:28,capacityKg:220,contaminationRiskPct:3},{id:"B-09",name:"Athletics Complex",zone:"West End",x:.9,y:8.6,fillPct:67,capacityKg:320,contaminationRiskPct:12},{id:"B-10",name:"Riverfront Park",zone:"West End",x:9.2,y:1.8,fillPct:22,capacityKg:240,contaminationRiskPct:5},{id:"B-11",name:"Innovation Annex",zone:"Industrial",x:6.9,y:1.3,fillPct:76,capacityKg:300,contaminationRiskPct:5},{id:"B-12",name:"Dining Commissary",zone:"Campus Core",x:3.9,y:5.2,fillPct:91,capacityKg:400,contaminationRiskPct:14}];function Q(e){const i={PET:0,HDPE:0,Aluminum:0,Cardboard:0,Glass:0,Compost:0,"E-Waste":0,Battery:0,"Film-Plastic":0,Styrofoam:0,"Food-Soiled-Paper":0,"Mixed-Trash":0},t=E.find(n=>n.id===e)??E[0];for(const n of t.items)i[n.material]+=n.weightKg;return i}const m={activePresetId:E[0].id,weights:Q(E[0].id),fillThresholdPct:65,tippingFeeUsdPerTon:68,fleetSize:14,collectionDaysPerYear:260,dieselUsdPerLiter:1.18,crewHourlyUsd:42,annualPlatformCostPerTruckUsd:1800};function ve(){return z.map(e=>({material:e,weightKg:m.weights[e]}))}function X(e,i,t){const n=new Blob([i],{type:t}),s=URL.createObjectURL(n),a=document.createElement("a");a.href=s,a.download=e,document.body.appendChild(a),a.click(),document.body.removeChild(a),URL.revokeObjectURL(s)}function ee(e){const s=c=>32+c/10*496,a=c=>308-c/10*276,r=[`${s(T.x)},${a(T.y)}`,...e.staticOrder.map(c=>`${s(c.x)},${a(c.y)}`),`${s(T.x)},${a(T.y)}`].join(" "),d=e.smartOrder.length>0?[`${s(T.x)},${a(T.y)}`,...e.smartOrder.map(c=>`${s(c.x)},${a(c.y)}`),`${s(T.x)},${a(T.y)}`].join(" "):"",l=new Set(e.smartOrder.map(c=>c.id)),g=Z.map(c=>{const u=s(c.x),v=a(c.y),x=l.has(c.id);return`
      <g>
        <circle cx="${u}" cy="${v}" r="${x?7.5:5.5}" fill="${x?"#10b981":"#334155"}" stroke="${x?"#a7f3d0":"#64748b"}" stroke-width="1.5" />
        <text x="${u+9}" y="${v+3}" fill="#cbd5e1" font-size="10" font-family="monospace">${c.id} (${c.fillPct}%)</text>
      </g>
    `}).join(""),p=s(T.x),o=a(T.y);return`
    <svg id="district-map" viewBox="0 0 560 340" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="2D District Collection Route Map">
      <rect x="0" y="0" width="560" height="340" rx="8" fill="#040d0a" />
      <polyline points="${r}" fill="none" stroke="#475569" stroke-width="1.6" stroke-dasharray="5,5" opacity="0.7" />
      ${d?`<polyline points="${d}" fill="none" stroke="#10b981" stroke-width="2.6" stroke-linejoin="round" />`:""}
      ${g}
      <rect x="${p-8}" y="${o-8}" width="16" height="16" rx="3" fill="#f59e0b" stroke="#fef3c7" stroke-width="1.5" />
      <text x="${p+12}" y="${o+4}" fill="#fbbf24" font-size="11" font-weight="bold">MRF DEPOT</text>
      <g transform="translate(14, 18)">
        <line x1="0" y1="0" x2="22" y2="0" stroke="#475569" stroke-width="2" stroke-dasharray="4,4" />
        <text x="28" y="4" fill="#94a3b8" font-size="10">Static Daily (${e.staticDistanceKm} km)</text>
        <line x1="175" y1="0" x2="197" y2="0" stroke="#10b981" stroke-width="2.6" />
        <text x="203" y="4" fill="#34d399" font-size="10">2-Opt Smart (${e.smartDistanceKm} km)</text>
      </g>
    </svg>
  `}function j(){const e=se(ve(),{landfillTippingFeeUsdPerTon:m.tippingFeeUsdPerTon}),i=le(T,Z,{fillThresholdPct:m.fillThresholdPct,distanceMode:"euclidean"}),t=E.find(r=>r.id===m.activePresetId)??E[0],n=pe({fleetSize:m.fleetSize,collectionDaysPerYear:m.collectionDaysPerYear,dieselUsdPerLiter:m.dieselUsdPerLiter,crewHourlyUsd:m.crewHourlyUsd,annualPlatformCostPerTruckUsd:m.annualPlatformCostPerTruckUsd,audit:e,route:i}),s=de(t.name,T.name,e,i),a=ge([s]);return{audit:e,route:i,activePreset:t,roi:n,ledgerRecord:s,csvPreview:a}}function te(e){const{audit:i,route:t,roi:n}=e;return`
    <div class="kpi-card">
      <div class="kpi-label">Diversion Rate</div>
      <div class="kpi-value text-emerald">${i.diversionRatePct.toFixed(1)}%</div>
      <div class="kpi-sub">${i.totalWeightKg.toFixed(1)} kg total inspected</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Contamination &amp; Risk</div>
      <div class="kpi-value ${i.mrfRejected?"text-rose":"text-amber"}">${i.contaminationRatePct.toFixed(1)}%</div>
      <div class="kpi-sub">${i.mrfRejected?"MRF Rejection Triggered (&gt;12%)":"Within MRF Acceptance (&le;12%)"}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Net Load Value</div>
      <div class="kpi-value ${i.netDiversionValueUsd>=0?"text-emerald":"text-rose"}">$${i.netDiversionValueUsd.toFixed(2)}</div>
      <div class="kpi-sub">Recovery + Tipping - $${i.mrfPenaltyRiskUsd.toFixed(0)} penalty</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">2-Opt Route Savings</div>
      <div class="kpi-value text-sky">${t.distanceSavedPct.toFixed(1)}%</div>
      <div class="kpi-sub">${t.distanceSavedKm.toFixed(2)} km &amp; ${t.co2eSavedKg.toFixed(1)} kg CO2e saved</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">Annualized Municipal ROI</div>
      <div class="kpi-value text-emerald">$${Math.round(n.netAnnualBenefitUsd).toLocaleString()}</div>
      <div class="kpi-sub">${n.roiPct.toFixed(0)}% ROI · ${n.annualCo2eAvoidedMetricTons.toFixed(0)} tCO2e/yr</div>
    </div>
  `}function ie(e){return`
    <div class="mini-stat">
      <span>Bins Collected / Skipped</span>
      <strong>${e.smartOrder.length} / ${e.skippedBins.length}</strong>
    </div>
    <div class="mini-stat">
      <span>Diesel Saved / Run</span>
      <strong>${e.fuelSavedLiters.toFixed(2)} L</strong>
    </div>
    <div class="mini-stat">
      <span>Crew Time Saved</span>
      <strong>${e.hoursSaved.toFixed(2)} hr</strong>
    </div>
  `}function ae(e){return`
    <div class="mini-stat">
      <span>Diversion + Tipping / Yr</span>
      <strong class="text-emerald">$${Math.round(e.annualTippingAndCommodityUsd).toLocaleString()}</strong>
    </div>
    <div class="mini-stat">
      <span>Fuel + Labor Saved / Yr</span>
      <strong class="text-sky">$${Math.round(e.annualFuelSavingsUsd+e.annualLaborSavingsUsd).toLocaleString()}</strong>
    </div>
    <div class="mini-stat">
      <span>MRF Penalty Exposure</span>
      <strong class="text-rose">$${Math.round(e.annualPenaltyExposureUsd).toLocaleString()}</strong>
    </div>
  `}function fe(){const e=j(),i=document.getElementById("kpi-grid");i&&(i.innerHTML=te(e));const t=document.getElementById("route-swaps");t&&(t.textContent=`${e.route.twoOptSwaps} 2-opt swaps`);const n=document.getElementById("threshold-val");n&&(n.textContent=`${m.fillThresholdPct}%`);const s=document.getElementById("map-wrap");s&&(s.innerHTML=ee(e.route));const a=document.getElementById("route-stats");a&&(a.innerHTML=ie(e.route));const r=document.getElementById("roi-audit-id");r&&(r.textContent=`Audit ID: ${e.ledgerRecord.auditId}`);const d=document.getElementById("roi-summary-stats");d&&(d.innerHTML=ae(e.roi));const l=document.getElementById("ledger-preview");l&&(l.textContent=e.csvPreview)}function V(){var g,p;const e=document.getElementById("app");if(!e)return;const i=j(),{audit:t,route:n,roi:s,ledgerRecord:a,csvPreview:r}=i;e.innerHTML=`
    <div class="shell">
      <header class="topbar">
        <div class="brand">
          <div class="brand-badge">SL</div>
          <div>
            <h1>SortLedger AI</h1>
            <p>Municipal &amp; Campus Waste-Contamination Auditor, Diversion-ROI &amp; 2-Opt Route Optimizer</p>
          </div>
        </div>
        <div class="topbar-actions">
          <a class="btn" href="./sortledger-deck.pdf" target="_blank" rel="noopener">8-Slide Deck PDF</a>
          <button class="btn" id="btn-export-json" type="button">Export JSON</button>
          <button class="btn btn-primary" id="btn-export-csv" type="button">Export CSV Ledger</button>
        </div>
      </header>

      <section class="kpi-grid" id="kpi-grid">
        ${te(i)}
      </section>

      <section class="main-grid">
        <div class="panel">
          <div class="panel-header">
            <h2 class="panel-title">1. Interactive 12-Class Bin Stream Inspector</h2>
            <div class="pill-row">
              ${E.map(o=>`<button class="pill ${o.id===m.activePresetId?"active":""}" data-preset="${o.id}" type="button">${o.name}</button>`).join("")}
            </div>
          </div>

          ${t.hazardFlags.length>0||t.mrfRejected?`<div class="alert-banner alert-danger">
                  ${t.mrfRejected?`<strong>MRF Rejection Alert:</strong> Contamination (${t.contaminationRatePct}%) exceeds 12% threshold — $${t.mrfPenaltyRiskUsd.toFixed(2)} penalty risk.`:""}
                  ${t.hazardFlags.map(o=>`<div><strong>${o.severity.toUpperCase()} (${o.material}):</strong> ${o.message}</div>`).join("")}
                </div>`:`<div class="alert-banner alert-ok">
                  <strong>Clean MRF Load:</strong> Zero thermal/e-waste hazards detected. Full commodity recovery ($${t.commodityRecoveryUsd.toFixed(2)}) &amp; ${t.co2eAvoidedMetricTons.toFixed(2)} tCO2e avoided.
                </div>`}

          <div class="material-list">
            ${z.map(o=>{const c=L[o],u=t.breakdown.find(v=>v.material===o);return`
                <div class="mat-card">
                  <div class="mat-head">
                    <span>${c.label}</span>
                    <span class="tag tag-${c.category}">${c.category}</span>
                  </div>
                  <div class="mat-controls">
                    <input type="number" min="0" step="5" value="${m.weights[o]}" data-mat="${o}" aria-label="${c.label} weight in kg" />
                    <span style="font-size:0.78rem;color:var(--text-muted)">kg (${u.sharePct.toFixed(1)}%)</span>
                  </div>
                  <div class="mat-meta">
                    <span>Val: $${u.commodityValueUsd.toFixed(2)}</span>
                    <span>CO2e: ${u.co2eAvoidedTons.toFixed(3)} t</span>
                  </div>
                </div>
              `}).join("")}
          </div>
        </div>

        <div class="panel">
          <div class="panel-header">
            <h2 class="panel-title">2. 2-Opt Smart-Fill Route Optimizer</h2>
            <span class="tag tag-recyclable" id="route-swaps">${n.twoOptSwaps} 2-opt swaps</span>
          </div>

          <div class="slider-row">
            <label for="threshold-slider">Fill Threshold: <strong id="threshold-val">${m.fillThresholdPct}%</strong></label>
            <input id="threshold-slider" type="range" min="0" max="95" step="5" value="${m.fillThresholdPct}" />
          </div>

          <div class="map-wrap" id="map-wrap">
            ${ee(n)}
          </div>

          <div class="route-stats" id="route-stats">
            ${ie(n)}
          </div>
        </div>
      </section>

      <section class="panel">
        <div class="panel-header">
          <h2 class="panel-title">3. Annualized Municipal Budget ROI &amp; Compliance Ledger</h2>
          <span id="roi-audit-id" style="font-size:0.8rem;color:var(--text-muted)">Audit ID: ${a.auditId}</span>
        </div>
        <div class="roi-grid">
          <div class="form-grid">
            <label class="field">
              Fleet Size (Trucks)
              <input id="roi-fleet" type="number" min="1" value="${m.fleetSize}" />
            </label>
            <label class="field">
              Collection Days / Yr
              <input id="roi-days" type="number" min="1" max="365" value="${m.collectionDaysPerYear}" />
            </label>
            <label class="field">
              Landfill Tipping ($/ton)
              <input id="roi-tipping" type="number" min="0" value="${m.tippingFeeUsdPerTon}" />
            </label>
            <label class="field">
              Diesel Price ($/L)
              <input id="roi-diesel" type="number" min="0" step="0.05" value="${m.dieselUsdPerLiter}" />
            </label>
            <label class="field">
              Crew Cost ($/hr)
              <input id="roi-crew" type="number" min="0" value="${m.crewHourlyUsd}" />
            </label>
            <label class="field">
              Platform Cost ($/truck/yr)
              <input id="roi-platform" type="number" min="0" value="${m.annualPlatformCostPerTruckUsd}" />
            </label>
          </div>
          <div>
            <div class="route-stats" id="roi-summary-stats">
              ${ae(s)}
            </div>
            <div class="ledger-preview" id="ledger-preview">${ye(r)}</div>
          </div>
        </div>
      </section>
    </div>
  `,e.querySelectorAll("button[data-preset]").forEach(o=>{o.addEventListener("click",()=>{const c=o.dataset.preset;c&&(m.activePresetId=c,m.weights=Q(c),V())})}),e.querySelectorAll("input[data-mat]").forEach(o=>{o.addEventListener("change",()=>{const c=o.dataset.mat,u=Number(o.value);m.weights[c]=Number.isFinite(u)&&u>=0?u:0,V()})});const d=document.getElementById("threshold-slider");d==null||d.addEventListener("input",()=>{m.fillThresholdPct=Number(d.value),fe()});const l=(o,c)=>{const u=document.getElementById(o);u==null||u.addEventListener("change",()=>{const v=Number(u.value);c(Number.isFinite(v)&&v>=0?v:0),V()})};l("roi-fleet",o=>m.fleetSize=Math.max(1,Math.round(o))),l("roi-days",o=>m.collectionDaysPerYear=Math.min(365,Math.max(1,Math.round(o)))),l("roi-tipping",o=>m.tippingFeeUsdPerTon=o),l("roi-diesel",o=>m.dieselUsdPerLiter=o),l("roi-crew",o=>m.crewHourlyUsd=o),l("roi-platform",o=>m.annualPlatformCostPerTruckUsd=o),(g=document.getElementById("btn-export-csv"))==null||g.addEventListener("click",()=>{const o=j();X(`sortledger-${o.ledgerRecord.auditId}.csv`,o.csvPreview,"text/csv;charset=utf-8")}),(p=document.getElementById("btn-export-json"))==null||p.addEventListener("click",()=>{const o=j(),c=ue([o.ledgerRecord]);X(`sortledger-${o.ledgerRecord.auditId}.json`,c,"application/json;charset=utf-8")})}function ye(e){return e.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}V();
