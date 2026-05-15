const express = require('express');
const mysql = require('mysql2');
const app = express();
const port = 3000;

app.use(express.urlencoded({ extended: true }));

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'password123',
    database: 'Library'
});

// --- MAIN DASHBOARD ---
app.get('/', (req, res) => {
    const searchTerm = req.query.search || '';
    
    const bookQuery = `
        SELECT b.BookID, b.Title, b.PublishedYear, a.AuthorName, c.CategoryName, s.SectionCode 
        FROM books b
        JOIN authors a ON b.AuthorID = a.AuthorID
        JOIN categories c ON b.CategoryID = c.CategoryID
        JOIN shelves s ON b.ShelfID = s.ShelfID
        WHERE b.Title LIKE ?`;

    db.query(bookQuery, [`%${searchTerm}%`], (err, books) => {
        if (err) return res.send("Database Error: " + err.message);

        db.query('SELECT * FROM authors', (err, authors) => {
            db.query('SELECT * FROM categories', (err, categories) => {
                // Fetching shelves to populate the new dropdown
                db.query('SELECT * FROM shelves', (err, shelves) => {
                    
                    let tableRows = books.map(b => `
                        <tr>
                            <td>${b.BookID}</td>
                            <td>${b.Title}</td>
                            <td>${b.AuthorName}</td>
                            <td>${b.CategoryName}</td>
                            <td>${b.PublishedYear}</td>
                            <td>${b.SectionCode}</td>
                            <td>
                                <a href="/delete/${b.BookID}" 
                                   style="color: #dc3545; text-decoration: none; font-weight: bold;"
                                   onclick="return confirm('Delete ${b.Title}?')">Delete</a>
                            </td>
                        </tr>`).join('');

                    let authorOptions = `<option value="NEW">-- Add New Author --</option>` + 
                        (authors || []).map(a => `<option value="${a.AuthorID}">${a.AuthorName}</option>`).join('');
                    
                    let categoryOptions = (categories || []).map(c => `<option value="${c.CategoryID}">${c.CategoryName}</option>`).join('');

                    // NEW: Shelf Dropdown Options
                    let shelfOptions = (shelves || []).map(s => `<option value="${s.ShelfID}">${s.SectionCode}</option>`).join('');

                    res.send(`
                        <html>
                        <head>
                            <style>
                                body { font-family: sans-serif; background: #f4f4f9; padding: 20px; }
                                .container { max-width: 1100px; margin: auto; background: white; padding: 25px; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,0,0,0.1); }
                                .section-title { border-bottom: 2px solid #007bff; padding-bottom: 5px; margin-bottom: 15px; color: #333; }
                                .header-flex { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #007bff; margin-bottom: 15px; }
                                .flex-row { display: flex; gap: 10px; margin-bottom: 20px; flex-wrap: wrap; align-items: center; }
                                input, select { padding: 10px; border: 1px solid #ddd; border-radius: 5px; font-size: 14px; }
                                button { padding: 10px 20px; border: none; border-radius: 5px; cursor: pointer; font-weight: bold; }
                                .btn-search { background: #007bff; color: white; }
                                .btn-add { background: #28a745; color: white; }
                                .btn-clear { background: #6c757d; color: white; text-decoration: none; padding: 10px; font-size: 14px; border-radius: 5px; }
                                .btn-report { background: #6f42c1; color: white; padding: 10px; text-decoration: none; border-radius: 5px; font-weight: bold; }
                                table { width: 100%; border-collapse: collapse; margin-top: 10px; }
                                th, td { padding: 12px; border-bottom: 1px solid #eee; text-align: left; }
                                th { background: #007bff; color: white; }
                                #newAuthorInput { border: 2px solid #17a2b8; display: none; }
                            </style>
                            <script>
                                function toggleAuthorInput(val) {
                                    const input = document.getElementById('newAuthorInput');
                                    if(val === 'NEW') {
                                        input.style.display = 'inline-block';
                                        input.required = true;
                                    } else {
                                        input.style.display = 'none';
                                        input.required = false;
                                    }
                                }
                            </script>
                        </head>
                        <body>
                            <div class="container">
                                <div class="header-flex">
                                    <h2 class="section-title">🔍 Search Library</h2>
                                    <a href="/reports" class="btn-report">View Reports 📊</a>
                                </div>
                                <form action="/" method="GET" class="flex-row">
                                    <input type="text" name="search" placeholder="Search by title..." value="${searchTerm}" style="flex-grow: 2;">
                                    <button type="submit" class="btn-search">Search</button>
                                    <a href="/" class="btn-clear">Clear</a>
                                </form>

                                <h2 class="section-title">➕ Add New Subject</h2>
                                <form action="/add" method="POST" class="flex-row">
                                    <input type="text" name="title" placeholder="Book Title" required style="flex-grow: 1;">
                                    <select name="authorId" onchange="toggleAuthorInput(this.value)">${authorOptions}</select>
                                    <input type="text" id="newAuthorInput" name="newAuthorName" placeholder="Enter New Author's Name">
                                    <select name="categoryId">${categoryOptions}</select>
                                    
                                    <select name="shelfId" required>
                                    <option value="1">SCI-01</option>
                                    <option value="2">MAT-01</option>
                                    <option value="3">TECH-01</option>
                                    <option value="4">LIT-01</option>
                                    <option value="5">HIST-01</option>
                                    <option value="6">PHIL-01</option> </select>

                                    <input type="number" name="year" placeholder="Year" style="width: 80px;" required>
                                    <button type="submit" class="btn-add">Add Book</button>
                                </form>

                                <h2 class="section-title">📚 Current Collection</h2>
                                <table>
                                    <tr><th>ID</th><th>Title</th><th>Author</th><th>Category</th><th>Year</th><th>Shelf</th><th>Action</th></tr>
                                    ${books.length > 0 ? tableRows : '<tr><td colspan="7" style="text-align:center;">No results found.</td></tr>'}
                                </table>
                            </div>
                        </body>
                        </html>
                    `);
                });
            });
        });
    });
});

// --- REPORTS ROUTE ---
app.get('/reports', (req, res) => {
    const unionQuery = `
        SELECT AuthorName AS CombinedName, 'Author' AS Role FROM authors
        UNION
        SELECT FullName AS CombinedName, 'Student' AS Role FROM students`;

    const diffQuery = `
        SELECT CategoryName FROM categories
        WHERE CategoryID NOT IN (SELECT DISTINCT CategoryID FROM books)`;

    const complexQuery = `
        SELECT b.Title, b.PublishedYear, c.CategoryName 
        FROM books b
        JOIN categories c ON b.CategoryID = c.CategoryID
        WHERE c.CategoryName = 'IT' AND b.PublishedYear > 2020`;

    db.query(unionQuery, (err, unionResults) => {
        if (err) return res.send("UNION Error: " + err.message);
        db.query(diffQuery, (err, diffResults) => {
            if (err) return res.send("DIFFERENCE Error: " + err.message);
            db.query(complexQuery, (err, complexResults) => {
                if (err) return res.send("COMPLEX Error: " + err.message);

                res.send(`
                    <html>
                    <head>
                        <style>
                            body { font-family: sans-serif; background: #f4f4f9; padding: 20px; }
                            .container { max-width: 900px; margin: auto; background: white; padding: 25px; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,0,0,0.1); }
                            .report-box { border: 1px solid #ddd; padding: 15px; margin-bottom: 20px; border-radius: 8px; }
                            h2 { color: #007bff; border-bottom: 2px solid #eee; padding-bottom: 10px; }
                            table { width: 100%; border-collapse: collapse; margin-top: 10px; }
                            th, td { padding: 10px; border: 1px solid #ddd; text-align: left; }
                            th { background: #f8f9fa; }
                            .btn-back { display: inline-block; margin-bottom: 20px; text-decoration: none; color: #007bff; font-weight: bold; }
                        </style>
                    </head>
                    <body>
                        <div class="container">
                            <a href="/" class="btn-back">← Back to Dashboard</a>
                            <h1>📊 System Reports</h1>
                            <div class="report-box">
                                <h2>1. Global Directory (UNION)</h2>
                                <table>
                                    <tr><th>Name</th><th>Role</th></tr>
                                    ${(unionResults || []).map(r => `<tr><td>${r.CombinedName}</td><td>${r.Role}</td></tr>`).join('')}
                                </table>
                            </div>
                            <div class="report-box">
                                <h2>2. Empty Categories (DIFFERENCE)</h2>
                                <ul>
                                    ${(diffResults || []).length > 0 ? diffResults.map(r => `<li>${r.CategoryName}</li>`).join('') : '<li>No empty categories.</li>'}
                                </ul>
                            </div>
                            <div class="report-box">
                                <h2>3. Recent IT Books (Complex AND)</h2>
                                <table>
                                    <tr><th>Title</th><th>Year</th></tr>
                                    ${(complexResults || []).map(r => `<tr><td>${r.Title}</td><td>${r.PublishedYear}</td></tr>`).join('')}
                                </table>
                            </div>
                        </div>
                    </body>
                    </html>
                `);
            });
        });
    });
});

// --- ADD & DELETE ROUTES ---
app.post('/add', (req, res) => {
    // Correctly extracting shelfId from the form body
    const { title, year, authorId, categoryId, newAuthorName, shelfId } = req.body;
    
    if (authorId === 'NEW') {
        db.query('INSERT INTO authors (AuthorName) VALUES (?)', [newAuthorName], (err, result) => {
            if (err) return res.send("Add Author Error: " + err.message);
            insertBook(title, year, result.insertId, categoryId, shelfId, res);
        });
    } else {
        insertBook(title, year, authorId, categoryId, shelfId, res);
    }
});

function insertBook(title, year, aID, cID, sID, res) {
    // Now uses sID (shelfId) instead of hardcoded 1
    const query = 'INSERT INTO books (Title, PublishedYear, AuthorID, CategoryID, ShelfID) VALUES (?, ?, ?, ?, ?)';
    db.query(query, [title, year, aID, cID, sID], (err) => {
        if (err) return res.send("Add Book Error: " + err.message);
        res.redirect('/');
    });
}

app.get('/delete/:id', (req, res) => {
    db.query('DELETE FROM books WHERE BookID = ?', [req.params.id], (err) => {
        if (err) return res.send("Delete Error: " + err.message);
        res.redirect('/');
    });
});

app.listen(port, () => console.log(`Server running at http://localhost:${port}`));