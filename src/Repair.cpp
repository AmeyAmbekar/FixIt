#include "Repair.h"
#include <iostream>

using namespace std;


// ==========================================
// CONSTRUCTOR
// ==========================================

Repair::Repair(string p, string c, string d, int time)
{
    problem = p;
    category = c;
    difficulty = d;
    estimatedTime = time;
}


// ==========================================
// GETTERS
// ==========================================

string Repair::getProblem()
{
    return problem;
}

string Repair::getCategory()
{
    return category;
}

string Repair::getDifficulty()
{
    return difficulty;
}

int Repair::getEstimatedTime()
{
    return estimatedTime;
}


// ==========================================
// VIRTUAL FUNCTIONS
// ==========================================

void Repair::diagnose()
{
    cout << "General repair diagnosis." << endl;
}

void Repair::showTools()
{
    cout << "Basic tools may be required." << endl;
}

void Repair::showSteps()
{
    cout << "Follow the recommended repair procedure." << endl;
}


// ==========================================
// DESTRUCTOR
// ==========================================

Repair::~Repair()
{
}