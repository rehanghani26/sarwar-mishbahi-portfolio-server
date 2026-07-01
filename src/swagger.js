import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";

const options = {
  definition: {
    openapi: "3.0.0",

    info: {
      title: "Sarwar Mishbahi Portfolio API",
      version: "1.0.0",
      description: "API Documentation",
    },

    servers: [
      {
        url: "http://127.0.0.1:5000/api",
      },
    ],

    components: {
      securitySchemes: {
        cookieAuth: {
          type: "apiKey",
          in: "cookie",
          name: "token",
        },
      },
    },
  },

  apis: [
    "./src/routes/*.js",
    "./src/routes/admin/*.js",
],
  
};

const specs = swaggerJsdoc(options);

export { swaggerUi, specs };