# Use an official Node.js image as the base
FROM node:20

# Install C++ build tools and sqlite3 CLI for database inspection
RUN apt-get update && apt-get install -y build-essential sqlite3

# Set the working directory inside the container
WORKDIR /app

# Copy the entire project into the container
COPY . .

# Compile the C++ program (we run this in /app)
RUN g++ -std=c++11 main.cpp -o oop_showcase

# Switch to the frontend directory
WORKDIR /app/frontend

# Install the Node.js backend dependencies
RUN npm install

# Expose port 3000 to access the Express server remotely
EXPOSE 3000

# Set the command to run the Node.js application
CMD ["node", "server.js"]
