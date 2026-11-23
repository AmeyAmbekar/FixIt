#ifndef REPAIR_H
#define REPAIR_H

#include <string>

using namespace std;

class Repair
{
private:
    string problem;
    string category;
    string difficulty;
    int estimatedTime;

public:

    // Constructor
    Repair(string p, string c, string d, int time);

    // Getters
    string getProblem();
    string getCategory();
    string getDifficulty();
    int getEstimatedTime();

    // Virtual functions
    virtual void diagnose();
    virtual void showTools();
    virtual void showSteps();

    // Virtual destructor
    virtual ~Repair();
};

#endif