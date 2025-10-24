# Stage 1: Build the React app
FROM node:16 AS build

# Set the working directory
WORKDIR /app

# Copy package.json and package-lock.json (if available)
COPY package*.json ./

# Install dependencies for the React app
RUN npm install

# Copy the rest of the application code and build the React app
COPY ./ ./
RUN npm run build

# Stage 2: Set up the Node.js backend
FROM node:16

# Set the working directory inside the container
WORKDIR /app

# Copy package.json and package-lock.json for the backend
COPY package*.json ./

# Install dependencies for the backend
RUN npm install

# Copy the rest of the application code (including the built React app)
COPY --from=build /app/build ./build

# Expose the ports
EXPOSE 3002 3000

# Command to run the backend server
CMD ["node", "server.js"]
