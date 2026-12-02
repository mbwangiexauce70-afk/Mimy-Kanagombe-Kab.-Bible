// ===== SON TEC TEC =====
function playTec(){
  try{
    const c = new (window.AudioContext||window.webkitAudioContext)();
    let o1=c.createOscillator(), g1=c.createGain();
    o1.connect(g1); g1.connect(c.destination);
    o1.type='square'; o1.frequency.value=1500;
    g1.gain.setValueAtTime(0.15,c.currentTime);
    g1.gain.exponentialRampToValueAtTime(0.01,c.currentTime+0.08);
    o1.start(c.currentTime); o1.stop(c.currentTime+0.09);
    let o2=c.createOscillator(), g2=c.createGain();
    o2.connect(g2); g2.connect(c.destination);
    o2.type='square'; o2.frequency.value=1100;
    g2.gain.setValueAtTime(0.15,c.currentTime+0.12);
    g2.gain.exponentialRampToValueAtTime(0.01,c.currentTime+0.12+0.08);
    o2.start(c.currentTime+0.12); o2.stop(c.currentTime+0.12+0.09);
  }catch(e){}
}
document.addEventListener('click', playTec);
function toggleMode(){document.body.classList.toggle('nuit');playTec();}

// ===== MARQUER PAR COULEUR =====
let marquages = JSON.parse(localStorage.getItem('marquagesCouleur') || '{}');
const COULEURS = [
  {id:'jaune', nom:'Jaune', code:'#f5b301'},
  {id:'rose', nom:'Rose', code:'#ff0080'},
  {id:'vert', nom:'Vert', code:'#00c853'},
  {id:'bleu', nom:'Bleu', code:'#0091ff'},
  {id:'orange', nom:'Orange', code:'#ff8c00'},
  {id:'violet', nom:'Violet', code:'#6a00ff'}
];
function couleurDe(ref){ return marquages[ref] || ''; }
function classeCouleur(ref){ let c=couleurDe(ref); return c ? 'c-'+c : ''; }
function selectionnerVerset(ref, el){
  playTec();
  document.querySelectorAll('.verset.selectionne').forEach(v=>v.classList.remove('selectionne'));
  document.querySelectorAll('.palette.ouverte').forEach(p=>p.classList.remove('ouverte'));
  el.classList.add('selectionne');
  let palette = el.querySelector('.palette');
  if(palette) palette.classList.add('ouverte');
  let elAudio=document.getElementById('audioTexte');
  if(elAudio) elAudio.innerText = "🎨 Verset sélectionné : " + ref + " → Choisis ta couleur.";
}
function marquerCouleur(ref, couleur, btn){
  playTec();
  let bloc = btn.closest('.verset');
  COULEURS.forEach(c=>bloc.classList.remove('c-'+c.id));
  bloc.classList.add('c-'+couleur);
  marquages[ref]=couleur;
  localStorage.setItem('marquagesCouleur', JSON.stringify(marquages));
  bloc.querySelectorAll('.couleur-btn').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
}
function enleverMarquage(ref, btn){
  playTec();
  let bloc = btn.closest('.verset');
  COULEURS.forEach(c=>bloc.classList.remove('c-'+c.id));
  delete marquages[ref];
  localStorage.setItem('marquagesCouleur', JSON.stringify(marquages));
  bloc.querySelector('.palette').classList.remove('ouverte');
  bloc.classList.remove('selectionne');
}
function effacerMarquages(){
  playTec();
  if(confirm("Effacer tous les marquages couleur ?")){
    marquages={}; localStorage.removeItem('marquagesCouleur');
    document.querySelectorAll('.verset').forEach(v=>{COULEURS.forEach(c=>v.classList.remove('c-'+c.id));});
    alert("Tous les marquages effacés ✅");
  }
}

// ===== AUDIO =====
function lireAudio(texte, ref){
  playTec();
  try{
    speechSynthesis.cancel();
    let u = new SpeechSynthesisUtterance(texte);
    u.lang='fr-FR'; u.rate=0.9; u.pitch=1;
    let el=document.getElementById('audioTexte');
    if(el) el.innerText = "🎧 En train de lire : " + (ref || "");
    speechSynthesis.speak(u);
  }catch(e){ alert("Audio non supporté. Essaie sur Chrome."); }
}
function arreterAudio(){ playTec(); speechSynthesis.cancel(); let el=document.getElementById('audioTexte'); if(el) el.innerText="Audio arrêté ⏹️"; }
function copierVerset(ref, texte){ playTec(); navigator.clipboard.writeText(ref + " : " + texte).then(()=>alert("Verset copié ✅ : " + ref)); }

function creerBlocVerset(v){
  let cls = 'verset ' + classeCouleur(v.ref);
  let texteSafe = v.texte.replace(/'/g, "\\'").replace(/"/g, '&quot;');
  let paletteBtns = COULEURS.map(c=>{
    let act = couleurDe(v.ref)===c.id ? 'active' : '';
    return `<button class="couleur-btn ${act}" style="background:${c.code}" title="${c.nom}" onclick="event.stopPropagation(); marquerCouleur('${v.ref}','${c.id}',this)"></button>`;
  }).join('');
  return `<div class="${cls}" onclick="selectionnerVerset('${v.ref}', this)">
    <small>${v.ref} - Version MIMY KANGOMBE KAB • 👆 Clique pour marquer par couleur</small><br>
    <span class="texte-verset">${v.texte}</span><br>
    <button class="btn-verset btn-couleur" onclick="event.stopPropagation(); selectionnerVerset('${v.ref}', this.parentElement)">🎨 Marquer par Couleur</button>
    <button class="btn-verset btn-audio" onclick="event.stopPropagation(); lireAudio('${texteSafe}', '${v.ref}')">🎧 🔊 Écouter</button>
    <button class="btn-verset btn-copier" onclick="event.stopPropagation(); copierVerset('${v.ref}', '${texteSafe}')">📋 Copier</button>
    <div class="palette" onclick="event.stopPropagation()">
      <p>🎨 CHOISIS TA COULEUR POUR : ${v.ref}</p>${paletteBtns}<br>
      <button class="btn-verset btn-enlever" onclick="enleverMarquage('${v.ref}', this)">❌ Enlever le marquage</button>
    </div>
  </div>`;
}

// ===== LISTE DES LIVRES + NOMBRE DE CHAPITRES =====
const LIVRES_ORDRE = [
{num:1, nom:"Genèse", test:"Ancien Testament", chap:50},
{num:2, nom:"Exode", test:"Ancien Testament", chap:40},
{num:3, nom:"Lévitique", test:"Ancien Testament", chap:27},
{num:4, nom:"Nombres", test:"Ancien Testament", chap:36},
{num:5, nom:"Deutéronome", test:"Ancien Testament", chap:34},
{num:6, nom:"Josué", test:"Ancien Testament", chap:24},
{num:7, nom:"Juges", test:"Ancien Testament", chap:21},
{num:8, nom:"Ruth", test:"Ancien Testament", chap:4},
{num:9, nom:"1 Samuel", test:"Ancien Testament", chap:31},
{num:10, nom:"2 Samuel", test:"Ancien Testament", chap:24},
{num:11, nom:"1 Rois", test:"Ancien Testament", chap:22},
{num:12, nom:"2 Rois", test:"Ancien Testament", chap:25},
{num:13, nom:"1 Chroniques", test:"Ancien Testament", chap:29},
{num:14, nom:"2 Chroniques", test:"Ancien Testament", chap:36},
{num:15, nom:"Esdras", test:"Ancien Testament", chap:10},
{num:16, nom:"Néhémie", test:"Ancien Testament", chap:13},
{num:17, nom:"Esther", test:"Ancien Testament", chap:10},
{num:18, nom:"Job", test:"Ancien Testament", chap:42},
{num:19, nom:"Psaumes", test:"Ancien Testament", chap:150},
{num:20, nom:"Proverbes", test:"Ancien Testament", chap:31},
{num:21, nom:"Ecclésiaste", test:"Ancien Testament", chap:12},
{num:22, nom:"Cantique", test:"Ancien Testament", chap:8},
{num:23, nom:"Ésaïe", test:"Ancien Testament", chap:66},
{num:24, nom:"Jérémie", test:"Ancien Testament", chap:52},
{num:25, nom:"Lamentations", test:"Ancien Testament", chap:5},
{num:26, nom:"Ézéchiel", test:"Ancien Testament", chap:48},
{num:27, nom:"Daniel", test:"Ancien Testament", chap:12},
{num:28, nom:"Osée", test:"Ancien Testament", chap:14},
{num:29, nom:"Joël", test:"Ancien Testament", chap:3},
{num:30, nom:"Amos", test:"Ancien Testament", chap:9},
{num:31, nom:"Abdias", test:"Ancien Testament", chap:1},
{num:32, nom:"Jonas", test:"Ancien Testament", chap:4},
{num:33, nom:"Michée", test:"Ancien Testament", chap:7},
{num:34, nom:"Nahum", test:"Ancien Testament", chap:3},
{num:35, nom:"Habacuc", test:"Ancien Testament", chap:3},
{num:36, nom:"Sophonie", test:"Ancien Testament", chap:3},
{num:37, nom:"Aggée", test:"Ancien Testament", chap:2},
{num:38, nom:"Zacharie", test:"Ancien Testament", chap:14},
{num:39, nom:"Malachie", test:"Ancien Testament", chap:4},
{num:40, nom:"Matthieu", test:"Nouveau Testament", chap:28},
{num:41, nom:"Marc", test:"Nouveau Testament", chap:16},
{num:42, nom:"Luc", test:"Nouveau Testament", chap:24},
{num:43, nom:"Jean", test:"Nouveau Testament", chap:21},
{num:44, nom:"Actes", test:"Nouveau Testament", chap:28},
{num:45, nom:"Romains", test:"Nouveau Testament", chap:16},
{num:46, nom:"1 Corinthiens", test:"Nouveau Testament", chap:16},
{num:47, nom:"2 Corinthiens", test:"Nouveau Testament", chap:13},
{num:48, nom:"Galates", test:"Nouveau Testament", chap:6},
{num:49, nom:"Éphésiens", test:"Nouveau Testament", chap:6},
{num:50, nom:"Philippiens", test:"Nouveau Testament", chap:4},
{num:51, nom:"Colossiens", test:"Nouveau Testament", chap:4},
{num:52, nom:"1 Thessaloniciens", test:"Nouveau Testament", chap:5},
{num:53, nom:"2 Thessaloniciens", test:"Nouveau Testament", chap:3},
{num:54, nom:"1 Timothée", test:"Nouveau Testament", chap:6},
{num:55, nom:"2 Timothée", test:"Nouveau Testament", chap:4},
{num:56, nom:"Tite", test:"Nouveau Testament", chap:3},
{num:57, nom:"Philémon", test:"Nouveau Testament", chap:1},
{num:58, nom:"Hébreux", test:"Nouveau Testament", chap:13},
{num:59, nom:"Jacques", test:"Nouveau Testament", chap:5},
{num:60, nom:"1 Pierre", test:"Nouveau Testament", chap:5},
{num:61, nom:"2 Pierre", test:"Nouveau Testament", chap:3},
{num:62, nom:"1 Jean", test:"Nouveau Testament", chap:5},
{num:63, nom:"2 Jean", test:"Nouveau Testament", chap:1},
{num:64, nom:"3 Jean", test:"Nouveau Testament", chap:1},
{num:65, nom:"Jude", test:"Nouveau Testament", chap:1},
{num:66, nom:"Apocalypse", test:"Nouveau Testament", chap:22}
];

// ===== VERSETS PAR CHAPITRE =====
// Clé = "Livre Chapitre" ex: "Jean 3" = tous les versets de Jean chapitre 3
const VERSETS = {
"Genèse 1": [
{ref:"Genèse 1:1", texte:"Au tout début, quand rien n'existait encore, Dieu a posé la première pierre de tout ce qu'on voit : le ciel et la terre. C'est Lui qui a commencé l'histoire."},
{ref:"Genèse 1:27", texte:"Dieu a façonné l'homme à Son image. Il ne l'a pas fait au hasard, Il a mis en lui un peu de Lui-même."}
],
"Genèse 2": [
{ref:"Genèse 2:7", texte:"Dieu a pris de la poussière, Il l'a modelée, et Il a soufflé en elle Son souffle de vie. Et l'homme est devenu vivant."}
],
"Genèse 3": [
{ref:"Genèse 1:1", texte:"Au tout début, quand rien n'existait encore, Dieu a posé la première pierre de tout ce qu'on voit : le ciel et la terre. C'est Lui qui a commencé l'histoire."},
{ref:"Genèse 1:27", texte:"Dieu a façonné l'homme à Son image. Il ne l'a pas fait au hasard, Il a mis en lui un peu de Lui-même."}
],
"Exode 3": [
{ref:"Exode 3:14", texte:"Dieu a dit à Moïse : Je suis Celui qui suis. Dis-leur que Celui qui existe vraiment t'a envoyé."}
],
"Exode 20": [
{ref:"Exode 20:3", texte:"Ne mets personne d'autre à la place de Dieu. Lui seul doit être le premier dans ta vie."}
],
"Psaumes 23": [
{ref:"Psaume 23:1", texte:"L'Éternel est mon Berger, Celui qui me guide. Avec Lui à mes côtés, je ne manquerai de rien."}
],
"Psaumes 119": [
{ref:"Psaume 119:105", texte:"Ta Parole est comme une lampe dans la nuit, elle éclaire mes pas quand je ne vois plus le chemin."}
],
"Psaumes 121": [
{ref:"Psaume 121:1", texte:"Je lève mes yeux vers les montagnes, je me demande : d'où va venir mon aide ? Mon aide vient de l'Éternel."}
],
"Proverbes 3": [
{ref:"Proverbes 3:5", texte:"Ne te fie pas seulement à ta propre tête. Mets ta confiance totale en Dieu, Il connaît le chemin mieux que toi."}
],
"Ésaïe 41": [
{ref:"Ésaïe 41:10", texte:"N'aie pas peur, Je suis avec toi. Ne tremble pas, Je suis ton Dieu. Je te tiens par la main et Je te relève."}
],
"Jérémie 29": [
{ref:"Jérémie 29:11", texte:"Moi, Dieu, Je connais les plans que J'ai pour toi. Des plans de paix, pas de malheur, pour te donner un avenir et une espérance."}
],
"Matthieu 5": [
{ref:"Matthieu 5:3", texte:"Heureux ceux qui savent qu'ils ont besoin de Dieu, car le Royaume des cieux est pour eux."}
],
"Matthieu 6": [
{ref:"Matthieu 6:33", texte:"Cherche d'abord le Royaume de Dieu et ce qui est juste devant Lui, et tout le reste te sera donné en plus."}
],
"Marc 10": [
{ref:"Marc 10:27", texte:"Pour les hommes c'est impossible, mais pas pour Dieu. Chez Dieu, tout est possible."}
],
"Luc 1": [
{ref:"Luc 1:37", texte:"Rien n'est impossible à Dieu. Ce qu'Il a dit, Il peut le faire."}
],
"Jean 1": [
{ref:"Jean 1:1", texte:"Avant tout, il y avait la Parole. La Parole était avec Dieu, et la Parole était Dieu Lui-même."}
],
"Jean 3": [
{ref:"Jean 3:16", texte:"Dieu a aimé le monde d'un amour tellement fort, qu'Il a donné ce qu'Il avait de plus précieux : Son Fils unique. Pour que celui qui croit en Lui ne se perde pas, mais vive pour toujours."}
],
"Jean 14": [
{ref:"Jean 14:6", texte:"Jésus a dit : C'est Moi le Chemin, la Vérité et la Vie. Personne ne va au Père sans passer par Moi."}
],
"Actes 1": [
{ref:"Actes 1:8", texte:"Vous recevrez une force quand le Saint-Esprit viendra sur vous, et vous serez Mes témoins partout."}
],
"Romains 8": [
{ref:"Romains 8:28", texte:"On le sait : pour ceux qui aiment Dieu, même les mauvaises choses finissent par travailler pour leur bien."}
],
"Philippiens 4": [
{ref:"Philippiens 4:13", texte:"Je peux tout traverser, parce que Celui qui me donne la force ne me lâche jamais."}
],
"Apocalypse 21": [
{ref:"Apocalypse 21:4", texte:"Un jour, Dieu essuiera Lui-même chaque larme. Il n'y aura plus de mort, plus de pleurs, plus de douleur. Les anciennes choses seront passées."}
],
"Apocalypse 22": [
{ref:"Apocalypse 22:20", texte:"Celui qui a promis dit : Je viens bientôt. Et nous répondons : Oui Seigneur Jésus, viens !"}
]
};

// ===== NAVIGATION LIVRES =====
let livreActuel = null;
let chapitreActuel = 1;

function showTous(){
 document.getElementById('btnTous').classList.add('active');
 document.getElementById('btnSepare').classList.remove('active');
 document.getElementById('separeBox').style.display='none';
 let h='<h2 style="grid-column:1/-1;text-align:center">📖 TOUS ENSEMBLE - 1 à 66</h2>';
 LIVRES_ORDRE.forEach(l=>{
  h+=`<div class="livre" onclick="playTec();ouvrirLivre('${l.nom}')"><b>${l.num}. ${l.nom}</b><br><small>${l.test} • ${l.chap} chapitres</small></div>`;
 });
 document.getElementById('livres').innerHTML=h;
}
function showSepare(){
 document.getElementById('btnTous').classList.remove('active');
 document.getElementById('btnSepare').classList.add('active');
 document.getElementById('separeBox').style.display='block';
 document.getElementById('livres').innerHTML='<p style="grid-column:1/-1;text-align:center">👆 Choisis en haut : Ancien Testament seul OU Nouveau Testament seul</p>';
}
function showTestament(t){
 let h='';
 if(t==='AT'){
  h+='<h2 style="grid-column:1/-1;text-align:center">📜 ANCIEN TESTAMENT - 1 à 39</h2>';
  LIVRES_ORDRE.filter(l=>l.num<=39).forEach(l=>{
   h+=`<div class="livre" onclick="playTec();ouvrirLivre('${l.nom}')"><b>${l.num}. ${l.nom}</b><br><small>${l.chap} chapitres</small></div>`;
  });
 } else {
  h+='<h2 style="grid-column:1/-1;text-align:center">✝️ NOUVEAU TESTAMENT - 40 à 66</h2>';
  LIVRES_ORDRE.filter(l=>l.num>=40).forEach(l=>{
   h+=`<div class="livre" onclick="playTec();ouvrirLivre('${l.nom}')"><b>${l.num}. ${l.nom}</b><br><small>${l.chap} chapitres</small></div>`;
  });
 }
 document.getElementById('livres').innerHTML=h;
}

// ===== ÉTAPE 1 : CLIQUER LIVRE -> OUVRE CHAPITRES =====
function ouvrirLivre(nomLivre){
  playTec();
  let livre = LIVRES_ORDRE.find(l=>l.nom===nomLivre);
  if(!livre) return;
  livreActuel = livre;
  document.getElementById('titreChapitres').innerText = "📖 " + livre.num + ". " + livre.nom;
  document.getElementById('sousTitreChapitres').innerText = livre.test + " • " + livre.chap + " chapitres • Choisis un chapitre";
  let h='';
  for(let i=1;i<=livre.chap;i++){
    h+=`<div class="chapitre" onclick="playTec();ouvrirChapitre(${i})"><b>${i}</b><small>Chapitre ${i}</small></div>`;
  }
  document.getElementById('chapitres').innerHTML=h;
  allerChapitres();
}

// ===== ÉTAPE 2 : CLIQUER CHAPITRE -> OUVRE VERSETS SEULS =====
function ouvrirChapitre(numChap){
  playTec();
  chapitreActuel = numChap;
  let cle = livreActuel.nom + " " + numChap;
  let v = VERSETS[cle] || [];
  document.getElementById('titreVersets').innerText = "📖 " + livreActuel.nom + " - Chapitre " + numChap;
  document.getElementById('sousTitreVersets').innerText = livreActuel.test + " • " + v.length + " verset(s) dans ce chapitre";
  let h=`<p style="text-align:center;font-size:13px">💡 Clique sur un verset pour le marquer par couleur 🎨 ou sur 🎧 pour l'écouter</p>`;
  if(v.length===0){
    h+=`<div class="verset" style="text-align:center">📖 Ce chapitre est vide pour le moment.<br><br>Pour ajouter des versets, va dans <b>bible.js</b> et ajoute :<br><br><b>"${cle}": [ {ref:"${livreActuel.nom} ${numChap}:1", texte:"Ton verset ici."} ],</b></div>`;
  } else {
    v.forEach(x=>{h+=creerBlocVerset(x);});
  }
  document.getElementById('versets').innerHTML=h;
  // Boutons précédent / suivant
  document.getElementById('btnChapPrev').style.display = numChap>1 ? 'block' : 'none';
  document.getElementById('btnChapNext').style.display = numChap<livreActuel.chap ? 'block' : 'none';
  allerVersets();
}
function chapitrePrecedent(){ if(chapitreActuel>1) ouvrirChapitre(chapitreActuel-1); }
function chapitreSuivant(){ if(chapitreActuel<livreActuel.chap) ouvrirChapitre(chapitreActuel+1); }
function retourChapitres(){ if(livreActuel) ouvrirLivre(livreActuel.nom); }

// ===== RECHERCHE =====
function rechercher(){
 let mot=document.getElementById('search').value.toLowerCase();
 if(mot.length<3) return;
 let resultats=[];
 Object.keys(VERSETS).forEach(cle=>{
  VERSETS[cle].forEach(v=>{
   if(v.texte.toLowerCase().includes(mot) || v.ref.toLowerCase().includes(mot)) resultats.push(v);
  });
 });
 // On ouvre la page versets pour afficher les résultats
 livreActuel = {nom:"Recherche", test:"Résultats", chap:1};
 chapitreActuel = 1;
 document.getElementById('titreVersets').innerText = "🔍 Résultats pour : " + mot;
 document.getElementById('sousTitreVersets').innerText = resultats.length + " verset(s) trouvé(s)";
 let h='';
 if(resultats.length===0) h+=`<p>Aucun verset trouvé.</p>`;
 resultats.forEach(v=>{h+=creerBlocVerset(v);});
 document.getElementById('versets').innerHTML=h;
 document.getElementById('btnChapPrev').style.display='none';
 document.getElementById('btnChapNext').style.display='none';
 allerVersets();
}

const RAPPELS = [
{heure:"06:00", msg:"🌅 Bon matin ! Commence ta journée avec la Parole. Lis un Psaume."},
{heure:"12:00", msg:"☀️ Midi ! Pause. Dieu est avec toi au milieu de ta journée."},
{heure:"20:00", msg:"🌙 Soir ! Remercie Dieu pour ta journée. Lis Jean 3:16 avant de dormir."}
];
function activerRappel(){
 playTec();
 document.getElementById('rappelText').innerText="✅ Rappels activés : 06:00 - 12:00 - 20:00.";
 setInterval(()=>{
  let now=new Date();
  let h=String(now.getHours()).padStart(2,'0')+":"+String(now.getMinutes()).padStart(2,'0');
  RAPPELS.forEach(r=>{if(r.heure===h) alert(r.msg);});
 },60000);
 alert("Rappels activés !");
}
showTous();