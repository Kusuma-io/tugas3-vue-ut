Vue.component('app-header', {
  template: '#app-header-template',
  props: {
    title: {
      type: String,
      required: true
    },
    subtitleHtml: {
      type: String,
      required: true
    },
    totalOrders: {
      type: Number,
      default: 0
    }
  }
});
