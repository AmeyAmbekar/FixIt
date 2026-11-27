#include "RepairManager.h"
#include <iostream>

using namespace std;


// ==========================================
// ADD REPAIR TO HISTORY
// ==========================================

void RepairManager::addToHistory(Repair* repair)
{
    repairHistory.push_back(repair);
}


// ==========================================
// SHOW REPAIR HISTORY
// ==========================================

void RepairManager::showHistory()
{
    cout << endl;
    cout << "====================================" << endl;
    cout << "          REPAIR HISTORY             " << endl;
    cout << "====================================" << endl;

    if (repairHistory.empty())
    {
        cout << "No repairs diagnosed yet." << endl;
        return;
    }

    for (int i = 0; i < repairHistory.size(); i++)
    {
        cout << i + 1 << ". "
             << repairHistory[i]->getProblem()
             << " - "
             << repairHistory[i]->getCategory()
             << endl;
    }
}

const vector<Repair*>& RepairManager::getHistory() const
{
    return repairHistory;
}