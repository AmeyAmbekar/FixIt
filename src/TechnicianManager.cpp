
#include "TechnicianManager.h"
#include <iostream>
#include <fstream>
#include <cctype>
using namespace std;

namespace
{
    string lowerCopy(string value)
    {
        for (char& ch : value)
            ch = (char)tolower((unsigned char)ch);
        return value;
    }
}

TechnicianManager::TechnicianManager() {
    loadFromFile();
}

bool TechnicianManager::addTechnician(const Technician& technician) {
    for (const auto& t : technicians) {
        if (t.getId() == technician.getId()) {
            cout << "\nTechnician ID already exists!\n";
            return false;
        }
    }

    technicians.push_back(technician);
    saveToFile();

    cout << "\nTechnician added successfully!\n";
    return true;
}

void TechnicianManager::displayAllTechnicians() const {
    if (technicians.empty()) {
        cout << "\nNo technicians registered yet.\n";
        return;
    }

    cout << "\n===== TECHNICIAN DIRECTORY =====\n";

    for (const auto& t : technicians) {
        t.displayDetails();
        cout << "--------------------------\n";
    }
}

void TechnicianManager::searchBySpecialization(
    const string& specialization) const {

    bool found = false;

    cout << "\n===== MATCHING TECHNICIANS =====\n";

    for (const auto& t : technicians) {
        if (t.getSpecialization() == specialization) {
            t.displayDetails();
            cout << "--------------------------\n";
            found = true;
        }
    }

    if (!found) {
        cout << "\nNo technicians found for this specialization.\n";
    }
}

const vector<Technician>& TechnicianManager::getAll() const
{
    return technicians;
}

const Technician* TechnicianManager::findById(const string& id) const
{
    for (const auto& technician : technicians)
    {
        if (technician.getId() == id)
            return &technician;
    }

    return nullptr;
}

vector<Technician> TechnicianManager::findBySpecialization(
    const string& specialization) const
{
    vector<Technician> matches;
    string needle = lowerCopy(specialization);

    for (const auto& technician : technicians)
    {
        if (lowerCopy(technician.getSpecialization()) == needle)
            matches.push_back(technician);
    }

    return matches;
}

void TechnicianManager::saveToFile() const {
    ofstream file("technicians.txt");

    for (const auto& t : technicians) {
        file << t.getId() << ","
             << t.getName() << ","
             << t.getPhone() << ","
             << t.getSpecialization() << ","
             << t.getExperience() << ","
             << t.getAvailability() << "\n";
    }

    file.close();
}

void TechnicianManager::loadFromFile() {
    ifstream file("technicians.txt");

    if (!file.is_open()) {
        return;
    }

    string id, name, phone, specialization, availability;
    int experience;

    while (getline(file, id, ',') &&
           getline(file, name, ',') &&
           getline(file, phone, ',') &&
           getline(file, specialization, ',') &&
           file >> experience) {

        file.ignore(1, ',');
        getline(file, availability);

        technicians.emplace_back(
            id, name, phone, specialization,
            experience, availability
        );
    }

    file.close();
}
