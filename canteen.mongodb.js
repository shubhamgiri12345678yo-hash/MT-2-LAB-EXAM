// Part B: MongoDB Queries for Campus Canteen Ordering Application
// Database: canteenDB, Collection: dishes

use("canteenDB");

// Clear existing collection so the script can be re-run cleanly
db.dishes.drop();

// Setup: Insert initial dishes
print("=== Setup: insertMany ===");
const setupResult = db.dishes.insertMany([
  { id: 1, name: "Veg Burger", cuisine: "Western", category: "Snacks", price: 90, quantityAvailable: 20 },
  { id: 2, name: "Paneer Wrap", cuisine: "Indian", category: "Snacks", price: 120, quantityAvailable: 0 },
  { id: 3, name: "Masala Dosa", cuisine: "South Indian", category: "Breakfast", price: 80, quantityAvailable: 15 },
  { id: 4, name: "Idli Sambar", cuisine: "South Indian", category: "Breakfast", price: 60, quantityAvailable: 10 },
  { id: 5, name: "Cold Coffee", cuisine: "Cafe", category: "Beverages", price: 70, quantityAvailable: 25 },
  { id: 6, name: "Chole Bhature", cuisine: "Indian", category: "Main Course", price: 110, quantityAvailable: 0 },
]);
printjson(setupResult);

// Q5. New menu item
// Insert a new Snacks dish: id 7, "Veg Sandwich", cuisine Western, price 65, quantityAvailable 30.
// Then display all Snacks dishes.
print("\n=== Q5: New menu item ===");
const q5Insert = db.dishes.insertOne({
  id: 7,
  name: "Veg Sandwich",
  cuisine: "Western",
  category: "Snacks",
  price: 65,
  quantityAvailable: 30,
});
printjson(q5Insert);
print("All Snacks dishes:");
printjson(db.dishes.find({ category: "Snacks" }).toArray());

// Q6. Budget search
// Display only the name and price of dishes priced from 70 to 110, both included.
print("\n=== Q6: Budget search (price 70 to 110 inclusive) ===");
printjson(
  db.dishes
    .find(
      { price: { $gte: 70, $lte: 110 } },
      { _id: 0, name: 1, price: 1 }
    )
    .toArray()
);

// Q7. Available morning items
// List the Breakfast and Beverages dishes that have quantityAvailable greater than 0,
// sorted by price from low to high.
print("\n=== Q7: Available morning items (Breakfast & Beverages, qty > 0, sorted by price asc) ===");
printjson(
  db.dishes
    .find({
      category: { $in: ["Breakfast", "Beverages"] },
      quantityAvailable: { $gt: 0 },
    })
    .sort({ price: 1 })
    .toArray()
);

// Q8. Price revision
// Increase the price of every Snacks dish by 10.
// Then add the tag "chef-special" to the dish with id 3, without creating duplicate tags.
print("\n=== Q8: Price revision & chef-special tag ===");
const q8SnacksUpdate = db.dishes.updateMany(
  { category: "Snacks" },
  { $inc: { price: 10 } }
);
printjson(q8SnacksUpdate);

const q8TagUpdate = db.dishes.updateOne(
  { id: 3 },
  { $addToSet: { tags: "chef-special" } }
);
printjson(q8TagUpdate);

print("Snacks dishes after +10 price revision:");
printjson(db.dishes.find({ category: "Snacks" }).toArray());
print("Dish id 3 after adding tag:");
printjson(db.dishes.findOne({ id: 3 }));

// Q9. End-of-day stock update
// Using a single bulkWrite() call, perform these operations in order:
// 1. Insert a dish with id 8, using details of your choice.
// 2. Reduce quantityAvailable of dish 5 by 5.
// 3. Set the price of dish 15 to 99, creating the record if it does not exist.
// 4. Delete all dishes with zero quantityAvailable.
print("\n=== Q9: End-of-day stock update (bulkWrite) ===");
const q9BulkResult = db.dishes.bulkWrite([
  {
    insertOne: {
      document: {
        id: 8,
        name: "Samosa",
        cuisine: "Indian",
        category: "Snacks",
        price: 30,
        quantityAvailable: 40,
      },
    },
  },
  {
    updateOne: {
      filter: { id: 5 },
      update: { $inc: { quantityAvailable: -5 } },
    },
  },
  {
    updateOne: {
      filter: { id: 15 },
      update: { $set: { price: 99 } },
      upsert: true,
    },
  },
  {
    deleteMany: {
      filter: { quantityAvailable: 0 },
    },
  },
]);
printjson(q9BulkResult);

print("Final dishes collection:");
printjson(db.dishes.find().sort({ id: 1 }).toArray());
