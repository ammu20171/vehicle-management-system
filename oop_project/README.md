# C++ OOP Complete Concepts Showcase

This project is built using purely C++ and is specifically designed to demonstrate the core Object-Oriented Programming (OOP) paradigms in a cohesive `Vehicle Management System` simulation.

## Included Concepts:

-   **Inheritance (All Types)**:
    -   *Hierarchical*: `LandVehicle` and `AirVehicle` inherit from `Vehicle`.
    -   *Single*: `Car` inherits from `LandVehicle`.
    -   *Multilevel*: `SportsCar` inherits from `Car`, which inherits from `LandVehicle`, which inherits from `Vehicle`.
    -   *Multiple*: `FlyingCar` inherits from both `LandVehicle` and `AirVehicle`.
    -   *Hybrid*: The entire structure combining Hierarchical and Multiple forms the Hybrid inheritance tree. *Note: The Diamond Problem in hybrid inheritance is successfully solved using `virtual public` inheritance.*
-   **Function Overloading**: The `startEngine()` function in the `Vehicle` class has three variations.
-   **Encapsulation**: Private and Protected member variables (`brand`, `secretId`, `year`) restrict direct outside modification, providing controlled access via `public` getter and setter methods.
-   **Polymorphism**:
    -   *Compile-Time*: Handled efficiently via the `startEngine()` function overloading.
    -   *Run-Time*: Derived classes (`Car`, `SportsCar`, `AirVehicle`, `FlyingCar`) override the `virtual void display()` method present in the `Vehicle` base class.
-   **Member Functions**: Regular class behaviors such as `drive()`, `fly()`, and `toggleFlightMode()`.
-   **Static Data Members**: A global `totalVehicles` static integer is utilized to track instantiated classes safely.
-   **Friend Functions**: The internal `secretId` integer is hidden completely, but access is selectively permitted to a dedicated external friend function named `showVehicleSecret()`.

## How to Run locally
Navigate to the project folder (`/Users/amirtha/c++/oop_project`) in your terminal and compile the main file using standard `g++`:

```bash
cd /Users/amirtha/c++/oop_project
g++ -std=c++11 main.cpp -o oop_showcase
./oop_showcase
```

## How to Run with Docker
If you'd prefer to use Docker instead, you can build and run the provided container. Ensure your Docker daemon is running, then execute:

```bash
cd /Users/amirtha/c++/oop_project
docker build -t cxx-oop-showcase .
docker run --rm cxx-oop-showcase
```
