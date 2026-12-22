import express from "express";

const app = express();
const PORT = 5000;

// Initial in-memory menu data
const dishes = [
  {
    id: 1,
    name: "Veg Burger",
    cuisine: "Western",
    category: "Snacks",
    price: 90,
    quantityAvailable: 20,
  },
  {
    id: 2,
    name: "Paneer Wrap",
    cuisine: "Indian",
    category: "Snacks",
    price: 120,
    quantityAvailable: 0,
  },
  {
    id: 3,
    name: "Masala Dosa",
    cuisine: "South Indian",
    category: "Breakfast",
    price: 80,
    quantityAvailable: 15,
  },
];

// Logging middleware: prints request method and URL for every request
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// Parse incoming JSON request bodies
app.use(express.json());

// Q1. HTML responses
app.get("/", (req, res) => {
  res.status(200).send(`
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Campus Canteen Ordering Application</title>
        <style>
          body { font-family: Arial, sans-serif; max-width: 720px; margin: 40px auto; padding: 0 20px; line-height: 1.6; color: #222; }
          h1 { color: #b45309; }
          .card { background: #fffbeb; border: 1px solid #fcd34d; border-radius: 8px; padding: 20px; }
          a { color: #b45309; font-weight: bold; }
        </style>
      </head>
      <body>
        <div class="card">
          <h1>Welcome to the Campus Canteen</h1>
          <p>Freshly prepared snacks, breakfast, beverages, and meals for students and staff.</p>
          <p>Explore our <a href="/timings">Serving Hours</a> or view the <a href="/dishes">Menu API (JSON)</a>.</p>
        </div>
      </body>
    </html>
  `);
});

app.get("/timings", (req, res) => {
  res.status(200).send(`
    <!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Canteen Timings</title>
        <style>
          body { font-family: Arial, sans-serif; max-width: 720px; margin: 40px auto; padding: 0 20px; line-height: 1.6; color: #222; }
          h1 { color: #b45309; }
          table { width: 100%; border-collapse: collapse; margin-top: 16px; }
          th, td { border: 1px solid #ddd; padding: 10px 12px; text-align: left; }
          th { background: #fef3c7; }
          a { color: #b45309; font-weight: bold; }
        </style>
      </head>
      <body>
        <h1>Campus Canteen - Serving Hours</h1>
        <table>
          <thead>
            <tr>
              <th>Day</th>
              <th>Session</th>
              <th>Hours</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Monday - Friday</td>
              <td>Breakfast</td>
              <td>8:00 AM - 10:30 AM</td>
            </tr>
            <tr>
              <td>Monday - Friday</td>
              <td>Lunch</td>
              <td>12:30 PM - 2:30 PM</td>
            </tr>
            <tr>
              <td>Monday - Friday</td>
              <td>Evening Snacks</td>
              <td>4:00 PM - 6:30 PM</td>
            </tr>
            <tr>
              <td>Saturday</td>
              <td>All-Day Menu</td>
              <td>9:00 AM - 3:00 PM</td>
            </tr>
            <tr>
              <td>Sunday</td>
              <td>Closed</td>
              <td>-</td>
            </tr>
          </tbody>
        </table>
        <p><a href="/">Back to Home</a></p>
      </body>
    </html>
  `);
});

// Q2. JSON responses
app.get("/dishes", (req, res) => {
  const { category } = req.query;

  if (category) {
    const filteredDishes = dishes.filter(
      (dish) => dish.category.toLowerCase() === String(category).toLowerCase()
    );
    return res.status(200).json(filteredDishes);
  }

  return res.status(200).json(dishes);
});

app.get("/dishes/:id", (req, res) => {
  const dishId = Number(req.params.id);
  const dish = dishes.find((item) => item.id === dishId);

  if (!dish) {
    return res.status(404).json({ message: `Dish with id ${req.params.id} not found` });
  }

  return res.status(200).json(dish);
});

// Q3. Add, update and delete dishes
app.post("/dishes", (req, res) => {
  const body = req.body ?? {};
  const { id, name, cuisine, category, price, quantityAvailable } = body;

  const isMissingField =
    id === undefined ||
    id === null ||
    typeof name !== "string" ||
    name.trim() === "" ||
    typeof cuisine !== "string" ||
    cuisine.trim() === "" ||
    typeof category !== "string" ||
    category.trim() === "" ||
    price === undefined ||
    price === null ||
    quantityAvailable === undefined ||
    quantityAvailable === null;

  if (isMissingField) {
    return res.status(400).json({
      message:
        "Missing required field(s): id, name, cuisine, category, price, and quantityAvailable are required",
    });
  }

  if (typeof id !== "number" || !Number.isFinite(id)) {
    return res.status(400).json({ message: "id must be a valid number" });
  }

  if (typeof price !== "number" || !Number.isFinite(price) || price <= 0) {
    return res.status(400).json({ message: "price must be a positive number" });
  }

  if (
    typeof quantityAvailable !== "number" ||
    !Number.isFinite(quantityAvailable) ||
    quantityAvailable < 0
  ) {
    return res.status(400).json({
      message: "quantityAvailable must be a non-negative number",
    });
  }

  const existingDish = dishes.find((dish) => dish.id === id);
  if (existingDish) {
    return res.status(409).json({ message: `Dish with id ${id} already exists` });
  }

  const newDish = {
    id,
    name: name.trim(),
    cuisine: cuisine.trim(),
    category: category.trim(),
    price,
    quantityAvailable,
  };

  dishes.push(newDish);

  return res.status(201).json({
    message: "Dish added successfully",
    dish: newDish,
  });
});

app.put("/dishes/:id", (req, res) => {
  const dishId = Number(req.params.id);
  const dishIndex = dishes.findIndex((dish) => dish.id === dishId);

  if (dishIndex === -1) {
    return res.status(404).json({ message: `Dish with id ${req.params.id} not found` });
  }

  const body = req.body ?? {};
  const { name, cuisine, category, price, quantityAvailable } = body;

  if (price !== undefined && (typeof price !== "number" || !Number.isFinite(price) || price <= 0)) {
    return res.status(400).json({ message: "price must be a positive number" });
  }

  if (
    quantityAvailable !== undefined &&
    (typeof quantityAvailable !== "number" || !Number.isFinite(quantityAvailable) || quantityAvailable < 0)
  ) {
    return res.status(400).json({
      message: "quantityAvailable must be a non-negative number",
    });
  }

  const existingDish = dishes[dishIndex];
  const updatedDish = {
    ...existingDish,
    name: typeof name === "string" && name.trim() !== "" ? name.trim() : existingDish.name,
    cuisine:
      typeof cuisine === "string" && cuisine.trim() !== ""
        ? cuisine.trim()
        : existingDish.cuisine,
    category:
      typeof category === "string" && category.trim() !== ""
        ? category.trim()
        : existingDish.category,
    price: price !== undefined ? price : existingDish.price,
    quantityAvailable:
      quantityAvailable !== undefined ? quantityAvailable : existingDish.quantityAvailable,
    id: existingDish.id, // Ensure id is never changed
  };

  dishes[dishIndex] = updatedDish;

  return res.status(200).json({
    message: "Dish updated successfully",
    dish: updatedDish,
  });
});

app.delete("/dishes/:id", (req, res) => {
  const dishId = Number(req.params.id);
  const dishIndex = dishes.findIndex((dish) => dish.id === dishId);

  if (dishIndex === -1) {
    return res.status(404).json({ message: `Dish with id ${req.params.id} not found` });
  }

  const [deletedDish] = dishes.splice(dishIndex, 1);

  return res.status(200).json({
    message: "Dish deleted successfully",
    dish: deletedDish,
  });
});

// Q4. 404 handler for any unknown route
app.use((req, res) => {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Q4. Error-handling middleware (400 for invalid JSON, 500 for other server errors)
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      message: "Invalid JSON in request body",
    });
  }

  console.error("Server error:", err);
  return res.status(500).json({
    message: "Internal server error",
  });
});

app.listen(PORT, () => {
  console.log(`Express Server running at http://localhost:${PORT}`);
});
