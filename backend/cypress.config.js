const { defineConfig } = require("cypress");

module.exports = defineConfig({
  e2e: {
    setupNodeEvents(on, config) {
      // implement node event listeners here
    },
    // Opcionalmente podemos configurar la baseUrl si quisiéramos
    // baseUrl: 'http://localhost:3001'
  },
});
