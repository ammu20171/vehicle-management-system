#include <iostream>
#include <string>

using namespace std;

// =============================================================
// Forward Declarations
// =============================================================
class Vehicle;
void showVehicleSecret(const Vehicle& v);

// =============================================================
// 1. Encapsulation & Base Class
// =============================================================
class Vehicle {
private:
    // Encapsulation: Private data members, hidden from outside access
    string brand;
    int year;
    int secretId;

protected:
    string name; // Protected data member accessible to derived classes

public:
    // Static data member
    static int totalVehicles;

    // Constructor
    Vehicle(string b, string n, int y, int sid) : brand(b), name(n), year(y), secretId(sid) {
        totalVehicles++; // Modifying static data member on creation
    }

    // Virtual Destructor
    virtual ~Vehicle() {
        totalVehicles--;
    }

    // Encapsulation: Public getter and setter methods
    string getBrand() const { return brand; }
    void setBrand(string b) { brand = b; }

    int getYear() const { return year; }
    void setYear(int y) { year = y; }
    string getName() const { return name; }

    // Friend function declaration
    friend void showVehicleSecret(const Vehicle& v);

    // Member function & Run-time Polymorphism preparation
    virtual void display() const {
        cout << "Vehicle: [" << brand << " " << name << " (" << year << ")]" << endl;
    }

    // Function overloading (Compile-time Polymorphism)
    void startEngine() {
        cout << "Engine started instantly." << endl;
    }

    void startEngine(int delaySeconds) {
        cout << "Engine will start in " << delaySeconds << " seconds." << endl;
    }
    
    void startEngine(string mode) {
        cout << "Engine started in '" << mode << "' mode." << endl;
    }
};

// Initialization of the static data member
int Vehicle::totalVehicles = 0;

// =============================================================
// 2. Friend Functions
// =============================================================
void showVehicleSecret(const Vehicle& v) {
    // Accessing private member 'secretId' of Vehicle directly
    cout << "Secret ID of the vehicle accessed via friend function: " << v.secretId << endl;
}

// =============================================================
// 3. Hierarchical Inheritance
// LandVehicle and AirVehicle both inherit from Vehicle.
// IMPORTANT: We use 'virtual' inheritance here to solve the 
// Diamond Problem for Hybrid Inheritance later.
// =============================================================

class LandVehicle : virtual public Vehicle {
protected:
    int wheels;
public:
    LandVehicle(string b, string n, int y, int sid, int w) : Vehicle(b, n, y, sid), wheels(w) {}

    // Run-time Polymorphism: Function Overriding
    void display() const override {
        cout << "Land Vehicle: [" << getBrand() << " " << name << " (" << getYear() << "), " << wheels << " wheels]" << endl;
    }
    
    void drive() {
        cout << "Driving on the road..." << endl;
    }
};

class AirVehicle : virtual public Vehicle {
protected:
    int maxAltitude;
public:
    AirVehicle(string b, string n, int y, int sid, int alt) : Vehicle(b, n, y, sid), maxAltitude(alt) {}

    // Run-time Polymorphism: Function Overriding
    void display() const override {
        cout << "Air Vehicle: [" << getBrand() << " " << name << " (" << getYear() << "), max altitude " << maxAltitude << " ft]" << endl;
    }
    
    void fly() {
        cout << "Taking off into the sky..." << endl;
    }
};

// =============================================================
// 4. Single Inheritance
// Car inherits primarily from LandVehicle
// =============================================================
class Car : public LandVehicle {
protected:
    string fuelType;
public:
    Car(string b, string n, int y, int sid, int w, string fType) 
        : Vehicle(b, n, y, sid), LandVehicle(b, n, y, sid, w), fuelType(fType) {}

    void display() const override {
        cout << "Car: [" << getBrand() << " " << name << " (" << getYear() << "), " << wheels << " wheels, Fuel: " << fuelType << "]" << endl;
    }
};

// =============================================================
// 5. Multilevel Inheritance
// SportsCar inherits from Car (which inherits from LandVehicle -> Vehicle)
// =============================================================
class SportsCar : public Car {
private:
    int topSpeed;
public:
    SportsCar(string b, string n, int y, int sid, int w, string fType, int ts) 
        : Vehicle(b, n, y, sid), Car(b, n, y, sid, w, fType), topSpeed(ts) {}

    void display() const override {
        cout << "SportsCar: [" << getBrand() << " " << name << " (" << getYear() << "), " << wheels << " wheels, Fuel: " << fuelType << ", Top Speed: " << topSpeed << " mph]" << endl;
    }
};

// =============================================================
// 6. Multiple Inheritance & Hybrid Inheritance
// FlyingCar inherits from both LandVehicle and AirVehicle.
// This creates Hybrid Inheritance (Multiple + Hierarchical).
// =============================================================
class FlyingCar : public LandVehicle, public AirVehicle {
private:
    bool flightModeEngaged;
public:
    // Because of virtual inheritance, FlyingCar is responsible for initializing the virtual base 'Vehicle' directly.
    FlyingCar(string b, string n, int y, int sid, int w, int alt) 
        : Vehicle(b, n, y, sid), LandVehicle(b, n, y, sid, w), AirVehicle(b, n, y, sid, alt), flightModeEngaged(false) {}

    void toggleFlightMode() {
        flightModeEngaged = !flightModeEngaged;
        cout << "\n[System] Flight mode switched to: " << (flightModeEngaged ? "ON" : "OFF") << endl;
    }

    void display() const override {
        cout << "FlyingCar: [" << getBrand() << " " << name << " (" << getYear() << "), " 
             << wheels << " wheels, Max Alt: " << maxAltitude << " ft, Mode: " 
             << (flightModeEngaged ? "Flying" : "Driving") << "]" << endl;
    }
};

// =============================================================
// Main Function to execute the project
// =============================================================
int main(int argc, char* argv[]) {
    // Check for json argument
    bool jsonOutput = false;
    for (int i = 1; i < argc; ++i) {
        if (string(argv[i]) == "--json") {
            jsonOutput = true;
        }
    }

    // Instantiating objects to demonstrate Single, Hierarchical, Multilevel, Multiple, and Hybrid inheritance
    Car myCar("Toyota", "Camry", 2021, 9901, 4, "Hybrid Gas");
    SportsCar mySportsCar("Porsche", "911", 2024, 9902, 4, "Premium Petrol", 195);
    AirVehicle myPlane("Cessna", "172", 2015, 9903, 14000);
    FlyingCar myFutureCar("AeroMobil", "4.0", 2028, 9904, 4, 12000);
    
    // If we only want JSON data, print it and exit early
    if (jsonOutput) {
        cout << "[\n";
        cout << "  { \"type\": \"Car\", \"brand\": \"" << myCar.getBrand() << "\", \"name\": \"" << myCar.getName() << "\", \"year\": " << myCar.getYear() << ", \"specs\": \"4 wheels, Hybrid Gas\" },\n";
        cout << "  { \"type\": \"SportsCar\", \"brand\": \"" << mySportsCar.getBrand() << "\", \"name\": \"" << mySportsCar.getName() << "\", \"year\": " << mySportsCar.getYear() << ", \"specs\": \"4 wheels, Premium Petrol, 195 mph\" },\n";
        cout << "  { \"type\": \"AirVehicle\", \"brand\": \"" << myPlane.getBrand() << "\", \"name\": \"" << myPlane.getName() << "\", \"year\": " << myPlane.getYear() << ", \"specs\": \"Max Alt 14000 ft\" },\n";
        cout << "  { \"type\": \"FlyingCar\", \"brand\": \"" << myFutureCar.getBrand() << "\", \"name\": \"" << myFutureCar.getName() << "\", \"year\": " << myFutureCar.getYear() << ", \"specs\": \"4 wheels, Max Alt 12000 ft, Capable of hybrid travel\" }\n";
        cout << "]\n";
        return 0;
    }

    cout << "===========================================" << endl;
    cout << "   C++ OOP Complete Concepts Showcase" << endl;
    cout << "===========================================\n" << endl;

    cout << "Total Vehicles currently (static counter): " << Vehicle::totalVehicles << "\n" << endl;

    cout << "Total Vehicles after instantiations: " << Vehicle::totalVehicles << "\n" << endl;

    cout << "--- 1. Polymorphism (Run-Time via Virtual Overrides) ---" << endl;
    // Base class pointers holding derived class objects
    Vehicle* v1 = &myCar;
    Vehicle* v2 = &mySportsCar;
    Vehicle* v3 = &myPlane;
    Vehicle* v4 = &myFutureCar;

    v1->display();
    v2->display();
    v3->display();
    v4->display();
    cout << endl;

    cout << "--- 2. Function Overloading (Compile-Time Polymorphism) ---" << endl;
    v1->startEngine();                // Function 1: No arguments
    v1->startEngine(5);               // Function 2: Integer argument
    v1->startEngine("Sport");         // Function 3: String argument
    cout << endl;

    cout << "--- 3. Friend Function & Encapsulation ---" << endl;
    // Cannot do myCar.secretId. It is hidden. Accessed via Friend Function:
    showVehicleSecret(myCar);
    
    // Encapsulation: Using Getters/Setters to safely mutate state
    cout << "Original Year of Porsche: " << mySportsCar.getYear() << endl;
    mySportsCar.setYear(2025);
    cout << "Modified Year using Encapsulation Setter: " << mySportsCar.getYear() << endl;
    cout << endl;

    cout << "--- 4. Multiple & Hybrid Inheritance Functionality ---" << endl;
    // Accessing methods from multiple branches of the inheritance tree
    myFutureCar.drive();             // Inherited from LandVehicle
    myFutureCar.fly();               // Inherited from AirVehicle
    myFutureCar.toggleFlightMode();  // Specific to FlyingCar
    myFutureCar.display();           // Overridden in FlyingCar

    cout << "\n===========================================" << endl;
    cout << "End of execution. Static Tracker: " << Vehicle::totalVehicles << endl;
    
    return 0;
}
