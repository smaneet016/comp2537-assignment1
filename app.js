// require("dotenv").config();

// const express = require("express");
// const session = require("express-session");
// const MongoStore = require("connect-mongo").default;
// const { MongoClient } = require("mongodb");
// const bcrypt = require("bcrypt");
// const Joi = require("joi");
// const path = require("path");

// const app = express();
// app.set("view engine", "ejs");

// const PORT = process.env.PORT || 3000;

// const mongodbUri = process.env.MONGODB_URI;

// if (!mongodbUri || !process.env.MONGODB_DATABASE || !process.env.NODE_SESSION_SECRET || !process.env.MONGODB_SESSION_SECRET) {
//   console.error("Missing required environment variables. Please define MONGODB_URI, MONGODB_DATABASE, NODE_SESSION_SECRET and MONGODB_SESSION_SECRET in .env or the environment.");
//   process.exit(1);
// }

// const client = new MongoClient(mongodbUri, {
//   serverSelectionTimeoutMS: 5000,
// });

// let usersCollection;

// async function connectToDatabase() {
//   try {
//     await client.connect();

//     const db = client.db(process.env.MONGODB_DATABASE);
//     usersCollection = db.collection("users");

//     console.log("Connected to MongoDB");
//   } catch (error) {
//     console.error("MongoDB connection error:", error);
//   }
// }

// app.use(express.urlencoded({ extended: false }));
// app.use(express.static(path.join(__dirname, "public")));

// const sessionOptions = {
//   secret: process.env.NODE_SESSION_SECRET,
//   resave: false,
//   saveUninitialized: false,
//   store: MongoStore.create({
//     mongoUrl: mongodbUri,
//     crypto: {
//       secret: process.env.MONGODB_SESSION_SECRET,
//     },
//     collectionName: "sessions",
//   }),
//   cookie: {
//     maxAge: 60 * 60 * 1000,
//   },
// };

// app.use(session(sessionOptions));

// function isLoggedIn(req, res, next) {
//   if (req.session.authenticated) {
//     next();
//   } else {
//     res.redirect("/");
//   }
// }

// function htmlPage(title, body) {
//   return `
//     <!DOCTYPE html>
//     <html lang="en">
//     <head>
//       <meta charset="UTF-8" />
//       <meta name="viewport" content="width=device-width, initial-scale=1.0" />
//       <title>${title}</title>
//       <style>
//         body {
//           font-family: Arial, sans-serif;
//           padding: 30px;
//           background: #f4f4f4;
//         }

//         .box {
//           background: white;
//           padding: 25px;
//           max-width: 500px;
//           margin: auto;
//           border-radius: 10px;
//           box-shadow: 0 4px 15px rgba(0,0,0,0.1);
//         }

//         input {
//           display: block;
//           width: 100%;
//           padding: 10px;
//           margin: 10px 0;
//           box-sizing: border-box;
//         }

//         button, a.button {
//           display: inline-block;
//           padding: 10px 15px;
//           margin: 5px 5px 5px 0;
//           background: #2563eb;
//           color: white;
//           text-decoration: none;
//           border: none;
//           border-radius: 5px;
//           cursor: pointer;
//         }

//         a {
//           color: #2563eb;
//         }

//         img {
//           width: 300px;
//           max-width: 100%;
//           border-radius: 10px;
//           margin-top: 15px;
//         }

//         .error {
//           color: red;
//           font-weight: bold;
//         }
//       </style>
//     </head>
//     <body>
//       <div class="box">
//         ${body}
//       </div>
//     </body>
//     </html>
//   `;
// }

// app.get("/", (req, res) => {
//   if (req.session.authenticated) {
//     res.send(
//       htmlPage(
//         "Home",
//         `
//           <h1>Hello, ${req.session.name}.</h1>
//           <a class="button" href="/members">Go to Members Area</a>
//           <a class="button" href="/logout">Logout</a>
//         `
//       )
//     );
//   } else {
//     res.send(
//       htmlPage(
//         "Home",
//         `
//           <h1>Welcome</h1>
//           <a class="button" href="/signup">Sign up</a>
//           <a class="button" href="/login">Log in</a>
//         `
//       )
//     );
//   }
// });

// app.get("/signup", (req, res) => {
//   res.send(
//     htmlPage(
//       "Sign Up",
//       `
//         <h1>Create User</h1>

//         <form action="/signupSubmit" method="POST">
//           <input type="text" name="name" placeholder="Name" />
//           <input type="email" name="email" placeholder="Email" />
//           <input type="password" name="password" placeholder="Password" />
//           <button type="submit">Submit</button>
//         </form>

//         <p><a href="/">Back to home</a></p>
//       `
//     )
//   );
// });

// app.post("/signupSubmit", async (req, res) => {
//   const schema = Joi.object({
//     name: Joi.string().max(50).required(),
//     email: Joi.string().email().max(100).required(),
//     password: Joi.string().max(100).required(),
//   });

//   const validationResult = schema.validate(req.body);

//   if (validationResult.error) {
//     res.send(
//       htmlPage(
//         "Signup Error",
//         `
//           <p class="error">${validationResult.error.details[0].message}</p>
//           <a href="/signup">Try again</a>
//         `
//       )
//     );
//     return;
//   }

//   const { name, email, password } = req.body;

//   try {
//     const existingUser = await usersCollection.findOne({ email: email });

//     if (existingUser) {
//       res.send(
//         htmlPage(
//           "Signup Error",
//           `
//             <p class="error">A user with this email already exists.</p>
//             <a href="/signup">Try again</a>
//           `
//         )
//       );
//       return;
//     }

//     const hashedPassword = await bcrypt.hash(password, 12);

//     await usersCollection.insertOne({
//       name: name,
//       email: email,
//       password: hashedPassword,
//     });

//     req.session.authenticated = true;
//     req.session.name = name;
//     req.session.email = email;

//     res.redirect("/members");
//   } catch (error) {
//     console.error(error);
//     res.send("Error creating user.");
//   }
// });

// app.get("/login", (req, res) => {
//   res.send(
//     htmlPage(
//       "Login",
//       `
//         <h1>Log In</h1>

//         <form action="/loginSubmit" method="POST">
//           <input type="email" name="email" placeholder="Email" />
//           <input type="password" name="password" placeholder="Password" />
//           <button type="submit">Submit</button>
//         </form>

//         <p><a href="/">Back to home</a></p>
//       `
//     )
//   );
// });

// app.post("/loginSubmit", async (req, res) => {
//   const schema = Joi.object({
//     email: Joi.string().email().max(100).required(),
//     password: Joi.string().max(100).required(),
//   });

//   const validationResult = schema.validate(req.body);

//   if (validationResult.error) {
//     res.send(
//       htmlPage(
//         "Login Error",
//         `
//           <p class="error">Invalid email/password combination.</p>
//           <a href="/login">Try again</a>
//         `
//       )
//     );
//     return;
//   }

//   const { email, password } = req.body;

//   try {
//     const user = await usersCollection.findOne({ email: email });

//     if (!user) {
//       res.send(
//         htmlPage(
//           "Login Error",
//           `
//             <p class="error">Invalid email/password combination.</p>
//             <a href="/login">Try again</a>
//           `
//         )
//       );
//       return;
//     }

//     const passwordMatches = await bcrypt.compare(password, user.password);

//     if (!passwordMatches) {
//       res.send(
//         htmlPage(
//           "Login Error",
//           `
//             <p class="error">Invalid email/password combination.</p>
//             <a href="/login">Try again</a>
//           `
//         )
//       );
//       return;
//     }

//     req.session.authenticated = true;
//     req.session.name = user.name;
//     req.session.email = user.email;

//     res.redirect("/members");
//   } catch (error) {
//     console.error(error);
//     res.send("Error logging in.");
//   }
// });

// app.get("/members", isLoggedIn, (req, res) => {
//   const images = ["image1.png", "image2.png", "image3.png"];
//   const randomImage = images[Math.floor(Math.random() * images.length)];

//   res.send(
//     htmlPage(
//       "Members Area",
//       `
//         <h1>Hello, ${req.session.name}.</h1>
//         <p>Welcome to the members only page.</p>

//         <img src="/${randomImage}" alt="Random member image" />

//         <br><br>

//         <a class="button" href="/logout">Sign out</a>
//         <a class="button" href="/">Home</a>
//       `
//     )
//   );
// });

// app.get("/logout", (req, res) => {
//   req.session.destroy(() => {
//     res.redirect("/");
//   });
// });

// app.use((req, res) => {
//   res.status(404).send(
//     htmlPage(
//       "404",
//       `
//         <h1>404</h1>
//         <p>Page not found.</p>
//         <a href="/">Go home</a>
//       `
//     )
//   );
// });

// async function startServer() {
//   await connectToDatabase();

//   app.listen(PORT, () => {
//     console.log(`Server running on port ${PORT}`);
//   });
// }

// startServer();
require("dotenv").config();

const express = require("express");
const session = require("express-session");
const MongoStore = require("connect-mongo").default;
const { MongoClient, ObjectId } = require("mongodb");
const bcrypt = require("bcrypt");
const Joi = require("joi");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.set("view engine", "ejs");

app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, "public")));

const mongodbUri = process.env.MONGODB_URI;

if (
  !mongodbUri ||
  !process.env.MONGODB_DATABASE ||
  !process.env.NODE_SESSION_SECRET ||
  !process.env.MONGODB_SESSION_SECRET
) {
  console.error(
    "Missing required environment variables. Please define MONGODB_URI, MONGODB_DATABASE, NODE_SESSION_SECRET and MONGODB_SESSION_SECRET."
  );
  process.exit(1);
}

const client = new MongoClient(mongodbUri, {
  serverSelectionTimeoutMS: 5000,
});

let usersCollection;

async function connectToDatabase() {
  try {
    await client.connect();

    const db = client.db(process.env.MONGODB_DATABASE);
    usersCollection = db.collection("users");

    console.log("Connected to MongoDB");
  } catch (error) {
    console.error("MongoDB connection error:", error);
    process.exit(1);
  }
}

const sessionOptions = {
  secret: process.env.NODE_SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    mongoUrl: mongodbUri,
    crypto: {
      secret: process.env.MONGODB_SESSION_SECRET,
    },
    collectionName: "sessions",
  }),
  cookie: {
    maxAge: 60 * 60 * 1000,
  },
};

app.use(session(sessionOptions));

// Makes session available in all EJS files
app.use((req, res, next) => {
  res.locals.session = req.session;
  next();
});

function isLoggedIn(req, res, next) {
  if (req.session.authenticated) {
    return next();
  }

  return res.redirect("/login");
}

function isAdmin(req, res, next) {
  if (req.session.user_type === "admin") {
    return next();
  }

  return res.status(403).render("403", {
    title: "403 Not Authorized",
  });
}

app.get("/", (req, res) => {
  res.render("index", {
    title: "Home",
  });
});

app.get("/signup", (req, res) => {
  res.render("signup", {
    title: "Sign Up",
    error: null,
  });
});

app.post("/signupSubmit", async (req, res) => {
  const schema = Joi.object({
    name: Joi.string().max(50).required(),
    email: Joi.string().email().max(100).required(),
    password: Joi.string().max(100).required(),
  });

  const validationResult = schema.validate(req.body);

  if (validationResult.error) {
    return res.render("signup", {
      title: "Sign Up",
      error: validationResult.error.details[0].message,
    });
  }

  const { name, email, password } = req.body;

  try {
    const existingUser = await usersCollection.findOne({ email });

    if (existingUser) {
      return res.render("signup", {
        title: "Sign Up",
        error: "A user with this email already exists.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await usersCollection.insertOne({
      name,
      email,
      password: hashedPassword,
      user_type: "user",
    });

    req.session.authenticated = true;
    req.session.name = name;
    req.session.email = email;
    req.session.user_type = "user";

    return res.redirect("/members");
  } catch (error) {
    console.error(error);
    return res.render("error", {
      title: "Error",
      message: "Error creating user.",
    });
  }
});

app.get("/login", (req, res) => {
  res.render("login", {
    title: "Login",
    error: null,
  });
});

app.post("/loginSubmit", async (req, res) => {
  const schema = Joi.object({
    email: Joi.string().email().max(100).required(),
    password: Joi.string().max(100).required(),
  });

  const validationResult = schema.validate(req.body);

  if (validationResult.error) {
    return res.render("login", {
      title: "Login",
      error: "Invalid email/password combination.",
    });
  }

  const { email, password } = req.body;

  try {
    const user = await usersCollection.findOne({ email });

    if (!user) {
      return res.render("login", {
        title: "Login",
        error: "Invalid email/password combination.",
      });
    }

    const passwordMatches = await bcrypt.compare(password, user.password);

    if (!passwordMatches) {
      return res.render("login", {
        title: "Login",
        error: "Invalid email/password combination.",
      });
    }

    req.session.authenticated = true;
    req.session.name = user.name;
    req.session.email = user.email;
    req.session.user_type = user.user_type || "user";

    return res.redirect("/members");
  } catch (error) {
    console.error(error);
    return res.render("error", {
      title: "Error",
      message: "Error logging in.",
    });
  }
});

app.get("/members", isLoggedIn, (req, res) => {
  const images = ["image.png", "image2.png", "image3.png"];

  res.render("members", {
    title: "Members",
    images,
  });
});

app.get("/admin", isLoggedIn, isAdmin, async (req, res) => {
  try {
    const users = await usersCollection.find({}).toArray();

    res.render("admin", {
      title: "Admin",
      users,
    });
  } catch (error) {
    console.error(error);
    res.render("error", {
      title: "Error",
      message: "Could not load users.",
    });
  }
});

app.post("/admin/promote/:id", isLoggedIn, isAdmin, async (req, res) => {
  const schema = Joi.object({
    id: Joi.string().hex().length(24).required(),
  });

  const validationResult = schema.validate(req.params);

  if (validationResult.error) {
    return res.status(400).render("error", {
      title: "Bad Request",
      message: "Invalid user ID.",
    });
  }

  await usersCollection.updateOne(
    { _id: new ObjectId(req.params.id) },
    { $set: { user_type: "admin" } }
  );

  res.redirect("/admin");
});

app.post("/admin/demote/:id", isLoggedIn, isAdmin, async (req, res) => {
  const schema = Joi.object({
    id: Joi.string().hex().length(24).required(),
  });

  const validationResult = schema.validate(req.params);

  if (validationResult.error) {
    return res.status(400).render("error", {
      title: "Bad Request",
      message: "Invalid user ID.",
    });
  }

  await usersCollection.updateOne(
    { _id: new ObjectId(req.params.id) },
    { $set: { user_type: "user" } }
  );

  res.redirect("/admin");
});

app.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect("/");
  });
});

app.use((req, res) => {
  res.status(404).render("404", {
    title: "404 Page Not Found",
  });
});

async function startServer() {
  await connectToDatabase();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();