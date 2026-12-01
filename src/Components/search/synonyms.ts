// Words that mean the same thing to a shopper. EDIT THIS FILE to add more: nothing else in the
// app lists synonyms. Each inner list is one group; any word in it finds products that use any
// other word in it. Single words only. Plurals are handled for you (add "sneaker", not both).
// A synonym match always ranks below a direct match, so "notebook" shows notebooks first.
export const SYNONYM_GROUPS: readonly (readonly string[])[] = [
  ["sneakers", "trainers", "kicks"],
  ["phone", "mobile", "smartphone", "cellphone", "handset"],
  ["laptop", "notebook", "computer"],
  ["earbuds", "earphones", "earpieces"],
  ["headphones", "headset"],
  ["backpack", "rucksack", "schoolbag"],
  ["handbag", "purse"],
  ["powerbank", "charger"],
  ["tee", "tshirt", "shirt"],
  ["hoodie", "sweatshirt", "jumper"],
  ["speaker", "boombox"],
  ["watch", "wristwatch", "timepiece"],
  ["glasses", "eyeglasses", "spectacles"],
  ["kettle", "boiler"],
  ["controller", "gamepad", "joystick"],
  ["camera", "cam"],
  ["book", "textbook"],
  ["lamp", "light"],
  ["bedsheet", "sheets", "bedding"],
  ["jewelry", "jewellery"],
  ["notebook", "jotter"],
];
