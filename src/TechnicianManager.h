
#ifndef TECHNICIANMANAGER_H
#define TECHNICIANMANAGER_H

#include "Technician.h"
#include <vector>
#include <string>
using namespace std;

class TechnicianManager {
private:
    vector<Technician> technicians;

public:
    TechnicianManager();

    bool addTechnician(const Technician& technician);
    void displayAllTechnicians() const;
    void searchBySpecialization(const string& specialization) const;

    const vector<Technician>& getAll() const;
    const Technician* findById(const string& id) const;
    vector<Technician> findBySpecialization(const string& specialization) const;

    void loadFromFile();
    void saveToFile() const;
};

#endif
