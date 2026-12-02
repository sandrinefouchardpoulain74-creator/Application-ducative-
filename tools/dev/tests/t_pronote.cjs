const { chromium }=require('playwright');
(async()=>{
  const b=await chromium.launch(); const p=await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(String(e)));
  await p.addInitScript(()=>{ try{
    localStorage.setItem('jeux-profil', JSON.stringify({onboarded:true, prenom:'Léa', depuis:Date.now()}));
    // vraies clés École + fausses données Pronote qu'on NE doit jamais synchroniser
    localStorage.setItem('jeux-ecole-notifs', JSON.stringify({rappels:[{h:'08:00',txt:'Contrôle de maths'}]}));
    localStorage.setItem('jeux-ecole-cache', JSON.stringify({notes:[18,12], devoirs:['Exo p.42'], identifiant:'lea.dupont', token:'SECRET-PRONOTE-123'}));
    // progression normale (doit, elle, être présente)
    localStorage.setItem('jeux-tests-meilleurs-scores', JSON.stringify({'pc|2nde|Corps purs':15}));
  }catch(e){} });
  await p.goto('file:///home/user/Application-ducative-/index.html#test',{waitUntil:'load'});
  await p.waitForFunction(()=>window.__SAUV,{timeout:10000});
  const r = await p.evaluate(()=>{
    const d = window.__SAUV.donnees();
    const s = JSON.stringify(d);
    return {
      pronoteFuite: /pronote|ecole|école|coffre|identifiant|SECRET-PRONOTE|lea\.dupont|Contrôle de maths|Exo p\.42|token/i.test(s),
      progressionPresente: /pc\|2nde\|Corps purs/.test(s),
      cles: Object.keys(d.data||{})
    };
  });
  console.log('Fuite Pronote dans la sauvegarde :', r.pronoteFuite, '(doit être false)');
  console.log('Progression de révision présente :', r.progressionPresente, '(doit être true)');
  console.log('Clés incluses :', r.cles.join(', '));
  console.log('erreursJS :', errs.length);
  await b.close();
  process.exit(r.pronoteFuite || !r.progressionPresente ? 1 : 0);
})();
