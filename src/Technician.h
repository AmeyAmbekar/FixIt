
#ifndef TECHNICIAN_H
#define TECHNICIAN_H

#include <string>
using namespace std;

class Technician {
private:
    string id;
    string name;
    string phone;
    string specialization;
    int experience;
    string availability;

public:
    Technician(string id, string name, string phone,
               string specialization, int experience,
               string availability);

    string getId() const;
    string getName() const;
    string getPhone() const;
    string getSpecialization() const;
    int getExperience() const;
    string getAvailability() const;

    void displayDetails() const;
};

#endif
