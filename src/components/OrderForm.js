Vue.component('order-form', {
  template: '#order-form-template',
  props: {
    selectedBook: {
      type: Object,
      default: null
    },
    distributionMap: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      form: {
        nama: '',
        nim: '',
        email: '',
        jumlah: 1,
        wilayah: '',
        alamat: '',
        catatan: '',
        setuju: false
      },
      ongkir: 0,
      statusMessage: '',
      statusType: ''
    };
  },
  computed: {
    subtotal() {
      if (!this.selectedBook) return 0;
      return this.selectedBook.harga * this.form.jumlah;
    },
    total() {
      return this.subtotal + this.ongkir;
    }
  },
  watch: {
    'form.wilayah'(newValue) {
      const estimasi = this.distributionMap[newValue] || 0;
      this.ongkir = estimasi === 0 ? 0 : 10000 + estimasi * 3000;
      this.statusMessage = newValue
        ? `Wilayah ${newValue} dipilih. Ongkir dan estimasi pengiriman diperbarui otomatis.`
        : '';
      this.statusType = '';
    },
    'form.jumlah'(newValue) {
      if (!this.selectedBook) return;
      if (newValue > this.selectedBook.stok) {
        this.statusMessage = 'Jumlah pesanan melebihi stok bahan ajar yang tersedia.';
        this.statusType = 'error';
      } else if (newValue > 0) {
        this.statusMessage = 'Jumlah pesanan valid.';
        this.statusType = 'success';
      }
    },
    selectedBook(newValue) {
      if (newValue) {
        this.form.jumlah = 1;
        this.statusMessage = `Bahan ajar ${newValue.kode} berhasil dipilih. Sisa stok: ${newValue.stok}.`;
        this.statusType = 'success';
      }
    }
  },
  methods: {
    validateForm() {
      if (!this.selectedBook) return 'Bahan ajar belum dipilih.';
      if (this.selectedBook.stok <= 0) return 'Stok bahan ajar ini sudah habis.';
      if (!this.form.nama) return 'Nama mahasiswa wajib diisi.';
      if (!this.form.nim) return 'NIM wajib diisi.';
      if (!this.form.email.includes('@')) return 'Format email belum sesuai.';
      if (this.form.jumlah < 1) return 'Jumlah pesanan minimal 1.';
      if (this.form.jumlah > this.selectedBook.stok) return 'Jumlah pesanan melebihi stok.';
      if (!this.form.wilayah) return 'Wilayah pengiriman wajib dipilih.';
      if (!this.form.alamat) return 'Alamat wajib diisi.';
      if (!this.form.setuju) return 'Centang persetujuan data pesanan terlebih dahulu.';
      return '';
    },
    submitOrder() {
      const error = this.validateForm();
      if (error) {
        this.statusMessage = error;
        this.statusType = 'error';
        return;
      }

      this.$emit('save-order', {
        id: Date.now(),
        nama: this.form.nama,
        nim: this.form.nim,
        email: this.form.email,
        bookId: this.selectedBook.id,
        bookTitle: this.selectedBook.judul,
        jumlah: this.form.jumlah,
        wilayah: this.form.wilayah,
        alamat: this.form.alamat,
        catatan: this.form.catatan,
        total: this.total
      });

      this.statusMessage = 'Pesanan berhasil disimpan.';
      this.statusType = 'success';
      this.resetForm(false);
    },
    trySubmitFromKeyboard(event) {
      if (event.target.tagName !== 'TEXTAREA') {
        this.submitOrder();
      }
    },
    resetForm(clearStatus = true) {
      this.form = {
        nama: '',
        nim: '',
        email: '',
        jumlah: 1,
        wilayah: '',
        alamat: '',
        catatan: '',
        setuju: false
      };
      this.ongkir = 0;
      if (clearStatus) {
        this.statusMessage = 'Form berhasil direset.';
        this.statusType = '';
      }
    }
  }
});
