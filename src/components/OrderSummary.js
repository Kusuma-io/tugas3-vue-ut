Vue.component('order-summary', {
  template: '#order-summary-template',
  props: {
    orders: {
      type: Array,
      required: true
    }
  }
});
