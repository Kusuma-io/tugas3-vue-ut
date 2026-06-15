Vue.filter('rupiah', function (value) {
  if (!value && value !== 0) return 'Rp0';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(value);
});

Vue.filter('uppercaseText', function (value) {
  if (!value) return '';
  return value.toString().toUpperCase();
});

Vue.filter('trimText', function (value, maxLength) {
  if (!value) return '';
  const text = value.toString();
  return text.length > maxLength ? text.slice(0, maxLength) + '...' : text;
});

new Vue({
  el: '#app',
  data: {
    appTitle: 'Aplikasi Pemesanan Bahan Ajar SITTA',
    subtitleHtml: 'Sistem sederhana untuk <strong>pemesanan dan distribusi bahan ajar UT</strong> berbasis Vue.js.',
    books: SittaBooks.map(book => ({ ...book })),
    distributionMap: DistributionMap,
    searchKeyword: '',
    selectedCategory: 'Semua',
    selectedBookId: null,
    searchMessage: '',
    orders: []
  },
  computed: {
    categories() {
      return [...new Set(this.books.map(book => book.program))];
    },
    filteredBooks() {
      const keyword = this.searchKeyword.toLowerCase();

      return this.books.filter(book => {
        const matchKeyword =
          book.judul.toLowerCase().includes(keyword) ||
          book.kode.toLowerCase().includes(keyword) ||
          book.program.toLowerCase().includes(keyword);

        const matchCategory =
          this.selectedCategory === 'Semua' || book.program === this.selectedCategory;

        return matchKeyword && matchCategory;
      });
    },
    selectedBook() {
      return this.books.find(book => book.id === this.selectedBookId) || null;
    },
    listInfo() {
      if (this.filteredBooks.length === this.books.length) {
        return 'Menampilkan semua bahan ajar yang tersedia.';
      }
      return `Menampilkan ${this.filteredBooks.length} bahan ajar sesuai filter.`;
    },
    totalAvailableStock() {
      return this.books.reduce((total, book) => total + book.stok, 0);
    }
  },
  watch: {
    searchKeyword(newValue) {
      this.searchMessage = newValue
        ? `Mencari bahan ajar dengan kata kunci: ${newValue}`
        : 'Kata kunci dikosongkan, semua bahan ajar ditampilkan kembali.';
    },
    selectedCategory(newValue) {
      this.searchMessage = `Filter program studi berubah menjadi ${newValue}.`;
    }
  },
  methods: {
    chooseBook(bookId) {
      const book = this.books.find(item => item.id === bookId);

      if (!book) return;

      this.selectedBookId = bookId;

      if (book.stok <= 0) {
        this.searchMessage = `Bahan ajar ${book.kode} stoknya sudah habis.`;
      }
    },
    saveOrder(order) {
      const book = this.books.find(item => item.id === order.bookId);

      if (!book) {
        this.searchMessage = 'Bahan ajar tidak ditemukan.';
        return;
      }

      if (order.jumlah > book.stok) {
        this.searchMessage = 'Pesanan gagal disimpan karena stok tidak mencukupi.';
        return;
      }

      book.stok -= order.jumlah;
      this.orders.push(order);
      this.searchMessage = `Pesanan disimpan. Stok ${book.kode} berkurang menjadi ${book.stok}.`;
    },
    deleteOrder(orderId) {
      const order = this.orders.find(item => item.id === orderId);

      if (order) {
        const book = this.books.find(item => item.id === order.bookId);
        if (book) {
          book.stok += order.jumlah;
          this.searchMessage = `Pesanan dihapus. Stok ${book.kode} dikembalikan menjadi ${book.stok}.`;
        }
      }

      this.orders = this.orders.filter(order => order.id !== orderId);
    },
    focusFirstBook() {
      if (this.filteredBooks.length > 0) {
        this.selectedBookId = this.filteredBooks[0].id;
        this.searchMessage = 'Tombol Enter digunakan untuk memilih hasil pencarian pertama.';
      }
    }
  }
});
