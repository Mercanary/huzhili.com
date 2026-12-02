import java.util.Random;
import java.util.Scanner;

public class Main {

  static Scanner input = new Scanner(System.in);
  static Random random = new Random();
  static int[] aryDmgWeights = {
      20, 23, 26, 29, 32, 35, 38, 41, 44, 47, 50, 47, 44, 41, 38, 35, 32,
      29, 26, 23, 20, 19, 18, 17, 16, 15, 14, 13, 12, 11, 10};

  public static void divider() {

      System.out.println("================================================================================");

  }

  public static void pauseMethod(int pauseDuration) {
      try {           Thread.sleep(pauseDuration);
      } catch (InterruptedException e) {
          Thread.currentThread().interrupt();
      }
  }

  public static String slowPrint(String strMessage) {
      char[] chars = strMessage.toCharArray();
      for (char c : chars) {
          System.out.print(c);
          pauseMethod(5);
      }
      return strMessage;
  }

  public static String slowPrintln(String strMessage) {
      slowPrint(strMessage);
      System.out.println();
      return strMessage;
  }

  public static void clearScreen() {
      System.out.print("\033[H\033[2J");
      System.out.flush();
  }

  public static void clearAndReprint(String playerNum) {
      clearScreen();
      slowPrintln("Current Player: " + playerNum);
  }

  public static void loading() {
      slowPrint("OK. Processing");
      for (int x = 0; x < 3; x++) {
          System.out.print(".");
          pauseMethod(1000);
      }
      slowPrintln("Done!");
  }

  public static int choiceMethod() {
      int fChoice = 0;
      while (fChoice != 1 && fChoice != 2) {
          slowPrint("Enter your choice: ");
          if (input.hasNextInt()) {
              fChoice = input.nextInt();
              input.nextLine();
              if (fChoice != 1 && fChoice != 2) {
                  slowPrintln("Invalid choice. Please enter 1 or 2.");
              }
          } else {
              slowPrintln("Invalid input. Please enter a number.");
              input.next();
          }
      }
      return fChoice;
  }

  public static int intInput(String purpose) {
      int output = 0;
      slowPrint("Enter " + purpose + ": ");
      if (input.hasNextInt()) {
          output = input.nextInt();
          input.nextLine();
      } else {
          slowPrintln("Invalid input. Please enter a number.");
          input.next();
      }
      return output;
  }

  public static int intInputMinMax(String purpose, int min, int max) {
      int output = min - 1;
      while (output < min || output > max) {            slowPrint("Enter " + purpose + ": ");            if (input.hasNextInt()) {
              output = input.nextInt();
              input.nextLine();
              if (output < min || output > max) {
                  slowPrint("Invalid choice. Please enter a number between " + min + " and " + max + ".\n");
              }
          } else {
              slowPrintln("Invalid input. Please enter a number.");
              input.next();
          }
      }
      return output;
  }

  public static int getWeightedMethod(int baseValue) {
      int[] aryValues = {
          baseValue - 10, baseValue - 9, baseValue - 8, baseValue - 7, baseValue - 6,
          baseValue - 5, baseValue - 4, baseValue - 3, baseValue - 2, baseValue - 1,
          baseValue, baseValue + 1, baseValue + 2, baseValue + 3, baseValue + 4,
          baseValue + 5, baseValue + 6, baseValue + 7, baseValue + 8, baseValue + 9,
          baseValue + 10, baseValue + 11, baseValue + 12, baseValue + 13, baseValue + 14,
          baseValue + 15, baseValue + 16, baseValue + 17, baseValue + 18, baseValue + 19,
          baseValue + 20
      };
      int totalWeight = 0;
      for (int intWeight : aryDmgWeights) {
          totalWeight += intWeight;
      }

      int randomValue = random.nextInt(totalWeight);
      int cumulativeWeight = 0;

      for (int intCounter = 0; intCounter < aryValues.length; intCounter++) {
          cumulativeWeight += aryDmgWeights[intCounter];
          if (randomValue < cumulativeWeight) {
              return aryValues[intCounter];
          }
      }
      return aryValues[aryValues.length - 1];
  }

  public static int getWeightedHealMethod() {
      int[] values = {20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40};
      int[] weights = {10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 28, 26, 24, 22, 20, 18, 16, 14, 12, 10};
      int totalWeight = 0;
      for (int weight : weights) {
          totalWeight += weight;
      }

      int randomValue = random.nextInt(totalWeight);
      int cumulativeWeight = 0;

      for (int intCounter = 0; intCounter < values.length; intCounter++) {
          cumulativeWeight += weights[intCounter];
          if (randomValue < cumulativeWeight) {
              return values[intCounter];
          }
      }
      return values[values.length - 1];
  }

  public static void main(String[] args) {
      int playerCount = intInput("number of players");
      loading();
      
      Player[] myPlayers = new Player[playerCount];
      for (int players = 0; players < playerCount; players++) {
          clearScreen();
          slowPrintln("Current Player: " + (players + 1));
          
          int nameConfirm = 0;
          String baseName = "";
          while (nameConfirm != 1) {
              slowPrint("Enter your character's name: ");
              baseName = input.nextLine();
              slowPrintln("Are you sure you want your character's name to be \"" + baseName + "\" (1=yes, 2=no)?");
              nameConfirm = choiceMethod();
          }

          if (baseName.equals("bypass")) {
              for (int bypassPlayers = 0; bypassPlayers < playerCount; bypassPlayers++) {
                  myPlayers[bypassPlayers] = new Player("Player #" + bypassPlayers, "Weapon 1", "", bypassPlayers + 1, 10000, 10, 50, 100);//MODIFY FOR BASE STATS
              }
              break;
          }

          int wepConfirm = 0;
          String wepName = "";
          while (wepConfirm != 1) {
              slowPrint("Enter your character's weapon: ");
              wepName = input.nextLine();
              slowPrintln("Are you sure you want your character's weapon to be \"" + wepName + "\" (1=yes, 2=no)?");
              wepConfirm = choiceMethod();
          }

          int shieldConfirm = 0;
          String shieldName = "None";
          slowPrintln("Would you like to equip a shield? (1=yes, 2=no)");
          int wantsShield = choiceMethod();
          if (wantsShield == 1) {
              while (shieldConfirm != 1) {
                  slowPrint("Enter your character's shield: ");
                  shieldName = input.nextLine();
                  slowPrintln("Are you sure you want your shield to be \"" + shieldName + "\" (1=yes, 2=no)?");
                  shieldConfirm = choiceMethod();
              }
          }
          
          
          int statSetupComplete = 0;
          while (statSetupComplete != 1) {
              int pointsRemaining = 150;
              slowPrintln("Enter your character stats (150 points total to disperse):");

              int damageInvestment = intInputMinMax("Additional Damage investment (0-20), base of 10 damage", 0, 20);
              pointsRemaining -= damageInvestment;
              int baseDmg = 10 + damageInvestment;
              slowPrintln(pointsRemaining + " points remaining");
              
              int baseCR = intInputMinMax("Critical Hit Rate (1-50)", 1, 50);
              pointsRemaining -= baseCR;
              slowPrintln("You have " + pointsRemaining + " points remaining");

              int baseMP = intInputMinMax("Maximum Mana capacity (0-100)", 0, 100);
              pointsRemaining -= baseMP;
              slowPrintln("You have " + pointsRemaining + " points remaining");

              int baseDP = intInputMinMax("Defense Value (0-35)", 0, 35);
              pointsRemaining -= baseDP;

              if (pointsRemaining >= 0) {
                  myPlayers[players] = new Player(baseName, wepName, shieldName, players + 1, baseDmg, baseCR, baseMP, baseDP);
                  statSetupComplete = 1;
              } else {
                  clearScreen();
                  slowPrintln("Total points exceeded 150 limit. Please restart stats allocation.");
              }
          }
      }

      int remainingPlayers = playerCount;
      while (remainingPlayers > 1) {
          for (int currentPlayer = 0; currentPlayer < playerCount; currentPlayer++) {
              if (myPlayers[currentPlayer].getIsDead() != 0) {
                  continue;
              }

              int playerAction = 0;
              int targetPlayer = -1;

              while (playerAction == 0) {
                  clearAndReprint(myPlayers[currentPlayer].getName());
                  for (int allPlayers = 0; allPlayers < playerCount; allPlayers++) {
                      slowPrint(myPlayers[allPlayers].getId() + " " + myPlayers[allPlayers].getName());
                      if (myPlayers[allPlayers].getIsDead() != 0) {
                          slowPrintln(" (currently dead with " + myPlayers[allPlayers].getHP() + " health)");
                      } else {
                          slowPrintln("");
                      }
                  }

                  int targetConfirm = 0;
                  while (targetConfirm != 1) {
                      targetPlayer = intInputMinMax("targeted player", 1, playerCount);
                      if ((targetPlayer - 1) == currentPlayer) {
                          slowPrintln("Are you sure you want to target yourself (1=yes, 2=no)?");
                          targetConfirm = choiceMethod();
                      } else if (myPlayers[targetPlayer - 1].getIsDead() != 0) {
                         slowPrintln("That player is already dead! Choose a living target.");
                      } else {
                          targetConfirm = 1;
                      }
                  }
                  targetPlayer -= 1;

                  clearAndReprint(myPlayers[currentPlayer].getName());
                  myPlayers[currentPlayer].startTurn();
                  slowPrintln("What would you like to do to " + myPlayers[targetPlayer].getName() + "?");
                  slowPrintln("1 Attack");
                  slowPrintln("2 Use Mana");
                  slowPrintln("3 See stats");
                  slowPrintln("4 Defend");
                  slowPrintln("5 Go back");

                  int choice = intInputMinMax("a command #", 1, 5);
                  clearScreen();
                  switch (choice) {
                    case 1:
                        int attackDamage = getWeightedMethod(myPlayers[currentPlayer].getDamage());
                        if (Math.random() * 100 < myPlayers[currentPlayer].getCR()) {
                            attackDamage = (int) (attackDamage * 1.5);
                            System.out.println("CRITICAL HIT!");
                        }
                    
                        System.out.println(myPlayers[currentPlayer].getName() + " attacks " + myPlayers[targetPlayer].getName() + "!");
                        myPlayers[targetPlayer].takeDamage(myPlayers[currentPlayer], attackDamage);
                        playerAction = 1;
                        break;  
                    case 2:
                          slowPrint("You have " + myPlayers[currentPlayer].checkMP() + " MP");
                          slowPrintln("1: Heal (15  Mana)");
                          slowPrintln("2: Damage boost (30  Mana)");
                          slowPrintln("3: Poison (25  Mana)");
                          slowPrintln("4: Throw rock (1  Mana)");
                          slowPrintln("5: Go back");
                          int  ManaChoice = intInputMinMax("a command #", 1, 5);
                          clearScreen();

                          switch (ManaChoice) {
                        case 1: 
                            if (myPlayers[currentPlayer].getMP() < 15) {
                                slowPrintln("Not enough Mana.");
                                pauseMethod(1000);
                                break;
                            }
                              int healAmt = getWeightedHealMethod();
                              myPlayers[targetPlayer].changeHP(healAmt);
                              myPlayers[currentPlayer].changeMP(-15);
                              slowPrintln(myPlayers[currentPlayer].getName() + " healed " + healAmt + " health to " + myPlayers[targetPlayer].getName());
                              playerAction = 1;
                              pauseMethod(1000);
                              break;
                        case 2:
                            if (myPlayers[currentPlayer].getMP() < 30) {
                                slowPrintln("Not enough Mana.");
                                pauseMethod(1000);
                                break;
                            }
                            myPlayers[currentPlayer].setDamage(myPlayers[currentPlayer].getDamage() + 10);
                            myPlayers[currentPlayer].changeMP(-30);
                            slowPrintln(myPlayers[currentPlayer].getName() + " increased their own damage by 10 .");
                            playerAction = 1;
                            pauseMethod(1000);
                            break;
                          case 3:
                            if (myPlayers[currentPlayer].getMP() < 25) {
                                slowPrintln("Not enough Mana.");
                                pauseMethod(1000);
                                break;
                            }
                            myPlayers[targetPlayer].setPoison(myPlayers[currentPlayer].getDamageOverTime(), 2);
                            myPlayers[currentPlayer].changeMP(-25);
                            slowPrintln(myPlayers[targetPlayer].getName() + " is poisoned .");
                            playerAction = 1;
                            pauseMethod(1000);
                            break;
                          case 4:
                            if (myPlayers[currentPlayer].getMP() < 1) {
                                slowPrintln("Not enough Mana.");
                                pauseMethod(1000);
                                break;
                            }
                            int rockDmg = -myPlayers[currentPlayer].getRock();
                            myPlayers[currentPlayer].changeRock(1);
                            myPlayers[targetPlayer].changeHP(rockDmg);
                            myPlayers[currentPlayer].changeMP(-1);
                            slowPrintln(myPlayers[currentPlayer].getName() + " summoned a rock dealing " + Math.abs(rockDmg) + " damage .");
                            playerAction = 1;
                            pauseMethod(3000);
                            break;
                            case 5:
                            break;
                        }
                        break;
                      case 3:
                        slowPrintln("Name: " + myPlayers[targetPlayer].getName());
                        slowPrintln("Damage: " + myPlayers[targetPlayer].getDamage());
                        slowPrint("MP: " + myPlayers[targetPlayer].checkMP());
                        slowPrintln("Defense: " + myPlayers[targetPlayer].getDP());
                        pauseMethod(5000);
                        break;
                    case 4:
                            // 1. Mana Regeneration
                                double percentage = 12.5; 
                                int manaRegen = (int) Math.round(myPlayers[currentPlayer].getMaxMP() * (percentage / 100.0)); 
                                myPlayers[currentPlayer].changeMP(manaRegen);
                            
                                // 2. Active Defense Boost scaled by Shield Defend Multiplier
                                int currentDP = myPlayers[currentPlayer].getDP();
                                int currentBlock = myPlayers[currentPlayer].getBlockValue();
                                double multiplier = myPlayers[currentPlayer].getDefendMultiplier();

                                // Calculate temporary boosted defense (base calculation * shield multiplier)
                                int baseBonus = (int) Math.round((currentDP + currentBlock) * 0.50);
                                int defenseBonus = Math.max(5, (int) Math.round(baseBonus * multiplier));

                                // Store active defense bonus for 1 turn
                                myPlayers[currentPlayer].setDefended(defenseBonus);
                            
                            slowPrintln(myPlayers[currentPlayer].getName() + " assumes a defensive guard! (+" + defenseBonus + " active mitigation) and recovers " + manaRegen + " Mana.");
                            playerAction = 1;
                            pauseMethod(1000);
                            break;
                    case 5:
                          break;
                }
            }
                
              // Poison tick
            if (myPlayers[currentPlayer].getPoisonDuration() > 0) {
                int pDmg = -myPlayers[currentPlayer].getPoisonDamage();
                myPlayers[currentPlayer].changeHP(pDmg);
                myPlayers[currentPlayer].decrementPoisonDuration();
                clearScreen();
                slowPrintln(myPlayers[currentPlayer].getName() + " took " + Math.abs(pDmg) + " poison damage.");
            }
                
            pauseMethod(2000);
                    if (myPlayers[currentPlayer].getHP() <= 30) {
                        divider();
                        slowPrintln("Your health has below 30. Use 15  Mana to heal? (1=Yes, 2=No)");
                        slowPrint("MP: " + myPlayers[currentPlayer].checkMP());                           
                        int healthCheckChoice = choiceMethod();
                        if (healthCheckChoice == 1) {
                            if (myPlayers[currentPlayer].getMP() < 15) {
                            slowPrintln("Not enough Mana.");
                             pauseMethod(1000);
                           } else {
                             int healing = getWeightedHealMethod();
                             myPlayers[currentPlayer].changeHP(healing);
                             slowPrintln(myPlayers[currentPlayer].getName() + " healed for " + healing + " health .");
                           }
                         }
                      }
              if (myPlayers[currentPlayer].getHP() <= 0) {
                  myPlayers[currentPlayer].setIsDead(69);
                  slowPrintln(myPlayers[currentPlayer].getName() + " has died.");
                  remainingPlayers--;
              }

              //Win condition
              int deadCount = 0;
              Player survivingPlayer = null;
              for (int c = 0; c < playerCount; c++) {
                  if (myPlayers[c].getIsDead() != 0) {
                      deadCount++;
                  } else {
                      survivingPlayer = myPlayers[c];
                  }
              }

              if (deadCount >= playerCount - 1 && survivingPlayer != null) {
                  clearScreen();
                  slowPrintln(survivingPlayer.getName() + " has won the game .");
                  pauseMethod(10000);
                  System.exit(0);
              }
          }
      }
  }
}



