const { nanoid } = require('nanoid');
const books = require('./books');

// Kriteria 3: Tambah Buku
const addBookHandler = (request, h) => {
  const { name, year, author, summary, publisher, pageCount, readPage, reading } = request.payload;

  if (!name) {
    return h.response({ status: 'fail', message: 'Gagal menambahkan buku. Mohon isi nama buku' }).code(400);
  }
  if (readPage > pageCount) {
    return h.response({ status: 'fail', message: 'Gagal menambahkan buku. readPage tidak boleh lebih besar dari pageCount' }).code(400);
  }

  const id = nanoid(16);
  const finished = pageCount === readPage;
  const insertedAt = new Date().toISOString();
  const updatedAt = insertedAt;

  const newBook = { id, name, year, author, summary, publisher, pageCount, readPage, finished, reading, insertedAt, updatedAt };
  books.push(newBook);

  const isSuccess = books.filter((book) => book.id === id).length > 0;
  if (isSuccess) {
    return h.response({ status: 'success', message: 'Buku berhasil ditambahkan', data: { bookId: id } }).code(201);
  }
  return h.response({ status: 'error', message: 'Buku gagal ditambahkan' }).code(500);
};

// Kriteria 4: Tampilkan Semua Buku (Include Optional Filters)
const getAllBooksHandler = (request) => {
  const { name, reading, finished } = request.query;
  let filteredBooks = books;

  // Filter berdasarkan Nama (Non-case sensitive)
  if (name !== undefined) {
    filteredBooks = filteredBooks.filter((book) => 
      book.name.toLowerCase().includes(name.toLowerCase())
    );
  }

  // Filter berdasarkan status Reading (0 atau 1)
  if (reading !== undefined) {
    filteredBooks = filteredBooks.filter((book) => 
      book.reading === (reading === '1')
    );
  }

  // Filter berdasarkan status Finished (0 atau 1)
  if (finished !== undefined) {
    filteredBooks = filteredBooks.filter((book) => 
      book.finished === (finished === '1')
    );
  }

  // Kembalikan hanya id, name, dan publisher sesuai kriteria 4
  return {
    status: 'success',
    data: {
      books: filteredBooks.map((book) => ({
        id: book.id,
        name: book.name,
        publisher: book.publisher,
      })),
    },
  };
};

// Kriteria 5: Detail Buku
const getBookByIdHandler = (request, h) => {
  const { id } = request.params;
  const book = books.find((b) => b.id === id);

  if (book) {
    return { status: 'success', data: { book } };
  }
  return h.response({ status: 'fail', message: 'Buku tidak ditemukan' }).code(404);
};

// Kriteria 6: Ubah Data Buku
const editBookByIdHandler = (request, h) => {
  const { id } = request.params;
  const { name, year, author, summary, publisher, pageCount, readPage, reading } = request.payload;

  if (!name) {
    return h.response({ status: 'fail', message: 'Gagal memperbarui buku. Mohon isi nama buku' }).code(400);
  }
  if (readPage > pageCount) {
    return h.response({ status: 'fail', message: 'Gagal memperbarui buku. readPage tidak boleh lebih besar dari pageCount' }).code(400);
  }

  const index = books.findIndex((b) => b.id === id);
  if (index !== -1) {
    books[index] = { ...books[index], name, year, author, summary, publisher, pageCount, readPage, reading, updatedAt: new Date().toISOString() };
    return h.response({ status: 'success', message: 'Buku berhasil diperbarui' }).code(200);
  }
  return h.response({ status: 'fail', message: 'Gagal memperbarui buku. Id tidak ditemukan' }).code(404);
};

// Kriteria 7: Hapus Buku
const deleteBookByIdHandler = (request, h) => {
  const { id } = request.params;
  const index = books.findIndex((b) => b.id === id);

  if (index !== -1) {
    books.splice(index, 1);
    return h.response({ status: 'success', message: 'Buku berhasil dihapus' }).code(200);
  }
  return h.response({ status: 'fail', message: 'Buku gagal dihapus. Id tidak ditemukan' }).code(404);
};

module.exports = { addBookHandler, getAllBooksHandler, getBookByIdHandler, editBookByIdHandler, deleteBookByIdHandler };