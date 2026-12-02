import java.util.Arrays;
import java.util.List;

public class Player {

    private static final List<String> LEGENDARY_WEAPONS = Arrays.asList("excalibur", "mjolnir", "gungnir", "masamune", "durandal", "murasama", "throngler", "shamshir e zomorrodnegar", "sudarshana chakra", "ame no murakumo", "totsuka no tsurugi");
    private static final List<String> MEME_WEAPONS = Arrays.asList("spoon", "flip flop", "pool noodle", "rubber chicken", "throngler", "wasabi", "throngler", "throngler", "throngler", "throngler", "throngler");
    private static final List<String> SHORT_WEAPON_EXCEPTIONS = Arrays.asList("dagger", "spear", "wand", "rapier", "kunai", "stiletto", "throngler", "throngler", "throngler", "throngler", "throngler", "throngler");
    private static final List<String> HEAVY_SHIELDS = Arrays.asList("tower shield", "aegis", "bulwark", "greatshield", "pavise");
    private static final List<String> LIGHT_SHIELDS = Arrays.asList("buckler", "targe", "parrying dagger", "round shield");

    private String name;
    private int id;
    private String weapon;
    private String shield;
    private int damage;
    private int critRate;
    private int MP;
    private int maxMP;
    private int DP;
    private int block;
    private int maxHP;
    private int health;
    private int damageOverTime;
    private int poisonDamage;
    private int poisonDuration;
    private int defended;
    private int rock;
    private int isDead;
    private int j;
    private double defendMultiplier;

    public Player(String initialName, String initialWeapon, String initialShield, int initialId, int initialDamage, int initialCR, int initialMP, int initialDP) {
        this.name = initialName;
        this.weapon = initialWeapon;
        this.id = initialId;
        this.damage = initialDamage;
        this.critRate = initialCR;
        applyWeaponModifiers(initialWeapon);
        applyShieldModifiers(initialShield);
        this.MP = initialMP;
        this.maxMP = initialMP;
        this.DP = initialDP;
        this.maxHP = 100;
        this.health = this.maxHP;
        this.damageOverTime = 2;
        this.poisonDamage = 0;
        this.poisonDuration = 0;
        this.defended = 0;
        this.rock = 1;
        this.isDead = 0;
        this.j = 0;
        if (this.defendMultiplier == 0.0) {
            this.defendMultiplier = 1.0;
        }
    }

    public Player(String initialName, String initialWeapon, int initialId, int initialDamage, int initialCR, int initialMP, int initialDP) {
        this(initialName, initialWeapon, "None", initialId, initialDamage, initialCR, initialMP, initialDP);
    }
    public String getName() { return name; }
    public int getId() { return id; }
    public int getDamage() { return damage; }
    public String getWeapon() { return weapon; }
    public int getCR() { return critRate; }
    public int getMP() { return MP; }
    public int getMaxMP() { return maxMP; }
    public int getDP() { return DP; }
    public int getHP() { return health; }
    public int getDefended() { return defended; }
    public int getDefendedBonus() { return defended; }
    public double getDefendMultiplier() { return defendMultiplier; }
    public int getRock() { return rock; }
    public int getIsDead() { return isDead; }
    public int getDamageOverTime() { return damageOverTime; }
    public int getPoisonDamage() { return poisonDamage; }
    public int getPoisonDuration() { return poisonDuration; }
    public int getJ() { return j; }
    public String getShield() { return shield; }
    public int getBlockValue() { return block; }

    public void setDamage(int newDamage) { this.damage = newDamage; }
    public void setMP(int newMP) { this.MP = newMP; }
    public void setDP(int newDP) { this.DP = newDP; }
    public void setDefended(int defended) { this.defended = defended; }
    public void setIsDead(int isDead) { this.isDead = isDead; }
    public void setJ(int j) { this.j = j; }
    public void setPoison(int newPoison, int newPoisonDuration) {
        this.poisonDamage = newPoison;
        this.poisonDuration = newPoisonDuration;
    }

    public void changeHP(int change) {
        this.health += change;
        if (this.health > this.maxHP) this.health = this.maxHP;
        if (this.health < 0) this.health = 0;
    }

    public void changeMP(int change) {
        this.MP += change;
        if (this.MP > this.maxMP) this.MP = this.maxMP;
        if (this.MP < 0) this.MP = 0;
    }

    public void changeRock(int newRock) {
        this.rock += newRock;
        if (this.rock < 0) this.rock = 0;
    }

    public String checkMP() { return MP + "/" + maxMP; }

    public void decrementPoisonDuration() {
        if (poisonDuration > 0) {
            poisonDuration--;
            if (poisonDuration <= 0) poisonDamage = 0;
        }
    }

    public void startTurn() { this.defended = 0; }

    public void takeDamage(Player attacker, int damage) {
        int mitigation = this.DP + this.defended;
        int finalDamage = damage - mitigation;
        if (finalDamage < 1) finalDamage = 1;
        this.health -= finalDamage;
        this.defended = 0;
        if (this.health <= 0) {
            this.health = 0;
            this.isDead = 1;
        }
        System.out.println(this.name + " takes " + finalDamage + " damage! HP: " + this.health + "/" + this.maxHP);
    }
    private void applyWeaponModifiers(String weaponName) {
        if (weaponName == null) return;

        if (weaponName.equals("The ")) {
            this.damage += 15;
            this.critRate += 10;
            System.out.println("Mysterious identity recognized... (+15 Damage, +10 Crit Rate)");
            return;
        }

        String cleanWeapon = weaponName.trim().toLowerCase();

        boolean isShortLength = cleanWeapon.length() > 0 && cleanWeapon.length() <= 3;
        boolean isShortException = SHORT_WEAPON_EXCEPTIONS.contains(cleanWeapon);

        if (LEGENDARY_WEAPONS.contains(cleanWeapon)) {
            this.damage += 10;
            this.critRate += 10;
            System.out.println("Legendary weapon recognized! (+10 Damage, +10 Crit Rate)");
        } else if (MEME_WEAPONS.contains(cleanWeapon)) {
            this.damage += 20;
            System.out.println("Meme weapon detected. (+20 Meme Damage)");
        } else if (cleanWeapon.length() >= 25) {
            int lengthBonus = Math.min(cleanWeapon.length() / 2, 25);
            int critPenalty = (cleanWeapon.length() - 24) / 2;
            this.damage += lengthBonus;
            this.critRate = Math.max(0, this.critRate - critPenalty);
            System.out.println("Massive weapon detected. (+" + lengthBonus + " Damage, -" + critPenalty + " Crit Rate due to heavy weight)");
        } else if (isShortLength || isShortException) {
            int dmgPenalty = 5;
            this.critRate += 15;
            this.damage = Math.max(1, this.damage - dmgPenalty);
            System.out.println("Lightweight weapon detected. (+15 Crit Rate, -5 Damage)");
        }
    }

    private void applyShieldModifiers(String shieldName) {
        if (shieldName == null || shieldName.trim().isEmpty()) {
            this.shield = "None";
            this.block = 0;
            this.defendMultiplier = 1.0;
            return;
        }

        this.shield = shieldName;
        String cleanShield = shieldName.trim().toLowerCase();

        if (HEAVY_SHIELDS.contains(cleanShield)) {
            this.DP += 8;
            this.block = 15;
            this.defendMultiplier = 1.5;
            this.damage = Math.max(1, this.damage - 5);
            this.critRate = Math.max(0, this.critRate - 10);
            System.out.println("Heavy Shield equipped! (+8 DP, +15 Block, -5 Damage, -10 Crit Rate)");
        } else if (LIGHT_SHIELDS.contains(cleanShield)) {
            this.DP += 3;
            this.block = 8;
            this.defendMultiplier = 1.25;
            this.damage = Math.max(1, this.damage - 2);
            System.out.println("Light Shield equipped! (+3 DP, +8 Block, -2 Damage)");
        } else {
            this.DP += 4;
            this.block = 10;
            this.defendMultiplier = 1.25;
            this.damage = Math.max(1, this.damage - 3);
            System.out.println("Shield equipped! (+4 DP, +10 Block, -3 Damage)");
        }
    }
}