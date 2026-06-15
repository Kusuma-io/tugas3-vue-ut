Vue.component('book-list', {
  template: '#book-list-template',
  props: {
    books: {
      type: Array,
      required: true
    },
    selectedBookId: {
      type: Number,
      default: null
    }
  }
});
