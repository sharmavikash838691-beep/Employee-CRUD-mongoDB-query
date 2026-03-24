import swaggerAutogen from 'swagger-autogen';

const doc = {
  info: {
    title: "My API",
    description: "Description",
  },
  host: "localhost:3000",
};

const outputFile = "./swagger-output.json";
const routes = ["./routes/*.js"]    // using of this we have pass all routers files in swagger and we can also pass a specific route file in route folder
swaggerAutogen(outputFile, routes, doc);
