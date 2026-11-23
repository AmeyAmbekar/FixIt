
#include "Technician.h"
#include <iostream>
using namespace std;

Technician::Technician(string id, string name, string phone,
                       string specialization, int experience,
                       string availability) {
    this->id = id;
    this->name = name;
    this->phone = phone;
    this->specialization = specialization;
    this->experience = experience;
    this->availability = availability;
}

string Technician::getId() const {
    return id;
}

string Technician::getName() const {
    return name;
}

string Technician::getPhone() const {
    return phone;
}

string Technician::getSpecialization() const {
    return specialization;
}

int Technician::getExperience() const {
    return experience;
}

string Technician::getAvailability() const {
    return availability;
}

void Technician::displayDetails() const {
    cout << "\nTechnician ID: " << id;
    cout << "\nName: " << name;
    cout << "\nPhone: " << phone;
    cout << "\nSpecialization: " << specialization;
    cout << "\nExperience: " << experience << " years";
    cout << "\nAvailability: " << availability << "\n";
}
