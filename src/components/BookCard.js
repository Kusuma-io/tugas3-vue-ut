Vue.component('book-card', {
  template: '#book-card-template',
  props: {
    book: {
      type: Object,
      required: true
    },
    number: {
      type: Number,
      required: true
    },
    selected: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      hovered: false
    };
  }
});
