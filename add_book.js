const mysql = require('mysql2');

const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'password123',
  database: 'Library'
});

// This function handles the "INSERT" logic
function addBook(title, year, authorId, categoryId, shelfId) {
  const query = `INSERT INTO books (Title, PublishedYear, AuthorID, CategoryID, ShelfID) 
                 VALUES (?, ?, ?, ?, ?)`;
  
  const values = [title, year, authorId, categoryId, shelfId];

  connection.query(query, values, (err, result) => {
    if (err) {
      console.error('Error adding book: ' + err.message);
      return;
    }
    console.log(`Success! Book added with ID: ${result.insertId}`);
    
    // After adding, let's show the updated list
    showBooks();
  });
}

function showBooks() {
  connection.query('SELECT * FROM books', (err, results) => {
    if (!err) console.table(results);
    connection.end(); // Close connection when done
  });
}

// --- TRY IT OUT ---
// Change these details to add a new subject
addBook('Operating Systems: Three Easy Pieces', 2018, 1, 1, 1);