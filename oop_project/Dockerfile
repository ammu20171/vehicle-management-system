# Use the official GCC image as the base image
FROM gcc:latest

# Set the working directory inside the container
WORKDIR /app

# Copy the C++ source file into the container
COPY main.cpp .

# Compile the C++ program
RUN g++ -std=c++11 main.cpp -o oop_showcase

# Set the command to run the executable when the container starts
CMD ["./oop_showcase"]
