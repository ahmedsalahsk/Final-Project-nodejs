const express = require("express");
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const jwt = require("jsonwebtoken");
const secretKey = "fingerprint_customer";
const public_users = express.Router();
const axios = require('axios');
public_users.post("/register", (req, res) => {
  const username = req.body.username;
  const password = req.body.password;
  if (!username || !password) {
    return res
      .status(400)
      .json({ message: "Username and password are required" });
  }
  let userExists =
    users.filter((user) => user.username === username).length > 0;
  if (userExists) {
    return res.status(409).json({ message: "Username already exists" });
  }
  users.push({ username: username, password: password });
  return res.status(201).json({ message: "User registered successfully" });
});

// Get the book list available in the shop
public_users.get("/", function (req, res) {
  //Write your code here
  return res.status(200).send(JSON.stringify(books, null, 4));
});

// Get the book list available in the shop (Promise then/catch)
public_users.get('/promise/books', function (req, res) {
  axios.get('http://localhost:5000/') // بتجيب الكتب من نفس السيرفر
    .then(response => {
      // response.data فيه الكتب كلها
      return res.status(200).send(JSON.stringify(response.data, null, 4));
    })
    .catch(error => {
      return res.status(500).json({ message: "Error fetching books", error: error.message });
    });
});

// Get book details based on ISBN
public_users.get("/isbn/:isbn", function (req, res) {
  const isbn = req.params.isbn;

  const book = books[isbn];

  if (book) {
    return res.status(200).send(JSON.stringify(book, null, 4));
  } else {
    return res.status(404).json({ message: "Book not found" });
  }
});


// Get book details based on ISBN using Promises
public_users.get('/promise/isbn/:isbn', function (req, res) {
  const isbn = req.params.isbn;

  axios.get(`http://localhost:5000/isbn/${isbn}`)
    .then(response => {

      return res.status(200).send(JSON.stringify(response.data, null, 4));
    })
    .catch(error => {
      return res.status(500).json({ message: "Error fetching book by ISBN", error: error.message });
    });
});

// Get book details based on author
public_users.get("/author/:author", function (req, res) {
  const author = req.params.author;
  const isbns = Object.keys(books);
  let matchingBooks = [];

  isbns.forEach((isbn) => {
    if (books[isbn].author === author) {
      matchingBooks.push(books[isbn]);
    }
  });

  if (matchingBooks.length > 0) {
    return res.status(200).send(JSON.stringify(matchingBooks, null, 4));
  } else {
    return res.status(404).json({ message: "No books found for this author" });
  }
});

// Get book details based on Author using Promises
public_users.get('/promise/author/:author', function (req, res) {
  const author = req.params.author;

  axios.get(`http://localhost:5000/author/${author}`)
    .then(response => {
      return res.status(200).send(JSON.stringify(response.data, null, 4));
    })
    .catch(error => {
      return res.status(500).json({ message: "Error fetching books by author", error: error.message });
    });
});

// Get all books based on title
public_users.get("/title/:title", function (req, res) {
  const title = req.params.title;
  const isbns = Object.keys(books);
  let matchingBooks = [];

  isbns.forEach((isbn) => {
    if (books[isbn].title === title) {
      matchingBooks.push(books[isbn]);
    }
  });

  if (matchingBooks.length > 0) {
    return res.status(200).send(JSON.stringify(matchingBooks, null, 4));
  } else {
    return res.status(404).json({ message: "No books found with this title" });
  }
});

// Get book details based on Title using Promises
public_users.get('/promise/title/:title', function (req, res) {
  const title = req.params.title;

  axios.get(`http://localhost:5000/title/${title}`)
    .then(response => {
      return res.status(200).send(JSON.stringify(response.data, null, 4));
    })
    .catch(error => {
      return res.status(500).json({ message: "Error fetching books by title", error: error.message });
    });
});

//  Get book review
public_users.get("/review/:isbn", function (req, res) {
  const isbn = req.params.isbn;

  const book = books[isbn];

  if (book) {
    return res.status(200).send(JSON.stringify(book.reviews, null, 4));
  } else {
    return res.status(404).json({ message: "Book not found" });
  }
});

// Login as a registered user
public_users.post("/customer/login", (req, res) => {

  const username = req.body.username;
  const password = req.body.password;


  if (!username || !password) {
    return res
      .status(400)
      .json({ message: "Username and password are required" });
  }

  let authenticatedUser = users.find(
    (user) => user.username === username && user.password === password
  );

  if (!authenticatedUser) {
    return res.status(401).json({ message: "Invalid username or password" });
  }


  let accessToken = jwt.sign(
    { data: password },
    secretKey,
    { expiresIn: 60 * 60 }
  );


  req.session.authorization = {
    accessToken,
    username,
  };

  return res
    .status(200)
    .json({ message: "Customer successfully logged in", token: accessToken });
});

// Add or modify a book review
public_users.put('/auth/review/:isbn', (req, res) => {

  const isbn = req.params.isbn;

  const review = req.query.review;

  const username = req.session.authorization?.username;

  if (!username) {
    return res.status(401).json({ message: "You need to login first" });
  }

  if (!review) {
    return res.status(400).json({ message: "Review text is required" });
  }


  if (!books[isbn]) {
    return res.status(404).json({ message: "Book not found" });
  }


  if (!books[isbn].reviews) {
    books[isbn].reviews = {};
  }


  books[isbn].reviews[username] = review;

  return res.status(200).json({ message: "Review added/modified successfully", reviews: books[isbn].reviews });
});




module.exports.general = public_users;
