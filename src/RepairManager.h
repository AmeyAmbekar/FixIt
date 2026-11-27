#ifndef REPAIR_MANAGER_H
#define REPAIR_MANAGER_H

#include "Repair.h"
#include <vector>

using namespace std;

class RepairManager
{
private:

    vector<Repair*> repairHistory;

public:

    void addToHistory(Repair* repair);

    void showHistory();

    const vector<Repair*>& getHistory() const;
};

#endif