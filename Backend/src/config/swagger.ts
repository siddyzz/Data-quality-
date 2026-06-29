import swaggerJSDoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import { Express } from "express";

/**
* Swagger Setup
*/ 
// Define Swagger options
const options: swaggerJSDoc.Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Auth Service API",
      version: "1.0.0",
      description: "API documentation for authentication services",
    },
    servers: [
      {
        url: "http://localhost:3000",
        description: "Local Development Server",
      },
    ],
  },
  apis: ["./src/routes/*.ts", "./src/models/*.ts"], // Adjust paths if needed
};
 
// Initialize Swagger Docs
const swaggerSpec = swaggerJSDoc(options);
 
// Function to set up Swagger UI
export function setupSwagger(app: Express) {
  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
  console.log("Swagger docs available at: http://localhost:3000/api-docs");
}
 
 
