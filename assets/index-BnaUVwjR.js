(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const n of document.querySelectorAll('link[rel="modulepreload"]'))s(n);new MutationObserver(n=>{for(const a of n)if(a.type==="childList")for(const c of a.addedNodes)c.tagName==="LINK"&&c.rel==="modulepreload"&&s(c)}).observe(document,{childList:!0,subtree:!0});function i(n){const a={};return n.integrity&&(a.integrity=n.integrity),n.referrerPolicy&&(a.referrerPolicy=n.referrerPolicy),n.crossOrigin==="use-credentials"?a.credentials="include":n.crossOrigin==="anonymous"?a.credentials="omit":a.credentials="same-origin",a}function s(n){if(n.ep)return;n.ep=!0;const a=i(n);fetch(n.href,a)}})();const L={PET:{id:"PET",label:"PET #1 Bottles",category:"recyclable",commodityUsdPerTon:310,co2eFactorPerTon:1.13,contaminationWeight:0,handlingNote:"Clean single-stream baled PET #1."},HDPE:{id:"HDPE",label:"HDPE #2 Jugs",category:"recyclable",commodityUsdPerTon:420,co2eFactorPerTon:.87,contaminationWeight:0,handlingNote:"High-demand rigid HDPE #2."},Aluminum:{id:"Aluminum",label:"Aluminum Cans",category:"recyclable",commodityUsdPerTon:1480,co2eFactorPerTon:9.11,contaminationWeight:0,handlingNote:"Highest commodity & embodied-carbon recovery."},Cardboard:{id:"Cardboard",label:"OCC Cardboard",category:"recyclable",commodityUsdPerTon:115,co2eFactorPerTon:3.12,contaminationWeight:0,handlingNote:"Dry corrugated fiber for mill repulping."},Glass:{id:"Glass",label:"Container Glass",category:"recyclable",commodityUsdPerTon:28,co2eFactorPerTon:.28,contaminationWeight:0,handlingNote:"Cullet recovery; keep separate from paper fines."},Compost:{id:"Compost",label:"Organics & Compost",category:"compostable",commodityUsdPerTon:18,co2eFactorPerTon:.56,contaminationWeight:0,handlingNote:"Diverted from anaerobic landfill methane generation."},"E-Waste":{id:"E-Waste",label:"Small Electronics",category:"hazard",commodityUsdPerTon:0,co2eFactorPerTon:0,contaminationWeight:1.5,handlingNote:"Special e-waste stream; triggers MRF sorting rejection."},Battery:{id:"Battery",label:"Lithium / Alkaline Batteries",category:"hazard",commodityUsdPerTon:0,co2eFactorPerTon:0,contaminationWeight:2,handlingNote:"Critical thermal/fire hazard in compactor trucks and MRFs."},"Film-Plastic":{id:"Film-Plastic",label:"Plastic Bags & Film",category:"contaminant",commodityUsdPerTon:0,co2eFactorPerTon:0,contaminationWeight:1,handlingNote:"MRF disc-screen tangler causing line shutdowns."},Styrofoam:{id:"Styrofoam",label:"EPS Styrofoam",category:"contaminant",commodityUsdPerTon:0,co2eFactorPerTon:0,contaminationWeight:1,handlingNote:"Low-density foam contaminant; non-MRF recyclable."},"Food-Soiled-Paper":{id:"Food-Soiled-Paper",label:"Food-Soiled Paper",category:"contaminant",commodityUsdPerTon:0,co2eFactorPerTon:0,contaminationWeight:1,handlingNote:"Grease-soaked fiber degrades OCC bales; route to organics."},"Mixed-Trash":{id:"Mixed-Trash",label:"Residual Mixed Trash",category:"landfill",commodityUsdPerTon:0,co2eFactorPerTon:0,contaminationWeight:.85,handlingNote:"Non-recoverable MSW destined for landfill."}},B=Object.keys(L);function T(t){return typeof t!="number"||!Number.isFinite(t)||t<0?0:t}function ee(t){const e={PET:0,HDPE:0,Aluminum:0,Cardboard:0,Glass:0,Compost:0,"E-Waste":0,Battery:0,"Film-Plastic":0,Styrofoam:0,"Food-Soiled-Paper":0,"Mixed-Trash":0};for(const i of t)!i||!(i.material in e)||(e[i.material]+=T(i.weightKg));return e}function te(t,e={}){const i=T(e.landfillTippingFeeUsdPerTon??68),s=T(e.mrfRejectionThresholdPct??12),n=T(e.mrfRejectionBasePenaltyUsd??185),a=ee(t);let c=0,d=0,l=0,m=0,p=0,o=0,r=0,u=0,v=0;for(const C of B){const f=a[C],y=L[C],E=f/1e3;c+=f,r+=f*y.contaminationWeight,y.category==="recyclable"?(d+=f,u+=E*y.commodityUsdPerTon,v+=E*y.co2eFactorPerTon):y.category==="compostable"?(l+=f,u+=E*y.commodityUsdPerTon,v+=E*y.co2eFactorPerTon):y.category==="hazard"?p+=f:y.category==="contaminant"?m+=f:o+=f}const x=c/1e3,P=d+l,S=c>0?P/c*100:0,A=m+p+o,F=c>0?A/c*100:0,R=[];a.Battery>0&&R.push({material:"Battery",weightKg:h(a.Battery,2),severity:"critical",message:`${h(a.Battery,2)} kg of batteries detected — immediate compactor fire risk.`}),a["E-Waste"]>0&&R.push({material:"E-Waste",weightKg:h(a["E-Waste"],2),severity:"high",message:`${h(a["E-Waste"],2)} kg of e-waste detected — requires certified electronics diversion.`});const O=c>0&&F>s;let $=0;c>0&&(F>5&&($+=r/1e3*95),O&&($+=n+x*35),a.Battery>0&&($+=150+a.Battery*18),a["E-Waste"]>0&&($+=75+a["E-Waste"]*6));const M=O?.35:1,W=u*M,z=(d*M+l)/1e3*i,_=W+z-$,K=B.reduce((C,f)=>{const y=L[f];return y.category==="recyclable"?C+a[f]/1e3*y.co2eFactorPerTon:C},0),I=a.Compost/1e3*L.Compost.co2eFactorPerTon,Z=K*M+I,Q=B.map(C=>{const f=L[C],y=a[C],E=y/1e3,V=f.category==="recyclable"?M:1;return{material:C,label:f.label,category:f.category,weightKg:h(y,2),sharePct:c>0?h(y/c*100,2):0,commodityValueUsd:h(E*f.commodityUsdPerTon*V,2),co2eAvoidedTons:h(E*f.co2eFactorPerTon*V,4)}});return{totalWeightKg:h(c,2),totalWeightTons:h(x,4),recyclableKg:h(d,2),compostableKg:h(l,2),contaminantKg:h(m,2),hazardKg:h(p,2),landfillKg:h(o,2),diversionRatePct:h(S,2),contaminationRatePct:h(F,2),mrfRejected:O,mrfPenaltyRiskUsd:h($,2),landfillTippingSavingsUsd:h(z,2),commodityRecoveryUsd:h(W,2),netDiversionValueUsd:h(_,2),co2eAvoidedMetricTons:h(Z,4),hazardFlags:R,breakdown:Q}}function h(t,e){const i=Math.pow(10,e);return Math.round(t*i)/i}const ie=6371,Y=2.68;function k(t,e,i="euclidean"){const s=Number.isFinite(t.x)?t.x:0,n=Number.isFinite(t.y)?t.y:0,a=Number.isFinite(e.x)?e.x:0,c=Number.isFinite(e.y)?e.y:0;if(i==="haversine"){const d=u=>u*Math.PI/180,l=d(c-n),m=d(a-s),p=d(n),o=d(c),r=Math.sin(l/2)*Math.sin(l/2)+Math.cos(p)*Math.cos(o)*Math.sin(m/2)*Math.sin(m/2);return 2*ie*Math.asin(Math.min(1,Math.sqrt(r)))}return Math.hypot(a-s,c-n)}function j(t,e,i="euclidean"){if(e.length===0)return 0;let s=k(t,e[0],i);for(let n=0;n<e.length-1;n++)s+=k(e[n],e[n+1],i);return s+=k(e[e.length-1],t,i),s}function ae(t,e,i="euclidean"){const s=[...e],n=[];let a=t;for(;s.length>0;){let c=0,d=k(a,s[0],i);for(let m=1;m<s.length;m++){const p=k(a,s[m],i);p<d&&(d=p,c=m)}const l=s.splice(c,1)[0];n.push(l),a=l}return n}function G(t,e,i="euclidean"){if(e.length<3)return{order:[...e],swaps:0};const s=[...e];let n=0,a=!0,c=0;const d=200;for(;a&&c<d;){a=!1,c++;for(let l=0;l<s.length-1;l++)for(let m=l+1;m<s.length;m++){const p=l===0?t:s[l-1],o=s[l],r=s[m],u=m===s.length-1?t:s[m+1],v=k(p,o,i)+k(r,u,i);if(k(p,r,i)+k(o,u,i)+1e-9<v){let P=l,S=m;for(;P<S;){const A=s[P];s[P]=s[S],s[S]=A,P++,S--}n++,a=!0}}}return{order:s,swaps:n}}function ne(t,e,i={}){const s=i.fillThresholdPct??65,n=Math.min(100,Math.max(0,T(s))),a=i.distanceMode??"euclidean",c=T(i.dieselLitersPerKm??.42),d=Math.max(1,T(i.averageSpeedKmh??24)),l=[...e],m=e.filter(K=>T(K.fillPct)>=n),p=e.filter(K=>T(K.fillPct)<n),o=j(t,l,a),r=ae(t,m,a),u=j(t,r,a),v=G(t,r,a);let x=v.order,P=j(t,x,a);if(m.length===l.length&&o<P){const K=G(t,l,a),I=j(t,K.order,a);I<=P&&(x=K.order,P=I)}const S=Math.max(0,o-P),A=o>0?S/o*100:0,F=o*c,R=P*c,O=Math.max(0,F-R),$=F*Y,M=R*Y,W=Math.max(0,$-M),H=o/d,z=P/d,_=Math.max(0,H-z);return{fillThresholdPct:b(n,1),distanceMode:a,staticOrder:l,smartOrder:x,skippedBins:p,staticDistanceKm:b(o,2),nearestNeighborDistanceKm:b(u,2),smartDistanceKm:b(P,2),distanceSavedKm:b(S,2),distanceSavedPct:b(A,1),staticFuelLiters:b(F,2),smartFuelLiters:b(R,2),fuelSavedLiters:b(O,2),staticCo2eKg:b($,2),smartCo2eKg:b(M,2),co2eSavedKg:b(W,2),staticHours:b(H,2),smartHours:b(z,2),hoursSaved:b(_,2),twoOptSwaps:v.swaps}}function b(t,e){const i=Math.pow(10,e);return Math.round(t*i)/i}function oe(t,e,i,s,n="2026-11-27T08:00:00.000Z"){const a=(t||"Unnamed Stream").trim(),c=(e||"Central MRF").trim(),d=`${a}|${c}|${i.totalWeightKg}|${s.smartDistanceKm}`;return{auditId:`SL-${de(d)}`,timestampIso:n,streamName:a,depotName:c,totalWeightKg:i.totalWeightKg,diversionRatePct:i.diversionRatePct,contaminationRatePct:i.contaminationRatePct,mrfRejected:i.mrfRejected,mrfPenaltyRiskUsd:i.mrfPenaltyRiskUsd,commodityRecoveryUsd:i.commodityRecoveryUsd,landfillTippingSavingsUsd:i.landfillTippingSavingsUsd,netDiversionValueUsd:i.netDiversionValueUsd,co2eAvoidedMetricTons:i.co2eAvoidedMetricTons,hazardCount:i.hazardFlags.length,staticDistanceKm:s.staticDistanceKm,smartDistanceKm:s.smartDistanceKm,routeSavingsPct:s.distanceSavedPct,fuelSavedLiters:s.fuelSavedLiters,routeCo2eSavedKg:s.co2eSavedKg}}function se(t){const e=String(t);return e.includes('"')||e.includes(",")||e.includes(`
`)||e.includes("\r")?`"${e.replace(/"/g,'""')}"`:e}function re(t){const e=["auditId","timestampIso","streamName","depotName","totalWeightKg","diversionRatePct","contaminationRatePct","mrfRejected","mrfPenaltyRiskUsd","commodityRecoveryUsd","landfillTippingSavingsUsd","netDiversionValueUsd","co2eAvoidedMetricTons","hazardCount","staticDistanceKm","smartDistanceKm","routeSavingsPct","fuelSavedLiters","routeCo2eSavedKg"],i=[e.join(",")];for(const s of t){const n=e.map(a=>se(s[a])).join(",");i.push(n)}return i.join(`
`)}function ce(t){return JSON.stringify({schema:"sortledger-municipal-audit-v1",count:t.length,records:t},null,2)}function le(t){const e=Math.max(1,Math.round(T(t.fleetSize))),i=Math.max(1,Math.round(T(t.collectionDaysPerYear))),s=T(t.dieselUsdPerLiter),n=T(t.crewHourlyUsd),a=T(t.annualPlatformCostPerTruckUsd),c=e*i,d=(t.audit.commodityRecoveryUsd+t.audit.landfillTippingSavingsUsd)*c,l=t.audit.mrfPenaltyRiskUsd*c,m=t.route.fuelSavedLiters*s*c,p=t.route.hoursSaved*n*c,o=e*a,r=d-l+m+p-o,u=(t.audit.co2eAvoidedMetricTons+t.route.co2eSavedKg/1e3)*c,v=o>0?r/o*100:0;return{annualTippingAndCommodityUsd:U(d,2),annualPenaltyExposureUsd:U(l,2),annualFuelSavingsUsd:U(m,2),annualLaborSavingsUsd:U(p,2),annualPlatformCostUsd:U(o,2),netAnnualBenefitUsd:U(r,2),annualCo2eAvoidedMetricTons:U(u,2),roiPct:U(v,1)}}function de(t){let e=2166136261;for(let i=0;i<t.length;i++)e^=t.charCodeAt(i),e=Math.imul(e,16777619);return(e>>>0).toString(16).toUpperCase().padStart(8,"0")}function U(t,e){const i=Math.pow(10,e);return Math.round(t*i)/i}const D=[{id:"campus-clean",name:"North Campus Single-Stream",description:"Well-sorted academic building load with minor film-plastic contamination.",items:[{material:"Cardboard",weightKg:420},{material:"PET",weightKg:185},{material:"HDPE",weightKg:95},{material:"Aluminum",weightKg:68},{material:"Glass",weightKg:110},{material:"Compost",weightKg:140},{material:"Film-Plastic",weightKg:24},{material:"Food-Soiled-Paper",weightKg:18},{material:"Mixed-Trash",weightKg:30}]},{id:"dorm-moveout",name:"Residence Hall Move-Out Spike",description:"High-contamination residential load with stray lithium batteries and e-waste.",items:[{material:"Cardboard",weightKg:310},{material:"PET",weightKg:120},{material:"Aluminum",weightKg:42},{material:"Compost",weightKg:90},{material:"Film-Plastic",weightKg:85},{material:"Styrofoam",weightKg:65},{material:"Food-Soiled-Paper",weightKg:70},{material:"Mixed-Trash",weightKg:160},{material:"E-Waste",weightKg:18},{material:"Battery",weightKg:4.5}]},{id:"downtown-mrf",name:"Downtown Commercial Corridor",description:"High-volume corrugated & aluminum stream from retail and dining blocks.",items:[{material:"Cardboard",weightKg:680},{material:"Aluminum",weightKg:135},{material:"PET",weightKg:210},{material:"HDPE",weightKg:115},{material:"Glass",weightKg:240},{material:"Compost",weightKg:320},{material:"Film-Plastic",weightKg:45},{material:"Food-Soiled-Paper",weightKg:35},{material:"Mixed-Trash",weightKg:40}]}],w={name:"Central MRF & Transfer Hub",x:1.2,y:1.4},J=[{id:"B-01",name:"Union Quad North",zone:"Campus Core",x:2.4,y:3.1,fillPct:88,capacityKg:240,contaminationRiskPct:6},{id:"B-02",name:"Engineering Hall",zone:"Campus Core",x:4.8,y:2.2,fillPct:42,capacityKg:240,contaminationRiskPct:4},{id:"B-03",name:"BioSci Commons",zone:"Campus Core",x:6.1,y:4.5,fillPct:79,capacityKg:300,contaminationRiskPct:8},{id:"B-04",name:"Oakridge Dorms East",zone:"Residential",x:8.7,y:6.2,fillPct:94,capacityKg:360,contaminationRiskPct:19},{id:"B-05",name:"Oakridge Dorms West",zone:"Residential",x:7.5,y:7.4,fillPct:31,capacityKg:360,contaminationRiskPct:11},{id:"B-06",name:"Transit Plaza",zone:"Downtown",x:5.3,y:8.1,fillPct:82,capacityKg:280,contaminationRiskPct:9},{id:"B-07",name:"Market Street 4th",zone:"Downtown",x:3.2,y:7.6,fillPct:71,capacityKg:280,contaminationRiskPct:7},{id:"B-08",name:"Civic Library",zone:"Downtown",x:1.8,y:5.9,fillPct:28,capacityKg:220,contaminationRiskPct:3},{id:"B-09",name:"Athletics Complex",zone:"West End",x:.9,y:8.6,fillPct:67,capacityKg:320,contaminationRiskPct:12},{id:"B-10",name:"Riverfront Park",zone:"West End",x:9.2,y:1.8,fillPct:22,capacityKg:240,contaminationRiskPct:5},{id:"B-11",name:"Innovation Annex",zone:"Industrial",x:6.9,y:1.3,fillPct:76,capacityKg:300,contaminationRiskPct:5},{id:"B-12",name:"Dining Commissary",zone:"Campus Core",x:3.9,y:5.2,fillPct:91,capacityKg:400,contaminationRiskPct:14}];function X(t){const e={PET:0,HDPE:0,Aluminum:0,Cardboard:0,Glass:0,Compost:0,"E-Waste":0,Battery:0,"Film-Plastic":0,Styrofoam:0,"Food-Soiled-Paper":0,"Mixed-Trash":0},i=D.find(s=>s.id===t)??D[0];for(const s of i.items)e[s.material]+=s.weightKg;return e}const g={activePresetId:D[0].id,weights:X(D[0].id),fillThresholdPct:65,tippingFeeUsdPerTon:68,fleetSize:14,collectionDaysPerYear:260,dieselUsdPerLiter:1.18,crewHourlyUsd:42,annualPlatformCostPerTruckUsd:1800};function me(){return B.map(t=>({material:t,weightKg:g.weights[t]}))}function q(t,e,i){const s=new Blob([e],{type:i}),n=URL.createObjectURL(s),a=document.createElement("a");a.href=n,a.download=t,document.body.appendChild(a),a.click(),document.body.removeChild(a),URL.revokeObjectURL(n)}function ge(t){const n=r=>32+r/10*496,a=r=>308-r/10*276,c=[`${n(w.x)},${a(w.y)}`,...t.staticOrder.map(r=>`${n(r.x)},${a(r.y)}`),`${n(w.x)},${a(w.y)}`].join(" "),d=t.smartOrder.length>0?[`${n(w.x)},${a(w.y)}`,...t.smartOrder.map(r=>`${n(r.x)},${a(r.y)}`),`${n(w.x)},${a(w.y)}`].join(" "):"",l=new Set(t.smartOrder.map(r=>r.id)),m=J.map(r=>{const u=n(r.x),v=a(r.y),x=l.has(r.id);return`
      <g>
        <circle cx="${u}" cy="${v}" r="${x?7.5:5.5}" fill="${x?"#10b981":"#334155"}" stroke="${x?"#a7f3d0":"#64748b"}" stroke-width="1.5" />
        <text x="${u+9}" y="${v+3}" fill="#cbd5e1" font-size="10" font-family="monospace">${r.id} (${r.fillPct}%)</text>
      </g>
    `}).join(""),p=n(w.x),o=a(w.y);return`
    <svg id="district-map" viewBox="0 0 560 340" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="2D District Collection Route Map">
      <rect x="0" y="0" width="560" height="340" rx="8" fill="#040d0a" />
      <polyline points="${c}" fill="none" stroke="#475569" stroke-width="1.6" stroke-dasharray="5,5" opacity="0.7" />
      ${d?`<polyline points="${d}" fill="none" stroke="#10b981" stroke-width="2.6" stroke-linejoin="round" />`:""}
      ${m}
      <rect x="${p-8}" y="${o-8}" width="16" height="16" rx="3" fill="#f59e0b" stroke="#fef3c7" stroke-width="1.5" />
      <text x="${p+12}" y="${o+4}" fill="#fbbf24" font-size="11" font-weight="bold">MRF DEPOT</text>
      <g transform="translate(14, 18)">
        <line x1="0" y1="0" x2="22" y2="0" stroke="#475569" stroke-width="2" stroke-dasharray="4,4" />
        <text x="28" y="4" fill="#94a3b8" font-size="10">Static Daily (${t.staticDistanceKm} km)</text>
        <line x1="175" y1="0" x2="197" y2="0" stroke="#10b981" stroke-width="2.6" />
        <text x="203" y="4" fill="#34d399" font-size="10">2-Opt Smart (${t.smartDistanceKm} km)</text>
      </g>
    </svg>
  `}function N(){var m,p;const t=document.getElementById("app");if(!t)return;const e=te(me(),{landfillTippingFeeUsdPerTon:g.tippingFeeUsdPerTon}),i=ne(w,J,{fillThresholdPct:g.fillThresholdPct,distanceMode:"euclidean"}),s=D.find(o=>o.id===g.activePresetId)??D[0],n=le({fleetSize:g.fleetSize,collectionDaysPerYear:g.collectionDaysPerYear,dieselUsdPerLiter:g.dieselUsdPerLiter,crewHourlyUsd:g.crewHourlyUsd,annualPlatformCostPerTruckUsd:g.annualPlatformCostPerTruckUsd,audit:e,route:i}),a=oe(s.name,w.name,e,i),c=re([a]);t.innerHTML=`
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

      <section class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">Diversion Rate</div>
          <div class="kpi-value text-emerald">${e.diversionRatePct.toFixed(1)}%</div>
          <div class="kpi-sub">${e.totalWeightKg.toFixed(1)} kg total inspected</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Contamination &amp; Risk</div>
          <div class="kpi-value ${e.mrfRejected?"text-rose":"text-amber"}">${e.contaminationRatePct.toFixed(1)}%</div>
          <div class="kpi-sub">${e.mrfRejected?"MRF Rejection Triggered (>12%)":"Within MRF Acceptance (<12%)"}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Net Load Value</div>
          <div class="kpi-value ${e.netDiversionValueUsd>=0?"text-emerald":"text-rose"}">$${e.netDiversionValueUsd.toFixed(2)}</div>
          <div class="kpi-sub">Recovery + Tipping - $${e.mrfPenaltyRiskUsd.toFixed(0)} penalty</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">2-Opt Route Savings</div>
          <div class="kpi-value text-sky">${i.distanceSavedPct.toFixed(1)}%</div>
          <div class="kpi-sub">${i.distanceSavedKm.toFixed(2)} km &amp; ${i.co2eSavedKg.toFixed(1)} kg CO2e saved</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Annualized Municipal ROI</div>
          <div class="kpi-value text-emerald">$${Math.round(n.netAnnualBenefitUsd).toLocaleString()}</div>
          <div class="kpi-sub">${n.roiPct.toFixed(0)}% ROI · ${n.annualCo2eAvoidedMetricTons.toFixed(0)} tCO2e/yr</div>
        </div>
      </section>

      <section class="main-grid">
        <div class="panel">
          <div class="panel-header">
            <h2 class="panel-title">1. Interactive 12-Class Bin Stream Inspector</h2>
            <div class="pill-row">
              ${D.map(o=>`<button class="pill ${o.id===g.activePresetId?"active":""}" data-preset="${o.id}" type="button">${o.name}</button>`).join("")}
            </div>
          </div>

          ${e.hazardFlags.length>0||e.mrfRejected?`<div class="alert-banner alert-danger">
                  ${e.mrfRejected?`<strong>MRF Rejection Alert:</strong> Contamination (${e.contaminationRatePct}%) exceeds 12% threshold — $${e.mrfPenaltyRiskUsd.toFixed(2)} penalty risk.`:""}
                  ${e.hazardFlags.map(o=>`<div><strong>${o.severity.toUpperCase()} (${o.material}):</strong> ${o.message}</div>`).join("")}
                </div>`:`<div class="alert-banner alert-ok">
                  <strong>Clean MRF Load:</strong> Zero thermal/e-waste hazards detected. Full commodity recovery ($${e.commodityRecoveryUsd.toFixed(2)}) &amp; ${e.co2eAvoidedMetricTons.toFixed(2)} tCO2e avoided.
                </div>`}

          <div class="material-list">
            ${B.map(o=>{const r=L[o],u=e.breakdown.find(v=>v.material===o);return`
                <div class="mat-card">
                  <div class="mat-head">
                    <span>${r.label}</span>
                    <span class="tag tag-${r.category}">${r.category}</span>
                  </div>
                  <div class="mat-controls">
                    <input type="number" min="0" step="5" value="${g.weights[o]}" data-mat="${o}" aria-label="${r.label} weight in kg" />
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
            <span class="tag tag-recyclable">${i.twoOptSwaps} 2-opt swaps</span>
          </div>

          <div class="slider-row">
            <label for="threshold-slider">Fill Threshold: <strong>${g.fillThresholdPct}%</strong></label>
            <input id="threshold-slider" type="range" min="0" max="95" step="5" value="${g.fillThresholdPct}" />
          </div>

          <div class="map-wrap">
            ${ge(i)}
          </div>

          <div class="route-stats">
            <div class="mini-stat">
              <span>Bins Collected / Skipped</span>
              <strong>${i.smartOrder.length} / ${i.skippedBins.length}</strong>
            </div>
            <div class="mini-stat">
              <span>Diesel Saved / Run</span>
              <strong>${i.fuelSavedLiters.toFixed(2)} L</strong>
            </div>
            <div class="mini-stat">
              <span>Crew Time Saved</span>
              <strong>${i.hoursSaved.toFixed(2)} hr</strong>
            </div>
          </div>
        </div>
      </section>

      <section class="panel">
        <div class="panel-header">
          <h2 class="panel-title">3. Annualized Municipal Budget ROI &amp; Compliance Ledger</h2>
          <span style="font-size:0.8rem;color:var(--text-muted)">Audit ID: ${a.auditId}</span>
        </div>
        <div class="roi-grid">
          <div class="form-grid">
            <label class="field">
              Fleet Size (Trucks)
              <input id="roi-fleet" type="number" min="1" value="${g.fleetSize}" />
            </label>
            <label class="field">
              Collection Days / Yr
              <input id="roi-days" type="number" min="1" max="365" value="${g.collectionDaysPerYear}" />
            </label>
            <label class="field">
              Landfill Tipping ($/ton)
              <input id="roi-tipping" type="number" min="0" value="${g.tippingFeeUsdPerTon}" />
            </label>
            <label class="field">
              Diesel Price ($/L)
              <input id="roi-diesel" type="number" min="0" step="0.05" value="${g.dieselUsdPerLiter}" />
            </label>
            <label class="field">
              Crew Cost ($/hr)
              <input id="roi-crew" type="number" min="0" value="${g.crewHourlyUsd}" />
            </label>
            <label class="field">
              Platform Cost ($/truck/yr)
              <input id="roi-platform" type="number" min="0" value="${g.annualPlatformCostPerTruckUsd}" />
            </label>
          </div>
          <div>
            <div class="route-stats">
              <div class="mini-stat">
                <span>Diversion + Tipping / Yr</span>
                <strong class="text-emerald">$${Math.round(n.annualTippingAndCommodityUsd).toLocaleString()}</strong>
              </div>
              <div class="mini-stat">
                <span>Fuel + Labor Saved / Yr</span>
                <strong class="text-sky">$${Math.round(n.annualFuelSavingsUsd+n.annualLaborSavingsUsd).toLocaleString()}</strong>
              </div>
              <div class="mini-stat">
                <span>MRF Penalty Exposure</span>
                <strong class="text-rose">$${Math.round(n.annualPenaltyExposureUsd).toLocaleString()}</strong>
              </div>
            </div>
            <div class="ledger-preview">${ue(c)}</div>
          </div>
        </div>
      </section>
    </div>
  `,t.querySelectorAll("button[data-preset]").forEach(o=>{o.addEventListener("click",()=>{const r=o.dataset.preset;r&&(g.activePresetId=r,g.weights=X(r),N())})}),t.querySelectorAll("input[data-mat]").forEach(o=>{o.addEventListener("change",()=>{const r=o.dataset.mat,u=Number(o.value);g.weights[r]=Number.isFinite(u)&&u>=0?u:0,N()})});const d=document.getElementById("threshold-slider");d==null||d.addEventListener("input",()=>{g.fillThresholdPct=Number(d.value),N()});const l=(o,r)=>{const u=document.getElementById(o);u==null||u.addEventListener("change",()=>{const v=Number(u.value);r(Number.isFinite(v)&&v>=0?v:0),N()})};l("roi-fleet",o=>g.fleetSize=Math.max(1,o)),l("roi-days",o=>g.collectionDaysPerYear=Math.max(1,o)),l("roi-tipping",o=>g.tippingFeeUsdPerTon=o),l("roi-diesel",o=>g.dieselUsdPerLiter=o),l("roi-crew",o=>g.crewHourlyUsd=o),l("roi-platform",o=>g.annualPlatformCostPerTruckUsd=o),(m=document.getElementById("btn-export-csv"))==null||m.addEventListener("click",()=>{q(`sortledger-${a.auditId}.csv`,c,"text/csv;charset=utf-8")}),(p=document.getElementById("btn-export-json"))==null||p.addEventListener("click",()=>{const o=ce([a]);q(`sortledger-${a.auditId}.json`,o,"application/json;charset=utf-8")})}function ue(t){return t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}N();
