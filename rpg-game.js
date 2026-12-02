/* RPG GAME LOGIC */
let isOnGame = false;
let gameState = "SETUP_PLAYER_COUNT";
let players = [];
let playerCount = 0;
let currentPlayerIdx = 0;
let remainingPlayers = 0;
let pendingTarget = -1;
let pendingTargetConfirm = 0;
let pendingName = "";
let pendingWeapon = "";
let pendingShield = "None";
let pointsRemaining = 0;
let damageInvestment = 0;
let baseCR = 0;
let baseMP = 0;
let baseDP = 0;
let els;

function getGameElements() {
    return {
        fadeOverlay: document.getElementById("fade-overlay"),
        content: document.getElementById("content"),
        businessSection: document.getElementById("business-section"),
        aboutSection: document.getElementById("about-section"),
        gameSection: document.getElementById("game-section"),
        btnGame: document.getElementById("menu-rpg"),
        btnBackGame: document.getElementById("btn-back-game"),
        gameOutput: document.getElementById("game-output"),
        gameInput: document.getElementById("game-input"),
        gameSubmit: document.getElementById("game-submit"),
    };
}
function out(str) { els.gameOutput.textContent += str; els.gameOutput.scrollTop = els.gameOutput.scrollHeight; }
function outln(str) { if (str === undefined) str = ""; out(str + "\n"); }
function clearScreen() { els.gameOutput.textContent = ""; }
function sleep(ms) { return new Promise((resolve) => setTimeout(resolve, ms)); }

function getGameElements() {
    return {
        fadeOverlay: document.getElementById("fade-overlay"),
        content: document.getElementById("content"),
        businessSection: document.getElementById("business-section"),
        aboutSection: document.getElementById("about-section"),
        gameSection: document.getElementById("game-section"),
        btnGame: document.getElementById("menu-rpg"),
        btnBackGame: document.getElementById("btn-back-game"),
        gameOutput: document.getElementById("game-output"),
        gameInput: document.getElementById("game-input"),
        gameSubmit: document.getElementById("game-submit"),
    };
}

function goToGame() {
    if (isOnGame) return;
    isOnGame = true;

    const els = getGameElements();
    els.isOnAbout = false;
    els.isOnBusiness = false;
    window.scrollTo(0, 0);

    /* Fade to black */
    els.fadeOverlay.style.opacity = "1";

    /* After fade completes, switch content */
    setTimeout(function () {
        els.content.style.display = "none";
        els.businessSection.style.transition = "none";
        els.aboutSection.style.transition = "none";
        els.businessSection.classList.remove("visible");
        els.aboutSection.classList.remove("visible");
        els.gameSection.classList.add("visible");
        /* Restore transitions for future fade-ins */
        requestAnimationFrame(function () {
            els.businessSection.style.transition = "";
            els.aboutSection.style.transition = "";
        });
    }, 800);

    /* Fade back in from black */
    setTimeout(function () {
        els.fadeOverlay.style.opacity = "0";
    }, 800);
}

function goBackHomeFromGame() {
    if (!isOnGame) return;
    isOnGame = false;

    const els = getGameElements();
    window.scrollTo(0, 0);

    /* Fade to black */
    els.fadeOverlay.style.opacity = "1";

    /* After fade completes, switch content */
    setTimeout(function () {
        els.gameSection.style.transition = "none";
        els.gameSection.classList.remove("visible");
        els.content.style.display = "";
        /* Restore transition for future fade-ins */
        requestAnimationFrame(function () {
            els.gameSection.style.transition = "";
        });
    }, 800);

    /* Fade back in from black */
    setTimeout(function () {
        els.fadeOverlay.style.opacity = "0";
    }, 800);
}

class Player {
    constructor(n, w, s, id, dmg, cr, mp, dp) {
        this.name = n; this.id = id; this.weapon = w; this.damage = dmg; this.critRate = cr;
        this.applyWeaponModifiers(w); this.applyShieldModifiers(s);
        this.MP = mp; this.maxMP = mp; this.DP = dp; this.maxHP = 100; this.health = 100;
        this.damageOverTime = 2; this.poisonDamage = 0; this.poisonDuration = 0;
        this.defended = 0; this.rock = 1; this.isDead = 0; this.j = 0;
        if (this.defendMultiplier === 0) this.defendMultiplier = 1.0;
    }
    getName(){return this.name;} getId(){return this.id;} getDamage(){return this.damage;}
    getWeapon(){return this.weapon;} getCR(){return this.critRate;} getMP(){return this.MP;}
    getMaxMP(){return this.maxMP;} getDP(){return this.DP;} getHP(){return this.health;}
    getDefended(){return this.defended;} getDefendedBonus(){return this.defended;}
    getDefendMultiplier(){return this.defendMultiplier;} getRock(){return this.rock;}
    getIsDead(){return this.isDead;} getDamageOverTime(){return this.damageOverTime;}
    getPoisonDamage(){return this.poisonDamage;} getPoisonDuration(){return this.poisonDuration;}
    getJ(){return this.j;} getShield(){return this.shield;} getBlockValue(){return this.block;}
    setDamage(v){this.damage=v;} setMP(v){this.MP=v;} setDP(v){this.DP=v;}
    setDefended(v){this.defended=v;} setIsDead(v){this.isDead=v;} setJ(v){this.j=v;}
    setPoison(np,nd){this.poisonDamage=np; this.poisonDuration=nd;}
    changeHP(c){this.health+=c; if(this.health>this.maxHP)this.health=this.maxHP; if(this.health<0)this.health=0;}
    changeMP(c){this.MP+=c; if(this.MP>this.maxMP)this.MP=this.maxMP; if(this.MP<0)this.MP=0;}
    changeRock(c){this.rock+=c; if(this.rock<0)this.rock=0;}
    checkMP(){return this.MP+"/"+this.maxMP;}
    decrementPoisonDuration(){if(this.poisonDuration>0){this.poisonDuration--; if(this.poisonDuration<=0)this.poisonDamage=0;}}
    startTurn(){this.defended=0;}
    takeDamage(attacker, damage){
        const mit=this.DP+this.defended; let fd=damage-mit; if(fd<1)fd=1;
        this.health-=fd; this.defended=0; if(this.health<=0){this.health=0; this.isDead=1;}
        outln(`${this.name} takes ${fd} damage! HP: ${this.health}/${this.maxHP}`);
    }
    applyWeaponModifiers(wn){
        if(wn==null)return;
        if(wn==="The "){this.damage+=15; this.critRate+=10; outln("Mysterious identity recognized... (+15 Damage, +10 Crit Rate)"); return;}
        const cw=wn.trim().toLowerCase();
        const isShort=cw.length>0&&cw.length<=3;
        const isShortEx=["dagger","spear","wand","rapier","kunai","stiletto"].includes(cw);
        const leg=["excalibur","mjolnir","gungnir","masamune","durandal","murasama","throngler","shamshir e zomorrodnegar","sudarshana chakra","ame no murakumo","totsuka no tsurugi"];
        const meme=["spoon","flip flop","pool noodle","rubber chicken","throngler","wasabi"];
        if(leg.includes(cw)){this.damage+=10; this.critRate+=10; outln("Legendary weapon recognized! (+10 Damage, +10 Crit Rate)");}
        else if(meme.includes(cw)){this.damage+=20; outln("Meme weapon detected. (+20 Meme Damage)");}
        else if(cw.length>=25){const lb=Math.min(Math.floor(cw.length/2),25); const cp=Math.floor((cw.length-24)/2);
            this.damage+=lb; this.critRate=Math.max(0,this.critRate-cp);
            outln(`Massive weapon detected. (+${lb} Damage, -${cp} Crit Rate due to heavy weight)`);}
        else if(isShort||isShortEx){this.critRate+=15; this.damage=Math.max(1,this.damage-5); outln("Lightweight weapon detected. (+15 Crit Rate, -5 Damage)");}
    }
    applyShieldModifiers(sn){
        if(sn==null||sn.trim().isEmpty()){this.shield="None"; this.block=0; this.defendMultiplier=1.0; return;}
        this.shield=sn; const cs=sn.trim().toLowerCase();
        const hs=["tower shield","aegis","bulwark","greatshield","pavise"];
        const ls=["buckler","targe","parrying dagger","round shield"];
        if(hs.includes(cs)){this.DP+=8; this.block=15; this.defendMultiplier=1.5; this.damage=Math.max(1,this.damage-5); this.critRate=Math.max(0,this.critRate-10); outln("Heavy Shield equipped! (+8 DP, +15 Block, -5 Damage, -10 Crit Rate)");}
        else if(ls.includes(cs)){this.DP+=3; this.block=8; this.defendMultiplier=1.25; this.damage=Math.max(1,this.damage-2); outln("Light Shield equipped! (+3 DP, +8 Block, -2 Damage)");}
        else{this.DP+=4; this.block=10; this.defendMultiplier=1.25; this.damage=Math.max(1,this.damage-3); outln("Shield equipped! (+4 DP, +10 Block, -3 Damage)");}
    }
}
        els.gameSection.classList.remove("visible");
        els.content.style.display = "";
        /* Restore transition for future fade-ins */
        requestAnimationFrame(function () {
            els.gameSection.style.transition = "";
        });
    }, 800);

    /* Fade back in from black */
    setTimeout(function () {
        els.fadeOverlay.style.opacity = "0";
    }, 800);
}

function handleGameInput() {
    const els = getGameElements();
    const input = els.gameInput.value.trim();
    if (!input) return;

    /* Echo user input */
    els.gameOutput.textContent += "> " + input + "\n";
    els.gameInput.value = "";

    /* Placeholder response - replace with actual game logic from your Java files */
    els.gameOutput.textContent += "The RPG game engine is ready. Please share your Main.java and Player.java files so I can port the game logic to JavaScript.\n\n";
}

function initGame() {
    const els = getGameElements();

    els.btnGame.addEventListener("click", function (e) {
        e.preventDefault();
        goToGame();
    });

    els.btnBackGame.addEventListener("click", function (e) {
        e.preventDefault();
        goBackHomeFromGame();
    });

    /* Game input handling */
    els.gameSubmit.addEventListener("click", function () {
        handleGameInput();
    });
function choiceMethod(prompt){
    return new Promise((resolve)=>{
        const ask=()=>{
            out(prompt); els.gameInput.value=""; els.gameInput.focus();
            els.gameSubmit.onclick=null; els.gameInput.onkeypress=null;
            els.gameSubmit.onclick=()=>{
                const v=parseInt(els.gameInput.value.trim(),10);
                if(isNaN(v)||(v!==1&&v!==2)){outln("Invalid choice. Please enter 1 or 2."); ask();}
                else{els.gameSubmit.onclick=null; els.gameInput.onkeypress=null; setupMainHandler(); resolve(v);}
            };
            els.gameInput.onkeypress=(e)=>{if(e.key==="Enter")els.gameSubmit.click();};
        }; ask();
    });
}
function intInput(prompt){
    return new Promise((resolve)=>{
        const ask=()=>{
            out(prompt); els.gameInput.value=""; els.gameInput.focus();
            els.gameSubmit.onclick=null; els.gameInput.onkeypress=null;
            els.gameSubmit.onclick=()=>{
                const v=parseInt(els.gameInput.value.trim(),10);
                if(isNaN(v)){outln("Invalid input. Please enter a number."); ask();}
                else{els.gameSubmit.onclick=null; els.gameInput.onkeypress=null; setupMainHandler(); resolve(v);}
            };
            els.gameInput.onkeypress=(e)=>{if(e.key==="Enter")els.gameSubmit.click();};
        }; ask();
    });
}
function intInputMinMax(prompt,min,max){
    return new Promise((resolve)=>{
        const ask=()=>{
            out(prompt); els.gameInput.value=""; els.gameInput.focus();
            els.gameSubmit.onclick=null; els.gameInput.onkeypress=null;
            els.gameSubmit.onclick=()=>{
                const v=parseInt(els.gameInput.value.trim(),10);
                if(isNaN(v)||v<min||v>max){outln(`Invalid choice. Please enter a number between ${min} and ${max}.`); ask();}
                else{els.gameSubmit.onclick=null; els.gameInput.onkeypress=null; setupMainHandler(); resolve(v);}
            };
            els.gameInput.onkeypress=(e)=>{if(e.key==="Enter")els.gameSubmit.click();};
        }; ask();
    });
}
function setupMainHandler(){
    els.gameSubmit.onclick=()=>handleMainInput();
    els.gameInput.onkeypress=(e)=>{if(e.key==="Enter")els.gameSubmit.click();};
}

    els.gameInput.addEventListener("keypress", function (e) {
        if (e.key === "Enter") {
            handleGameInput();
        }
    });
}

/* isOnGame is globally accessible by name from inline script */
async function handleMainInput(){
    const raw=els.gameInput.value.trim(); els.gameInput.value="";
    switch(gameState){
        case"SETUP_PLAYER_COUNT":{
            const n=parseInt(raw,10);
            if(isNaN(n)||n<1){outln("Invalid choice. Please enter a number."); return;}
            playerCount=n; remainingPlayers=n;
            outln("OK. Processing..."); await sleep(500); out("."); await sleep(333); out("."); await sleep(333); out("."); await sleep(333); outln(" Done!");
            currentPlayerIdx=0; gameState="SETUP_NAME"; await setupPlayer(currentPlayerIdx); break;
        }
        case"SETUP_NAME":{
            pendingName=raw; outln(`Are you sure you want your character's name to be "${pendingName}" (1=yes, 2=no)?`); gameState="SETUP_NAME_CONFIRM"; break;
        }
        case"SETUP_NAME_CONFIRM":{
            const c=parseInt(raw,10);
            if(c!==1&&c!==2){outln("Invalid choice. Please enter 1 or 2."); return;}
            if(c===2){gameState="SETUP_NAME"; out("Enter your character's name: "); return;}
            if(pendingName==="bypass"){
                for(let i=0;i<playerCount;i++){players[i]=new Player(`Player #${i}`,"Weapon 1","",i+1,10000,10,50,100);}
                outln("Bypass mode activated."); gameState="TURN_LOOP"; await startTurnLoop(); return;
            }
            out("Enter your character's weapon: "); gameState="SETUP_WEAPON"; break;
        }
        case"SETUP_WEAPON":{
            pendingWeapon=raw; outln(`Are you sure you want your character's weapon to be "${pendingWeapon}" (1=yes, 2=no)?`); gameState="SETUP_WEAPON_CONFIRM"; break;
        }
        case"SETUP_WEAPON_CONFIRM":{
            const c=parseInt(raw,10);
            if(c!==1&&c!==2){outln("Invalid choice. Please enter 1 or 2."); return;}
            if(c===2){gameState="SETUP_WEAPON"; out("Enter your character's weapon: "); return;}
            outln("Would you like to equip a shield? (1=yes, 2=no)"); gameState="SETUP_SHIELD"; break;
        }
        case"SETUP_SHIELD":{
            const c=parseInt(raw,10);
            if(c!==1&&c!==2){outln("Invalid choice. Please enter 1 or 2."); return;}
            pendingWantsShield=c;
            if(c===2){pendingShield="None"; gotoStatSetup();}
            else{out("Enter your character's shield: "); gameState="SETUP_SHIELD_NAME";}
            break;
        }
        case"SETUP_SHIELD_NAME":{
            pendingShield=raw; outln(`Are you sure you want your shield to be "${pendingShield}" (1=yes, 2=no)?`); gameState="SETUP_SHIELD_CONFIRM"; break;
        }
        case"SETUP_SHIELD_CONFIRM":{
            const c=parseInt(raw,10);
            if(c!==1&&c!==2){outln("Invalid choice. Please enter 1 or 2."); return;}
            if(c===2){gameState="SETUP_SHIELD_NAME"; out("Enter your character's shield: "); return;}
            gotoStatSetup(); break;
        }
        case"SETUP_STATS_DMG":{
            const v=parseInt(raw,10);
            if(isNaN(v)||v<0||v>20){outln("Invalid choice. Please enter a number between 0 and 20."); return;}
            damageInvestment=v; pointsRemaining=150-v; outln(`${pointsRemaining} points remaining`);
            const cr=await intInputMinMax("Critical Hit Rate (1-50): ",1,50); baseCR=cr; pointsRemaining-=cr; outln(`You have ${pointsRemaining} points remaining`);
            const mp=await intInputMinMax("Maximum Mana capacity (0-100): ",0,100); baseMP=mp; pointsRemaining-=mp; outln(`You have ${pointsRemaining} points remaining`);
            const dp=await intInputMinMax("Defense Value (0-35): ",0,35); baseDP=dp;
            if(pointsRemaining>=0){
                players[currentPlayerIdx]=new Player(pendingName,pendingWeapon,pendingShield,currentPlayerIdx+1,10+damageInvestment,baseCR,baseMP,baseDP);
                currentPlayerIdx++;
                if(currentPlayerIdx<playerCount){outln(`Current Player: ${currentPlayerIdx+1}`); gameState="SETUP_NAME"; out("Enter your character's name: ");}
                else{gameState="TURN_LOOP"; await startTurnLoop();}
            } else {
                clearScreen(); outln("Total points exceeded 150 limit. Please restart stats allocation.");
                pointsRemaining=150; gameState="SETUP_STATS_DMG"; out("Additional Damage investment (0-20), base of 10 damage: ");
            }
            break;
        }
        case"TURN_TARGET_SELECT":{
            const t=parseInt(raw,10);
            if(isNaN(t)||t<1||t>playerCount){outln(`Invalid choice. Please enter a number between 1 and ${playerCount}.`); return;}
            pendingTarget=t-1;
            if(pendingTarget===currentPlayerIdx){outln("Are you sure you want to target yourself (1=yes, 2=no)?"); gameState="TURN_TARGET_CONFIRM";}
            else if(players[pendingTarget].getIsDead()!==0){outln("That player is already dead! Choose a living target."); gameState="TURN_TARGET_SELECT"; out("Enter target: ");}
            else{pendingTargetConfirm=1; await executeTurn();}
            break;
        }
        case"TURN_TARGET_CONFIRM":{
            const c=parseInt(raw,10);
            if(c!==1&&c!==2){outln("Invalid choice. Please enter 1 or 2."); return;}
            if(c===2){gameState="TURN_TARGET_SELECT"; out("Enter target: "); return;}
            pendingTargetConfirm=1; await executeTurn(); break;
        }
        case"TURN_ACTION_SELECT":{
            const c=parseInt(raw,10);
            if(isNaN(c)||c<1||c>5){outln(`Invalid choice. Please enter a number between 1 and 5.`); return;}
            await handleTurnAction(c); break;
        }
        case"TURN_MANA_SELECT":{
            const c=parseInt(raw,10);
            if(isNaN(c)||c<1||c>5){outln(`Invalid choice. Please enter a number between 1 and 5.`); return;}
            await handleManaChoice(c); break;
        }
        default: outln("Unknown state. Returning to home."); goBackHomeFromGame();
    }
}
async function setupPlayer(idx){
    clearScreen(); outln(`Current Player: ${idx+1}`); out("Enter your character's name: "); gameState="SETUP_NAME";
}
function gotoStatSetup(){
    clearScreen(); outln("Enter your character stats (150 points total to disperse):");
    pointsRemaining=150; gameState="SETUP_STATS_DMG"; out("Additional Damage investment (0-20), base of 10 damage: ");
}
async function startTurnLoop(){
    while(remainingPlayers>1){
        for(let i=0;i<playerCount;i++){
            if(players[i].getIsDead()!==0) continue;
            currentPlayerIdx=i; await runPlayerTurn(i);
            if(remainingPlayers<=1) break;
        }
    }
    await checkWin();
}
async function runPlayerTurn(playerIdx){
    const p=players[playerIdx];
    clearScreen(); outln(`Current Player: ${p.getName()}`);
    for(let j=0;j<playerCount;j++){
        out(`${players[j].getId()} ${players[j].getName()}`);
        if(players[j].getIsDead()!==0) outln(` (currently dead with ${players[j].getHP()} health)`); else outln("");
    }
    pendingTargetConfirm=0; pendingTarget=-1;
    while(pendingTargetConfirm!==1){
        const t=await intInputMinMax("targeted player: ",1,playerCount);
        pendingTarget=t-1;
        if(pendingTarget===playerIdx){outln("Are you sure you want to target yourself (1=yes, 2=no)?"); pendingTargetConfirm=await choiceMethod("");}
        else if(players[pendingTarget].getIsDead()!==0){outln("That player is already dead! Choose a living target.");}
        else pendingTargetConfirm=1;
    }
    clearScreen(); outln(`Current Player: ${p.getName()}`); p.startTurn();
    outln(`What would you like to do to ${players[pendingTarget].getName()}?`);
    outln("1 Attack"); outln("2 Use Mana"); outln("3 See stats"); outln("4 Defend"); outln("5 Go back");
    gameState="TURN_ACTION_SELECT"; out("a command #: ");
}
async function handleTurnAction(choice){
    const p=players[currentPlayerIdx]; const target=players[pendingTarget];
    if(choice===1){
        const dmg=getWeightedMethod(p.getDamage()); let isCrit=false;
        if(Math.random()*100<p.getCR()){isCrit=true;}
        let fd=dmg; if(isCrit){fd=Math.floor(dmg*1.5); outln("CRITICAL HIT!");}
        outln(`${p.getName()} attacks ${target.getName()}!`);
        target.takeDamage(p,fd); await sleep(1000); await handlePoisonAndDeath(p,target);
    } else if(choice===2){ await handleManaMenu(); }
    else if(choice===3){
        outln(`Name: ${target.getName()}`); outln(`Damage: ${target.getDamage()}`);
        out(`MP: ${target.checkMP()}`); outln(`Defense: ${target.getDP()}`);
        await sleep(1000); await endTurn();
    } else if(choice===4){ await handleDefend(p); }
    else if(choice===5){ outln("Turn cancelled."); await endTurn(); }
}
async function handleManaMenu(){
    const p=players[currentPlayerIdx];
    out(`You have ${p.checkMP()} MP`); outln("1: Heal (15  Mana)"); outln("2: Damage boost (30  Mana)");
    outln("3: Poison (25  Mana)"); outln("4: Throw rock (1  Mana)"); outln("5: Go back");
    gameState="TURN_MANA_SELECT"; out("a command #: ");
}
async function handleManaChoice(c){
    const p=players[currentPlayerIdx]; const target=players[pendingTarget];
    if(c===1){
        if(p.getMP()<15){outln("Not enough Mana."); await sleep(1000); await endTurn(); return;}
        const ha=getWeightedHealMethod(); target.changeHP(ha); p.changeMP(-15);
        outln(`${p.getName()} healed ${ha} health to ${target.getName()}`); await sleep(1000); await endTurn();
    } else if(c===2){
        if(p.getMP()<30){outln("Not enough Mana."); await sleep(1000); await endTurn(); return;}
        p.setDamage(p.getDamage()+10); p.changeMP(-30);
        outln(`${p.getName()} increased their own damage by 10 .`); await sleep(1000); await endTurn();
    } else if(c===3){
        if(p.getMP()<25){outln("Not enough Mana."); await sleep(1000); await endTurn(); return;}
        target.setPoison(p.getDamageOverTime(),2); p.changeMP(-25);
        outln(`${target.getName()} is poisoned .`); await sleep(1000); await endTurn();
    } else if(c===4){
        if(p.getMP()<1){outln("Not enough Mana."); await sleep(1000); await endTurn(); return;}
        const rd=-p.getRock(); p.changeRock(1); target.changeHP(rd); p.changeMP(-1);
        outln(`${p.getName()} summoned a rock dealing ${Math.abs(rd)} damage .`); await sleep(1000); await endTurn();
    } else if(c===5){ await endTurn(); }
}
async function handleDefend(p){
    const pct=12.5; const mr=Math.round(p.getMaxMP()*(pct/100.0)); p.changeMP(mr);
    const cd=p.getDP(); const cb=p.getBlockValue(); const mult=p.getDefendMultiplier();
    const bb=Math.round((cd+cb)*0.50); const db=Math.max(5,Math.round(bb*mult));
    p.setDefended(db);
    outln(`${p.getName()} assumes a defensive guard! (+${db} active mitigation) and recovers ${mr} Mana.`);
    await sleep(1000); await endTurn();
}
async function handlePoisonAndDeath(attacker,target){
    if(target.getPoisonDuration()>0){
        const pd=-target.getPoisonDamage(); target.changeHP(pd); target.decrementPoisonDuration();
        clearScreen(); outln(`${target.getName()} took ${Math.abs(pd)} poison damage.`); await sleep(1000);
    }
    if(target.getHP()<=30){
        outln("================================================================================");
        outln("Your health has below 30. Use 15  Mana to heal? (1=Yes, 2=No)");
        out(`MP: ${target.checkMP()}`);
        const ch=await choiceMethod("");
        if(ch===1){
            if(target.getMP()<15){outln("Not enough Mana."); await sleep(1000);}
            else{const h=getWeightedHealMethod(); target.changeHP(h); outln(`${target.getName()} healed for ${h} health .`); await sleep(1000);}
        }
    }
    if(target.getHP()<=0){target.setIsDead(69); outln(`${target.getName()} has died.`); remainingPlayers--;}
    await endTurn();
}
async function endTurn(){
    let dc=0; let sp=null;
    for(let c=0;c<playerCount;c++){if(players[c].getIsDead()!==0)dc++; else sp=players[c];}
    if(dc>=playerCount-1&&sp!==null){
        clearScreen(); outln(`${sp.getName()} has won the game .`); await sleep(1000);
        outln("Game over. Use Back to Home to return."); return;
    }
    await sleep(1000); await startTurnLoop();
}
async function checkWin(){
    let dc=0; let sp=null;
    for(let c=0;c<playerCount;c++){if(players[c].getIsDead()!==0)dc++; else sp=players[c];}
    if(dc>=playerCount-1&&sp!==null){
        clearScreen(); outln(`${sp.getName()} has won the game .`); await sleep(1000);
        outln("Game over. Use Back to Home to return.");
    }
}
function getWeightedMethod(baseValue){
    const aryValues=[]; for(let i=0;i<21;i++) aryValues.push(baseValue-10+i);
    let tw=0; for(const w of aryDmgWeights) tw+=w;
    const rv=Math.floor(Math.random()*tw); let cw=0;
    for(let i=0;i<aryValues.length;i++){cw+=aryDmgWeights[i]; if(rv<cw) return aryValues[i];}
    return aryValues[aryValues.length-1];
}
function getWeightedHealMethod(){
    let tw=0; for(const w of healWeights) tw+=w;
    const rv=Math.floor(Math.random()*tw); let cw=0;
    for(let i=0;i<healValues.length;i++){cw+=healWeights[i]; if(rv<cw) return healValues[i];}
    return healValues[healValues.length-1];
}
function goToGame() {
    if (isOnGame) return;
    isOnGame = true;
    const e = getGameElements();
    e.isOnAbout = false;
    e.isOnBusiness = false;
    window.scrollTo(0, 0);
    e.fadeOverlay.style.opacity = "1";
    setTimeout(() => {
        e.content.style.display = "none";
        e.businessSection.style.transition = "none";
        e.aboutSection.style.transition = "none";
        e.businessSection.classList.remove("visible");
        e.aboutSection.classList.remove("visible");
        e.gameSection.classList.add("visible");
        requestAnimationFrame(() => {
            e.businessSection.style.transition = "";
            e.aboutSection.style.transition = "";
        });
    }, 800);
    setTimeout(() => { e.fadeOverlay.style.opacity = "0"; }, 800);
}
function goBackHomeFromGame() {
    if (!isOnGame) return;
    isOnGame = false;
    gameState = "SETUP_PLAYER_COUNT";
    players = [];
    playerCount = 0;
    currentPlayerIdx = 0;
    remainingPlayers = 0;
    const e = getGameElements();
    window.scrollTo(0, 0);
    e.fadeOverlay.style.opacity = "1";
    setTimeout(() => {
        e.gameSection.style.transition = "none";
        e.gameSection.classList.remove("visible");
        e.content.style.display = "";
        requestAnimationFrame(() => { e.gameSection.style.transition = ""; });
    }, 800);
    setTimeout(() => {
        e.fadeOverlay.style.opacity = "0";
        clearScreen();
    }, 800);
}
function initGame() {
    els = getGameElements();
    els.btnGame.addEventListener("click", (e) => { e.preventDefault(); goToGame(); });
    els.btnBackGame.addEventListener("click", (e) => { e.preventDefault(); goBackHomeFromGame(); });
    els.gameSubmit.addEventListener("click", () => handleMainInput());
    els.gameInput.addEventListener("keypress", (e) => { if (e.key === "Enter") els.gameSubmit.click(); });
    out("Welcome to the RPG Game! Use the text input to play.\n");
    outln("Starting new game setup...");
    out("Enter number of players: ");
    setupMainHandler();
}